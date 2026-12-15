"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { rovingIndex, usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { EXPORT_FILE } from "@/labs/composer/export";
import { Hero, type FontSource } from "@/labs/composer/Hero";
import { defaultProps, findPart, SLOTS, type PropValue, type Props, type SlotId } from "@/labs/composer/registry";
import {
  coerceProp,
  COMPOSER_VERSION,
  decodeComposition,
  DEFAULT_COMPOSITION,
  encodeComposition,
  finalProps,
  FORMAT_VERSION,
  groundOf,
  PRESETS,
  resolve,
  sameComposition,
  type Composition,
} from "@/labs/composer/schema";
import { accessibleAccent, deriveTokens, PAIRS } from "@/labs/composer/tokens";
import type { GlassResolution } from "@/labs/ui/optical-glass/OpticalGlass";
import { Segments } from "./controls";
import { ExportSheet, type Manifest } from "./ExportSheet";
import { Panel, type Check, type InspectorApi, type TabId } from "./Inspector";
import { HeadlineProbe, type Clipped } from "./HeadlineProbe";
import { Miniature } from "./Miniature";
import s from "./composer.module.css";

/* Ascervon Composer, experimental beta: one hero section composed from a
   fixed registry of Labs parts, previewed live at real device widths,
   shared as a link and exported as a React file. Not a website builder. */

const DEVICES = [
  { v: "desktop", label: "Desktop", w: 1280, h: 800 },
  { v: "tablet", label: "Tablet", w: 834, h: 1112 },
  { v: "phone", label: "Phone", w: 390, h: 844 },
] as const;
type DeviceId = (typeof DEVICES)[number]["v"];
type View = DeviceId | "all";

const TABS: { id: TabId; label: string }[] = [...SLOTS.map((x) => ({ id: x.id as TabId, label: x.label })), { id: "tokens", label: "Colour and type" }];
const SLOT_OF: Record<string, SlotId> = { section: "background", navigation: "navigation", headline: "headline", glass: "glass" };

type History = { past: Composition[]; doc: Composition; future: Composition[] };

export function Composer({ manifest }: { manifest: Manifest }) {
  const [hist, setHist] = useState<History>({ past: [], doc: DEFAULT_COMPOSITION, future: [] });
  const doc = hist.doc;
  const [view, setView] = useState<View>("desktop");
  const [zoom, setZoom] = useState<"fit" | "actual">("fit");
  const [tool, setTool] = useState<"select" | "interact">("select");
  const [tab, setTab] = useState<TabId>("background");
  const [stillChoice, setStill] = useState(false);
  const [guides, setGuides] = useState(false);
  const [replayKey, setReplay] = useState(0);
  const [fonts, setFonts] = useState<FontSource>("google");
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [glassTier, setGlassTier] = useState<GlassResolution["tier"] | null>(null);
  const [clipped, setClipped] = useState<Clipped>([]);
  const [area, setArea] = useState({ w: 900, h: 640, measured: false });
  const [shareUrl, setShareUrl] = useState("");
  const loaded = useRef(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDialogElement>(null);
  const presentRef = useRef<HTMLDialogElement>(null);
  const [presenting, setPresenting] = useState(false);
  const memory = useRef(new Map<string, Props>());
  const replayTimer = useRef(0);
  const coalesce = useRef({ key: "", t: 0 });
  const reduced = usePrefersReducedMotion();
  const still = stillChoice || reduced;
  const tabsId = useId();

  const announce = useCallback((m: string) => {
    // Re-announce identical messages: clear first, then set on the next frame.
    setStatus("");
    requestAnimationFrame(() => setStatus(m));
  }, []);

  /* ------------------------------------------------------------ history */

  /** Every change goes through here. Changes with the same key in quick succession (a slider drag, typing) are one undo step. */
  const commit = useCallback((next: Composition | ((d: Composition) => Composition), key: string) => {
    const now = performance.now();
    const merge = key !== "" && coalesce.current.key === key && now - coalesce.current.t < 900;
    coalesce.current = { key, t: now };
    setHist((h) => {
      const d = typeof next === "function" ? next(h.doc) : next;
      if (sameComposition(d, h.doc)) return h;
      return { past: merge ? h.past : [...h.past, h.doc].slice(-80), doc: d, future: [] };
    });
  }, []);

  /* ------------------------------------------------------------- the URL */

  // Read the shared composition once after hydration. The URL is untrusted: schema.ts rebuilds it.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const { doc: shared, notes } = decodeComposition(q.get("c"));
    const v = q.get("view");
    loaded.current = true;
    /* eslint-disable react-hooks/set-state-in-effect -- adopting the URL once after hydration */
    setHist({ past: [], doc: shared, future: [] });
    if (v === "all" || DEVICES.some((d) => d.v === v)) setView(v as View);
    // On a phone, open on the phone width: a desktop frame would be a thumbnail.
    else if (window.matchMedia("(max-width: 600px)").matches) setView("phone");
    if (notes.length) {
      setNotice(notes.join(" "));
      setStatus(notes.join(" "));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const query = useCallback((d: Composition, v: View) => {
    const q = new URLSearchParams();
    if (!sameComposition(d, DEFAULT_COMPOSITION)) q.set("c", encodeComposition(d));
    if (v !== "desktop") q.set("view", v);
    const qs = q.toString();
    return qs ? `?${qs}` : "";
  }, []);

  // Write the URL once input settles (Safari limits replaceState calls).
  useEffect(() => {
    if (!loaded.current) return;
    const t = window.setTimeout(() => {
      const search = query(doc, view);
      if (search !== window.location.search) window.history.replaceState(window.history.state, "", `${window.location.pathname}${search}${window.location.hash}`);
      setShareUrl(`${window.location.origin}${window.location.pathname}${search}`);
    }, 400);
    return () => window.clearTimeout(t);
  }, [doc, view, query]);

  /* ------------------------------------------------------------ geometry */

  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const read = () => {
      const cs = getComputedStyle(el);
      const px = (v: string) => parseFloat(v) || 0;
      setArea({ w: el.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight), h: el.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom), measured: true });
    };
    const ro = new ResizeObserver(read);
    ro.observe(el);
    read();
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(replayTimer.current), []);

  /* ---------------------------------------------------------- transitions */

  /** Discrete changes move through a view transition, where the browser has one and motion is welcome. The parts are named only while it runs. */
  const transition = useCallback(
    (apply: () => void) => {
      const d = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
      if (still || typeof d.startViewTransition !== "function") return apply();
      const frame = frameRef.current;
      frame?.setAttribute("data-vt", "");
      try {
        d.startViewTransition(() => flushSync(apply)).finished.finally(() => frame?.removeAttribute("data-vt"));
      } catch {
        frame?.removeAttribute("data-vt");
        apply();
      }
    },
    [still],
  );

  /* ------------------------------------------------------------- changes */

  const choosePart = (slot: SlotId, type: string) => {
    const def = findPart(slot, type);
    if (!def || doc.parts[slot].type === type) return;
    memory.current.set(`${slot}:${doc.parts[slot].type}`, doc.parts[slot].props);
    const props = memory.current.get(`${slot}:${type}`) ?? defaultProps(def);
    const r = resolve({ ...doc, parts: { ...doc.parts, [slot]: { type, props } } }, slot);
    transition(() => commit(r.doc, ""));
    announce([`${SLOTS.find((x) => x.id === slot)?.label}: ${def.label}.`, ...r.notes].join(" "));
  };

  const setProp = (slot: SlotId, key: string, raw: PropValue) => {
    const spec = findPart(slot, doc.parts[slot].type)?.props[key];
    if (!spec) return;
    const value = coerceProp(spec, raw);
    const apply = () => commit((d) => ({ ...d, parts: { ...d.parts, [slot]: { ...d.parts[slot], props: { ...d.parts[slot].props, [key]: value } } } }), `${slot}.${key}`);
    // Changes that move things (headline size and case, the button) animate; colour and texture simply change.
    if (key === "size" || key === "case" || key === "button") transition(apply);
    else apply();
    // Start settings are only visible in motion: replay once the slider settles.
    if (slot === "headline" && (key.startsWith("from") || key === "toWidth" || key === "toWeight") && doc.parts.headline.props.motion === "enter") {
      window.clearTimeout(replayTimer.current);
      replayTimer.current = window.setTimeout(() => setReplay((n) => n + 1), 450);
    }
  };

  const setProps = (slot: SlotId, patch: Props, label: string) => {
    const def = findPart(slot, doc.parts[slot].type);
    if (!def) return;
    const clean = Object.fromEntries(Object.entries(patch).filter(([k]) => def.props[k]).map(([k, v]) => [k, coerceProp(def.props[k], v)]));
    transition(() => commit((d) => ({ ...d, parts: { ...d.parts, [slot]: { ...d.parts[slot], props: { ...d.parts[slot].props, ...clean } } } }), ""));
    announce(label);
  };

  const setTokens = (patch: Partial<Composition["tokens"]>, key: string) => {
    commit((d) => ({ ...d, tokens: { ...d.tokens, ...patch } }), `tokens.${key}`);
  };

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    memory.current.clear();
    transition(() => commit(p.doc, ""));
    announce(`Composition: ${p.label}. Undo returns to the previous one.`);
  };

  const undo = useCallback(() => {
    coalesce.current = { key: "", t: 0 };
    transition(() => setHist((h) => (h.past.length ? { past: h.past.slice(0, -1), doc: h.past[h.past.length - 1], future: [h.doc, ...h.future] } : h)));
    announce("Undone.");
  }, [transition, announce]);

  const redo = useCallback(() => {
    coalesce.current = { key: "", t: 0 };
    transition(() => setHist((h) => (h.future.length ? { past: [...h.past, h.doc], doc: h.future[0], future: h.future.slice(1) } : h)));
    announce("Redone.");
  }, [transition, announce]);

  const reset = () => {
    memory.current.clear();
    transition(() => {
      commit(DEFAULT_COMPOSITION, "");
      setView(window.matchMedia("(max-width: 600px)").matches ? "phone" : "desktop");
      setZoom("fit");
      setFonts("google");
      setStill(false);
      setGuides(false);
    });
    setNotice(null);
    announce("Reset to the starting composition and view. Undo brings your composition back.");
  };

  // Undo and redo from the keyboard, except while typing in a field (which keeps its own undo).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (document.querySelector("dialog[open]")) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  /* -------------------------------------------------------------- output */

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      announce(done);
    } catch {
      announce("The clipboard is not available here. Select the text and copy it.");
    }
  };

  const download = (source: string) => {
    const url = URL.createObjectURL(new Blob([source], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = EXPORT_FILE;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    announce(`Saved ${EXPORT_FILE}.`);
  };

  const openExport = () => {
    setShareUrl(`${window.location.origin}${window.location.pathname}${query(doc, view)}`);
    exportRef.current?.showModal();
  };

  const openPresent = () => {
    setPresenting(true);
    presentRef.current?.showModal();
  };

  /* -------------------------------------------------------------- canvas */

  // Select: a click on a part selects its slot. Interact: the parts work, but links stay put.
  const onFrameClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Keyboard activation (detail 0) always reaches the part, so the menu stays keyboard-operable in either mode.
    if (tool === "select" && e.detail > 0) {
      e.preventDefault();
      e.stopPropagation();
      const slot = SLOT_OF[target.closest("[data-slot]")?.getAttribute("data-slot") ?? "section"] ?? "background";
      setTab(slot);
      announce(`Selected ${TABS.find((t) => t.id === slot)?.label}.`);
      // Phones and tablets: the inspector sits below the pinned preview; bring the chosen panel up.
      if (window.matchMedia("(max-width: 1023px)").matches) requestAnimationFrame(() => document.getElementById(`${tabsId}-panel`)?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" }));
      return;
    }
    const a = target.closest("a[href]");
    if (!a) return;
    e.preventDefault();
    announce(`Links in the preview stay put. In your page this one goes to ${a.getAttribute("href")}.`);
  };

  const holdLinks = (e: MouseEvent<HTMLElement>) => {
    const a = (e.target as HTMLElement).closest("a[href]");
    if (!a) return;
    e.preventDefault();
    announce(`Links in the preview stay put. In your page this one goes to ${a.getAttribute("href")}.`);
  };

  const devices: (typeof DEVICES)[number][] = view === "all" ? [...DEVICES] : DEVICES.filter((d) => d.v === view);
  const gap = 40;
  const labelH = 30;
  const totalW = devices.reduce((n, d) => n + d.w, 0) + gap * (devices.length - 1);
  const totalH = Math.max(...devices.map((d) => d.h));
  const fit = Math.min(1, Math.max(0.08, (area.w - gap * (devices.length - 1) - 2) / (totalW - gap * (devices.length - 1))), Math.max(0.08, (area.h - labelH - 2) / totalH));
  const k = zoom === "actual" ? 1 : fit;

  // Checks, written from the derived tokens and the parts actually mounted.
  const ground = groundOf(doc);
  const tokens = deriveTokens(doc.tokens.pair, doc.tokens.accent, doc.tokens.width, ground);
  const g = finalProps("glass", doc.parts.glass);
  const bgType = doc.parts.background.type;
  const texture = bgType !== "caustic" ? String(doc.parts.background.props.texture) : "caustic";
  const fixedAccent = doc.parts.glass.type === "optical" && g.button ? accessibleAccent(doc.tokens.pair, doc.tokens.accent) : null;
  const fixAccent = () => {
    if (!fixedAccent) return;
    commit((d) => ({ ...d, tokens: { ...d.tokens, accent: fixedAccent } }), "");
    announce(`Accent changed to ${fixedAccent.toUpperCase()}: the button label now reaches 4.5:1. Undo restores your colour.`);
  };
  // One step smaller, then narrower: the stylesheet already caps the size for long words, so this is rarely needed.
  const fitHeadline = () => {
    const p = doc.parts.headline.props;
    const patch: Props = p.size === "xl" ? { size: "l" } : p.size === "l" ? { size: "m" } : { toWidth: Math.max(62, Number(p.toWidth) - 15), tracking: Math.max(-0.06, Number(p.tracking) - 0.01) };
    setProps("headline", patch, "Headline set smaller to fit its column. Undo restores it.");
  };
  const runFix = (id: "accent" | "fit") => (id === "accent" ? fixAccent() : fitHeadline());
  const checks: Check[] = [
    { ok: tokens.ratios.ink >= 7, text: `Ink on ground ${tokens.ratios.ink.toFixed(1)}:1` },
    { ok: tokens.ratios.ink2 >= 4.5, text: `Secondary ink ${tokens.ratios.ink2.toFixed(1)}:1` },
  ];
  if (doc.parts.glass.type === "optical" && g.button)
    checks.push(
      tokens.ratios.onAccent >= 4.5
        ? { ok: true, text: `Button label on accent ${tokens.ratios.onAccent.toFixed(1)}:1` }
        : {
            ok: false,
            text: `Button label on accent ${tokens.ratios.onAccent.toFixed(1)}:1, below 4.5:1.`,
            action: fixedAccent ? { label: `Use the nearest accessible accent, ${fixedAccent.toUpperCase()}`, id: "accent" } : undefined,
          },
    );
  if (doc.parts.glass.type === "optical") {
    if (texture === "none" && doc.parts.layout.type !== "overlap")
      checks.push({ ok: false, tone: "note", text: "The glass sits on a plain ground, so there is nothing behind it to bend. Add a texture, the caustic field or the Overlap layout." });
    if (glassTier === "refract") checks.push({ ok: true, text: "This browser draws the glass with refraction." });
    else if (glassTier === "frost") checks.push({ ok: true, tone: "note", text: "This browser draws the glass frosted. Refraction draws in Chromium-based browsers; the text contrast floor holds in every tier." });
    else if (glassTier === "solid") checks.push({ ok: true, tone: "note", text: "The glass is drawn solid here (reduced transparency, more contrast or forced colours)." });
  }
  checks.push(bgType === "caustic" ? { ok: true, text: "One GPU part: paused off screen, one still frame under reduced motion" } : { ok: true, text: "No GPU parts: the background is CSS" });
  if (clipped.length) {
    const where = clipped.map((c) => c.device);
    const words = [...new Set(clipped.flatMap((c) => c.words))];
    checks.push({
      ok: false,
      text: `The headline is cut off at ${where.length > 1 ? `${where.slice(0, -1).join(", ")} and ${where[where.length - 1]}` : where[0]} width: "${words[0]}" is wider than its column.`,
      action: { label: "Fit the headline", id: "fit" },
    });
  }

  const preset = PRESETS.find((p) => sameComposition(p.doc, doc))?.id ?? null;
  const partLine = (id: TabId) => {
    if (id === "tokens") return `${PAIRS.find((p) => p.id === doc.tokens.pair)?.label}, ${doc.tokens.face === "newsreader" ? "Newsreader" : "Archivo"}`;
    const def = findPart(id, doc.parts[id].type);
    if (id === "background" && bgType !== "caustic" && texture !== "none") return `${def?.label}, ${texture}`;
    return def?.label ?? "";
  };

  const tabKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    // Move from the tab that has focus (normally the selected one).
    const focused = TABS.findIndex((t) => document.activeElement?.id === `${tabsId}-tab-${t.id}`);
    const i = focused >= 0 ? focused : TABS.findIndex((t) => t.id === tab);
    const n = rovingIndex(e.key, i, TABS.length, "both");
    if (n < 0) return;
    e.preventDefault();
    setTab(TABS[n].id);
    document.getElementById(`${tabsId}-tab-${TABS[n].id}`)?.focus();
  };

  const api: InspectorApi = { doc, tokens, still, choosePart, setProp, setProps, setTokens, replay: () => setReplay((n) => n + 1), fixedAccent, fixAccent };
  const brand = String(finalProps("navigation", doc.parts.navigation).brand ?? "Harrowfield");
  const onGlass = useCallback((r: GlassResolution) => setGlassTier(r.tier), []);
  const hero = useMemo(() => ({ doc, still: stillChoice, replayKey, fonts }), [doc, stillChoice, replayKey, fonts]);

  return (
    // The page wraps this in its main element, with where the playground belongs in Labs after it.
    <div className={s.main}>
      <style>{VT_CSS}</style>

      {/* ------------------------------------------------ title */}
      <header className={s.head}>
        <p className={s.badges}>
          <span className={s.beta}>Experimental beta</span>
          <span>
            v{COMPOSER_VERSION} · format v{FORMAT_VERSION}
          </span>
        </p>
        <h1 className={s.title}>Composer</h1>
        <p className={s.lede}>Arrange one hero section from four Labs components, see it at real device widths, and take it away as a React file.</p>
        <details className={s.about}>
          <summary>What it is not</summary>
          <ul>
            <li>Not a website builder: one section, five slots, no pages, no free placement.</li>
            <li>No custom code, CSS or markup. Every choice comes from a fixed registry, and links are read by a strict parser.</li>
            <li>Refraction draws only in Chromium-based browsers; Firefox and Safari show frosted glass.</li>
            <li>The navigation holds fixed example data. Brands shown are fictional.</li>
            <li>It cannot yet start from a brand kit&apos;s colours; that is planned for the next version.</li>
            <li>Nothing is saved except the link you copy. The export was verified with Next.js 16.5 and React 19.3 in a fresh app; other versions are untested.</li>
          </ul>
        </details>
      </header>

      {/* ------------------------------------------------ canvas */}
      <div className={s.canvas}>
        <div className={s.toolbar} role="group" aria-label="Canvas tools">
          <Segments
            label="Device"
            options={[...DEVICES.map((d) => ({ v: d.v as View, label: d.label, note: String(d.w) })), { v: "all" as View, label: "All three", note: "side by side" }]}
            value={view}
            onChange={(v) => transition(() => setView(v))}
          />
          <Segments
            label="Zoom"
            options={[
              { v: "fit", label: "Fit" },
              { v: "actual", label: "1:1" },
            ]}
            value={zoom}
            onChange={setZoom}
          />
          <Segments
            label="Pointer"
            options={[
              { v: "select", label: "Select" },
              { v: "interact", label: "Interact" },
            ]}
            value={tool}
            onChange={(v) => {
              setTool(v);
              announce(v === "select" ? "Select: click a part in the preview to edit it." : "Interact: the parts in the preview respond as they would on your page.");
            }}
          />
          <div className={s.history} role="group" aria-label="History">
            <button type="button" className={s.tool} onClick={undo} disabled={!hist.past.length} aria-keyshortcuts="Control+Z Meta+Z">
              Undo
            </button>
            <button type="button" className={s.tool} onClick={redo} disabled={!hist.future.length} aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y">
              Redo
            </button>
            <button type="button" className={s.tool} onClick={reset}>
              Reset
            </button>
          </div>
          <div className={s.toggles}>
            <label className={s.toggle}>
              <input type="checkbox" checked={guides} onChange={(e) => setGuides(e.target.checked)} />
              <span>Guides</span>
            </label>
            <label className={s.toggle}>
              <input type="checkbox" checked={still} disabled={reduced} onChange={(e) => setStill(e.target.checked)} />
              <span>{reduced ? "Still (system setting)" : "Still"}</span>
            </label>
          </div>
        </div>

        {notice ? (
          <div className={s.notice} role="note">
            <p>{notice}</p>
            <button type="button" className={s.tool} onClick={() => setNotice(null)}>
              Dismiss
            </button>
          </div>
        ) : null}

        <div ref={areaRef} className={s.area} data-zoom={zoom} data-tool={tool}>
          <div className={s.board} style={{ gap: gap * k }} data-measured={area.measured ? "" : undefined}>
            {devices.map((d, i) => {
              const primary = i === 0;
              const live = view !== "all" || d.v === "desktop";
              return (
                <figure key={d.v} className={s.artboard} data-device={d.v}>
                  <figcaption className={s.artLabel}>
                    <span>{d.label}</span>
                    <span>
                      {d.w} × {d.h}
                    </span>
                    <span>scale {k.toFixed(2)}</span>
                  </figcaption>
                  <div className={s.box} data-device={d.v} style={{ width: d.w * k, height: d.h * k }}>
                    {/* Clicks are intercepted only to select parts or keep links from navigating; every control inside stays keyboard-operable. */}
                    <div
                      ref={primary ? frameRef : undefined}
                      className={s.frame}
                      data-device={d.v}
                      data-guides={guides ? "" : undefined}
                      data-tool={tool}
                      data-selected={tab}
                      style={{ width: d.w, height: d.h, transform: `scale(${k})`, "--k": k } as CSSProperties}
                      onClickCapture={onFrameClick}
                      inert={!live}
                      aria-label={live ? `Preview at ${d.label.toLowerCase()} width, ${d.w} by ${d.h}` : undefined}
                      role={live ? "region" : undefined}
                    >
                      <Hero {...hero} minHeight={`${d.h}px`} navLabel={`Composed preview, ${d.label.toLowerCase()}`} onGlassResolve={live ? onGlass : undefined} />
                      {guides ? (
                        <span className={s.guideLabel} aria-hidden="true">
                          background · layout · tokens
                        </span>
                      ) : null}
                    </div>
                  </div>
                </figure>
              );
            })}
          </div>
        </div>
        <HeadlineProbe doc={doc} fonts={fonts} onMeasure={setClipped} />
        <p className={s.caption}>
          Example data: {brand} is fictional. {tool === "select" ? "Click a part to edit it; switch to Interact to try the menu." : "Links in the preview do not navigate."}
        </p>
      </div>

      {/* ------------------------------------------------ choices */}

      <div className={s.railBody}>
        <div className={s.presets}>
          <Segments
            label="Start from a composition"
            variant="list"
            options={PRESETS.map((p) => ({ v: p.id, label: p.label, note: p.note, icon: <Miniature doc={p.doc} className={s.mini} /> }))}
            value={preset}
            onChange={applyPreset}
            manual
          />
        </div>

        <div className={s.structure}>
          <span id={`${tabsId}-structure`} className={s.label}>
            Structure
          </span>
          <div role="tablist" aria-labelledby={`${tabsId}-structure`} className={s.tablist} onKeyDown={tabKeys}>
            {TABS.map((t, i) => (
              <button
                key={t.id}
                id={`${tabsId}-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                aria-controls={`${tabsId}-panel`}
                tabIndex={tab === t.id ? 0 : -1}
                className={s.tab}
                onClick={() => setTab(t.id)}
              >
                <span className={s.tabNo} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={s.tabName}>{t.label}</span>
                <span className={s.tabPart}>{partLine(t.id)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------ inspector */}
      <aside className={s.inspector} aria-label="Inspector">
        <div className={s.actionsBar}>
          <button type="button" className={s.secondary} onClick={openPresent}>
            Full screen
          </button>
          <button type="button" className={s.primary} onClick={openExport} aria-haspopup="dialog">
            Export
          </button>
        </div>
        <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-tab-${tab}`} className={s.tabpanel}>
          <h2 className={s.panelTitle}>
            {TABS.find((t) => t.id === tab)?.label}
            <span>{partLine(tab)}</span>
          </h2>
          <Panel tab={tab} api={api} />
        </div>
        <section className={s.checksBox} aria-labelledby={`${tabsId}-checks`}>
          <h2 id={`${tabsId}-checks`} className={s.h2}>
            Checks
          </h2>
          <ul className={s.checks}>
            {checks.map((c) => (
              <li key={c.text} data-ok={c.ok ? "" : undefined} data-tone={c.tone}>
                <span className={s.mark} aria-hidden="true">
                  {c.ok ? "✓" : c.tone === "note" ? "i" : "!"}
                </span>
                {c.ok ? "" : <span className={s.sr}>{c.tone === "note" ? "Note: " : "Warning: "}</span>}
                <span>
                  {c.text}
                  {c.action ? (
                    <button type="button" className={s.fix} onClick={() => runFix(c.action!.id)}>
                      {c.action.label}
                    </button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <p className={s.status} role="status">
          {status}
        </p>
      </aside>

      <ExportSheet
        ref={exportRef}
        doc={doc}
        fonts={fonts}
        setFonts={setFonts}
        manifest={manifest}
        shareUrl={shareUrl}
        copy={copy}
        download={download}
        status={status}
        warnings={checks.filter((c) => !c.ok && !c.tone)}
        runFix={runFix}
        onClose={() => announce("Export closed.")}
      />

      <dialog ref={presentRef} className={s.present} aria-label="Full-screen preview" onClose={() => setPresenting(false)}>
        <form method="dialog" className={s.presentBar}>
          <span>Full-screen preview at this window&apos;s width. Links do not navigate.</span>
          {/* The page behind is inert while this is open, so messages are announced from here. */}
          <span className={s.sr} role="status">
            {presenting ? status : ""}
          </span>
          <button type="submit" className={s.primary}>
            Close
          </button>
        </form>
        {/* Links inside are held, as on the canvas. */}
        <div className={s.presentBody} onClickCapture={holdLinks}>
          {presenting ? <Hero {...hero} minHeight="100svh" navLabel="Composed preview, full screen" /> : null}
        </div>
      </dialog>
    </div>
  );
}

/* View-transition timing for layout changes. Static text, rendered as React text. */
const VT_CSS = `::view-transition-group(ac-frame),::view-transition-group(ac-copy),::view-transition-group(ac-glass),::view-transition-group(ac-nav){animation-duration:560ms;animation-timing-function:cubic-bezier(0.2,0.8,0.2,1)}::view-transition-old(root),::view-transition-new(root){animation-duration:220ms}`;

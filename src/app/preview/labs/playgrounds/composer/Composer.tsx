"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { rovingIndex, usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { exportSource, EXPORT_FILE, installCommands } from "@/labs/composer/export";
import { Hero } from "@/labs/composer/Hero";
import { defaultProps, findPart, partsFor, SLOTS, type PropValue, type Props, type SlotId } from "@/labs/composer/registry";
import {
  clampNumber,
  coerceAccent,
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
  sideEffect,
  TOKEN_SPECS,
  type Composition,
} from "@/labs/composer/schema";
import { ACCENTS, deriveTokens, PAIRS, type PairId } from "@/labs/composer/tokens";
import { PropControl, Range, Segments } from "./controls";
import s from "./composer.module.css";

/* Ascervon Composer, proof of concept: one hero section composed from
   registry parts, previewed live at three device widths, shared as a link
   and exported as a React file. */

const DEVICES = [
  { v: "desktop", label: "Desktop", w: 1280, h: 800 },
  { v: "tablet", label: "Tablet", w: 834, h: 1112 },
  { v: "phone", label: "Phone", w: 390, h: 844 },
] as const;
type Device = (typeof DEVICES)[number]["v"];

const TABS = [...SLOTS.map((x) => ({ id: x.id as string, label: x.label })), { id: "tokens", label: "Tokens" }];
type TabId = SlotId | "tokens";

const GROUP_TITLE: Record<string, string> = { caustic: "Light", "width-axis": "Axes", optical: "Optics" };

function LayoutIcon({ type }: { type: string }) {
  const blocks: Record<string, [number, number, number, number][]> = {
    left: [
      [6, 22, 26, 5],
      [6, 29, 18, 5],
      [6, 37, 14, 6],
    ],
    centre: [
      [11, 14, 26, 5],
      [15, 21, 18, 5],
      [17, 29, 14, 6],
    ],
    split: [
      [6, 22, 22, 5],
      [6, 29, 16, 5],
      [31, 24, 11, 14],
    ],
  };
  return (
    <svg className={s.icon} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="46" height="46" fill="none" stroke="currentColor" strokeOpacity="0.4" />
      <line x1="1" y1="9" x2="47" y2="9" stroke="currentColor" strokeOpacity="0.4" />
      {(blocks[type] ?? []).map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill="currentColor" fillOpacity={i === 2 && type === "split" ? 0.35 : 0.9} />
      ))}
    </svg>
  );
}

const Swatch = ({ colours }: { colours: string[] }) => (
  <span className={s.swatch} aria-hidden="true">
    {colours.map((c) => (
      <span key={c} style={{ background: c }} />
    ))}
  </span>
);

export function Composer() {
  const [doc, setDoc] = useState<Composition>(DEFAULT_COMPOSITION);
  const [device, setDevice] = useState<Device>("desktop");
  const [tab, setTab] = useState<TabId>("background");
  const [stillChoice, setStill] = useState(false);
  const [showSlots, setShowSlots] = useState(false);
  const [replay, setReplay] = useState(0);
  const [status, setStatus] = useState("");
  const [area, setArea] = useState({ w: 1000, h: 700, narrow: false, measured: false });
  const loaded = useRef(false);
  const areaRef = useRef<HTMLElement>(null);
  const memory = useRef(new Map<string, Props>());
  const replayTimer = useRef(0);
  const reduced = usePrefersReducedMotion();
  const still = stillChoice || reduced;
  const tabsId = useId();
  const colourId = useId();

  const announce = useCallback((m: string) => {
    // Re-announce identical messages: clear first, then set on the next frame.
    setStatus("");
    requestAnimationFrame(() => setStatus(m));
  }, []);

  // Read the shared composition once after hydration. The URL is untrusted: schema.ts rebuilds it.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const { doc: shared, notes } = decodeComposition(q.get("c"));
    const view = q.get("view");
    loaded.current = true;
    /* eslint-disable react-hooks/set-state-in-effect -- adopting the URL once after hydration */
    setDoc(shared);
    if (DEVICES.some((d) => d.v === view)) setDevice(view as Device);
    // On a phone, open on the phone width: a desktop frame would be a thumbnail.
    else if (window.matchMedia("(max-width: 600px)").matches) setDevice("phone");
    if (notes.length) setStatus(notes.join(" "));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const query = useCallback(
    (d: Composition, v: Device) => {
      const q = new URLSearchParams();
      if (!sameComposition(d, DEFAULT_COMPOSITION)) q.set("c", encodeComposition(d));
      if (v !== "desktop") q.set("view", v);
      const qs = q.toString();
      return qs ? `?${qs}` : "";
    },
    [],
  );

  // Write the URL once input settles (Safari limits replaceState calls).
  useEffect(() => {
    if (!loaded.current) return;
    const t = window.setTimeout(() => {
      const search = query(doc, device);
      if (search !== window.location.search) window.history.replaceState(window.history.state, "", `${window.location.pathname}${search}${window.location.hash}`);
    }, 400);
    return () => window.clearTimeout(t);
  }, [doc, device, query]);

  // Measure the space for the stage.
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const mq = window.matchMedia("(max-width: 900px)");
    const read = () => {
      const cs = getComputedStyle(el);
      const px = (v: string) => parseFloat(v) || 0;
      const narrow = mq.matches;
      setArea({
        w: el.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight),
        // Narrow screens: the preview stays pinned above the controls, so it may take a little under half the screen.
        h: narrow ? Math.round(window.innerHeight * 0.4) : el.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom),
        narrow,
        measured: true,
      });
    };
    const ro = new ResizeObserver(read);
    ro.observe(el);
    mq.addEventListener("change", read);
    window.addEventListener("resize", read);
    read();
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(replayTimer.current), []);

  /** Discrete changes animate through a view transition, where the browser has one and motion is welcome. */
  const transition = useCallback(
    (apply: () => void) => {
      const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (still || typeof d.startViewTransition !== "function") return apply();
      d.startViewTransition(() => flushSync(apply));
    },
    [still],
  );

  const choosePart = (slot: SlotId, type: string) => {
    const def = findPart(slot, type);
    if (!def || doc.parts[slot].type === type) return;
    memory.current.set(`${slot}:${doc.parts[slot].type}`, doc.parts[slot].props);
    const props = memory.current.get(`${slot}:${type}`) ?? defaultProps(def);
    const r = resolve({ ...doc, parts: { ...doc.parts, [slot]: { type, props } } }, slot);
    transition(() => setDoc(r.doc));
    announce([`${SLOTS.find((x) => x.id === slot)?.label}: ${def.label}.`, ...r.notes].join(" "));
  };

  const setProp = (slot: SlotId, key: string, raw: PropValue) => {
    const spec = findPart(slot, doc.parts[slot].type)?.props[key];
    if (!spec) return;
    const value = coerceProp(spec, raw);
    setDoc((d) => ({ ...d, parts: { ...d.parts, [slot]: { ...d.parts[slot], props: { ...d.parts[slot].props, [key]: value } } } }));
    // Start settings are only visible in motion: replay once the slider settles.
    if (slot === "headline" && (key.startsWith("from") || key === "toWidth" || key === "toWeight") && doc.parts.headline.props.motion === "enter") {
      window.clearTimeout(replayTimer.current);
      replayTimer.current = window.setTimeout(() => setReplay((n) => n + 1), 450);
    }
  };

  const setTokens = (patch: Partial<Composition["tokens"]>) => setDoc((d) => ({ ...d, tokens: { ...d.tokens, ...patch } }));

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    memory.current.clear();
    transition(() => setDoc(p.doc));
    announce(`Started from ${p.label}.`);
  };

  const reset = () => {
    memory.current.clear();
    transition(() => {
      setDoc(DEFAULT_COMPOSITION);
      setDevice("desktop");
    });
    announce("Reset to the default composition.");
  };

  const chooseDevice = (v: Device) => transition(() => setDevice(v));

  // Derived output.
  const source = useMemo(() => exportSource(doc), [doc]);
  const install = useMemo(() => installCommands(doc), [doc]);
  const ground = groundOf(doc);
  const tokens = deriveTokens(doc.tokens.pair, doc.tokens.accent, doc.tokens.width, ground);
  const preset = PRESETS.find((p) => sameComposition(p.doc, doc))?.id ?? null;

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      announce(done);
    } catch {
      announce("The clipboard is not available here. The source is below: select it and copy.");
    }
  };

  const shareLink = () => `${window.location.origin}${window.location.pathname}${query(doc, device)}`;

  const download = () => {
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

  // Links inside the preview would leave the page; the export keeps them.
  const holdLinks = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest("a[href]");
    if (!a) return;
    e.preventDefault();
    announce(`Links in the preview stay put. In your page this one goes to ${a.getAttribute("href")}.`);
  };

  // Stage geometry.
  const dev = DEVICES.find((d) => d.v === device)!;
  const k = Math.min(1, Math.max(0.1, (area.w - 2) / dev.w), Math.max(0.1, (area.h - 2) / dev.h));

  // Checks, written from the derived tokens and the parts actually mounted.
  const g = finalProps("glass", doc.parts.glass);
  const h = finalProps("headline", doc.parts.headline);
  const longest = Math.max(...String(h.text).split(/\s+/).map((w) => Array.from(w).length));
  const checks: { ok: boolean; text: string }[] = [
    { ok: tokens.ratios.ink >= 7, text: `Ink on ground ${tokens.ratios.ink.toFixed(1)}:1` },
    { ok: tokens.ratios.ink2 >= 4.5, text: `Secondary ink ${tokens.ratios.ink2.toFixed(1)}:1` },
  ];
  if (doc.parts.glass.type === "optical" && g.button)
    checks.push(
      tokens.ratios.onAccent >= 4.5
        ? { ok: true, text: `Button label on accent ${tokens.ratios.onAccent.toFixed(1)}:1` }
        : { ok: false, text: `Button label on accent ${tokens.ratios.onAccent.toFixed(1)}:1, below 4.5:1. Choose a lighter or darker accent.` },
    );
  if (doc.parts.background.type === "caustic") checks.push({ ok: true, text: "One GPU part: paused off screen, one still frame under reduced motion" });
  else checks.push({ ok: true, text: "No GPU parts: the background is CSS" });
  if (doc.parts.background.type === "caustic" && doc.parts.background.props.light === "accent")
    checks.push({ ok: true, text: "Caustic light uses the accent; check the headline over the brightest lines" });
  if (longest > 14) checks.push({ ok: false, text: `A ${longest}-letter word may overflow a phone at size ${String(h.size).toUpperCase()}` });

  const tabKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const n = rovingIndex(e.key, i, TABS.length, "horizontal");
    if (n < 0) return;
    e.preventDefault();
    setTab(TABS[n].id as TabId);
    document.getElementById(`${tabsId}-tab-${TABS[n].id}`)?.focus();
  };

  const slotPanel = (slot: SlotId) => {
    const current = doc.parts[slot];
    const def = findPart(slot, current.type)!;
    const options = partsFor(slot).map((p) => ({
      v: p.type,
      label: p.label,
      icon: slot === "layout" ? <LayoutIcon type={p.type} /> : undefined,
    }));
    const effects = partsFor(slot)
      .map((p) => (p.type !== current.type ? sideEffect(slot, p.type, doc) : null) && `${p.label}: ${sideEffect(slot, p.type, doc)!.toLowerCase()}.`)
      .filter(Boolean);
    const entries = Object.entries(def.props).filter(([key]) => !(slot === "glass" && (key === "label" || key === "href") && !current.props.button));
    const plain = entries.filter(([, sp]) => sp.kind !== "number");
    const numbers = entries.filter(([, sp]) => sp.kind === "number");
    return (
      <>
        <Segments
          label={slot === "layout" ? "Arrangement" : "Part"}
          options={options}
          value={current.type}
          columns={options.length > 3 ? 2 : options.length}
          onChange={(t) => choosePart(slot, t)}
          hint={
            <>
              {def.summary}
              {effects.length ? <span className={s.effect}> {effects.join(" ")}</span> : null}
            </>
          }
        />
        {def.component ? (
          <p className={s.source}>
            <span>Component</span>
            <a href={`/preview/labs/ui/${def.component.slug}`}>{def.component.slug}</a>
          </p>
        ) : null}
        {plain.map(([key, spec]) => (
          <PropControl key={`${current.type}-${key}`} spec={spec} value={current.props[key]} onChange={(v) => setProp(slot, key, v)} />
        ))}
        {numbers.length ? (
          <fieldset className={s.group}>
            <legend>{GROUP_TITLE[current.type] ?? "Settings"}</legend>
            {numbers.map(([key, spec]) => (
              <PropControl key={`${current.type}-${key}`} spec={spec} value={current.props[key]} onChange={(v) => setProp(slot, key, v)} />
            ))}
            {slot === "headline" ? (
              <button type="button" className={s.secondary} onClick={() => setReplay((n) => n + 1)} disabled={still || current.props.motion !== "enter"}>
                Replay entry
              </button>
            ) : null}
          </fieldset>
        ) : null}
      </>
    );
  };

  const tokenPanel = (
    <>
      <Segments
        label="Ink and paper"
        options={PAIRS.map((p) => ({ v: p.id, label: p.label, icon: <Swatch colours={[p.dark, p.light]} /> }))}
        value={doc.tokens.pair}
        columns={2}
        onChange={(v) => transition(() => setTokens({ pair: v as PairId }))}
        hint={`The ${ground === "dark" ? "dark" : "light"} colour is the ground, set by the background.`}
      />
      <Segments
        label="Accent"
        options={ACCENTS.map((a) => ({ v: a.hex, label: a.label, icon: <Swatch colours={[a.hex]} /> }))}
        value={ACCENTS.some((a) => a.hex === doc.tokens.accent) ? doc.tokens.accent : null}
        columns={2}
        onChange={(v) => setTokens({ accent: coerceAccent(v) })}
      />
      <div className={s.colour}>
        <label htmlFor={colourId}>Any accent</label>
        <input id={colourId} type="color" value={doc.tokens.accent} onChange={(e) => setTokens({ accent: coerceAccent(e.target.value) })} />
        <output htmlFor={colourId} className={s.value}>
          {doc.tokens.accent.toUpperCase()}
        </output>
      </div>
      <Range
        label={TOKEN_SPECS.width.label}
        min={TOKEN_SPECS.width.min}
        max={TOKEN_SPECS.width.max}
        step={TOKEN_SPECS.width.step}
        hint={TOKEN_SPECS.width.hint}
        value={doc.tokens.width}
        onChange={(n) => setTokens({ width: clampNumber(n, TOKEN_SPECS.width) })}
      />
      <dl className={s.derived}>
        <div>
          <dt>Ground</dt>
          <dd>
            <Swatch colours={[tokens.ground]} /> {tokens.ground}
          </dd>
        </div>
        <div>
          <dt>Ink</dt>
          <dd>
            <Swatch colours={[tokens.ink]} /> {tokens.ink}
          </dd>
        </div>
        <div>
          <dt>Secondary</dt>
          <dd>
            <Swatch colours={[tokens.ink2]} /> {tokens.ink2}
          </dd>
        </div>
        <div>
          <dt>On accent</dt>
          <dd>
            <Swatch colours={[tokens.onAccent]} /> {tokens.onAccent}
          </dd>
        </div>
      </dl>
    </>
  );

  const panelFor = (id: TabId): ReactNode => (id === "tokens" ? tokenPanel : slotPanel(id));

  return (
    <main id="main" className={s.main}>
      <div className={s.toolbar} role="group" aria-label="Preview settings">
        <Segments label="Device" options={DEVICES.map((d) => ({ v: d.v, label: d.label, note: String(d.w) }))} value={device} onChange={chooseDevice} />
        <p className={s.readout} aria-hidden="true">
          <span>
            {dev.w} × {dev.h}
          </span>
          <span>scale {k.toFixed(2)}</span>
        </p>
        <div className={s.toggles}>
          <label className={s.toggle}>
            <input type="checkbox" checked={still} disabled={reduced} onChange={(e) => setStill(e.target.checked)} />
            <span>{reduced ? "Still (your system asks for reduced motion)" : "Still (reduced motion)"}</span>
          </label>
          <label className={s.toggle}>
            <input type="checkbox" checked={showSlots} onChange={(e) => setShowSlots(e.target.checked)} />
            <span>Show slots</span>
          </label>
        </div>
      </div>
      <section ref={areaRef} className={s.area} aria-label={`Preview at ${dev.label.toLowerCase()} width, ${dev.w} by ${dev.h}`}>
        <div className={s.box} data-measured={area.measured ? "" : undefined} style={{ width: dev.w * k, height: dev.h * k }}>
          {/* Clicks are only intercepted to keep preview links from navigating; every control inside stays keyboard-operable. */}
          <div
            className={s.frame}
            data-device={device}
            data-slots={showSlots ? "" : undefined}
            style={{ width: dev.w, height: dev.h, transform: `scale(${k})` }}
            onClickCapture={holdLinks}
          >
            <Hero doc={doc} still={stillChoice} replayKey={replay} minHeight={`${dev.h}px`} navLabel="Composed preview" />
          </div>
        </div>
      </section>
      <p className={s.caption}>
        Example data: {String(finalProps("navigation", doc.parts.navigation).brand ?? "Northfold")} is a fictional studio. Links in the preview do not navigate.
      </p>

      <aside className={s.panel} aria-label="Composer controls">
        <header className={s.head}>
          <p className={s.meta}>
            <span>Playground P2</span>
            <span>Proof of concept</span>
            <span>v{COMPOSER_VERSION}</span>
            <span>Format v{FORMAT_VERSION}</span>
          </p>
          <h1 className={s.title}>Composer</h1>
          <p className={s.lede}>Compose one hero section from Ascervon parts. Every choice comes from a fixed registry and exports as a React file you can install and build.</p>
        </header>

        <Segments label="Start from" options={PRESETS.map((p) => ({ v: p.id, label: p.label }))} value={preset} onChange={applyPreset} />

        <div className={s.tabs}>
          <div role="tablist" aria-label="Parts and tokens" className={s.tablist} onKeyDown={tabKeys}>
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
                onClick={() => setTab(t.id as TabId)}
              >
                <span className={s.tabNo} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {t.label}
              </button>
            ))}
          </div>
          <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-tab-${tab}`} className={s.tabpanel}>
            {panelFor(tab)}
          </div>
        </div>

        <section className={s.exports} aria-labelledby={`${tabsId}-export`}>
          <h2 id={`${tabsId}-export`} className={s.h2}>
            Export
          </h2>
          <div className={s.actions}>
            <button type="button" className={s.primary} onClick={() => copy(source, "React source copied.")}>
              Copy React source
            </button>
            <button type="button" className={s.secondary} onClick={download}>
              Download .tsx
            </button>
            <button type="button" className={s.secondary} onClick={() => copy(shareLink(), "Share link copied.")}>
              Copy share link
            </button>
            <button type="button" className={s.secondary} onClick={reset}>
              Reset
            </button>
          </div>
          <p className={s.status} role="status">
            {status}
          </p>

          <div className={s.install}>
            <p>
              {install.slugs.length === 1 ? "One component" : `${install.slugs.length} components`} to install first. The file imports them from <code>@/components/ascervon/</code>, where
              the shadcn CLI puts them:
            </p>
            <pre tabIndex={0} aria-label="Install commands">
              <code>{install.remote.join("\n")}</code>
            </pre>
            <p className={s.note}>The registry address is planned and not yet published. Until then, download each item file and run <code>npx shadcn@latest add ./&lt;name&gt;.json</code>.</p>
          </div>

          <ul className={s.checks} aria-label="Checks">
            {checks.map((c) => (
              <li key={c.text} data-ok={c.ok ? "" : undefined}>
                <span className={s.mark} aria-hidden="true">
                  {c.ok ? "✓" : "!"}
                </span>
                {c.ok ? "" : <span className={s.sr}>Warning: </span>}
                {c.text}
              </li>
            ))}
          </ul>

          <details className={s.code}>
            <summary>
              {EXPORT_FILE} <span>{source.split("\n").length} lines</span>
            </summary>
            <pre tabIndex={0} aria-label={`${EXPORT_FILE} source`}>
              <code>{source}</code>
            </pre>
          </details>
        </section>
      </aside>
    </main>
  );
}

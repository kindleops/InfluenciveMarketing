"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { copyText, replaceQuery } from "../url-state";
import { useFullscreen } from "./fullscreen";
import { exampleFile, saveText, type ExampleSpec } from "./example-file";
import { PHONE_HEIGHT, PHONE_WIDTH, type StageState } from "./use-stage";
import s from "./stage.module.css";
import { labsFile } from "@/labs/static-path";

/* The shared preview stage for every Ascervon UI component page.
   - A labelled toolbar of real buttons: phone width and light environment
     are aria-pressed toggles, full screen is a toggle too, the controls panel
     is a disclosure. Arrow keys move along the toolbar (one Tab stop).
   - Full screen uses the Fullscreen API on the stage frame, or a fixed
     overlay where the API is missing or refused (iPhone Safari). Either way
     the rest of the page is inert while it lasts, Escape leaves, focus stays
     on the toggle, and a polite status says what happened.
   - Phone width narrows the stage itself (not an iframe), so components that
     answer their container (container queries) show their phone composition.
   - The light environment switches the stage's color-scheme and surface, so
     components that use light-dark() or theme tokens show their light side.
   - Reset restores the demo's and the stage's defaults and clears the URL.
   - Copy link copies the URL that holds the settings; Download writes a
     ready-to-paste .tsx file for the current settings, and links the
     registry item file for `npx shadcn add ./<slug>.json`.
   - On phones (640 px and narrower) the toolbar keeps the demo's own action,
     Controls and Full screen on one line and puts the rest under More (N8);
     the controls open as a bottom sheet over the page, so the stage stays
     in view while you change it; Phone width is not offered.
   - Phone width shows a 390 by 844 phone, scaled to fit the stage.
   The demo keeps its own controls and passes them in. */

export type PreviewStageProps = {
  stage: StageState;
  /** Accessible name of the preview region, e.g. "Optical glass, live preview". */
  label: string;
  slug: string;
  /** Exported component name, used for the downloaded file name. */
  component: string;
  /** The example file for the current settings. */
  example: () => ExampleSpec;
  /** The current settings as code, shown under the stage. */
  code: string;
  onReset: () => void;
  /** The share link. Defaults to the page URL. */
  link?: () => string;
  /** Offer the light environment (only where the component themes itself). */
  themes?: boolean;
  /** A sentence shown in phone width, when the phone view needs explaining. */
  phoneNote?: string;
  /** Extra toolbar buttons for this demo (Replay, Open, …). */
  actions?: ReactNode;
  controls?: ReactNode;
  /** Name for the controls panel. */
  controlsLabel?: string;
  /** Class for the canvas (the demo's composition). */
  canvasClassName?: string;
  /** Where the content sits on the canvas. */
  align?: "center" | "start" | "stretch";
  children: ReactNode;
};

/** A demo's own toolbar button (Replay, Open, …), styled like the stage's tools. */
export function StageAction({ children, onClick, disabled, pressed }: { children: ReactNode; onClick: () => void; disabled?: boolean; pressed?: boolean }) {
  return (
    <button type="button" data-stage-tool="" className={`${s.tool} ${s.action}`} onClick={onClick} disabled={disabled} aria-pressed={pressed}>
      {children}
    </button>
  );
}

/* Phones and narrow windows: the compact toolbar and the bottom sheet. */
const NARROW = "(max-width: 640px)";
const subscribeNarrow = (cb: () => void) => {
  const m = window.matchMedia(NARROW);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useNarrow = () =>
  useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW).matches,
    () => false,
  );

export function PreviewStage({
  stage,
  label,
  slug,
  component,
  example,
  code,
  onReset,
  link,
  themes = false,
  phoneNote,
  actions,
  controls,
  controlsLabel = "Controls",
  canvasClassName,
  align = "center",
  children,
}: PreviewStageProps) {
  const frame = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLParagraphElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const fsButton = useRef<HTMLButtonElement>(null);
  const controlsButton = useRef<HTMLButtonElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const secondary = useRef<HTMLSpanElement>(null);
  const narrow = useNarrow();
  // null: the default for the width (open beside the stage, closed on phones).
  const [panelChoice, setPanel] = useState<boolean | null>(null);
  const [moreChoice, setMore] = useState(false);
  const [said, setSaid] = useState("");
  const [width, setWidth] = useState<number | null>(null);
  const [fit, setFit] = useState(1);
  const [codeCopied, setCodeCopied] = useState("");
  const panelId = useId();
  const moreId = useId();
  const toolbarLabel = useId();
  const env = themes ? stage.env : "dark";
  const phone = stage.view === "phone";
  const panel = panelChoice ?? !narrow;
  // More exists on phones only.
  const more = moreChoice && narrow;
  const sheetOpen = narrow && panel && !!controls;
  const say = useCallback((text: string) => {
    // Clear first so the same sentence is announced again.
    setSaid("");
    window.setTimeout(() => setSaid(text), 30);
  }, []);

  const name = label.replace(/, live preview$/, "");
  const fs = useFullscreen({
    frame,
    toggle: fsButton,
    say,
    name,
    // A menu the visitor is in, inside the demo, closes first.
    escapeTaken: () => !!(canvas.current?.contains(document.activeElement) && canvas.current.querySelector('[aria-expanded="true"]')),
  });

  // The stage's real width, shown in the toolbar.
  useEffect(() => {
    const el = device.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentBoxSize?.[0]?.inlineSize ?? e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Phone width: a 390 by 844 phone, scaled down to fit the stage.
  useEffect(() => {
    const el = canvas.current;
    if (!phone || !el) return;
    const measure = () => {
      const cs = getComputedStyle(el);
      const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - (note.current ? note.current.offsetHeight + 14 : 0);
      setFit(Math.max(0.3, Math.min(1, w / PHONE_WIDTH, h / PHONE_HEIGHT)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [phone]);

  // One Tab stop for the toolbar: arrow keys, Home and End move along the
  // tools that are shown (the ones under More only while it is open).
  const tools = () => Array.from(bar.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? []).filter((el) => el.getClientRects().length > 0);
  const active = useRef(0);
  useLayoutEffect(() => {
    const list = tools();
    if (!list.length) return;
    if (active.current >= list.length) active.current = list.length - 1;
    list.forEach((el, i) => (el.tabIndex = i === active.current ? 0 : -1));
  });
  const onBarFocus = (e: FocusEvent<HTMLDivElement>) => {
    const list = tools();
    const i = list.indexOf(e.target as HTMLElement);
    if (i < 0) return;
    active.current = i;
    list.forEach((el, k) => (el.tabIndex = k === i ? 0 : -1));
  };
  const onBarKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && more) {
      e.preventDefault();
      setMore(false);
      moreButton.current?.focus();
      return;
    }
    const list = tools();
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    let n = -1;
    if (e.key === "ArrowRight" || (more && e.key === "ArrowDown")) n = (i + 1) % list.length;
    else if (e.key === "ArrowLeft" || (more && e.key === "ArrowUp")) n = (i - 1 + list.length) % list.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = list.length - 1;
    if (n < 0) return;
    e.preventDefault();
    list[n].focus();
  };

  // More: closes on a pointer outside it, and after a choice.
  useEffect(() => {
    if (!more) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (secondary.current?.contains(t) || moreButton.current?.contains(t)) return;
      setMore(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [more]);
  const afterChoice = (e: MouseEvent<HTMLSpanElement>) => {
    if (!more || !(e.target as Element).closest("button, a")) return;
    setMore(false);
    moreButton.current?.focus();
  };

  // The bottom sheet: the stage scrolls up under the header, focus goes in.
  const toggleControls = () => {
    const next = !panel;
    setPanel(next);
    if (next && narrow) {
      requestAnimationFrame(() => {
        canvas.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        sheet.current?.focus({ preventScroll: true });
      });
    }
  };
  const closeSheet = () => {
    setPanel(false);
    controlsButton.current?.focus({ preventScroll: true });
  };

  const resetAll = () => {
    // Clear this stage's and the demo's settings; the page mode puts itself back.
    replaceQuery(new URLSearchParams());
    stage.reset();
    onReset();
    say("Settings reset to the defaults. The link no longer carries any settings.");
  };
  const copyLink = async () => {
    const url = link ? link() : window.location.href;
    say((await copyText(url)) ? "Link to these settings copied." : "The clipboard is not available here. The address bar holds the same link.");
  };
  const download = () => {
    const file = `${component}Example.tsx`;
    const ok = saveText(file, exampleFile(example(), link ? link() : window.location.href), "text/plain");
    say(ok ? `Saved ${file}, an example with these settings.` : "This browser could not save the file. Copy the code under the stage instead.");
  };
  const copyCode = async () => {
    const ok = await copyText(code);
    setCodeCopied(ok ? "Copied" : "Clipboard unavailable: select the code and copy it");
    window.setTimeout(() => setCodeCopied(""), 2400);
  };

  const full = fs.full;
  return (
    <div className={s.wrap}>
      <div
        ref={frame}
        className={s.frame}
        data-mode={fs.mode}
        data-env={env}
        data-view={stage.view}
        data-panel={controls && panel ? "open" : "closed"}
        data-more={more ? "open" : "closed"}
        style={{ "--phone": `${PHONE_WIDTH}px`, "--phone-h": `${PHONE_HEIGHT}px`, "--fit": fit } as CSSProperties}
      >
        <div className={s.bar}>
          <p className={s.readout} id={toolbarLabel}>
            <span className={s.readoutName}>Preview</span>
            <span>{width ? `${width} px` : "…"}</span>
            <span>{env === "light" ? "Light" : "Dark"}</span>
            {phone ? <span>Phone, {PHONE_WIDTH} by {PHONE_HEIGHT}</span> : null}
            {full ? <span>Full screen</span> : null}
          </p>
          <div ref={bar} role="toolbar" aria-label="Preview tools" aria-describedby={toolbarLabel} className={s.tools} onKeyDown={onBarKeys} onFocus={onBarFocus}>
            {actions ? <span className={s.group}>{actions}</span> : null}
            <span className={s.group}>
              {controls ? (
                <button ref={controlsButton} type="button" data-stage-tool="" className={s.tool} aria-expanded={panel} aria-controls={panelId} onClick={toggleControls}>
                  {controlsLabel}
                </button>
              ) : null}
              <button ref={fsButton} type="button" data-stage-tool="" className={`${s.tool} ${s.fsTool}`} aria-pressed={full} onClick={fs.flip}>
                <svg viewBox="0 0 20 20" aria-hidden="true" className={s.toolIcon}>
                  {full ? <path d="M8 3v5H3M12 3v5h5M8 17v-5H3M12 17v-5h5" /> : <path d="M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5" />}
                </svg>
                <span className={s.toolLabel}>Full screen</span>
              </button>
              <button ref={moreButton} type="button" data-stage-tool="" className={`${s.tool} ${s.moreTool}`} aria-expanded={more} aria-controls={moreId} onClick={() => setMore((m) => !m)}>
                More
                <svg viewBox="0 0 12 12" aria-hidden="true" className={s.chev}>
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </button>
            </span>
            <span ref={secondary} id={moreId} className={s.secondary} onClick={afterChoice}>
              <span className={s.group}>
                <button type="button" data-stage-tool="" className={`${s.tool} ${s.phoneTool}`} aria-pressed={phone} onClick={() => stage.setView(phone ? "desktop" : "phone")}>
                  Phone width
                </button>
                {themes ? (
                  <button type="button" data-stage-tool="" className={s.tool} aria-pressed={env === "light"} onClick={() => stage.setEnv(env === "light" ? "dark" : "light")}>
                    Light
                  </button>
                ) : null}
              </span>
              <span className={s.group}>
                <button type="button" data-stage-tool="" className={s.tool} onClick={resetAll}>
                  Reset
                </button>
                <button type="button" data-stage-tool="" className={s.tool} onClick={copyLink}>
                  Copy link
                </button>
                <button type="button" data-stage-tool="" className={s.tool} onClick={download}>
                  Download .tsx
                </button>
                <a data-stage-tool="" className={s.tool} href={labsFile(`r/${slug}.json`)} download={`${slug}.json`}>
                  Item .json
                </a>
              </span>
            </span>
          </div>
        </div>

        <div className={s.body}>
          <div ref={canvas} className={s.canvas} role="region" aria-label={label} data-align={align}>
            <div className={s.deviceBox}>
              <div ref={device} className={`${s.device} ${canvasClassName ?? ""}`}>
                {children}
              </div>
            </div>
            {phone && phoneNote ? (
              <p ref={note} className={s.phoneNote}>
                {phoneNote}
              </p>
            ) : null}
          </div>
          {controls ? (
            <div
              ref={sheet}
              id={panelId}
              className={s.panel}
              hidden={!panel}
              role="region"
              aria-label={controlsLabel}
              tabIndex={sheetOpen ? -1 : undefined}
              onKeyDown={(e) => {
                if (e.key !== "Escape" || !sheetOpen || e.defaultPrevented) return;
                e.preventDefault();
                closeSheet();
              }}
            >
              <div className={s.sheetHead}>
                <p className={s.sheetTitle}>{controlsLabel}</p>
                <button type="button" className={s.sheetDone} onClick={closeSheet}>
                  Done
                </button>
              </div>
              {controls}
            </div>
          ) : null}
        </div>
        <p className={s.sr} role="status" data-stage-status="">
          {said}
        </p>
      </div>

      <details className={s.code} open={!narrow}>
        <summary>Current settings as code</summary>
        <div className={s.codeHead}>
          <button type="button" className={s.tool} onClick={copyCode}>
            Copy code
          </button>
          <span role="status" className={s.codeStatus}>
            {codeCopied}
          </span>
        </div>
        <pre tabIndex={0} aria-label="Current settings as code">
          <code>{code}</code>
        </pre>
      </details>
    </div>
  );
}

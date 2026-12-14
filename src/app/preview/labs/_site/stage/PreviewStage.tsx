"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { copyText } from "../url-state";
import { exampleFile, saveText, type ExampleSpec } from "./example-file";
import { PHONE_WIDTH, type StageState } from "./use-stage";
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
   The demo keeps its own controls and passes them in. */

type Mode = "off" | "native" | "overlay";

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

/** Every sibling along the path from `el` to <body> becomes inert; returns the undo. */
function inertOutside(el: HTMLElement): () => void {
  const done: Element[] = [];
  let node: HTMLElement | null = el;
  while (node && node !== document.body) {
    const parent: HTMLElement | null = node.parentElement;
    if (!parent) break;
    for (const sib of Array.from(parent.children)) {
      if (sib === node || sib.hasAttribute("inert") || sib.tagName === "SCRIPT" || sib.tagName === "STYLE") continue;
      sib.setAttribute("inert", "");
      done.push(sib);
    }
    node = parent;
  }
  return () => done.forEach((n) => n.removeAttribute("inert"));
}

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
  const fsButton = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<Mode>("off");
  const [panel, setPanel] = useState(true);
  const [said, setSaid] = useState("");
  const [width, setWidth] = useState<number | null>(null);
  const [codeCopied, setCodeCopied] = useState("");
  const panelId = useId();
  const toolbarLabel = useId();
  const env = themes ? stage.env : "dark";
  const say = useCallback((text: string) => {
    // Clear first so the same sentence is announced again.
    setSaid("");
    window.setTimeout(() => setSaid(text), 30);
  }, []);

  // The stage's real width, shown in the toolbar.
  useEffect(() => {
    const el = canvas.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentBoxSize?.[0]?.inlineSize ?? e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // One Tab stop for the toolbar: arrow keys, Home and End move along it.
  const tools = () => Array.from(bar.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? []);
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
    const list = tools();
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % list.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + list.length) % list.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = list.length - 1;
    if (n < 0) return;
    e.preventDefault();
    list[n].focus();
  };

  // Full screen.
  const enter = async () => {
    const el = frame.current;
    if (!el) return;
    let next: Mode = "overlay";
    if (document.fullscreenEnabled && typeof el.requestFullscreen === "function") {
      try {
        await el.requestFullscreen({ navigationUI: "hide" });
        next = "native";
      } catch {
        next = "overlay";
      }
    }
    setMode(next);
    say(`Full-screen preview of ${label.replace(/, live preview$/, "")}. Press Escape or the Full screen button to return to the page.`);
  };
  const leave = useCallback(
    (announce = true) => {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      setMode("off");
      if (announce) say("Left full screen.");
    },
    [say],
  );
  // The browser leaves native full screen on Escape by itself: follow it.
  useEffect(() => {
    const sync = () => {
      if (!document.fullscreenElement && mode === "native") {
        setMode("off");
        say("Left full screen.");
      }
    };
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [mode, say]);
  // While full screen: the page behind is inert, the overlay listens for Escape,
  // and focus never stays on something that is no longer shown.
  useEffect(() => {
    const el = frame.current;
    const toggle = fsButton.current;
    if (mode === "off" || !el) return;
    const undo = inertOutside(el);
    const overflow = document.documentElement.style.overflow;
    if (mode === "overlay") document.documentElement.style.overflow = "hidden";
    if (!el.contains(document.activeElement)) fsButton.current?.focus();
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || mode !== "overlay") return;
      // A dialog, or a menu the visitor is in, closes first.
      if (el.querySelector("dialog[open]")) return;
      if (canvas.current?.contains(document.activeElement) && canvas.current.querySelector('[aria-expanded="true"]')) return;
      leave();
    };
    document.addEventListener("keydown", esc);
    return () => {
      undo();
      document.documentElement.style.overflow = overflow;
      document.removeEventListener("keydown", esc);
      // Back on the page: keep focus on the toggle if it was lost.
      if (!document.activeElement || document.activeElement === document.body) toggle?.focus({ preventScroll: true });
    };
  }, [mode, leave]);
  // Leaving the page while in full screen.
  useEffect(() => () => void (document.fullscreenElement && document.exitFullscreen().catch(() => undefined)), []);

  const resetAll = () => {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.hash}`);
    stage.reset();
    onReset();
    say("Settings reset to the defaults. The link no longer carries any settings.");
  };
  const copyLink = async () => {
    const url = link ? link() : window.location.href;
    say((await copyText(url)) ? "Link to these settings copied." : "The clipboard is not available here. The address bar holds the same link.");
  };
  const download = () => {
    const name = `${component}Example.tsx`;
    const ok = saveText(name, exampleFile(example(), link ? link() : window.location.href), "text/plain");
    say(ok ? `Saved ${name}, an example with these settings.` : "This browser could not save the file. Copy the code under the stage instead.");
  };
  const copyCode = async () => {
    const ok = await copyText(code);
    setCodeCopied(ok ? "Copied" : "Clipboard unavailable: select the code and copy it");
    window.setTimeout(() => setCodeCopied(""), 2400);
  };

  const phone = stage.view === "phone";
  const full = mode !== "off";
  return (
    <div className={s.wrap}>
      <div
        ref={frame}
        className={s.frame}
        data-mode={mode}
        data-env={env}
        data-view={stage.view}
        data-panel={controls && panel ? "open" : "closed"}
        style={{ "--phone": `${PHONE_WIDTH}px` } as CSSProperties}
      >
        <div className={s.bar}>
          <p className={s.readout} id={toolbarLabel}>
            <span className={s.readoutName}>Preview</span>
            <span>{width ? `${width} px` : "…"}</span>
            <span>{env === "light" ? "Light" : "Dark"}</span>
            {full ? <span>Full screen</span> : null}
          </p>
          <div ref={bar} role="toolbar" aria-label="Preview tools" aria-describedby={toolbarLabel} className={s.tools} onKeyDown={onBarKeys} onFocus={onBarFocus}>
            {actions ? <span className={s.group}>{actions}</span> : null}
            <span className={s.group}>
              <button type="button" data-stage-tool="" className={s.tool} aria-pressed={phone} onClick={() => stage.setView(phone ? "desktop" : "phone")}>
                Phone width
              </button>
              {themes ? (
                <button type="button" data-stage-tool="" className={s.tool} aria-pressed={env === "light"} onClick={() => stage.setEnv(env === "light" ? "dark" : "light")}>
                  Light
                </button>
              ) : null}
              {controls ? (
                <button type="button" data-stage-tool="" className={s.tool} aria-expanded={panel} aria-controls={panelId} onClick={() => setPanel((p) => !p)}>
                  {controlsLabel}
                </button>
              ) : null}
              <button ref={fsButton} type="button" data-stage-tool="" className={s.tool} aria-pressed={full} onClick={() => (full ? leave() : void enter())}>
                Full screen
              </button>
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
          </div>
        </div>

        <div className={s.body}>
          <div ref={canvas} className={s.canvas} role="region" aria-label={label} data-align={align}>
            <div className={`${s.device} ${canvasClassName ?? ""}`}>{children}</div>
            {phone && phoneNote ? <p className={s.phoneNote}>{phoneNote}</p> : null}
          </div>
          {controls ? (
            <div id={panelId} className={s.panel} hidden={!panel} role="region" aria-label={controlsLabel}>
              {controls}
            </div>
          ) : null}
        </div>
        <p className={s.sr} role="status" data-stage-status="">
          {said}
        </p>
      </div>

      <details className={s.code} open>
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

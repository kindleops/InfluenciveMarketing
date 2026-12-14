"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { copyText } from "../url-state";
import { useFullscreen } from "./fullscreen";
import { usePageMode, type PageMode } from "./use-mode";
import s from "./modes.module.css";

/* The two modes of a component page (F-15D §3).
   - Experience: the component in a designed application, full bleed, with
     nothing laid over it: the title, the switch and Full screen are in the
     slim bar above; in full screen a thin strip above the work holds Exit.
   - Developer: the live configuration stage, then the overview, limitations
     and the documentation tabs.
   The mode is in the URL (use-mode.ts). Only the active mode's live piece is
   mounted, so two copies of a component never answer the same shortcut
   (the command palette's Ctrl+K) or hold two WebGL contexts. The
   documentation is server-rendered in both modes and only hidden, so a link
   to #install, #api, #source or #performance opens Developer mode at that
   place. A page without an Experience is Developer only, with no switch. */

const MODES: { id: PageMode; label: string }[] = [
  { id: "experience", label: "Experience" },
  { id: "developer", label: "Developer" },
];

export type ComponentModesProps = {
  title: string;
  /** Shown after the title in the bar, e.g. "v0.1.1". */
  aside?: ReactNode;
  /** Bar actions after the switch (favourite). */
  actions?: ReactNode;
  experience?: ReactNode;
  /** Under the Experience: what it is and the ways into Developer mode. */
  colophon?: ReactNode;
  /** The live stage (mounted in Developer mode only, when there is an Experience). */
  demo: ReactNode;
  /** Overview, limitations and documentation (server-rendered, always in the page). */
  developer: ReactNode;
};

export function ComponentModes({ title, aside, actions, experience, colophon, demo, developer }: ComponentModesProps) {
  const both = experience != null;
  const [mode, setMode] = usePageMode(both);
  const ids = useId();
  const tabId = (m: PageMode) => `${ids}-tab-${m}`;
  const panelId = (m: PageMode) => `${ids}-panel-${m}`;
  const devPanel = useRef<HTMLDivElement>(null);
  const tablist = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const expFrame = useRef<HTMLElement>(null);
  const fsToggle = useRef<HTMLButtonElement>(null);
  const fsExit = useRef<HTMLButtonElement>(null);
  const [said, setSaid] = useState("");
  const say = useCallback((text: string) => {
    setSaid("");
    window.setTimeout(() => setSaid(text), 30);
  }, []);
  const fs = useFullscreen({ frame: expFrame, toggle: fsToggle, focusIn: fsExit, say, name: title });

  // A link to something in Developer mode (#install, #source, #developer…)
  // opens Developer mode there.
  useEffect(() => {
    if (!both) return;
    const follow = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const target = document.getElementById(id);
      if (!target || !devPanel.current?.contains(target) || !devPanel.current.hidden) return;
      pending.current = id;
      setMode("developer");
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [both, setMode]);

  useEffect(() => {
    if (mode !== "developer" || !pending.current) return;
    const id = pending.current;
    pending.current = null;
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
  }, [mode]);

  const choose = useCallback(
    (next: PageMode) => {
      if (next === mode) return;
      // A hash that points into Developer mode would reopen it on reload.
      if (next === "experience" && window.location.hash) {
        const t = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
        if (t && devPanel.current?.contains(t)) window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
      }
      setMode(next);
    },
    [mode, setMode],
  );

  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = MODES.findIndex((m) => m.id === mode);
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") n = (i + 1) % MODES.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = MODES.length - 1;
    if (n < 0) return;
    e.preventDefault();
    choose(MODES[n].id);
    tablist.current?.querySelectorAll<HTMLElement>('[role="tab"]')[n]?.focus();
  };

  const live = (m: PageMode) => mode === m;
  return (
    <div className={s.modes} data-modes={both ? "both" : "developer"} data-page-mode={mode}>
      <div className={s.bar}>
        <div className={s.barInner}>
          <div className={s.name}>
            <h1 className={s.title} id="title">
              {title}
            </h1>
            {aside ? <span className={s.aside}>{aside}</span> : null}
          </div>
          {both ? (
            <div ref={tablist} role="tablist" aria-label="Page mode" className={s.switch} onKeyDown={onKeys}>
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  id={tabId(m.id)}
                  aria-selected={live(m.id)}
                  aria-controls={panelId(m.id)}
                  tabIndex={live(m.id) ? 0 : -1}
                  className={s.mode}
                  onClick={() => choose(m.id)}
                >
                  <svg viewBox="0 0 20 20" className={s.glyph} aria-hidden="true">
                    {m.id === "experience" ? (
                      <path d="M2.5 4.5h15v11h-15zM2.5 12.5l4.2-3.6 3.1 2.6 3-2.9 4.7 4" />
                    ) : (
                      <path d="M3 6.5h14M3 13.5h14M7.5 4.5v4M12.5 11.5v4" />
                    )}
                  </svg>
                  {m.label}
                </button>
              ))}
            </div>
          ) : null}
          {both && live("experience") ? (
            <button ref={fsToggle} type="button" className={s.full} aria-pressed={fs.full} onClick={fs.flip}>
              <svg viewBox="0 0 20 20" aria-hidden="true" className={s.fullIcon}>
                <path d="M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5" />
              </svg>
              <span className={s.fullLabel}>Full screen</span>
            </button>
          ) : null}
          {actions ? <div className={s.actions}>{actions}</div> : null}
        </div>
      </div>
      <p className={s.sr} role="status">
        {said}
      </p>

      {both ? (
        <div role="tabpanel" id={panelId("experience")} aria-labelledby={tabId("experience")} hidden={!live("experience")} className={s.panel}>
          {live("experience") ? (
            <section ref={expFrame} className={s.experience} data-mode={fs.mode} aria-label={`${title}, experience`}>
              {fs.full ? (
                <div className={s.fsStrip}>
                  <p className={s.fsName}>{title}</p>
                  <button ref={fsExit} type="button" className={s.fsExit} onClick={() => fs.leave()}>
                    <svg viewBox="0 0 20 20" aria-hidden="true" className={s.fullIcon}>
                      <path d="M8 3v5H3M12 3v5h5M8 17v-5H3M12 17v-5h5" />
                    </svg>
                    Exit full screen
                  </button>
                </div>
              ) : null}
              <div className={s.slot}>{experience}</div>
            </section>
          ) : null}
          {colophon}
        </div>
      ) : null}

      <div
        ref={devPanel}
        {...(both ? { role: "tabpanel", "aria-labelledby": tabId("developer") } : {})}
        id={panelId("developer")}
        hidden={both && !live("developer")}
        className={s.panel}
      >
        <span id="developer" className={s.anchor} />
        {!both || live("developer") ? <div className={s.demo}>{demo}</div> : null}
        {developer}
      </div>
    </div>
  );
}

/** A command with a Copy button and a polite result. */
export function CopyCommand({ command, label }: { command: string; label: string }) {
  const [said, setSaid] = useState("");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    const ok = await copyText(command);
    setSaid(ok ? "Copied" : "Clipboard unavailable: select the command and copy it");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid(""), 2400);
  };
  return (
    <div className={s.command}>
      <code className={s.commandText} tabIndex={0} aria-label={label}>
        {command}
      </code>
      <button type="button" className={s.copy} onClick={copy}>
        Copy
      </button>
      <span className={s.copied} role="status">
        {said}
      </span>
    </div>
  );
}

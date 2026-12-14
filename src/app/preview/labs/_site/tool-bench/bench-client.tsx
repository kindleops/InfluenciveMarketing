"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   Tools bench, client parts: copy with a fallback, real downloads (Blob,
   object URL, <a download>), a tabbed export panel and the share link.
   Shared verbatim by the T1, T3 and T8 pages. */

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import s from "./bench.module.css";

type Tone = "done" | "info";
type Note = { text: string; tone: Tone } | null;

/** Clipboard write; false when the API is missing or refused. */
export async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Saves text or a Blob as a file in the browser. Nothing leaves the device. */
export function saveFile(name: string, data: string | Blob, type = "text/plain;charset=utf-8") {
  const blob = typeof data === "string" ? new Blob([data], { type }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Selects the text inside an element so the visitor can copy it by hand. */
function selectContents(el: HTMLElement | null) {
  if (!el) return;
  const sel = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(el);
  sel?.removeAllRanges();
  sel?.addRange(range);
}

export function useNote(): [Note, (text: string, tone?: Tone) => void] {
  const [note, setNote] = useState<Note>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((text: string, tone: Tone = "done") => {
    window.clearTimeout(timer.current);
    setNote({ text, tone });
    timer.current = window.setTimeout(() => setNote(null), 6000);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [note, show];
}

export function Status({ note, className }: { note: Note; className?: string }) {
  return (
    <p role="status" aria-live="polite" className={`${s.status} ${className ?? ""}`} data-tone={note?.tone}>
      {note?.text ?? ""}
    </p>
  );
}

export function ShareLink() {
  const [note, show] = useNote();
  return (
    <span className={s.shareRow}>
      <Status note={note} />
      <button
        type="button"
        className={s.btnQuiet}
        onClick={async () => {
          const ok = await writeClipboard(window.location.href);
          show(ok ? "Link copied: it opens these exact settings" : `Clipboard unavailable here. Copy the address bar instead.`, ok ? "done" : "info");
        }}
      >
        Copy link to these settings
      </button>
    </span>
  );
}

export type ExportTab = { id: string; label: string; filename: string; mime: string; content: string; note?: string };

export function ExportPanel({ tabs, value, onChange, label }: { tabs: ExportTab[]; value: string; onChange: (id: string) => void; label: string }) {
  const base = useId();
  const codeRef = useRef<HTMLElement>(null);
  const [note, show] = useNote();
  const current = tabs.find((t) => t.id === value) ?? tabs[0];
  const lines = current.content.split("\n").length - (current.content.endsWith("\n") ? 1 : 0);
  const bytes = new Blob([current.content]).size;

  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === current.id);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[n].id);
    document.getElementById(`${base}-tab-${tabs[n].id}`)?.focus();
  };

  return (
    <div className={s.export}>
      <div className={s.exportHead}>
        <div role="tablist" aria-label={label} className={s.tabs} onKeyDown={onKeys}>
          {tabs.map((t) => (
            <button
              key={t.id}
              id={`${base}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={t.id === current.id}
              aria-controls={`${base}-panel`}
              tabIndex={t.id === current.id ? 0 : -1}
              className={s.tab}
              onClick={() => onChange(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className={s.exportActions}>
          <button
            type="button"
            className={s.btn}
            onClick={async () => {
              const ok = await writeClipboard(current.content);
              if (ok) show(`Copied ${current.label} to the clipboard`);
              else {
                selectContents(codeRef.current);
                show("Clipboard unavailable here. The code is selected: press Ctrl+C or Cmd+C to copy it.", "info");
              }
            }}
          >
            Copy
          </button>
          <button
            type="button"
            className={s.btnQuiet}
            onClick={() => {
              saveFile(current.filename, current.content, current.mime);
              show(`Saved ${current.filename} to your downloads`);
            }}
          >
            Download {current.filename}
          </button>
        </div>
      </div>
      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${current.id}`}>
        <pre className={s.code} tabIndex={0} aria-label={`${current.label} output`}>
          <code ref={codeRef}>
            {(current.content.endsWith("\n") ? current.content.slice(0, -1) : current.content).split("\n").map((line, i) => (
              <span key={i} className={`${s.line} ${/^\s*(\/\*|\/\/|<!--|\*)/.test(line) ? s.lineNote : ""}`}>
                {line}
                {"\n"}
              </span>
            ))}
          </code>
        </pre>
        <div className={s.exportMeta}>
          <span>
            {lines} lines · {bytes.toLocaleString("en-GB")} bytes{current.note ? ` · ${current.note}` : ""}
          </span>
          <Status note={note} />
        </div>
      </div>
    </div>
  );
}

/** Measures the sticky site header so sticky tool parts sit just below it. */
export function useBenchTop(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    const header = document.querySelector("header");
    if (!el || !header) return;
    const apply = () => el.style.setProperty("--bench-top", `${Math.round(header.getBoundingClientRect().height)}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(header);
    return () => ro.disconnect();
  }, [ref]);
}

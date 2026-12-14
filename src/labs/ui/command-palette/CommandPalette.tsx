"use client";

/*
 * Command palette · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Search and run commands from the keyboard. Built on the native <dialog>
 * element (showModal: focus is contained, the page behind is inert, Escape
 * closes) and the ARIA combobox pattern: the input owns a listbox and points
 * at the active option with aria-activedescendant, so focus never leaves the
 * input. Matching is local and instant: a subsequence score that prefers
 * word starts and consecutive letters, with the matched letters marked.
 *
 * Keyboard: Up and Down move, Home and End jump, Enter runs, Escape closes.
 * The result count is announced politely. Reduced motion: no entry animation.
 */

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import s from "./command-palette.module.css";

export type Command = {
  id: string;
  label: string;
  /** Group heading (results stay grouped in the order groups first appear). */
  group?: string;
  /** Extra words that should match (synonyms, tags). Not displayed. */
  keywords?: string[];
  /** Secondary text on the right, e.g. a section or a shortcut. */
  hint?: string;
  /** Navigate here when chosen (rendered as a link-like option)... */
  href?: string;
  /** ...or run this. */
  onSelect?: () => void;
};

export type CommandPaletteProps = {
  commands: Command[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Accessible name of the dialog. */
  label?: string;
  placeholder?: string;
  /** How navigation happens for href commands (defaults to location.assign). */
  navigate?: (href: string) => void;
  /** Shown when nothing matches. */
  empty?: ReactNode;
  /** Maximum results shown. */
  limit?: number;
};

type Scored = { cmd: Command; score: number; marks: number[] };

/** Subsequence match with bonuses for word starts and runs. Returns null when not all letters are found. */
export function scoreMatch(query: string, text: string): { score: number; marks: number[] } | null {
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return { score: 0, marks: [] };
  const t = text.toLowerCase();
  const marks: number[] = [];
  let score = 0;
  let ti = 0;
  let prev = -2;
  for (const ch of q) {
    const at = t.indexOf(ch, ti);
    if (at < 0) return null;
    const wordStart = at === 0 || /[\s\-_/.]/.test(t[at - 1]);
    score += 1 + (wordStart ? 6 : 0) + (at === prev + 1 ? 4 : 0) - Math.min(at - ti, 6) * 0.2;
    marks.push(at);
    prev = at;
    ti = at + 1;
  }
  return { score: score - text.length * 0.01, marks };
}

function rank(commands: Command[], query: string, limit: number): Scored[] {
  if (!query.trim()) return commands.slice(0, limit).map((cmd) => ({ cmd, score: 0, marks: [] }));
  const out: Scored[] = [];
  for (const cmd of commands) {
    const onLabel = scoreMatch(query, cmd.label);
    const onKeywords = (cmd.keywords ?? []).map((k) => scoreMatch(query, k)).filter(Boolean) as { score: number }[];
    const best = Math.max(onLabel?.score ?? -Infinity, ...onKeywords.map((k) => k.score - 2));
    if (best === -Infinity) continue;
    out.push({ cmd, score: best, marks: onLabel?.marks ?? [] });
  }
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, limit);
}

function Marked({ text, marks }: { text: string; marks: number[] }) {
  if (!marks.length) return <>{text}</>;
  const set = new Set(marks);
  return (
    <>
      {Array.from(text).map((ch, i) =>
        set.has(i) ? (
          <mark key={i} className={s.mark}>
            {ch}
          </mark>
        ) : (
          <span key={i}>{ch}</span>
        ),
      )}
    </>
  );
}

export function CommandPalette({ commands, open, onOpenChange, label = "Command palette", placeholder = "Search or run a command", navigate, empty, limit = 50 }: CommandPaletteProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => rank(commands, query, limit), [commands, query, limit]);
  const grouped = useMemo(() => {
    const order: string[] = [];
    const by = new Map<string, Scored[]>();
    for (const r of results) {
      const g = r.cmd.group ?? "";
      if (!by.has(g)) {
        by.set(g, []);
        order.push(g);
      }
      by.get(g)!.push(r);
    }
    // Flatten in display order so the active index matches what is seen.
    return order.map((g) => ({ group: g, items: by.get(g)! }));
  }, [results]);
  const flat = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);

  // Open and close the native dialog with the prop.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      input.current?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  // Keep the active option in view.
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const run = useCallback(
    (cmd: Command | undefined) => {
      if (!cmd) return;
      onOpenChange(false);
      setQuery("");
      setActive(0);
      if (cmd.onSelect) cmd.onSelect();
      else if (cmd.href) (navigate ?? ((h: string) => window.location.assign(h)))(cmd.href);
    },
    [navigate, onOpenChange],
  );

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = flat.length;
    if (e.key === "ArrowDown") setActive((a) => (n ? (a + 1) % n : 0));
    else if (e.key === "ArrowUp") setActive((a) => (n ? (a - 1 + n) % n : 0));
    else if (e.key === "Home" && e.ctrlKey) setActive(0);
    else if (e.key === "End" && e.ctrlKey) setActive(Math.max(0, n - 1));
    else if (e.key === "Enter") run(flat[active]?.cmd);
    else return;
    e.preventDefault();
  };

  const optionId = (i: number) => `${id}-opt-${i}`;
  let index = -1;

  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-label={label}
      onClose={() => onOpenChange(false)}
      onClick={(e) => {
        // A click on the backdrop (the dialog element itself) closes.
        if (e.target === dialog.current) onOpenChange(false);
      }}
    >
      <div className={s.box}>
        <div className={s.field}>
          <svg className={s.icon} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <input
            ref={input}
            className={s.input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={flat.length ? optionId(active) : undefined}
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKey}
          />
          <kbd className={s.esc}>Esc</kbd>
        </div>

        <div ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className={s.list}>
          {grouped.map((g) => (
            <div key={g.group || "_"} role="group" aria-label={g.group || "Results"} className={s.group}>
              {g.group ? (
                <div className={s.groupTitle} aria-hidden="true">
                  {g.group}
                </div>
              ) : null}
              {g.items.map((r) => {
                index += 1;
                const i = index;
                return (
                  <div
                    key={r.cmd.id}
                    id={optionId(i)}
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    className={s.option}
                    onPointerMove={() => i !== active && setActive(i)}
                    onClick={() => run(r.cmd)}
                  >
                    <span className={s.label}>
                      <Marked text={r.cmd.label} marks={r.marks} />
                    </span>
                    {r.cmd.hint ? <span className={s.hint}>{r.cmd.hint}</span> : null}
                  </div>
                );
              })}
            </div>
          ))}
          {!flat.length ? <div className={s.empty}>{empty ?? `Nothing matches “${query}”.`}</div> : null}
        </div>

        <p className={s.status} role="status" aria-live="polite">
          {query ? `${flat.length} result${flat.length === 1 ? "" : "s"}` : ""}
        </p>
        <div className={s.footer} aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>Enter</kbd> open
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
        </div>
      </div>
    </dialog>
  );
}

const always = () => true;

/**
 * Opens the palette with Cmd+K or Ctrl+K. A single-key "/" shortcut is off by
 * default (WCAG 2.1.4: single-character shortcuts must be avoidable); turn it
 * on with `slash: true` only where people can also switch it off. Pass `when`
 * to stand aside (for example, a site-wide palette yielding to a page that
 * has its own).
 */
export function useCommandPaletteShortcut(
  setOpen: (open: boolean | ((o: boolean) => boolean)) => void,
  when: () => boolean = always,
  { slash = false }: { slash?: boolean } = {},
) {
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!when()) return;
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (slash && e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen, when, slash]);
}

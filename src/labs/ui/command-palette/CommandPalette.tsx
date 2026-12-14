"use client";

/*
 * Command palette · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Search and run commands from the keyboard. Built on the native <dialog>
 * element and the ARIA combobox pattern: the input owns a listbox and points
 * at the active option with aria-activedescendant, so focus never leaves the
 * input. Matching is local and instant: an exact run of letters wins, then a
 * subsequence score that prefers word starts and consecutive letters. Matched
 * runs are marked.
 *
 * Two ways to open:
 * - modal (default): showModal(). Focus is contained, the page behind is
 *   inert, Escape closes, the browser draws the backdrop.
 * - in place (modal={false}): show(). The dialog fills its nearest positioned
 *   ancestor (an app window, a panel), Escape and a press outside the box
 *   close it, and focus returns to where it was.
 *
 * Optional: a preview pane for the active command (renderPreview), icons and
 * shortcut keycaps per command, a controlled query, and data-part hooks for
 * styling every piece from outside.
 *
 * Keyboard: Up and Down move, Ctrl+Home and Ctrl+End jump, Enter runs,
 * Escape closes. The result count is announced politely. Reduced motion: no
 * entry movement and no gliding selection.
 */

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import s from "./command-palette.module.css";

export type Command = {
  id: string;
  label: string;
  /** Group heading (results stay grouped in the order groups first appear). */
  group?: string;
  /** Extra words that should match (synonyms, tags). Not displayed. */
  keywords?: string[];
  /** Secondary text on the right, e.g. a section. */
  hint?: string;
  /** Keys shown as keycaps on the right, e.g. ["Ctrl", "D"]. Display only: bind them yourself. */
  shortcut?: string[];
  /** A small decorative icon before the label (hidden from assistive technology). */
  icon?: ReactNode;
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
  /** true (default): a modal dialog over the page. false: opens in place, filling its nearest positioned ancestor. */
  modal?: boolean;
  /** Move focus into the search field when the palette opens (default true). */
  focusOnOpen?: boolean;
  /** A pane beside the results describing the active command. Decorative: keep essential facts in the label or hint. */
  renderPreview?: (command: Command | undefined, query: string) => ReactNode;
  /** Controlled query. Leave undefined for the palette to keep its own. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** Class on the dialog element, for a custom look (see the data-part hooks). */
  className?: string;
};

type Scored = { cmd: Command; score: number; marks: number[] };

const WORD_BREAK = /[\s\-_/.·:]/;

/** Scores letters found at the given positions: word starts and runs score higher, gaps cost a little. */
function scorePositions(t: string, positions: number[]): number {
  let score = 0;
  let ti = 0;
  let prev = -2;
  for (const at of positions) {
    const wordStart = at === 0 || WORD_BREAK.test(t[at - 1]);
    score += 1 + (wordStart ? 6 : 0) + (at === prev + 1 ? 4 : 0) - Math.min(at - ti, 6) * 0.2;
    prev = at;
    ti = at + 1;
  }
  return score;
}

/**
 * Matches a query against a label. An unbroken run of the query's letters wins
 * (best at a word start); otherwise every letter must appear in order, and
 * letters at word starts are preferred. Returns null when not all letters are
 * found. `marks` are the matched character indices.
 */
export function scoreMatch(query: string, text: string): { score: number; marks: number[] } | null {
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return { score: 0, marks: [] };
  const t = text.toLowerCase();
  const candidates: number[][] = [];

  // 1. Unbroken runs, each occurrence (one at a word start usually wins).
  for (let at = t.indexOf(q); at >= 0; at = t.indexOf(q, at + 1)) {
    candidates.push(Array.from(q, (_, i) => at + i));
  }

  // 2. Greedy subsequence, and 3. a subsequence that jumps to word starts.
  for (const preferStarts of [false, true]) {
    const marks: number[] = [];
    let ti = 0;
    let ok = true;
    for (let i = 0; i < q.length; i++) {
      const ch = q[i];
      let at = t.indexOf(ch, ti);
      if (at < 0) {
        ok = false;
        break;
      }
      if (preferStarts && at !== (marks[marks.length - 1] ?? -2) + 1) {
        for (let k = at; k < t.length; k++) {
          if (t[k] === ch && (k === 0 || WORD_BREAK.test(t[k - 1]))) {
            at = k;
            break;
          }
        }
      }
      marks.push(at);
      ti = at + 1;
    }
    if (ok) candidates.push(marks);
  }

  if (!candidates.length) return null;
  let best = candidates[0];
  let bestScore = scorePositions(t, best);
  for (const c of candidates.slice(1)) {
    const sc = scorePositions(t, c);
    if (sc > bestScore) {
      best = c;
      bestScore = sc;
    }
  }
  return { score: bestScore - text.length * 0.01, marks: best };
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

/** The label with each run of matched letters wrapped in one <mark>. */
function Marked({ text, marks }: { text: string; marks: number[] }) {
  if (!marks.length) return <>{text}</>;
  const set = new Set(marks);
  const runs: { hit: boolean; text: string }[] = [];
  Array.from(text).forEach((ch, i) => {
    const hit = set.has(i);
    const last = runs[runs.length - 1];
    if (last && last.hit === hit) last.text += ch;
    else runs.push({ hit, text: ch });
  });
  return (
    <>
      {runs.map((r, i) =>
        r.hit ? (
          <mark key={i} className={s.mark} data-part="mark">
            {r.text}
          </mark>
        ) : (
          <span key={i}>{r.text}</span>
        ),
      )}
    </>
  );
}

export function CommandPalette({
  commands,
  open,
  onOpenChange,
  label = "Command palette",
  placeholder = "Search or run a command",
  navigate,
  empty,
  limit = 50,
  modal = true,
  focusOnOpen = true,
  renderPreview,
  query: controlledQuery,
  onQueryChange,
  className,
}: CommandPaletteProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [innerQuery, setInnerQuery] = useState("");
  const query = controlledQuery ?? innerQuery;
  const [active, setActive] = useState(0);
  const sel = useRef<HTMLSpanElement>(null);
  // A new query starts at the top result (derived during render, not in an effect).
  const [seenQuery, setSeenQuery] = useState(query);
  if (seenQuery !== query) {
    setSeenQuery(query);
    setActive(0);
  }

  const setQuery = useCallback(
    (q: string) => {
      if (controlledQuery === undefined) setInnerQuery(q);
      onQueryChange?.(q);
    },
    [controlledQuery, onQueryChange],
  );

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
    return order.map((g) => ({ group: g, items: by.get(g)! }));
  }, [results]);
  // Flattened in display order, so the active index matches what is seen.
  const flat = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);
  const current = flat[Math.min(active, flat.length - 1)]?.cmd;

  // Open and close the native dialog with the prop.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (modal) d.showModal();
      else d.show();
      if (focusOnOpen) input.current?.focus({ preventScroll: !modal });
    }
    if (!open && d.open) d.close();
  }, [open, modal, focusOnOpen]);

  // The gliding selection: measured from the active option, so it follows groups and scrolling.
  useLayoutEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    const bar = sel.current;
    if (bar && el) {
      bar.style.setProperty("--sel-y", `${el.offsetTop}px`);
      bar.style.setProperty("--sel-h", `${el.offsetHeight}px`);
      bar.dataset.ready = "";
    }
    // Scroll the list only (scrollIntoView would also scroll the page around an in-place palette).
    const box = list.current;
    if (box && el) {
      const top = el.offsetTop;
      const bottom = top + el.offsetHeight;
      if (top < box.scrollTop) box.scrollTop = top;
      else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight;
    }
  }, [active, flat, open]);

  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  const run = useCallback(
    (cmd: Command | undefined) => {
      if (!cmd) return;
      close();
      setQuery("");
      setActive(0);
      if (cmd.onSelect) cmd.onSelect();
      else if (cmd.href) (navigate ?? ((h: string) => window.location.assign(h)))(cmd.href);
    },
    [navigate, close, setQuery],
  );

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = flat.length;
    if (e.key === "ArrowDown") setActive((a) => (n ? (a + 1) % n : 0));
    else if (e.key === "ArrowUp") setActive((a) => (n ? (a - 1 + n) % n : 0));
    else if (e.key === "Home" && e.ctrlKey) setActive(0);
    else if (e.key === "End" && e.ctrlKey) setActive(Math.max(0, n - 1));
    else if (e.key === "Enter") run(current);
    else return;
    e.preventDefault();
  };

  const optionId = (i: number) => `${id}-opt-${i}`;
  let index = -1;
  const preview = renderPreview ? renderPreview(current, query) : null;

  return (
    <dialog
      ref={dialog}
      className={[s.dialog, className].filter(Boolean).join(" ")}
      aria-label={label}
      data-contained={modal ? undefined : ""}
      onClose={() => {
        if (open) close();
        // In place there is no browser focus restoration to rely on: put focus back if it was inside.
        const d = dialog.current;
        if (!modal && returnTo.current && (!document.activeElement || document.activeElement === document.body || d?.contains(document.activeElement))) {
          returnTo.current.focus({ preventScroll: true });
        }
      }}
      onKeyDown={(e) => {
        if (!modal && e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
      onClick={(e) => {
        // A click on the backdrop (or, in place, the scrim: the dialog element itself) closes.
        if (e.target === dialog.current) close();
      }}
    >
      <div className={s.box} data-part="box" data-preview={preview ? "" : undefined}>
        <div className={s.field} data-part="field">
          <svg className={s.icon} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <input
            ref={input}
            className={s.input}
            data-part="input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={flat.length ? optionId(Math.min(active, flat.length - 1)) : undefined}
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            enterKeyHint="go"
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
          />
          <button type="button" className={s.close} data-part="close" onClick={close}>
            <span className={s.closeKey}>Esc</span>
            <span className={s.closeWord}>Cancel</span>
          </button>
        </div>

        <div className={s.body} data-part="body">
          <div ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className={s.list} data-part="list">
            {flat.length ? <span ref={sel} className={s.sel} data-part="selection" aria-hidden="true" /> : null}
            {grouped.map((g) => (
              <div key={g.group || "_"} role="group" aria-label={g.group || "Results"} className={s.group} data-part="group">
                {g.group ? (
                  <div className={s.groupTitle} data-part="group-title" aria-hidden="true">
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
                      data-part="option"
                      className={s.option}
                      onPointerMove={() => i !== active && setActive(i)}
                      onClick={() => run(r.cmd)}
                    >
                      {r.cmd.icon ? (
                        <span className={s.optIcon} data-part="option-icon" aria-hidden="true">
                          {r.cmd.icon}
                        </span>
                      ) : null}
                      <span className={s.label} data-part="label">
                        <Marked text={r.cmd.label} marks={r.marks} />
                      </span>
                      {r.cmd.hint ? (
                        <span className={s.hint} data-part="hint">
                          {r.cmd.hint}
                        </span>
                      ) : null}
                      {r.cmd.shortcut?.length ? (
                        <span className={s.keys} data-part="shortcut" aria-label={`Shortcut ${r.cmd.shortcut.join(" ")}`}>
                          {r.cmd.shortcut.map((k, n) => (
                            <kbd key={n}>{k}</kbd>
                          ))}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
            {!flat.length ? (
              <div className={s.empty} data-part="empty">
                {empty ?? `Nothing matches “${query}”.`}
              </div>
            ) : null}
          </div>
          {preview ? (
            <div className={s.preview} data-part="preview" aria-hidden="true">
              {preview}
            </div>
          ) : null}
        </div>

        <p className={s.status} role="status" aria-live="polite">
          {query ? `${flat.length} result${flat.length === 1 ? "" : "s"}` : ""}
        </p>
        <div className={s.footer} data-part="footer" aria-hidden="true">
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

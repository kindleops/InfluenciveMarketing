"use client";

/*
 * Citation answer · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * An answer with a real footnote apparatus: numbered marks in the text, a
 * sources list with title, publisher, date and the quoted passage, and
 * back-links from each source to every place it is cited.
 *
 * - Plain HTML first. The server renders marks as links to the sources list
 *   and back-links to each mark, so it all works with no JavaScript.
 * - Then enhanced: each mark becomes a disclosure button that opens a preview
 *   of the passage in place. It opens on click, tap, Enter or Space (and
 *   stays), on keyboard focus and on hover with a fine pointer (until you
 *   leave). Escape anywhere in the answer closes it (and returns focus to
 *   the mark if focus was in its preview); moving focus to anything outside
 *   a mark and its preview closes it too, so a preview never covers the
 *   next mark you reach. Never hover-only.
 * - Text marks: [id] cites the source with that id, for example [rye].
 *   Sources are numbered in order of first citation.
 * - Reduced motion: previews appear without the short rise.
 */

import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type MouseEvent } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import s from "./citation-answer.module.css";

export type CitationSource = {
  id: string;
  title: string;
  publisher: string;
  /** ISO date, yyyy-mm-dd. Shown as "14 Mar 2026". */
  date?: string;
  href?: string;
  /** The quoted passage that supports the claim. */
  passage: string;
  /** Where the passage is: "p. 41", "section 2". */
  locator?: string;
};

export type CitationAnswerProps = {
  /** One string per paragraph. [id] marks cite sources by id. */
  answer: string | string[];
  sources: CitationSource[];
  question?: string;
  sourcesTitle?: string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** "superscript": ¹ marks. "bracket": [1] marks on the line. */
  markStyle?: "superscript" | "bracket";
  /** false renders the plain-link version only (what visitors without JavaScript get). */
  enhance?: boolean;
  /** Render the reduced-motion state regardless of the visitor's setting (for previews). */
  forceReducedMotion?: boolean;
  /** Colour scheme. "auto" (the default) follows the page's color-scheme, with a dark preview. "light" or "dark" sets both the answer and its preview. */
  scheme?: "auto" | "dark" | "light";
  className?: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Locale-free date, so server and browser render the same text. */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return m ? `${d ? `${d} ` : ""}${MONTHS[m - 1]} ${y}` : String(y);
}
const letter = (k: number) => String.fromCharCode(97 + (k % 26)) + (k >= 26 ? String(Math.floor(k / 26)) : "");

type Part = { text: string } | { src: CitationSource; n: number; k: number };
type Open = { key: string; pinned: boolean } | null;

export function CitationAnswer({
  answer,
  sources,
  question,
  sourcesTitle = "Sources",
  headingLevel = 3,
  markStyle = "superscript",
  enhance = true,
  forceReducedMotion = false,
  scheme = "auto",
  className,
}: CitationAnswerProps) {
  const base = useId().replace(/[^\w-]/g, "");
  const reduced = usePrefersReducedMotion() || forceReducedMotion;
  const [live, setLive] = useState(false);
  const [open, setOpen] = useState<Open>(null);
  const root = useRef<HTMLDivElement>(null);
  const hover = useRef(0);
  // A mark that gets focus back after its preview closes must not reopen it.
  const quiet = useRef<string | null>(null);
  const H = `h${headingLevel}` as "h3";

  // Enhance after hydration: the server and the first client render are the plain links.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- progressive enhancement after hydration
    setLive(true);
  }, []);
  const enhanced = live && enhance;

  // Number sources by first citation; record every place each is cited.
  const { paras, order, refs } = useMemo(() => {
    const byId = new Map(sources.map((x) => [x.id, x]));
    const order: CitationSource[] = [];
    const refs = new Map<string, { key: string; para: number }[]>();
    const paras = (Array.isArray(answer) ? answer : [answer]).map((p, pi) =>
      p.split(/(\[[A-Za-z][\w-]*\])/).map((t): Part => {
        const src = /^\[.+\]$/.test(t) ? byId.get(t.slice(1, -1)) : undefined;
        if (!src) return { text: t };
        if (!order.includes(src)) order.push(src);
        const list = refs.get(src.id) ?? [];
        const k = list.length;
        list.push({ key: `${src.id}-${k}`, para: pi });
        refs.set(src.id, list);
        return { src, n: order.indexOf(src) + 1, k };
      }),
    );
    for (const x of sources) if (!order.includes(x)) order.push(x);
    return { paras, order, refs };
  }, [answer, sources]);

  const refId = (key: string) => `${base}-ref-${key}`;
  const srcId = (id: string) => `${base}-src-${id}`;
  const popId = (key: string) => `${base}-pop-${key}`;
  const focusMark = (key: string) => {
    quiet.current = key;
    document.getElementById(refId(key))?.focus();
    quiet.current = null;
  };

  // Keep an open preview inside the answer's width.
  useLayoutEffect(() => {
    if (!open || !root.current) return;
    const wrap = root.current.querySelector<HTMLElement>(`[data-ref="${open.key}"]`);
    const pop = wrap?.querySelector<HTMLElement>("[data-pop]");
    if (!wrap || !pop) return;
    const r = root.current.getBoundingClientRect();
    const w = wrap.getBoundingClientRect();
    const left = Math.max(r.left, Math.min(w.left - 20, r.right - pop.offsetWidth));
    pop.style.left = `${Math.round(left - w.left)}px`;
  }, [open]);

  // Close on a press outside; re-place on resize (phones resize while scrolling).
  // Escape closes the open preview wherever focus is (WCAG 1.4.13: dismissible
  // without moving the pointer or focus). If focus was inside that mark or its
  // preview, it goes back to the mark; otherwise it stays where it is.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(`[data-ref="${open.key}"]`)) setOpen(null);
    };
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const wrap = root.current?.querySelector(`[data-ref="${open.key}"]`);
      const active = document.activeElement;
      // Inside the answer, Escape is ours: a surrounding dialog stays open.
      if (active && root.current?.contains(active)) e.preventDefault();
      setOpen(null);
      if (active && wrap?.contains(active) && active.id !== refId(open.key)) focusMark(open.key);
    };
    const place = () => setOpen((o) => (o ? { ...o } : o));
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("resize", place);
    };
  }, [open?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const show = (key: string, pinned: boolean) => setOpen((o) => (pinned || !o?.pinned ? { key, pinned } : o));
  const hide = (key: string, force = false) => setOpen((o) => (o?.key === key && (force || !o.pinned) ? null : o));

  // Back-links move focus to the mark, so keyboard and screen reader users land on it.
  const goTo = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!enhanced) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    history.replaceState(null, "", `#${id}`);
    el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  };

  const mark = (p: Extract<Part, { src: CitationSource }>) => {
    const key = `${p.src.id}-${p.k}`;
    const label = `${p.n}`;
    const face = markStyle === "bracket" ? `[${label}]` : label;
    const isOpen = open?.key === key;
    if (!enhanced) {
      return (
        <span className={s.ref} data-style={markStyle}>
          <a id={refId(key)} className={s.mark} href={`#${srcId(p.src.id)}`}>
            <span className={s.sr}>Source </span>
            {face}
          </a>
        </span>
      );
    }
    // Focus moving to another element closes even a pinned preview, so it never
    // covers the next mark. Focus leaving for nothing (a click on the preview's
    // text, or the window losing focus) only closes an unpinned one.
    const onBlur = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (!e.currentTarget.contains(next)) hide(key, Boolean(next));
    };
    return (
      <span
        className={s.ref}
        data-style={markStyle}
        data-ref={key}
        onBlur={onBlur}
        onMouseEnter={(e) => {
          if (!matchMedia("(hover: hover) and (pointer: fine)").matches || e.buttons) return;
          window.clearTimeout(hover.current);
          hover.current = window.setTimeout(() => show(key, false), 250);
        }}
        onMouseLeave={() => {
          window.clearTimeout(hover.current);
          hover.current = window.setTimeout(() => hide(key), 200);
        }}
      >
        <button
          type="button"
          id={refId(key)}
          className={s.mark}
          aria-expanded={isOpen}
          aria-controls={popId(key)}
          onClick={() => (isOpen && open?.pinned ? hide(key, true) : show(key, true))}
          onFocus={(e) => {
            if (quiet.current !== key && e.currentTarget.matches(":focus-visible")) show(key, false);
          }}
        >
          <span className={s.sr}>Source </span>
          {face}
        </button>
        <span id={popId(key)} className={s.pop} data-pop="" role="group" aria-label={`Source ${p.n}, preview`} hidden={!isOpen} data-reduced={reduced ? "" : undefined}>
          <span className={s.popMeta}>
            {p.src.publisher}
            {p.src.date ? (
              <>
                {" · "}
                <time dateTime={p.src.date}>{formatDate(p.src.date)}</time>
              </>
            ) : null}
          </span>
          <span className={s.popTitle}>{p.src.href ? <a href={p.src.href}>{p.src.title}</a> : p.src.title}</span>
          <q className={s.popQuote}>{p.src.passage}</q>
          <span className={s.popFoot}>
            {p.src.locator ? <span>{p.src.locator}</span> : null}
            <a href={`#${srcId(p.src.id)}`}>Source {p.n} in the list</a>
            <button
              type="button"
              className={s.popClose}
              onClick={() => {
                hide(key, true);
                focusMark(key);
              }}
            >
              Close
            </button>
          </span>
        </span>
      </span>
    );
  };

  return (
    <div ref={root} className={[s.root, className].filter(Boolean).join(" ")} data-enhanced={enhanced ? "" : undefined} data-scheme={scheme === "auto" ? undefined : scheme}>
      {question ? <p className={s.question}>{question}</p> : null}
      <div className={s.answer}>
        {paras.map((parts, pi) => (
          <p key={pi}>
            {parts.map((p, i) => ("text" in p ? <Fragment key={i}>{p.text}</Fragment> : <Fragment key={i}>{mark(p)}</Fragment>))}
          </p>
        ))}
      </div>
      <H className={s.sourcesTitle}>{sourcesTitle}</H>
      <ol className={s.sources}>
        {order.map((x, i) => {
          const cited = refs.get(x.id) ?? [];
          return (
            <li key={x.id} id={srcId(x.id)} className={s.source} tabIndex={-1}>
              <span className={s.num} aria-hidden="true">
                {i + 1}
              </span>
              <div className={s.srcBody}>
                <p className={s.srcTitle}>{x.href ? <a href={x.href}>{x.title}</a> : x.title}</p>
                <p className={s.srcMeta}>
                  {x.publisher}
                  {x.date ? (
                    <>
                      {" · "}
                      <time dateTime={x.date}>{formatDate(x.date)}</time>
                    </>
                  ) : null}
                  {x.locator ? ` · ${x.locator}` : null}
                </p>
                <blockquote className={s.passage}>
                  <p>{x.passage}</p>
                </blockquote>
                {cited.length ? (
                  <p className={s.back}>
                    <span>Cited in the answer:</span>
                    {cited.map((c, k) => (
                      <a key={c.key} href={`#${refId(c.key)}`} onClick={(e) => goTo(e, refId(c.key))}>
                        <span aria-hidden="true">↑ {letter(k)}</span>
                        <span className={s.sr}>{`Back to mention ${letter(k)} of source ${i + 1}, paragraph ${c.para + 1}`}</span>
                      </a>
                    ))}
                  </p>
                ) : (
                  <p className={s.back}>Not cited in the answer.</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

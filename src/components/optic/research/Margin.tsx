"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { LINKS, money } from "./model";
import { useNumbers } from "./Numbers";
import s from "./margin.module.css";

/*
 * What travels beside the text. From 1000px: at the left the contents,
 * marking where the reader is; at the right the five figures, small, with the
 * ones the paragraph is talking about in full ink. Both step aside for
 * whatever is set across the page. Below that there is no margin, and one
 * shelf at the foot of the screen does the work of both.
 */

type Item = { id: string; label: string };
const Place = createContext<{ items: Item[]; here: string; said: string }>({ items: [], here: "", said: "" });

/**
 * Where the reader is: the heading last passed, and the figures the paragraph
 * in hand names. Watched once for everything that shows it, and not on scroll:
 * a mark is passed while it stands in a box that begins far above the screen
 * and ends at the line the eye reads on.
 */
export function Reading({ items, children }: { items: Item[]; children: ReactNode }) {
  const [at, setAt] = useState({ here: items[0]?.id ?? "", said: "" });
  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter((x): x is HTMLElement => !!x);
    const notes = [...document.querySelectorAll<HTMLElement>("[data-about]")];
    const passed = new Set<Element>();
    const io = new IntersectionObserver(
      (marks) => {
        for (const m of marks) passed[m.isIntersecting ? "add" : "delete"](m.target);
        const last = (of: HTMLElement[]) => of.filter((x) => passed.has(x)).at(-1);
        const here = (last(heads) ?? heads[0])?.id ?? "";
        const said = last(notes)?.dataset.about ?? "";
        setAt((o) => (o.here === here && o.said === said ? o : { here, said }));
      },
      { rootMargin: "100000px 0px -62% 0px" },
    );
    for (const x of [...heads, ...notes]) io.observe(x);
    return () => io.disconnect();
  }, [items]);
  return <Place value={{ items, ...at }}>{children}</Place>;
}

/* How near something set across the page may come before the margin makes room, in pixels: from below, the way it travels while the margin fades. */
const BELOW = 176;
const ABOVE = 24;

/** Whether something set across the page is passing the place where this stands; what stays beside it does not count. */
function useAway(ref: RefObject<HTMLElement | null>) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const near = new Set<Element>();
    let io: IntersectionObserver | undefined;
    const watch = () => {
      io?.disconnect();
      near.clear();
      /* Not on the page at this width: nothing to watch for. */
      if (!el.offsetHeight) return;
      const top = parseFloat(getComputedStyle(el).top);
      const foot = window.innerHeight - top - el.offsetHeight;
      const side = el.getBoundingClientRect();
      const right = document.documentElement.clientWidth - side.right;
      io = new IntersectionObserver(
        (marks) => {
          for (const m of marks) near[m.isIntersecting ? "add" : "delete"](m.target);
          setAway(near.size > 0);
        },
        { rootMargin: [ABOVE - top, -right, BELOW - foot, -side.left].map((x) => `${Math.round(x)}px`).join(" ") },
      );
      for (const x of document.querySelectorAll("[data-wide]")) io.observe(x);
    };
    const size = new ResizeObserver(watch);
    size.observe(el);
    window.addEventListener("resize", watch);
    return () => {
      size.disconnect();
      window.removeEventListener("resize", watch);
      io?.disconnect();
    };
  }, [ref]);
  return away ? "" : undefined;
}

export function Contents() {
  const { items, here } = use(Place);
  const ref = useRef<HTMLElement>(null);
  return (
    <nav ref={ref} className={s.contents} aria-label="Contents" data-away={useAway(ref)}>
      <ol role="list">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={here === i.id ? "true" : undefined}>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Margin() {
  const { chain, changed, reset } = useNumbers();
  const { said } = use(Place);
  const ref = useRef<HTMLElement>(null);
  const on = said.split(" ").filter(Boolean).map(Number);
  return (
    <aside ref={ref} className={s.chain} aria-label="The five figures" tabIndex={-1} data-away={useAway(ref)}>
      <ol role="list">
        {LINKS.map((l, i) => (
          <li key={l.key} data-on={on.includes(i) ? "" : undefined}>
            <span className="sr-only">{l.name}: </span>
            {money(l.key, chain[l.key])}
          </li>
        ))}
      </ol>
      <p aria-hidden="true">{LINKS[on.at(-1) ?? -1]?.name}</p>
      {changed && (
        <button
          type="button"
          onClick={() => {
            /* The button goes with the change it undoes; the keyboard stays where it was. */
            ref.current?.focus({ preventScroll: true });
            reset();
          }}
        >
          Back to the example
        </button>
      )}
    </aside>
  );
}

/** Where the reader is, and what a click is worth. It opens on the contents. */
export function Shelf() {
  const { chain } = useNumbers();
  const { items, here } = use(Place);
  const [open, setOpen] = useState(false);
  const now = items.find((i) => i.id === here) ?? items[0];
  return (
    <nav className={s.shelf} aria-label="Contents" data-open={open ? "" : undefined} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {open && (
        <ol role="list">
          {items.map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`} aria-current={here === i.id ? "true" : undefined} onClick={() => setOpen(false)}>
                {i.label}
              </a>
            </li>
          ))}
        </ol>
      )}
      <button type="button" aria-expanded={open} onClick={() => setOpen((x) => !x)}>
        <span>{open ? "Close" : now?.label}</span>
        <span className={s.sum}>
          <b>{money("click", chain.click)}</b> a click
        </span>
        <svg viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2.5 9 7 4.5 11.5 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </nav>
  );
}

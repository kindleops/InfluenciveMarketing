"use client";

import { useEffect, useState } from "react";
import { LINKS, money } from "./model";
import { useNumbers } from "./Numbers";
import s from "./margin.module.css";

/*
 * What travels beside the text. On a wide screen: at the left the contents,
 * marking where the reader is; at the right the five figures, small, with the
 * ones the paragraph is talking about in full ink. On a phone both fold into
 * one shelf at the foot of the screen.
 */

type Item = { id: string; label: string };

/** The heading last passed, and the figures the paragraph in hand names. */
function useReading(items: Item[]) {
  const [here, setHere] = useState(items[0]?.id ?? "");
  const [said, setSaid] = useState("");
  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter((x): x is HTMLElement => !!x);
    const said = [...document.querySelectorAll<HTMLElement>("[data-about]")];
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = window.innerHeight * 0.38;
      let at = heads[0]?.id ?? "";
      for (const h of heads) if (h.getBoundingClientRect().top <= line) at = h.id;
      setHere(at);
      let about = "";
      for (const p of said) {
        if (p.getBoundingClientRect().top > line) break;
        if (p.dataset.about) about = p.dataset.about;
      }
      setSaid(about);
    };
    const queue = () => {
      raf ||= requestAnimationFrame(read);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(raf);
    };
  }, [items]);
  return { here, said };
}

export function Contents({ items }: { items: Item[] }) {
  const { here } = useReading(items);
  return (
    <nav className={s.contents} aria-label="Contents">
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

const NONE: Item[] = [];
export function Margin({ names }: { names: string[] }) {
  const { chain, changed, reset } = useNumbers();
  const { said } = useReading(NONE);
  const on = said.split(" ").filter(Boolean).map(Number);
  const last = on.length ? on[on.length - 1] : -1;
  return (
    <aside className={s.chain} aria-label="The five figures" tabIndex={-1}>
      <ol role="list">
        {LINKS.map((l, i) => (
          <li key={l.key} data-on={on.includes(i) ? "" : undefined}>
            <span className="sr-only">{names[i]}: </span>
            {money(l.key, chain[l.key])}
          </li>
        ))}
      </ol>
      <p aria-hidden="true">{last >= 0 ? names[last] : ""}</p>
      {changed && (
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.parentElement?.focus({ preventScroll: true });
            reset();
          }}
        >
          Back to the example
        </button>
      )}
    </aside>
  );
}

/** The phone's shelf: where the reader is, and what a click is worth. It opens on the contents. */
export function Shelf({ items }: { items: Item[] }) {
  const { chain } = useNumbers();
  const { here } = useReading(items);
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
        <b>{money("click", chain.click)}</b>
        <svg viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2.5 9 7 4.5 11.5 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </nav>
  );
}

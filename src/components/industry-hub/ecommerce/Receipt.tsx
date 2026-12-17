"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./receipt.module.css";

/*
 * How the services connect, shown as what they share: an order, read to
 * the dollar. Each line was written by a service, and the foot is what the
 * order left once every cost was taken. The visitor can turn from the
 * customer's first order to her second: the services that found her cost
 * almost nothing the second time, and the margin shows it.
 *
 * It waits below the fold and prints once when seen (about two seconds);
 * with reduced motion it is simply there. Hartwold is fictional, and the
 * figures are a fictional store's working data.
 */

type Line = { what: string; by: string; amount: number | null };
const ORDERS = {
  first: {
    tab: "First order",
    no: "Order Q-20417",
    date: "Fri, Mar 26, 2027",
    item: "The Dutch Oven, 5.5 qt · Juniper",
    lines: [
      { what: "Searched for a 5.5 qt Dutch oven; the AI answer cited the size guide", by: "SEO", amount: null },
      { what: "Clicked the shopping ad, bid on margin", by: "Paid media", amount: -64 },
      { what: "Asked the assistant about induction", by: "AI agent", amount: null },
      { what: "Welcome code at checkout", by: "Email", amount: -12 },
      { what: "Product cost, shipping and card fees", by: "Store", amount: -111 },
    ] as Line[],
    revenue: 245,
  },
  second: {
    tab: "Second order",
    no: "Order Q-31260",
    date: "Tue, Nov 16, 2027",
    item: "The Braiser, 3.5 qt · Oat",
    lines: [
      { what: "Read the braise recipe in the post-purchase email", by: "Email", amount: null },
      { what: "Tapped the care text three weeks after delivery", by: "SMS", amount: -5 },
      { what: "Came back through the journal to the braiser", by: "Content", amount: null },
      { what: "No discount: a returning customer", by: "Lifecycle", amount: 0 },
      { what: "Product cost, shipping and card fees", by: "Store", amount: -96 },
    ] as Line[],
    revenue: 210,
  },
};
type Key = keyof typeof ORDERS;
const money = (v: number) => (v < 0 ? `\u2212$${-v}` : `$${v}`);

export function Receipt() {
  const root = useRef<HTMLElement>(null);
  const [state, setState] = useState<"rest" | "armed" | "seen" | "done">("rest");
  const [key, setKey] = useState<Key>("first");
  const o = ORDERS[key];
  const left = o.revenue + o.lines.reduce((a, l) => a + (l.amount ?? 0), 0);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setState("seen");
        io.disconnect();
        // Printed: a later change of order reprints quickly.
        window.setTimeout(() => setState("done"), 2000);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <article ref={root} className={s.receipt} data-stage={state} aria-label="One Hartwold customer's orders, read to the dollar">
      <div className={s.tabs} role="group" aria-label="Which order">
        {(Object.keys(ORDERS) as Key[]).map((k) => (
          <button key={k} type="button" className={s.tab} aria-pressed={key === k} onClick={() => setKey(k)}>
            {ORDERS[k].tab}
          </button>
        ))}
      </div>
      <header className={s.head}>
        <p className={s.word}>Hartwold</p>
        <p className={s.meta}>
          {o.no} · {o.date}
        </p>
        <p className={s.item}>
          <span>{o.item}</span>
          <span className={s.amount}>{money(o.revenue)}</span>
        </p>
      </header>
      <ol key={key} className={s.lines}>
        {o.lines.map((l, i) => (
          <li key={l.what} className={s.line} style={{ "--i": i } as CSSProperties}>
            <span className={s.what}>{l.what}</span>
            <span className={s.by}>{l.by}</span>
            <span className={s.amount}>{l.amount === null ? "\u2014" : money(l.amount)}</span>
          </li>
        ))}
      </ol>
      <p key={`t-${key}`} className={s.total}>
        <span>What the order left</span>
        <span className={s.amount}>{money(left)}</span>
      </p>
      <p className={s.foot}>The second order costs almost nothing to win. Every service is built to earn it.</p>
    </article>
  );
}

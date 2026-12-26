"use client";

import Link from "next/link";
import { Fragment, useEffect, useId, useState } from "react";
import c from "@/components/optic/controls.module.css";
import { topicId } from "./topics";
import { curly, heading } from "./typeset";
import s from "./library.module.css";

type Item = { slug: string; question: string; topic: string; lead: string };

/** Questions a phone or a tablet shows of a topic before the rest is asked for. */
const LIMIT = 2;
/** A list folds only when that puts away more than one row. */
const folds = (n: number) => n > LIMIT + 1;

/** The topics stand in two even lines: the first ends here. */
const TURN = "Paid media";

/** For matching: lower case, and either kind of quote finds the other. */
const plain = (t: string) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

/**
 * Every question by topic, found by typing or by topic. The full list is in
 * the server-rendered HTML; the search only hides rows, and phones and
 * tablets fold the longer topics. Arriving at a topic's anchor opens that topic in full.
 */
export function AnswersLibrary({ items, topics }: { items: Item[]; topics: string[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All");
  const [open, setOpen] = useState<string[]>([]);
  const id = useId();

  useEffect(() => {
    const fromHash = () => {
      const t = topics.find((x) => `#${topicId(x)}` === window.location.hash);
      if (t) setOpen((o) => (o.includes(t) ? o : [...o, t]));
    };
    const raf = requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [topics]);

  const words = plain(query).split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || topic !== "All";
  const match = (it: Item) => (topic === "All" || it.topic === topic) && words.every((w) => plain(`${it.question} ${it.lead} ${it.topic}`).includes(w));
  const count = items.filter(match).length;

  return (
    <div>
      <div className={`${c.field} ${s.search}`}>
        <label htmlFor={id} className="sr-only">
          <span>Search the questions</span>
        </label>
        <svg className={s.glass} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.4" cy="10.4" r="6.9" />
          <path d="m15.5 15.5 5.4 5.4" />
        </svg>
        <input id={id} type="search" placeholder="Search questions" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" spellCheck={false} enterKeyHint="search" />
      </div>
      <p className={s.count} role="status">
        {filtering ? `${count} of ${items.length} questions` : `${items.length} questions`}
      </p>
      <div className={s.by} role="group" aria-label="Filter by topic">
        {["All", ...topics].map((t) => (
          <Fragment key={t}>
            <button
              type="button"
              aria-pressed={topic === t}
              onClick={(e) => {
                setTopic(t);
                // On a phone the topics are one shelf: the chosen one comes to its middle.
                const shelf = e.currentTarget.parentElement;
                if (shelf && shelf.scrollWidth > shelf.clientWidth)
                  shelf.scrollTo({ left: e.currentTarget.offsetLeft - (shelf.clientWidth - e.currentTarget.offsetWidth) / 2, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
              }}
            >
              {t}
            </button>
            {t === TURN && <i className={s.turn} />}
          </Fragment>
        ))}
      </div>

      {topics.map((t) => {
        const all = items.filter((it) => it.topic === t);
        const shown = all.filter(match);
        const folded = !filtering && !open.includes(t) && folds(all.length);
        const tid = topicId(t);
        return (
          <section key={t} id={tid} className={s.topic} hidden={shown.length === 0} aria-labelledby={`${tid}-title`}>
            <h2 id={`${tid}-title`}>{t}</h2>
            <ul role="list" id={`${tid}-list`}>
              {all.map((it) => {
                const i = shown.indexOf(it);
                return (
                  <li key={it.slug} hidden={i < 0} data-extra={folded && i >= LIMIT ? "" : undefined}>
                    <Link href={`/answers/${it.slug}`}>
                      <span className={s.q}>{curly(it.question)}</span>
                      <span className={s.lead}>{heading(it.lead)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {folded && (
              <button type="button" className={s.more} aria-expanded={false} aria-controls={`${tid}-list`} onClick={() => setOpen((o) => [...o, t])}>
                All {all.length} questions on {t}
              </button>
            )}
          </section>
        );
      })}

      {count === 0 && (
        <p className={s.none} role="status">
          No question matches that yet. <Link href="/start">Ask us yours</Link>
        </p>
      )}
    </div>
  );
}

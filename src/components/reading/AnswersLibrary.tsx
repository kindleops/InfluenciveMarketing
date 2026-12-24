"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Arrow } from "@/components/ui/Button";
import { topicId } from "./topics";
import { curly } from "./typeset";
import s from "./library.module.css";

type Item = { slug: string; question: string; topic: string; lead: string };

/** Questions shown per topic before "Show all". */
const LIMIT = 5;
/** The same, on a phone (hidden by the stylesheet). */
const PHONE_LIMIT = 3;
/** A list folds only when that puts away more than two rows. */
const folds = (n: number, limit: number) => n > limit + 2;

/** For matching: lower case, and either kind of quote finds the other. */
const plain = (t: string) =>
  t
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');

/**
 * Every question, grouped by topic, filterable as you type and by topic.
 * The full list is in the server-rendered HTML; filtering and folding only
 * hide rows. Arriving at a topic's anchor opens that topic in full.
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
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [topics]);

  const words = plain(query).split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || topic !== "All";
  const match = (it: Item) => (topic === "All" || it.topic === topic) && words.every((w) => plain(`${it.question} ${it.lead} ${it.topic}`).includes(w));
  const count = items.filter(match).length;

  return (
    <div className={s.lib}>
      <div className={s.tools}>
        <div className={s.field}>
          <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="m12.2 12.2 3.6 3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <label htmlFor={id} className="sr-only">
            Search the questions
          </label>
          <input id={id} type="search" className={s.input} placeholder="Search questions" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" spellCheck={false} />
          <span className={s.count} role="status">
            {filtering ? `${count} of ${items.length}` : `${items.length} questions`}
          </span>
        </div>
        <div className={s.chips} role="group" aria-label="Filter by topic">
          {["All", ...topics].map((t) => (
            <button key={t} type="button" className={s.chip} aria-pressed={topic === t} onClick={() => setTopic(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className={s.topics}>
        {topics.map((t) => {
          const all = items.filter((it) => it.topic === t);
          const shown = all.filter(match);
          const closed = !filtering && !open.includes(t);
          const folded = closed && folds(all.length, LIMIT);
          const foldedPhone = closed && folds(all.length, PHONE_LIMIT);
          const tid = topicId(t);
          return (
            <section key={t} id={tid} className={s.topic} hidden={shown.length === 0} data-folded={foldedPhone ? "" : undefined} aria-labelledby={`${tid}-title`}>
              <div className={s.topicHead}>
                <h2 id={`${tid}-title`} className={s.topicTitle}>
                  {t}
                </h2>
                <span className={s.topicCount}>{all.length}</span>
              </div>
              <ul className={s.rows} role="list" id={`${tid}-list`}>
                {all.map((it) => {
                  const i = shown.indexOf(it);
                  return (
                    <li key={it.slug} hidden={i < 0 || (folded && i >= LIMIT)} data-extra={foldedPhone && i >= PHONE_LIMIT ? "" : undefined}>
                      <Link href={`/answers/${it.slug}`} className={s.row}>
                        <span className={s.q}>{curly(it.question)}</span>
                        <span className={s.lead}>{curly(it.lead)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {foldedPhone && (
                <button type="button" className={s.more} data-phone-only={folded ? undefined : ""} aria-expanded={false} aria-controls={`${tid}-list`} onClick={() => setOpen((o) => [...o, t])}>
                  All {all.length} questions on {t} <Arrow />
                </button>
              )}
            </section>
          );
        })}
      </div>

      {count === 0 && (
        <p className={s.none} role="status">
          No question matches that yet. <Link href="/start">Ask us yours</Link>
        </p>
      )}
    </div>
  );
}

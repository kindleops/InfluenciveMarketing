"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import s from "./lower.module.css";

/*
 * The /services/seo lower run, in the page's own world: what an engagement
 * covers, as six rows on one sheet of the workspace's paper; the questions as
 * a query console you can search (matches set bold, as a results page sets
 * them); and the onward index as one compact band. Every area, question,
 * answer and link is in the server HTML; the search only hides what does
 * not match.
 */

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const words = (q: string) =>
  q
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1);

/** The text with every search term set bold. With no terms, the plain text. */
function marked(text: string, terms: string[]): ReactNode {
  if (!terms.length) return text;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return text.split(re).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));
}

/** The answer settles in as its question opens. */
const settle = (e: SyntheticEvent<HTMLDetailsElement>) => {
  const d = e.currentTarget;
  if (!d.open || reduced()) return;
  d.querySelector("p")?.animate([{ opacity: 0, transform: "translateY(-4px)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
};

export function Queries({ faqs, ask }: { faqs: { q: string; a: string }[]; ask: string }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const terms = words(query);
  const hit = (f: { q: string; a: string }) => terms.every((t) => `${f.q} ${f.a}`.toLowerCase().includes(t));
  const count = faqs.filter(hit).length;
  return (
    <div className={s.console}>
      <div className={s.field}>
        <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10 10l3.4 3.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <label htmlFor={id} className="sr-only">
          Search the questions
        </label>
        <input id={id} type="search" className={s.input} placeholder="Search the questions" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" spellCheck={false} />
        <span className={s.count} role="status">
          {count} of {faqs.length}
        </span>
      </div>
      <div className={s.qs}>
        {faqs.map((f) => (
          <details key={f.q} className={s.q} hidden={!hit(f)} onToggle={settle}>
            <summary>
              <span>{marked(f.q, terms)}</span>
              <svg className={s.chev} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <p>{marked(f.a, terms)}</p>
          </details>
        ))}
        {count === 0 && (
          <p className={s.none}>
            No question matches that. <Link href={ask}>Ask us yours</Link>.
          </p>
        )}
      </div>
    </div>
  );
}

type Group = { label: string; links: { label: string; href: string }[] };

/**
 * The onward links as one compact band: each group a line, its links run
 * on after its label. On a phone each group opens on request.
 */
export function Index({ id, title, groups }: { id: string; title: string; groups: Group[] }) {
  const shown = groups.filter((g) => g.links.length > 0);
  return (
    <section className={s.index} id={id} aria-labelledby={`${id}-title`}>
      <div className={`${s.wrap} ${s.indexGrid}`}>
        <h2 id={`${id}-title`} className={s.indexTitle}>
          {title}
        </h2>
        <div className={s.groups}>
          {shown.map((g) => (
            <IndexGroup key={g.label} group={g} />
          ))}
        </div>
      </div>
    </section>
  );
}

function IndexGroup({ group }: { group: Group }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <nav aria-label={group.label} className={s.group} data-open={open ? "" : undefined}>
      <h3 className={s.groupLabel}>
        <span className={s.groupText}>{group.label}</span>
        <button type="button" className={s.groupToggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          <span>{group.label}</span>
          <span className={s.groupCount}>{group.links.length}</span>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </h3>
      <ul role="list" id={id}>
        {group.links.map((l) => (
          <li key={l.href}>
            <Link href={l.href}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const AREAS = [
  { id: "technical", title: "Technical", text: "What lets a search engine reach, read and trust every page.", items: ["Crawling and indexing", "Redirects and status codes", "Page speed", "Structured data"] },
  { id: "architecture", title: "Architecture", text: "How the pages link, so the ones that matter are found and understood.", items: ["Internal links", "URL structure", "Canonicals", "Orphaned pages"] },
  { id: "content", title: "Content", text: "Pages that answer what buyers search for, clearly enough to be quoted.", items: ["Query research", "Page briefs", "Rewrites", "Answers AI can cite"] },
  { id: "local", title: "Local", text: "Where you work, stated the same way everywhere a search engine looks.", items: ["Business profile", "Location pages", "Listings", "Review markup"] },
  { id: "authority", title: "Authority", text: "Mentions and links from sites your buyers already read.", items: ["Digital PR", "Partner links", "Unlinked mentions", "Lost links reclaimed"] },
  { id: "measurement", title: "Measurement", text: "Positions, citations and inquiries, read together in one place.", items: ["Rank tracking", "AI answer citations", "Search Console", "Analytics"] },
];

/**
 * What an engagement covers, set as one sheet of the workspace's paper: a
 * ruled table, an area to a row (what it is for, then what it includes), and
 * who does the work along its foot. The rows settle in as it comes into view.
 */
export function Scope() {
  const sheet = useRef<HTMLDivElement>(null);
  const [reveal, setReveal] = useState<"" | "waiting" | "seen">("");
  useEffect(() => {
    const el = sheet.current;
    if (!el || reduced() || el.getBoundingClientRect().top < window.innerHeight) return;
    let done = 0;
    const raf = requestAnimationFrame(() => setReveal("waiting"));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        setReveal("seen");
        // Once settled, the rows answer the pointer without the reveal's stagger.
        done = window.setTimeout(() => setReveal(""), 900);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.clearTimeout(done);
    };
  }, []);
  return (
    <div ref={sheet} className={s.sheet} data-reveal={reveal ? "" : undefined} data-seen={reveal === "seen" ? "" : undefined}>
      <p className={s.sheetHead} aria-hidden="true">
        <span>Area</span>
        <span>What it is for</span>
        <span>What it includes</span>
      </p>
      <ul className={s.areas} role="list">
        {AREAS.map((a) => (
          <li key={a.id} className={s.area}>
            <h3 className={s.areaTitle}>{a.title}</h3>
            <p className={s.areaText}>{a.text}</p>
            <p className={s.areaList}>{a.items.join("\u00a0· ")}</p>
          </li>
        ))}
      </ul>
      <p className={s.sheetFoot}>An SEO lead runs each engagement, with a technical specialist, a content strategist and writers who know your field.</p>
    </div>
  );
}

/** Under the sheet: who the work is not for. */
export function Fit() {
  return (
    <div className={s.scopeFoot}>
      <div className={s.fit}>
        <h3 className={s.fitTitle}>Not the right fit if you want</h3>
        <ul className={s.fitList} role="list">
          <li>Promised rankings, or a set number of links.</li>
          <li>
            Traffic next week. That is <Link href="/services/paid-media">paid media</Link>.
          </li>
          <li>Results without changes to your templates or hosting.</li>
        </ul>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import s from "./lower.module.css";

/*
 * The /services/seo lower run, in the page's own world: the questions are a
 * query console you can search (matches set bold, as a results page sets
 * them), and the onward index reads out the address of the page under the
 * pointer, as a crawler's log would. Every question, answer and link is in
 * the server HTML; the search only hides what does not match.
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
              <svg className={s.qIcon} width="13" height="13" viewBox="0 0 15 15" aria-hidden="true">
                <circle cx="6.5" cy="6.5" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <path d="M10 10l3.4 3.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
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
 * The onward links, grouped, with a readout of the address under the pointer
 * or focus. On a phone each group opens on request.
 */
export function Index({ id, title, here, groups }: { id: string; title: string; here: string; groups: Group[] }) {
  const [at, setAt] = useState<string | null>(null);
  const shown = groups.filter((g) => g.links.length > 0);
  return (
    <section className={s.index} id={id} aria-labelledby={`${id}-title`}>
      <div className={s.wrap}>
        <header className={s.indexHead}>
          <h2 id={`${id}-title`} className={s.indexTitle}>
            {title}
          </h2>
          <p className={s.readout} aria-hidden="true" data-on={at ? "" : undefined}>
            {at ?? here}
          </p>
        </header>
        <div className={s.groups} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}>
          {shown.map((g) => (
            <IndexGroup key={g.label} group={g} point={setAt} />
          ))}
        </div>
      </div>
    </section>
  );
}

function IndexGroup({ group, point }: { group: Group; point: (href: string) => void }) {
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
            <Link href={l.href} onPointerEnter={() => point(l.href)} onFocus={() => point(l.href)}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ---- beside the close: the firm's year for one query ---------------------- */

/** Pennoway's position for the demonstration's query, month by month, through the plan. */
const RANKS = [4, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2];
const MARKS = [
  { month: 1, label: "Feb" },
  { month: 4, label: "May" },
  { month: 8, label: "Sep" },
];
const T = { w: 440, h: 196, l: 28, r: 12, t: 30, b: 30 };
const tx = (i: number) => T.l + (i / 11) * (T.w - T.l - T.r);
const ty = (rank: number) => T.t + ((rank - 1) / 3) * (T.h - T.t - T.b);
/* A step line: across at the old position, then up at the month it moved. */
const TRACK = RANKS.map((r, i) => (i ? `H${tx(i).toFixed(1)}V${ty(r).toFixed(1)}` : `M${tx(0).toFixed(1)} ${ty(r).toFixed(1)}`)).join("");

/**
 * The close's artefact: the fictional firm's position for the
 * demonstration's query across the year of its plan, drawn as a rank
 * track, with the month it entered the AI answer. It draws itself once,
 * the first time it is seen; the server HTML has it whole.
 */
export function RankTrack({ client, query }: { client: string; query: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg || reduced()) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const ease = "cubic-bezier(0.2, 0.7, 0.2, 1)";
        const path = svg.querySelector<SVGPathElement>("[data-track]");
        if (path) {
          const len = path.getTotalLength();
          path.animate([{ strokeDasharray: `${len}`, strokeDashoffset: `${len}` }, { strokeDasharray: `${len}`, strokeDashoffset: "0" }], { duration: 1100, easing: ease });
        }
        svg.querySelectorAll<SVGElement>("[data-mark]").forEach((m) =>
          m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 160 + Number(m.dataset.mark) * 85, easing: ease, fill: "backwards" }),
        );
      },
      { threshold: 0.6 },
    );
    io.observe(svg);
    return () => io.disconnect();
  }, []);
  return (
    <figure className={s.track}>
      <figcaption className={s.trackHead}>
        <span className={s.trackClient}>{client}</span>
        <span className={s.trackQuery}>“{query}”</span>
      </figcaption>
      <svg ref={ref} className={s.trackSvg} viewBox={`0 0 ${T.w} ${T.h}`} role="img" aria-label={`${client}'s position for “${query}” through the year of its plan: fourth in January, third from February, second from May, and cited in the AI answer from September.`}>
        {[1, 2, 3, 4].map((r) => (
          <g key={r}>
            <line className={s.trackGrid} x1={T.l} x2={T.w - T.r} y1={ty(r)} y2={ty(r)} />
            <text className={s.trackAxis} x={T.l - 12} y={ty(r) + 4} textAnchor="end">
              {r}
            </text>
          </g>
        ))}
        <line className={s.trackBefore} x1={T.l} x2={T.w - T.r} y1={ty(4)} y2={ty(4)} />
        <path className={s.trackLine} data-track="" d={TRACK} />
        {MARKS.map((m) => (
          <g key={m.label} data-mark={m.month}>
            <circle className={s.trackDot} cx={tx(m.month)} cy={ty(RANKS[m.month])} r="3.5" />
            <text className={s.trackAxis} x={tx(m.month)} y={T.h - 8} textAnchor="middle">
              {m.label}
            </text>
          </g>
        ))}
        <g data-mark={9}>
          <circle className={s.trackCited} cx={tx(8)} cy={ty(2)} r="8" />
          <text className={s.trackNote} x={tx(8)} y={ty(2) - 16} textAnchor="middle">
            Cited in the AI answer
          </text>
        </g>
        <text className={`${s.trackAxis} ${s.trackStart}`} x={T.l} y={T.h - 8} textAnchor="start">
          Jan
        </text>
        <text className={s.trackAxis} x={T.w - T.r} y={T.h - 8} textAnchor="end">
          Dec
        </text>
      </svg>
    </figure>
  );
}

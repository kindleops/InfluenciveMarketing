"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode, type SyntheticEvent } from "react";
import { MONTHS, STEPS } from "./model";
import s from "./lower.module.css";

/*
 * The /services/seo lower run, in the page's own world: the questions are a
 * query console you can search (matches set bold, as a results page sets
 * them), and the onward index is one compact band. Every question, answer
 * and link is in the server HTML; the search only hides what does not match.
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

/* ---- beside the close: the firm's year for one query ---------------------- */

/** Pennoway's position for the demonstration's query, month by month, through the plan. */
const RANKS = [4, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2];
/** The month it entered the AI answer: the plan's last step. */
const CITED = STEPS[2].month;
const T = { w: 460, h: 196, l: 30, r: 14, t: 30, b: 30 };
const tx = (i: number) => T.l + (i / 11) * (T.w - T.l - T.r);
const ty = (rank: number) => T.t + ((rank - 1) / 3) * (T.h - T.t - T.b);
/* A step line: across at the old position, then up at the month it moved. */
const TRACK = RANKS.map((r, i) => (i ? `H${tx(i).toFixed(1)}V${ty(r).toFixed(1)}` : `M${tx(0).toFixed(1)} ${ty(r).toFixed(1)}`)).join("");
const ORDINAL = ["", "1st", "2nd", "3rd", "4th"];
const FULL_MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** What the track says about one month: its position, and the step that moved it there. */
function reading(i: number) {
  const step = STEPS.find((st) => st.month === i);
  return { month: FULL_MONTH[i], rank: ORDINAL[RANKS[i]], note: step ? step.label : i > CITED ? "Cited in the AI answer" : i === 0 ? "Before the plan" : "" };
}

/**
 * The close's artefact: the fictional firm's position for the
 * demonstration's query across the year of its plan, drawn as a rank track
 * in the demonstration's graphite, with the month it entered the AI answer.
 * It draws itself once, the first time it is seen (the server HTML has it
 * whole), and then answers the pointer (or a tap on a phone): the month
 * under it, the position that month and the step that moved it.
 */
export function RankTrack({ client, query }: { client: string; query: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [at, setAt] = useState<number | null>(null);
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
          path.animate([{ strokeDasharray: `${len}`, strokeDashoffset: `${len}` }, { strokeDasharray: `${len}`, strokeDashoffset: "0" }], { duration: 900, easing: ease });
        }
        svg.querySelectorAll<SVGElement>("[data-mark]").forEach((m) =>
          m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 140 + Number(m.dataset.mark) * 70, easing: ease, fill: "backwards" }),
        );
      },
      { threshold: 0.6 },
    );
    io.observe(svg);
    return () => io.disconnect();
  }, []);

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * T.w;
    setAt(Math.max(0, Math.min(11, Math.round(((x - T.l) / (T.w - T.l - T.r)) * 11))));
  };
  /* At rest it reads the latest month; the steps are named as the pointer finds them. */
  const r = at === null ? { ...reading(11), note: "" } : reading(at);

  return (
    <figure className={s.track}>
      <figcaption className={s.trackHead}>
        <span className={s.trackClient}>{client}</span>
        <span className={s.trackQuery}>“{query}”</span>
      </figcaption>
      <p className={s.trackRead} aria-hidden="true" data-on={at !== null ? "" : undefined}>
        <span className={s.trackRank}>{r.rank}</span>
        <span className={s.trackMonth}>in {r.month}</span>
        {r.note && <span className={s.trackStep}>{r.note}</span>}
      </p>
      <svg
        ref={ref}
        className={s.trackSvg}
        viewBox={`0 0 ${T.w} ${T.h}`}
        role="img"
        aria-label={`${client}'s position for “${query}” through the year of its plan: fourth in January, third from February, second from May, and cited in the AI answer from September.`}
        onPointerMove={(e) => e.pointerType === "mouse" && point(e)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)}
        onPointerDown={(e) => e.pointerType !== "mouse" && point(e)}
      >
        {[1, 2, 3, 4].map((n) => (
          <g key={n}>
            <line className={s.trackGrid} x1={T.l} x2={T.w - T.r} y1={ty(n)} y2={ty(n)} />
            <text className={s.trackAxis} x={T.l - 14} y={ty(n) + 4} textAnchor="end">
              {n}
            </text>
          </g>
        ))}
        <line className={s.trackBefore} x1={T.l} x2={T.w - T.r} y1={ty(4)} y2={ty(4)} />
        <rect className={s.trackCitedBand} x={tx(CITED)} y={T.t - 4} width={tx(11) - tx(CITED)} height={T.h - T.t - T.b + 8} rx="4" />
        <path className={s.trackLine} data-track="" d={TRACK} />
        {STEPS.map((st, k) => (
          <g key={st.label} data-mark={k}>
            <circle className={s.trackDot} cx={tx(st.month)} cy={ty(RANKS[st.month])} r="3.5" />
            <text className={s.trackAxis} x={tx(st.month)} y={T.h - 8} textAnchor="middle">
              {MONTHS[st.month]}
            </text>
          </g>
        ))}
        <g data-mark={3}>
          <circle className={s.trackCited} cx={tx(CITED)} cy={ty(2)} r="8" />
          <text className={s.trackNote} x={tx(CITED)} y={ty(2) - 16} textAnchor="middle">
            Cited in the AI answer
          </text>
        </g>
        <text className={`${s.trackAxis} ${s.trackStart}`} x={tx(0)} y={T.h - 8} textAnchor="middle">
          Jan
        </text>
        <text className={s.trackAxis} x={tx(11)} y={T.h - 8} textAnchor="middle">
          Dec
        </text>
        {at !== null && (
          <g className={s.trackCursor}>
            <line x1={tx(at)} x2={tx(at)} y1={T.t - 6} y2={T.h - T.b + 4} />
            <circle cx={tx(at)} cy={ty(RANKS[at])} r="4.5" />
          </g>
        )}
        <rect x={T.l - 16} y={0} width={T.w - T.l + 16} height={T.h} fill="transparent" />
      </svg>
    </figure>
  );
}

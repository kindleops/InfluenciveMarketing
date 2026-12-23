"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { DEPARTMENTS, stackOf, type Flow } from "@/content/flows";
import { PLAY_FLOW_EVENT } from "./play";
import s from "./library.module.css";

/*
 * Every example flow as a card: the chain of tools, the problem it answers,
 * what it does, where a person decides. Filters narrow the list by
 * department, industry, objective, tool and challenge; the choice is kept
 * in the query string (?department=finance) so a filtered view can be shared.
 * The server renders the full list; filters apply once the page is live.
 * On a phone each card folds its steps behind a button, so fifteen cards can
 * be scanned; without scripting they all stand open.
 */

const KEYS = ["department", "industry", "objective", "stack", "challenge"] as const;
type Key = (typeof KEYS)[number];
type Filters = Record<Key, string>;

const EMPTY: Filters = { department: "", industry: "", objective: "", stack: "", challenge: "" };

const LABEL: Record<Key, string> = {
  department: "Department",
  industry: "Industry",
  objective: "Objective",
  stack: "Tool",
  challenge: "Challenge",
};
const ANY: Record<Key, string> = {
  department: "All",
  industry: "Any industry",
  objective: "Any objective",
  stack: "Any tool",
  challenge: "Any challenge",
};

const slug = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function valuesOf(f: Flow, k: Key): string[] {
  switch (k) {
    case "department":
      return [f.department];
    case "industry":
      return f.industries;
    case "objective":
      return [f.objective];
    case "stack":
      return stackOf(f).map((x) => x.name);
    case "challenge":
      return [f.challenge];
  }
}

/** Whether a flow passes every active filter, optionally ignoring one facet (for counts). */
function passes(f: Flow, filters: Filters, except?: Key) {
  return KEYS.every((k) => k === except || !filters[k] || valuesOf(f, k).some((v) => slug(v) === filters[k]));
}

function optionsFor(flows: Flow[], k: Key): string[] {
  const all = Array.from(new Set(flows.flatMap((f) => valuesOf(f, k))));
  if (k === "department") return DEPARTMENTS.filter((d) => all.includes(d));
  return all.sort((a, b) => a.localeCompare(b));
}

const plural = (n: number) => `${n} example${n === 1 ? "" : "s"}`;

export function FlowLibrary({ flows, theaterId = "theater" }: { flows: Flow[]; theaterId?: string }) {
  const uid = useId();
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [unfolded, setUnfolded] = useState<string[]>([]);
  const options = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, optionsFor(flows, k)])) as Record<Key, string[]>, [flows]);

  // Read the query string once, after hydration, so the static HTML stays the full list.
  const synced = useRef(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = { ...EMPTY };
    for (const k of KEYS) {
      const v = params.get(k);
      if (v && options[k].some((o) => slug(o) === v)) next[k] = v;
    }
    if (KEYS.some((k) => next[k])) setFilters(next);
  }, [options]);

  // Keep the query string in step with the filters, without a navigation.
  useEffect(() => {
    if (!synced.current) {
      synced.current = true;
      return;
    }
    const url = new URL(window.location.href);
    for (const k of KEYS) {
      if (filters[k]) url.searchParams.set(k, filters[k]);
      else url.searchParams.delete(k);
    }
    if (url.href !== window.location.href) window.history.replaceState(null, "", url.href);
  }, [filters]);

  const shown = flows.filter((f) => passes(f, filters));
  const active = KEYS.filter((k) => filters[k]).length;
  const count = (k: Key, v: string) => flows.filter((f) => passes(f, filters, k) && valuesOf(f, k).includes(v)).length;
  const set = (k: Key, v: string) => setFilters((cur) => ({ ...cur, [k]: v }));

  return (
    <div className={s.library}>
      <div className={s.filters} role="search" aria-label="Filter the automation examples">
        <fieldset className={s.depts}>
          <legend className={s.legend}>{LABEL.department}</legend>
          <div className={s.chips}>
            <button type="button" className={s.chip} aria-pressed={!filters.department} onClick={() => set("department", "")}>
              {ANY.department}
            </button>
            {options.department.map((d) => (
              <button
                key={d}
                type="button"
                className={s.chip}
                aria-pressed={filters.department === slug(d)}
                onClick={() => set("department", filters.department === slug(d) ? "" : slug(d))}
              >
                {d}
                <span className={s.chipCount} aria-hidden="true">
                  {count("department", d)}
                </span>
                <span className="sr-only">, {plural(count("department", d))}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className={s.selects}>
          {(["industry", "objective", "stack", "challenge"] as const).map((k) => (
            <div key={k} className={s.field}>
              <label htmlFor={`${uid}-${k}`} className={s.legend}>
                {LABEL[k]}
              </label>
              <select id={`${uid}-${k}`} className={s.select} value={filters[k]} onChange={(e) => set(k, e.target.value)} data-set={filters[k] ? "" : undefined}>
                <option value="">{ANY[k]}</option>
                {options[k].map((v) => (
                  <option key={v} value={slug(v)}>
                    {k === "challenge" ? `“${v}”` : v} ({count(k, v)})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className={s.bar}>
          <p className={s.count} role="status" aria-live="polite" aria-atomic="true">
            {active ? `${plural(shown.length)} of ${flows.length}` : plural(shown.length)}
          </p>
          <button type="button" className={s.clear} onClick={() => setFilters(EMPTY)} disabled={!active}>
            Clear filters
          </button>
        </div>
      </div>

      <ul className={s.grid} role="list" data-stagger="">
        {shown.map((f) => {
          const chain = f.steps.filter((st, i, a) => a.findIndex((x) => x.sys.name === st.sys.name) === i);
          return (
            <li key={f.id} id={`flow-${f.id}`} className={s.card} data-pointer-light="" data-unfolded={unfolded.includes(f.id) ? "" : undefined}>
              <p className={s.team}>{f.department}</p>
              <h3>{f.title}</h3>
              <ol className={s.chain} aria-label={`Tools: ${chain.map((c) => c.sys.name).join(", ")}`}>
                {chain.map((st, i) => (
                  <li key={st.sys.name} style={{ "--i": i } as CSSProperties} data-ai={st.sys.mono === "AI" || undefined}>
                    <span className={s.mark} aria-hidden="true">
                      {st.sys.logo ? <BrandLogo slug={st.sys.logo} size={16} /> : <b>{st.sys.mono}</b>}
                    </span>
                    <span className={s.tip}>{st.sys.name}</span>
                  </li>
                ))}
              </ol>
              <p className={s.challenge}>
                <span>The problem</span>“{f.challenge}”
              </p>
              <p className={s.summary}>{f.summary}</p>
              <button
                type="button"
                className={s.fold}
                aria-expanded={unfolded.includes(f.id)}
                aria-controls={`${uid}-${f.id}`}
                onClick={() => setUnfolded((u) => (u.includes(f.id) ? u.filter((x) => x !== f.id) : [...u, f.id]))}
              >
                {f.steps.length} steps, and where a person decides<span className="sr-only">: {f.title}</span>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <div className={s.more} id={`${uid}-${f.id}`}>
              <ol className={s.steps}>
                {f.steps.map((st, i) => (
                  <li key={i} data-kind={st.kind}>
                    <span>{st.sys.name}</span>
                    {st.says}
                  </li>
                ))}
              </ol>
              <p className={s.person}>
                <i aria-hidden="true" />
                {f.person}
              </p>
              <dl className={s.facets}>
                <div>
                  <dt>Objective</dt>
                  <dd>{f.objective}</dd>
                </div>
                <div>
                  <dt>Suits</dt>
                  <dd>{f.industries.join(", ")}</dd>
                </div>
              </dl>
              </div>
              <div className={s.ctas}>
                <Link className={s.cta} href={`/start?need=automation&flow=${f.id}`}>
                  Build a workflow like this<span className="sr-only">: {f.title}</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2.5 6h7M6.5 3l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <a className={s.watch} href={`#${theaterId}`} onClick={() => window.dispatchEvent(new CustomEvent(PLAY_FLOW_EVENT, { detail: f.id }))}>
                  <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.6-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" fill="currentColor" />
                  </svg>
                  Watch it run<span className="sr-only">: {f.title}</span>
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      {shown.length === 0 && (
        <div className={s.empty}>
          <p className={s.emptyTitle}>No example matches all of those yet.</p>
          <p>Loosen a filter, or tell us about the workflow you have in mind and we will sketch how it could run.</p>
          <div className={s.ctas}>
            <button type="button" className={s.watch} onClick={() => setFilters(EMPTY)}>
              Clear filters
            </button>
            <Link className={s.cta} href="/start?need=automation">
              Describe your workflow
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

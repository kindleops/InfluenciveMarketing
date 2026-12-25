"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Select } from "@/components/optic/controls";
import o from "@/components/optic/optic.module.css";
import { Plus } from "@/components/optic/Plus";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { DEPARTMENTS, stackOf, type Flow, type FlowSystem } from "@/content/flows";
import { PLAY_FLOW_EVENT } from "./play";
import s from "./library.module.css";

/*
 * Every example flow as a line of a list: its name, the tools it runs
 * through, the problem it answers and where a person signs. A line opens in
 * place to the whole run, step by step. Filters narrow the list by
 * department, industry, objective, tool and challenge; the choice is kept in
 * the query string (?department=finance) so a filtered view can be shared.
 * The server renders the full list; filters apply once the page is live.
 * On a phone a closed line is only the name and its tools; without scripting
 * they all stand open.
 */

const KEYS = ["department", "industry", "objective", "stack", "challenge"] as const;
type Key = (typeof KEYS)[number];
type Filters = Record<Key, string>;

const EMPTY: Filters = {
  department: "",
  industry: "",
  objective: "",
  stack: "",
  challenge: "",
};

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

/** A tool of a flow: its own mark in the ink of the page, and its name. Typeform's mark is its name, too fine to read at this size. */
function Tool({ sys }: { sys: FlowSystem }) {
  return (
    <>
      {sys.logo && sys.logo !== "typeform" && <BrandLogo slug={sys.logo} size={15} />}
      {sys.name}
    </>
  );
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
  const turn = (id: string) => setUnfolded((u) => (u.includes(id) ? u.filter((x) => x !== id) : [...u, id]));
  const set = (k: Key, v: string) => setFilters((cur) => ({ ...cur, [k]: v }));

  return (
    <div className={s.library}>
      <div className={s.filters} role="search" aria-label="Filter the automation examples">
        <fieldset className={s.teams}>
          <legend>{LABEL.department}</legend>
          <div>
            <button type="button" aria-pressed={!filters.department} onClick={() => set("department", "")}>
              {ANY.department}
            </button>
            {options.department.map((d) => (
              <button key={d} type="button" aria-label={`${d}, ${plural(count("department", d))}`} aria-pressed={filters.department === slug(d)} onClick={() => set("department", filters.department === slug(d) ? "" : slug(d))}>
                {d}
              </button>
            ))}
          </div>
        </fieldset>
        <div className={s.selects}>
          {(["industry", "objective", "stack", "challenge"] as const).map((k) => (
            <Select
              key={k}
              label={LABEL[k]}
              value={filters[k]}
              onChange={(v) => set(k, v)}
              options={[
                { key: "", label: ANY[k] },
                ...options[k].map((v) => ({
                  key: slug(v),
                  label: `${k === "challenge" ? `“${v}”` : v} (${count(k, v)})`,
                })),
              ]}
            />
          ))}
        </div>
      </div>

      <div className={s.found}>
        <p role="status" aria-live="polite" aria-atomic="true">
          {active ? `${plural(shown.length)} of ${flows.length}` : plural(shown.length)}
        </p>
        {active > 0 && (
          <button type="button" className={o.link} onClick={() => setFilters(EMPTY)}>
            Clear filters
          </button>
        )}
      </div>

      <ul className={s.list} role="list">
        {shown.map((f) => {
          const open = unfolded.includes(f.id);
          return (
            <li key={f.id} id={`flow-${f.id}`} className={s.flow} data-open={open ? "" : undefined}>
              <div className={s.head}>
                <h3 className={o.title}>{f.title}</h3>
                <ul className={s.tools} role="list" aria-label="Tools it runs through">
                  {stackOf(f).map((sys) => (
                    <li key={sys.name}>
                      <Tool sys={sys} />
                    </li>
                  ))}
                </ul>
                <button type="button" className={s.fold} aria-expanded={open} aria-controls={`${uid}-${f.id}`} onClick={() => turn(f.id)}>
                  {f.steps.length} steps, and where a person decides
                  <span className="sr-only">
                    <span>: {f.title}</span>
                  </span>
                  <Plus />
                </button>
              </div>
              <div className={s.why}>
                <p className={o.sub}>“{f.challenge}”</p>
                <p className={s.person}>{f.person}</p>
              </div>
              <div className={s.acts}>
                <a href={`#${theaterId}`} className={o.link} onClick={() => window.dispatchEvent(new CustomEvent(PLAY_FLOW_EVENT, { detail: f.id }))}>
                  Watch it run
                  <span className="sr-only">
                    <span>: {f.title}</span>
                  </span>
                </a>
                <Link className={o.link} href={`/start?need=automation&flow=${f.id}`}>
                  Build a workflow like this
                  <span className="sr-only">
                    <span>: {f.title}</span>
                  </span>
                </Link>
                <button type="button" className={s.opener} aria-expanded={open} aria-controls={`${uid}-${f.id}`} aria-label={`The whole run: ${f.title}`} onClick={() => turn(f.id)}>
                  <Plus />
                </button>
              </div>
              <div className={s.run} id={`${uid}-${f.id}`}>
                <div>
                  <p className={o.lede}>{f.summary}</p>
                  <ol className={s.steps} role="list" style={{ "--n": f.steps.length } as CSSProperties}>
                    {f.steps.map((st, i) => (
                      <li key={i} data-kind={st.kind}>
                        <span>
                          <Tool sys={st.sys} />
                        </span>
                        {st.says}
                      </li>
                    ))}
                  </ol>
                  <dl className={s.facts}>
                    <div>
                      <dt>Department</dt>
                      <dd>{f.department}</dd>
                    </div>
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
              </div>
            </li>
          );
        })}
      </ul>

      {shown.length === 0 && (
        <div className={s.empty}>
          <p className={o.title}>No example matches all of those yet.</p>
          <p className={o.body}>Loosen a filter, or tell us about the workflow you have in mind and we will sketch how it could run.</p>
          <div className={o.actions}>
            <Button href="/start?need=automation" arrow>
              Describe your workflow
            </Button>
            <button type="button" className={o.link} onClick={() => setFilters(EMPTY)}>
              Clear filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

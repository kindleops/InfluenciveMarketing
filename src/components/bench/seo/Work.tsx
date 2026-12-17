"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { CLIENT, MONTHS, STEPS, STEP_EVENT } from "./model";
import s from "./work.module.css";

/*
 * The lower half of /services/seo: how the work runs, on the paper ground,
 * beside the plan the same fictional firm receives after its audit, staged
 * as three sheets on a desk, one for each of the demonstration's steps.
 * Choosing a stage brings its sheet to the front; its edit (the change that
 * stage makes to the firm's result) is marked up in red as it arrives, and
 * "Show it in the search" puts the demonstration above on that step.
 *
 * Every sheet is in the server HTML. The ones behind are paper only: their
 * text is hidden and inert until they come forward.
 */

type Finding = { what: string; scope: string; owner: string };
/** What the stage changes in the firm's result: struck out, then written in; or, kept as it is, with an addition. */
type Edit = { label: string; was?: string; keep?: string; now: string };

const STAGES: { term: string; body: string; findings: Finding[]; edit: Edit }[] = [
  {
    term: "Crawling",
    body: "We find what stops search engines reading your pages and fix it, biggest problem first.",
    findings: [
      { what: "Service pages still carry a noindex tag from the 2019 rebuild", scope: "14 pages", owner: "Your developer" },
      { what: "Old index.php addresses have no redirects", scope: "212 URLs", owner: "Us" },
      { what: "Every page is titled “Home - Pennoway Accountants”", scope: "31 pages", owner: "Us" },
    ],
    edit: { label: "Page title", was: "Home - Pennoway Accountants", now: "Accountants for small business" },
  },
  {
    term: "Answers",
    body: "Pages that answer what your buyers ask, written with your experts, plain enough for an AI answer to quote.",
    findings: [
      { what: "No page answers “how to choose an accountant”", scope: "1 guide", owner: "Us, with a partner" },
      { what: "Fees are only given by phone: publish them", scope: "1 page", owner: "Partners" },
    ],
    edit: { label: "Snippet", was: "Pennoway looks after the books, payroll and tax", now: "To choose an accountant, start with one who knows businesses your size" },
  },
  {
    term: "Citations",
    body: "Mentions in the publications and directories your buyers read, so an answer has more than your word for it. No bought links.",
    findings: [
      { what: "The guides AI answers cite never mention the firm", scope: "2 guides", owner: "Us" },
      { what: "The firm’s address differs across directories", scope: "9 listings", owner: "Us" },
    ],
    edit: { label: "AI answer sources", keep: "Owner’s Desk, Startup Notes, ", now: CLIENT },
  },
];

const FULL_MONTH: Record<string, string> = { Feb: "February", May: "May", Sep: "September" };
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Work({ id }: { id: string }) {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const stack = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  /* The sheets fan out from one pile the first time the plan is in view. */
  useEffect(() => {
    const el = stack.current;
    if (!el) return;
    if (reduced()) {
      const raf = requestAnimationFrame(() => setSeen(true));
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setSeen(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /*
   * The sheet that comes forward rises into place, and its edit is marked up:
   * the old text struck through, then the new written in. Run with the Web
   * Animations API so each plays once per change and leaves nothing behind.
   */
  const shown = useRef<number | null>(null);
  const copy = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = stack.current;
    if (!el || !seen || reduced()) return;
    const first = shown.current === null;
    if (shown.current === active) return;
    shown.current = active;
    const front = el.querySelector<HTMLElement>("[data-depth='0']");
    if (!front) return;
    const ease = "cubic-bezier(0.2, 0.7, 0.2, 1)";
    if (!first) front.animate([{ transform: "translate(18px, -16px) rotate(1.2deg)" }, { transform: "none" }], { duration: 420, easing: ease });
    front.querySelector("del")?.animate([{ backgroundSize: "0 1.5px" }, { backgroundSize: "100% 1.5px" }], { duration: 360, delay: 300, easing: ease, fill: "backwards" });
    front.querySelector("ins")?.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 360, delay: 520, easing: ease, fill: "backwards" });
    if (!first) copy.current?.querySelector("[data-on]")?.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: ease });
  }, [active, seen]);

  const onKey = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, (i: number) => number> = {
      ArrowDown: (i) => (i + 1) % 3,
      ArrowRight: (i) => (i + 1) % 3,
      ArrowUp: (i) => (i + 2) % 3,
      ArrowLeft: (i) => (i + 2) % 3,
      Home: () => 0,
      End: () => 2,
    };
    const go = keys[e.key];
    if (!go) return;
    e.preventDefault();
    setActive((i) => {
      const n = go(i);
      tabs.current[n]?.focus();
      return n;
    });
  }, []);

  const show = useCallback((n: number) => {
    window.dispatchEvent(new CustomEvent(STEP_EVENT, { detail: n + 1 }));
    document.getElementById("demo-aeo")?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
  }, []);

  return (
    <section className={s.section} id={id} aria-labelledby={`${id}-title`}>
      <div className={s.wrap}>
        <div className={s.copy}>
          <h2 id={`${id}-title`} className={s.h2}>
            How the work runs
          </h2>
          <p className={s.lead}>An audit first. Then the fixes, in the order they move enquiries.</p>
          <div className={s.tabs} role="tablist" aria-label="The plan, by stage" aria-orientation="vertical" onKeyDown={onKey}>
            {STAGES.map((st, i) => (
              <button
                key={st.term}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={active === i}
                aria-controls={`${id}-sheet-${i}`}
                tabIndex={active === i ? 0 : -1}
                className={s.tab}
                onClick={() => setActive(i)}
              >
                <span className={s.tabHead}>
                  <span className={s.term}>{st.term}</span>
                  <span className={s.tabMonth}>{FULL_MONTH[MONTHS[STEPS[i].month]]}</span>
                </span>
                <span className={s.tabBody}>{st.body}</span>
              </button>
            ))}
          </div>
          {/* On a phone the chosen stage's sentence sits under the keys; all three share one
              place, so the plan below never moves when the stage changes. */}
          <div ref={copy} className={s.activeBody} aria-hidden="true">
            {STAGES.map((st, i) => (
              <p key={st.term} data-on={active === i ? "" : undefined}>
                {st.body}
              </p>
            ))}
          </div>
        </div>

        <div ref={stack} className={s.stack} data-in={seen ? "" : undefined}>
          {STAGES.map((st, i) => {
            const depth = (i - active + 3) % 3;
            const front = depth === 0;
            const step = STEPS[i];
            return (
              <div
                key={st.term}
                id={`${id}-sheet-${i}`}
                role="tabpanel"
                aria-labelledby={`${id}-tab-${i}`}
                aria-hidden={front ? undefined : true}
                inert={!front}
                className={s.sheet}
                data-depth={depth}
              >
                <div className={s.sheetInner}>
                  <header className={s.mast}>
                    <span className={s.firm}>
                      <span className={s.mark} aria-hidden="true">
                        {CLIENT.charAt(0)}
                      </span>
                      {CLIENT}
                    </span>
                    <span>Search plan · {FULL_MONTH[MONTHS[step.month]]}</span>
                  </header>
                  <h3 className={s.docTitle}>{step.label}</h3>
                  <table className={s.table}>
                    <thead>
                      <tr>
                        <th scope="col">From the audit</th>
                        <th scope="col">Scope</th>
                        <th scope="col">Owner</th>
                      </tr>
                    </thead>
                    <tbody>
                      {st.findings.map((f) => (
                        <tr key={f.what}>
                          <td className={s.what}>{f.what}</td>
                          <td className={s.scope}>{f.scope}</td>
                          <td className={s.owner}>{f.owner}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <figure className={s.edit}>
                    <figcaption className={s.editLabel}>{st.edit.label}</figcaption>
                    {st.edit.was && (
                      <p className={s.was}>
                        <span className="sr-only">Before: </span>
                        <del>{st.edit.was}</del>
                      </p>
                    )}
                    <p className={s.now}>
                      {st.edit.was && <span className="sr-only">After: </span>}
                      {st.edit.keep}
                      <ins>{st.edit.now}</ins>
                    </p>
                  </figure>
                  <button type="button" className={s.show} onClick={() => show(i)}>
                    Show it in the search
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Beside the questions: who the work is not for, and who does it. */
export function Fit() {
  return (
    <div className={s.fit}>
      <h3 id="fit-title" className={s.fitTitle}>
        Not the right fit if you want
      </h3>
      <ul className={s.fitList} role="list">
        <li>Promised rankings, or a set number of links.</li>
        <li>
          Traffic next week. That is <Link href="/services/paid-media">paid media</Link>.
        </li>
        <li>Results without changes to your templates or hosting.</li>
      </ul>
      <p className={s.team}>An SEO lead runs each engagement, with a technical specialist, a content strategist and writers who know your field.</p>
    </div>
  );
}

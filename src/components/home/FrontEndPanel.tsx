"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./engineering.module.css";
import { useScrollEdges } from "./useScrollEdges";

/*
 * The front end as a small working app: an internal operations dashboard
 * on example data. The sidebar and the Week/Month switch work; while it is
 * on screen and untouched it walks through its own views. Below it, the
 * budgets every screen ships against (targets we set, not measurements).
 */

const VIEWS = ["Overview", "Requests", "Customers", "Reports"] as const;
type View = (typeof VIEWS)[number];

const SERIES = {
  Week: [
    [42, 58, 50, 66, 61, 74, 80],
    [30, 44, 47, 52, 60, 63, 71],
    [36, 28, 31, 24, 27, 20, 18],
  ],
  Month: [
    [55, 61, 58, 70, 66, 72, 69],
    [40, 46, 51, 55, 58, 64, 68],
    [30, 34, 26, 29, 22, 24, 21],
  ],
};
const CARDS = [
  ["Open requests", { Week: "38", Month: "164" }],
  ["Handled by agents", { Week: "212", Month: "903" }],
  ["Waiting on review", { Week: "7", Month: "31" }],
] as const;

const REQUESTS = [
  ["Bellweir Logistics", "Columbus, OH", "Routed", "PK"],
  ["Dellwyn Dental Group", "Phoenix, AZ", "Needs review", "DW"],
  ["Brennick Supply Co.", "Denver, CO", "Qualified", "MR"],
  ["Brindlecove Health", "Chicago, IL", "Routed", "PK"],
  ["Tolliver Cafe Group", "Austin, TX", "New", "JT"],
];
const CUSTOMERS = [
  ["Fennimore Labs", "Boston, MA", "Annual", "$24,000"],
  ["Kilbride Builders", "Charlotte, NC", "Monthly", "$1,850"],
  ["Thistlewood Clinic", "Sacramento, CA", "Annual", "$18,400"],
  ["Sallowmere Studio", "Portland, OR", "Monthly", "$640"],
];

const TOUR_MS = 3600;

const Back = () => (
  <span className={s.navIcons} aria-hidden="true">
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 6 9 12l6 6" />
    </svg>
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.45">
      <path d="m9 6 6 6-6 6" />
    </svg>
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 12a7 7 0 1 1-2.05-4.95M19 5v4h-4" />
    </svg>
  </span>
);

export function FrontEndPanel() {
  const [view, setView] = useState<View>("Overview");
  const [range, setRange] = useState<"Week" | "Month">("Week");
  const [tour, setTour] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  // On a phone the views are a sideways strip: its edges fade where there is
  // more, and the open view is scrolled into the strip (never the page).
  const side = useRef<HTMLElement>(null);
  useScrollEdges(side);
  useEffect(() => {
    const nav = side.current;
    const on = nav?.querySelector<HTMLElement>("[aria-current='page']");
    if (!nav || !on || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  }, [view]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setTour(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // While untouched, the app walks itself: Overview (week, then month), Requests, Customers, Reports.
  useEffect(() => {
    if (!tour || !visible) return;
    const t = setTimeout(() => {
      if (view === "Overview" && range === "Week") setRange("Month");
      else {
        const next = VIEWS[(VIEWS.indexOf(view) + 1) % VIEWS.length];
        setView(next);
        if (next === "Overview") setRange("Week");
      }
    }, TOUR_MS);
    return () => clearTimeout(t);
  }, [tour, visible, view, range]);

  const go = (v: View) => {
    setTour(false);
    setView(v);
  };
  const path = view.toLowerCase();

  return (
    <div className={s.panel} ref={root}>
      <div className={s.browser}>
        <div className={s.bar}>
          <Back />
          <span className={s.url}>app.yourcompany.com/{path}</span>
        </div>
        <div className={s.app}>
          <nav ref={side} className={s.appSide} aria-label="Example app">
            {VIEWS.map((x) => (
              <button key={x} type="button" data-on={x === view || undefined} aria-current={x === view ? "page" : undefined} onClick={() => go(x)}>
                {x}
              </button>
            ))}
          </nav>
          <div className={s.appMain} key={view} aria-live="off">
            <div className={s.appHead}>
              <b>{view}</b>
              {view === "Overview" && (
                <span className={s.seg} role="group" aria-label="Range">
                  {(["Week", "Month"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={r === range}
                      data-on={r === range || undefined}
                      onClick={() => {
                        setTour(false);
                        setRange(r);
                      }}
                    >
                      {r}
                    </button>
                  ))}
                </span>
              )}
              {view === "Requests" && <span className={s.appMeta}>5 today</span>}
              {view === "Customers" && <span className={s.appMeta}>4 active</span>}
              {view === "Reports" && <span className={s.appMeta}>Last 12 weeks</span>}
            </div>

            {view === "Overview" && (
              <>
                <div className={s.cards} key={range}>
                  {CARDS.map(([k, v], i) => (
                    <div key={k} className={s.card} style={{ "--i": i } as CSSProperties}>
                      <span>{k}</span>
                      <b className={s.cardNum}>{v[range]}</b>
                      <span className={s.bars} aria-hidden="true">
                        {SERIES[range][i].map((h, j) => (
                          <i key={j} style={{ height: `${h}%`, "--j": j } as CSSProperties} />
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
                <div className={s.table} aria-hidden="true">
                  {REQUESTS.slice(0, 3).map(([c, city, st], i) => (
                    <span key={c} className={s.tr} style={{ "--i": i } as CSSProperties}>
                      <b>{c}</b>
                      <span className={s.hideS}>{city}</span>
                      <em data-st={st}>{st}</em>
                    </span>
                  ))}
                </div>
              </>
            )}

            {view === "Requests" && (
              <div className={s.table} aria-hidden="true">
                <span className={s.th}>
                  <span>Company</span>
                  <span className={s.hideS}>Location</span>
                  <span>Status</span>
                </span>
                {REQUESTS.map(([c, city, st, who], i) => (
                  <span key={c} className={s.tr} style={{ "--i": i } as CSSProperties}>
                    <b>
                      <i className={s.av}>{who}</i>
                      {c}
                    </b>
                    <span className={s.hideS}>{city}</span>
                    <em data-st={st}>{st}</em>
                  </span>
                ))}
              </div>
            )}

            {view === "Customers" && (
              <div className={s.table} aria-hidden="true">
                <span className={s.th}>
                  <span>Customer</span>
                  <span className={s.hideS}>Plan</span>
                  <span>Contract</span>
                </span>
                {CUSTOMERS.map(([c, city, plan, amt], i) => (
                  <span key={c} className={s.tr} style={{ "--i": i } as CSSProperties}>
                    <b>
                      {c}
                      <small>{city}</small>
                    </b>
                    <span className={s.hideS}>{plan}</span>
                    <span className={s.num}>{amt}</span>
                  </span>
                ))}
              </div>
            )}

            {view === "Reports" && (
              <div className={s.report} aria-hidden="true">
                <svg viewBox="0 0 300 120" preserveAspectRatio="none">
                  {[30, 60, 90].map((y) => (
                    <line key={y} x1="0" x2="300" y1={y} y2={y} />
                  ))}
                  <path className={s.area} d="M0 96 L25 90 L50 92 L75 80 L100 82 L125 70 L150 66 L175 58 L200 60 L225 46 L250 42 L275 34 L300 30 L300 120 L0 120 Z" />
                  <path className={s.line} pathLength={1} d="M0 96 L25 90 L50 92 L75 80 L100 82 L125 70 L150 66 L175 58 L200 60 L225 46 L250 42 L275 34 L300 30" />
                  <path className={s.line2} pathLength={1} d="M0 104 L25 102 L50 100 L75 101 L100 96 L125 97 L150 92 L175 93 L200 90 L225 88 L250 86 L275 85 L300 82" />
                </svg>
                <span className={s.legend}>
                  <span>
                    <i data-k="a" /> Handled by agents
                  </span>
                  <span>
                    <i data-k="b" /> Handled by people
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      <ul className={s.budgets}>
        {[
          ["Largest paint", "under 2.5 s"],
          ["Layout shift", "under 0.1"],
          ["Interaction", "under 200 ms"],
          ["Accessibility", "WCAG 2.2 AA"],
        ].map(([k, v]) => (
          <li key={k}>
            <span>{k}</span>
            <b>{v}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useLive, useTimeline, ease, span } from "../live/hooks";
import { Transport, Scenarios, Synthetic } from "../live/Controls";
import { CodeLines, plan, typed } from "./code";
import { useFit } from "./fit";
import { FILES, JOBS, LIVE_JOB, STATUS_LABEL, STEPS, TAB_ORDER, type Job, type Theme } from "./feData";
import s from "./fe.module.css";

/*
 * Front end, being built. A developer writes a dispatch console for Halden
 * (fictional) in eight edits; after each save the preview hot-reloads in a
 * desktop frame and a phone frame that share one state. The code on screen
 * is the code for what appears: a component line typed is a component that
 * appears, a token changed is a surface restyled, a container query typed is
 * the phone layout fixing itself. Everything renders from (beat, progress).
 */

type Ui = {
  shell: boolean;
  rail: boolean;
  header: boolean;
  list: boolean;
  styled: boolean;
  split: boolean;
  data: "none" | "skeleton" | "loaded";
  rows: number;
  selected: boolean;
  assigned: boolean;
  toast: number;
  cursor: { x: number; y: number; o: number; down: number } | null;
  responsive: boolean;
  live: number;
  crew: number;
  hmr: number;
  theme: Theme;
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function derive(i: number, p: number, theme: Theme, done: (sub: string) => boolean): Ui {
  const after = (b: number, x: number) => i > b || (i === b && p >= x);
  const w = (b: number) => STEPS[b].w[1] + 0.07;
  let data: Ui["data"] = "none";
  let rows = 0;
  if (i > 4) {
    data = "loaded";
    rows = 6;
  } else if (i === 4 && p >= w(4)) {
    data = p < 0.72 ? "skeleton" : "loaded";
    rows = data === "loaded" ? Math.min(6, Math.floor((p - 0.72) / 0.03) + 1) : 0;
  }
  let cursor: Ui["cursor"] = null;
  if (i === 5 && p > 0.36) {
    const a = ease(span(p, 0.38, 0.5));
    const b = ease(span(p, 0.55, 0.68));
    const x = lerp(lerp(500, 168, a), 470, b);
    const y = lerp(lerp(70, 150, a), 372, b);
    const down = Math.max(span(p, 0.5, 0.515) * (1 - span(p, 0.53, 0.55)), span(p, 0.69, 0.705) * (1 - span(p, 0.72, 0.74)));
    cursor = { x, y, o: span(p, 0.36, 0.4) * (1 - span(p, 0.9, 0.96)), down };
  }
  return {
    shell: after(0, w(0)),
    rail: i > 1 || (i === 1 && done("<Rail")),
    header: i > 1 || (i === 1 && done("<Header")),
    list: i > 1 || (i === 1 && done("<JobList")),
    styled: after(2, w(2)),
    split: after(3, w(3)),
    data,
    rows,
    selected: after(5, 0.515),
    assigned: after(5, 0.705),
    toast: i === 5 ? span(p, 0.71, 0.75) * (1 - span(p, 0.93, 0.99)) : 0,
    cursor,
    responsive: after(6, w(6)),
    live: i === 7 ? ease(span(p, 0.62, 0.76)) : 0,
    crew: i === 7 ? ease(span(p, 0.62, 1)) : 0,
    hmr: p >= w(i) ? 1 - span(p, w(i), w(i) + 0.16) : 0,
    theme,
  };
}

export function FrontEndBuild() {
  const { ref, active, reduced } = useLive<HTMLElement>(1.5);
  const tl = useTimeline(STEPS, { active, reduced });
  const [theme, setTheme] = useState<Theme>("paper");
  const { i, p } = tl;
  const step = STEPS[i];

  const pl = useMemo(() => plan(step.from(theme), step.to(theme)), [step, theme]);
  const q = span(p, step.w[0], step.w[1]);
  const typing = q > 0 && q < 1;
  const view = typed(pl, q, { sel: p > step.w[0] * 0.4, autoIn: q >= 1 });
  const done = (sub: string) => {
    const r = pl.rows.find((x) => x.kind === "ins" && x.text.includes(sub));
    return !r || Math.round(q * pl.total) >= r.at + r.text.length;
  };
  const ui = derive(i, p, theme, done);

  const saved = p >= step.w[1] + 0.07;
  const compiling = p >= step.w[1] && !saved;
  const checks = i === 7 ? [0.36, 0.44, 0.52].filter((x) => p >= x).length : 0;

  const deskRef = useFit<HTMLDivElement>(600, 1.08);

  return (
    <figure ref={ref} className={s.root} data-active={active || undefined} aria-labelledby="fe-name" aria-describedby="fe-sum">
      <figcaption className={s.sr}>
        <span id="fe-name">Front-end build, played step by step</span>
        <span id="fe-sum">
          An editor and a live preview side by side. A developer writes a dispatch console for a fictional field-service company in eight edits: the component is written, its parts assemble, design tokens style it, the layout splits into a list and a detail panel, jobs load behind skeletons, assigning a crew starts working, a container query fixes the phone layout, and a live job feed arrives in both the desktop and phone previews at once. Use the controls to step through.
        </span>
      </figcaption>

      <div className={s.top}>
        <ol className={s.steps} aria-label="Build steps">
          {STEPS.map((x, k) => (
            <li key={x.id}>
              <button type="button" className={s.step} onClick={() => tl.go(k)} aria-current={k === i ? "step" : undefined} data-done={k < i || undefined} aria-label={`Step ${k + 1}: ${x.label}`}>
                <span className={s.stepBar} aria-hidden="true">
                  <i style={{ transform: `scaleX(${k < i ? 1 : k === i ? p : 0})` }} />
                </span>
                <span className={s.stepN}>{String(k + 1).padStart(2, "0")}</span>
                <span className={s.stepL}>{x.short}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className={s.token}>
          <span className={s.tokenL} id="fe-token">
            Surface token
          </span>
          <Scenarios label="Surface token" value={theme} options={[{ id: "paper", label: "Paper" }, { id: "obsidian", label: "Obsidian" }]} onChange={setTheme} />
        </div>
      </div>

      <div className={s.body}>
        {/* Editor */}
        <div className={s.editor} aria-hidden="true">
          <div className={s.tabs}>
            {TAB_ORDER.map((f) => (
              <span key={f} className={s.tab} data-on={f === step.file || undefined}>
                <i data-lang={FILES[f].lang} />
                {FILES[f].name}
                {f === step.file && typing ? <b className={s.dirty} /> : null}
              </span>
            ))}
          </div>
          <div className={s.code} data-follow="">
            <CodeLines lines={view.lines} lang={FILES[step.file].lang} caretLine={view.caretLine} className={s.codeLines} />
          </div>
          <div className={s.status}>
            {i === 7 && p >= 0.34 ? (
              <span className={s.checks}>
                {["Types", "Accessibility", "Budgets"].map((c, k) => (
                  <span key={c} data-ok={k < checks || undefined}>
                    <svg viewBox="0 0 12 12">
                      <path d="m2.5 6.2 2.3 2.3 4.7-4.9" />
                    </svg>
                    {c}
                  </span>
                ))}
              </span>
            ) : (
              <span className={s.hmr} data-state={compiling ? "compiling" : saved ? "ok" : typing ? "edit" : "idle"}>
                <i />
                {compiling ? `Compiling ${FILES[step.file].name}` : saved ? `Preview updated · ${step.ms} ms` : typing ? "Editing" : "Ready"}
              </span>
            )}
            <span className={s.pos}>
              Ln {view.caretLine + 1}, Col {(view.lines[view.caretLine]?.caret ?? view.lines[view.caretLine]?.text.length ?? 0) + 1}
            </span>
          </div>
        </div>

        {/* Desktop preview */}
        <div className={s.desk} ref={deskRef} aria-hidden="true">
          <div className={s.deskFrame}>
            <div className={s.chrome}>
              <span className={s.dots}>
                <i />
                <i />
                <i />
              </span>
              <span className={s.url}>
                <svg viewBox="0 0 12 12">
                  <path d="M3.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5M3 5.5h6v4.5H3z" />
                </svg>
                localhost:3000/dispatch
              </span>
              <span className={s.vp}>1280 px</span>
            </div>
            <div className={s.screen}>
              <DesktopApp ui={ui} />
              <span className={s.hmrRing} style={{ opacity: ui.hmr }} />
            </div>
          </div>
        </div>

        {/* Phone preview */}
        <div className={s.phoneWrap} aria-hidden="true">
          <div className={s.phone}>
            <div className={s.phoneScreen}>
              <span className={s.island} />
              <div className={s.statusBar}>
                <span>09:12</span>
                <span className={s.sig}>
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className={s.phoneView} data-on={!ui.responsive || undefined}>
                <div className={s.squeezed}>
                  <DesktopApp ui={ui} />
                </div>
                {ui.shell ? <span className={s.overflow}>Overflows at 390 px</span> : null}
              </div>
              <div className={s.phoneView} data-on={ui.responsive || undefined}>
                <PhoneApp ui={ui} />
              </div>
              <span className={s.hmrRing} style={{ opacity: ui.hmr }} />
            </div>
          </div>
          <span className={s.syncTag} data-on={ui.responsive || undefined}>
            <i />
            {ui.live > 0.5 ? "Same feed, both viewports" : "390 px"}
          </span>
        </div>
      </div>

      <div className={s.foot}>
        <Transport label="Front-end build" i={i} n={STEPS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={step.label} />
        <Synthetic>Illustrative build · fictional company and data · not a live system</Synthetic>
      </div>
    </figure>
  );
}

/* ---- The app being built -------------------------------------------------- */

function Avatar({ c }: { c: string }) {
  return <span className={s.av}>{c}</span>;
}

function Pill({ job }: { job: Job }) {
  return (
    <span className={s.pill} data-s={job.status}>
      {job.status === "enroute" && job.crew ? `En route · ${job.crew}` : STATUS_LABEL[job.status]}
    </span>
  );
}

function jobsFor(ui: Ui): Job[] {
  return JOBS.map((j, k) => (k === 0 && ui.assigned ? { ...j, status: "enroute" as const, crew: "B" } : j));
}

function DesktopApp({ ui }: { ui: Ui }) {
  const jobs = jobsFor(ui);
  const count = 12 + (ui.live > 0.5 ? 1 : 0);
  const unassigned = jobs.filter((j) => j.status === "unassigned").length + (ui.live > 0.5 ? 1 : 0);
  return (
    <div className={s.app} data-theme={ui.theme} data-wire={!ui.styled || undefined} data-shell={ui.shell || undefined} data-split={ui.split || undefined}>
      {!ui.shell ? <div className={s.blank}>Waiting for the first render</div> : null}
      <div className={s.appTop} data-c="Shell">
        <span className={s.brand}>
          <span className={s.mark} />
          Halden
        </span>
        <span className={s.crumb}>
          <span>/</span> Dispatch
        </span>
        <span className={s.search}>
          Search jobs, sites, crews <kbd>⌘K</kbd>
        </span>
        <span className={s.me}>OP</span>
      </div>
      <div className={s.appBody}>
        <nav className={s.rail} data-on={ui.rail || undefined} data-c="Rail">
          {["dispatch", "map", "crews", "inbox"].map((k, n) => (
            <span key={k} data-on={n === 0 || undefined}>
              <RailIcon k={k} />
            </span>
          ))}
        </nav>
        <div className={s.main}>
          <header className={s.head} data-on={ui.header || undefined} data-c="Header">
            <div>
              <h4>
                Dispatch
                {ui.live > 0 ? (
                  <span className={s.liveChip} style={{ opacity: ui.live }}>
                    <i />
                    Live
                  </span>
                ) : null}
              </h4>
              <p>
                Tue 15 Dec{ui.data === "loaded" ? ` · ${count} jobs · 4 crews out` : ""}
              </p>
            </div>
            <div className={s.headR}>
              <span className={s.seg}>
                <i data-on="">All</i>
                <i>Unassigned {ui.data === "loaded" ? unassigned : ""}</i>
              </span>
              <span className={s.newBtn}>New job</span>
            </div>
          </header>
          <div className={s.board}>
            <section className={s.list} data-on={ui.list || undefined} data-c="JobList">
              <div className={s.listHead}>
                <span>Time</span>
                <span>Job</span>
                <span className={s.colCrew}>Crew</span>
                <span>Status</span>
              </div>
              <div className={s.rows}>
                {ui.data === "none" ? <div className={s.empty}>No jobs yet</div> : null}
                {ui.data === "skeleton"
                  ? [0, 1, 2, 3, 4, 5].map((k) => (
                      <div key={k} className={s.row} data-skel="">
                        <span className={s.sk} style={{ inlineSize: 30 }} />
                        <span className={s.sk2}>
                          <span className={s.sk} style={{ inlineSize: `${70 - k * 6}%` }} />
                          <span className={s.sk} style={{ inlineSize: `${44 + (k % 3) * 8}%` }} />
                        </span>
                        <span className={s.colCrew}>
                          <span className={s.sk} style={{ inlineSize: 22, blockSize: 22, borderRadius: 99 }} />
                        </span>
                        <span className={s.sk} style={{ inlineSize: 62, blockSize: 18, borderRadius: 99 }} />
                      </div>
                    ))
                  : null}
                {ui.data === "loaded" ? (
                  <>
                    <div className={s.row} data-new="" style={{ opacity: ui.live, transform: `translateY(${(1 - ui.live) * -10}px)` }}>
                      <JobRow job={LIVE_JOB} />
                    </div>
                    {jobs.map((j, k) => (
                      <div
                        key={j.id}
                        className={s.row}
                        data-sel={(k === 0 && ui.selected) || undefined}
                        data-flash={(k === 0 && ui.assigned && !ui.live) || undefined}
                        style={{ opacity: k < ui.rows ? 1 : 0, transform: `translateY(${ui.live * 44 + (k < ui.rows ? 0 : 6)}px)` }}
                      >
                        <JobRow job={j} />
                      </div>
                    ))}
                  </>
                ) : null}
              </div>
            </section>
            <section className={s.detail} data-c="JobDetail">
              {ui.selected ? <Detail ui={ui} /> : (
                <div className={s.detailEmpty}>
                  <svg viewBox="0 0 24 24">
                    <path d="M4 6h16M4 12h10M4 18h7" />
                  </svg>
                  <b>Select a job</b>
                  <span>Nearby crews and the route appear here.</span>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
      {ui.toast > 0 ? (
        <div className={s.toast} style={{ opacity: ui.toast, transform: `translateY(${(1 - ui.toast) * 8}px)` }}>
          <svg viewBox="0 0 12 12">
            <path d="m2.5 6.2 2.3 2.3 4.7-4.9" />
          </svg>
          Crew B assigned · customer notified
          <b>Undo</b>
        </div>
      ) : null}
      {ui.cursor ? (
        <span className={s.cursor} style={{ transform: `translate(${ui.cursor.x}px, ${ui.cursor.y}px)`, opacity: ui.cursor.o }}>
          <span className={s.ripple} style={{ opacity: ui.cursor.down, transform: `scale(${0.4 + ui.cursor.down * 0.8})` }} />
          <svg viewBox="0 0 20 20" style={{ transform: `scale(${1 - ui.cursor.down * 0.12})` }}>
            <path d="M3 2.5v13.2l3.6-3.3 2.4 5.3 2.3-1-2.4-5.2h5z" />
          </svg>
        </span>
      ) : null}
    </div>
  );
}

function JobRow({ job }: { job: Job }) {
  return (
    <>
      <span className={s.time}>{job.at}</span>
      <span className={s.jt}>
        <b>
          {job.urgent ? <i className={s.urgent} /> : null}
          {job.title}
        </b>
        <span>{job.site}</span>
      </span>
      <span className={s.colCrew}>{job.crew ? <Avatar c={job.crew} /> : <span className={s.noCrew} />}</span>
      <Pill job={job} />
    </>
  );
}

function Detail({ ui }: { ui: Ui }) {
  // Route from crew B to the depot, in map coordinates.
  const route = "M18 66 L52 66 L52 44 L118 44 L118 26 L196 26";
  const k = ui.crew * 0.38;
  const pts: [number, number][] = [[18, 66], [52, 66], [52, 44], [118, 44], [118, 26], [196, 26]];
  const crewAt = alongPts(pts, k);
  const eta = ui.crew > 0.5 ? 9 : 14;
  return (
    <div className={s.det}>
      <div className={s.detTop}>
        <span className={s.mono}>J-2041</span>
        <span className={s.urgentChip}>Urgent</span>
      </div>
      <b className={s.detTitle}>Chiller fault, unit 4</b>
      <span className={s.detMeta}>Varnholt depot · Bay 4 · 09:30 to 11:00</span>
      <div className={s.map}>
        <svg viewBox="0 10 214 74" preserveAspectRatio="xMidYMid slice">
          <path className={s.water} d="M-4 64 C40 54 70 88 120 76 S190 50 220 60 V96 H-4z" />
          {[14, 40, 66].map((y) => (
            <path key={`h${y}`} className={s.street} d={`M0 ${y + 12}H214`} />
          ))}
          {[30, 82, 140, 176].map((x) => (
            <path key={`v${x}`} className={s.street} d={`M${x} 0V92`} />
          ))}
          <path className={s.block} d="M60 4h50v16H60zM148 34h22v22h-22zM8 30h32v10H8z" />
          <path className={s.routeBase} d={route} />
          <path className={s.route} d={route} pathLength={1} style={{ strokeDashoffset: ui.assigned ? 0 : 1 }} />
          <circle className={s.siteRing} cx="196" cy="26" r="9" />
          <circle className={s.site} cx="196" cy="26" r="4" />
          <g transform={`translate(${crewAt[0]} ${crewAt[1]})`}>
            <circle className={s.crewDot} r="7" />
            <text className={s.crewTxt} y="3.4">
              B
            </text>
          </g>
        </svg>
        <span className={s.eta}>{eta} min</span>
      </div>
      <span className={s.detLabel}>Nearest crews</span>
      <div className={s.crews}>
        <div data-on="">
          <Avatar c="B" />
          <span>
            <b>Crew B</b>
            <small>2 technicians · 6.2 km</small>
          </span>
          <em>{eta} min</em>
        </div>
        <div>
          <Avatar c="C" />
          <span>
            <b>Crew C</b>
            <small>1 technician · 9.8 km</small>
          </span>
          <em>23 min</em>
        </div>
      </div>
      <span className={s.assign} data-done={ui.assigned || undefined} data-press={(ui.cursor?.down ?? 0) > 0.3 && ui.cursor !== null && ui.cursor.y > 300 ? "" : undefined}>
        {ui.assigned ? (
          <>
            <svg viewBox="0 0 12 12">
              <path d="m2.5 6.2 2.3 2.3 4.7-4.9" />
            </svg>
            Crew B assigned
          </>
        ) : (
          "Assign Crew B"
        )}
      </span>
    </div>
  );
}

function alongPts(pts: [number, number][], k: number): [number, number] {
  const lens = pts.slice(1).map((pt, n) => Math.hypot(pt[0] - pts[n][0], pt[1] - pts[n][1]));
  let d = lens.reduce((a, b) => a + b, 0) * k;
  for (let n = 0; n < lens.length; n++) {
    if (d <= lens[n]) {
      const f = lens[n] ? d / lens[n] : 0;
      return [pts[n][0] + (pts[n + 1][0] - pts[n][0]) * f, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * f];
    }
    d -= lens[n];
  }
  return pts[pts.length - 1];
}

function PhoneApp({ ui }: { ui: Ui }) {
  const jobs = jobsFor(ui);
  const list = (ui.live > 0 ? [LIVE_JOB, ...jobs] : jobs).slice(0, 5);
  return (
    <div className={s.papp} data-theme={ui.theme} data-wire={!ui.styled || undefined}>
      <div className={s.pHead}>
        <h4>
          Dispatch
          {ui.live > 0 ? (
            <span className={s.liveChip} style={{ opacity: ui.live }}>
              <i />
              Live
            </span>
          ) : null}
        </h4>
        <p>Tue 15 Dec · {12 + (ui.live > 0.5 ? 1 : 0)} jobs</p>
      </div>
      <div className={s.pChips}>
        <span data-on="">All</span>
        <span>Unassigned</span>
        <span>En route</span>
      </div>
      <div className={s.pCards}>
        {list.map((j) => (
          <div
            key={j.id}
            className={s.pCard}
            data-new={j.id === LIVE_JOB.id || undefined}
            data-flash={(j.id === "J-2041" && ui.assigned && !ui.live) || undefined}
            style={j.id === LIVE_JOB.id ? { opacity: ui.live, transform: `translateY(${(1 - ui.live) * -10}px)` } : undefined}
          >
            <div className={s.pCardTop}>
              <b>
                {j.urgent ? <i className={s.urgent} /> : null}
                {j.title}
              </b>
              <span className={s.time}>{j.at}</span>
            </div>
            <div className={s.pCardBot}>
              <span>{j.site}</span>
              <Pill job={j} />
            </div>
          </div>
        ))}
      </div>
      <nav className={s.pTabs}>
        {[
          ["dispatch", "Jobs"],
          ["map", "Map"],
          ["crews", "Crews"],
          ["inbox", "Inbox"],
        ].map(([k, l], n) => (
          <span key={k} data-on={n === 0 || undefined}>
            <RailIcon k={k} />
            {l}
          </span>
        ))}
      </nav>
    </div>
  );
}

function RailIcon({ k }: { k: string }) {
  const d: Record<string, string> = {
    dispatch: "M4 5h12M4 10h12M4 15h7",
    map: "M3 5.5 7.5 4l5 1.6L17 4v10.5l-4.5 1.5-5-1.6L3 16zM7.5 4v10.4M12.5 5.6V16",
    crews: "M7 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 16c.4-2.6 2.2-4 4.5-4s4.1 1.4 4.5 4M13 9.2a2.2 2.2 0 1 0 0-4.4M14 12.2c1.8.3 3.1 1.6 3.5 3.8",
    inbox: "M3 11.5 5 4.5h10l2 7v4H3zM3 11.5h4.2l1 2h3.6l1-2H17",
  };
  return (
    <svg viewBox="0 0 20 20">
      <path d={d[k]} />
    </svg>
  );
}

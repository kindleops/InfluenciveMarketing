"use client";

import { useState, type CSSProperties } from "react";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, EventLog, Inspector, Segmented, Tabs, type LogItem, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./social.module.css";

/*
 * Social media and content intelligence for one fictional business, a
 * commercial cleaning company. Sixty-four example audience questions are
 * clustered into themes; the themes set the pillars; each theme's volume per
 * channel decides where its cut-downs go (its three busiest channels); the
 * calendar is built from those slots; every draft is checked and reviewed by
 * a person; approved slots are queued for a final human sign-off and nothing
 * is published. Every count, length, ratio and rate is computed from the
 * example data at the bottom of this file.
 */

type ThemeId = "access" | "green" | "pricing" | "hygiene";
type Ch = "pro" | "img" | "vid" | "forum";
type Row = "site" | Ch;
type Tab = "themes" | "plan" | "brief" | "channels" | "review" | "audience";
type Status = "planned" | "draft" | "review" | "approved" | "sent" | "queued";
type Decision = { kind: "approved" | "sent"; note?: string };

const STEPS: (Step & { detail: string; tab: Tab })[] = [
  { id: "listen", label: "Collect audience questions", detail: "64 example items, 4 channels", ms: 3800, tab: "themes" },
  { id: "cluster", label: "Cluster into themes", detail: "4 themes, 3 unclustered", ms: 3800, tab: "themes" },
  { id: "pillars", label: "Set content pillars", detail: "3 pillars from 4 themes", ms: 3000, tab: "plan" },
  { id: "calendar", label: "Build the weekly calendar", detail: "16 slots, Mon to Fri", ms: 4200, tab: "plan" },
  { id: "brief", label: "Write the article brief", detail: "outline and sources", ms: 4200, tab: "brief" },
  { id: "specs", label: "Cut down per channel", detail: "format specs per channel", ms: 3400, tab: "channels" },
  { id: "creative", label: "Draft the creative", detail: "copy and visual", ms: 4600, tab: "channels" },
  { id: "checks", label: "Check accessibility", detail: "alt text, contrast, captions", ms: 3400, tab: "channels" },
  { id: "review", label: "Review and approve", detail: "approve or send back", ms: 4600, tab: "review" },
  { id: "queue", label: "Queue for final review", detail: "nothing is published", ms: 3600, tab: "plan" },
  { id: "audience", label: "Read audience engagement", detail: "example data", ms: 4200, tab: "audience" },
];
const PHASES: { label: string; steps: number[] }[] = [
  { label: "Listen", steps: [0, 1] },
  { label: "Plan", steps: [2, 3] },
  { label: "Create", steps: [4, 5, 6, 7] },
  { label: "Review", steps: [8, 9] },
  { label: "Learn", steps: [10] },
];

const CHS: Ch[] = ["pro", "img", "vid", "forum"];
const ROWS: Row[] = ["site", ...CHS];
const ROW_LABEL: Record<Row, string> = { site: "Article (website)", pro: "Professional network", img: "Image feed", vid: "Short video", forum: "Community forum" };
const FORMAT: Record<Row, string> = { site: "Article", pro: "Image post", img: "Carousel ×3", vid: "Clip · 30 s", forum: "Answer" };
const TIME: Record<Row, string> = { site: "08:00", pro: "09:30", img: "12:00", vid: "17:30", forum: "11:00" };
const DAYS = ["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18"];
/* House specs for each cut-down (the studio's own rules, not a platform's). */
const SPEC: Record<Ch, { format: string; ratio: string; px: string; ar: number; limit: number; alt: number | null }> = {
  pro: { format: "Single image post", ratio: "1.91:1", px: "1200 × 628", ar: 1.91, limit: 700, alt: 250 },
  img: { format: "Carousel, 3 slides", ratio: "4:5", px: "1080 × 1350", ar: 0.8, limit: 300, alt: 250 },
  vid: { format: "Vertical clip, 30 s", ratio: "9:16", px: "1080 × 1920", ar: 0.5625, limit: 150, alt: null },
  forum: { format: "Text answer + link", ratio: "text", px: "no image", ar: 0, limit: 1500, alt: null },
};
const STATUS_LABEL: Record<Status, string> = { planned: "Planned", draft: "Draft", review: "In review", approved: "Approved", sent: "Sent back", queued: "Queued · final review" };
const STATUS_TONE: Record<Status, Tone> = { planned: "idle", draft: "idle", review: "run", approved: "ok", sent: "warn", queued: "ok" };
const STATUS_KEY: Record<Status, string> = { planned: "draft", draft: "draft", review: "in_review", approved: "approved", sent: "sent_back", queued: "queued_for_final_review" };
const NOTES = ["Cut on-screen text to 12 words", "Alt text should describe the image", "Add the source for this point"];

/* ---- Pure helpers: every number on screen comes from these ------------- */

const fmt = (n: number) => n.toLocaleString("en-US");
const rate = (a: number, b: number) => (b ? ((a / b) * 100).toFixed(1) : "0.0") + "%";
const words = (t: string) => t.trim().split(/\s+/).length;
const lum = (hex: string) => {
  const c = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** A theme's cut-downs go to the three channels where it came up most. */
const topChannels = (t: ThemeId) => [...CHS].sort((a, b) => THEMES[t].counts[b] - THEMES[t].counts[a]).slice(0, 3);
const themeTotal = (t: ThemeId) => CHS.reduce((n, c) => n + THEMES[t].counts[c], 0);
const avgSentence = (t: string) => {
  const parts = t.split(/(?<=[.?!])\s+/).filter(Boolean);
  return Math.round(words(t) / parts.length);
};

type Check = { label: string; value: string; ok: boolean };
function checksFor(t: ThemeId, row: Row): Check[] {
  const th = THEMES[t];
  if (row === "site")
    return [
      { label: "Sources cited", value: `${th.sources.length} internal docs`, ok: th.sources.length >= 2 },
      { label: "Outline", value: `${th.outline.length} sections · H2`, ok: th.outline.length >= 4 },
      { label: "Hero alt text", value: `${th.heroAlt.length} / 250`, ok: th.heroAlt.length >= 40 && th.heroAlt.length <= 250 },
      { label: "Answers", value: `${themeTotal(t)} listening questions`, ok: true },
    ];
  const cut = th.cuts[row]!;
  const sp = SPEC[row];
  const out: Check[] = [{ label: "Copy length", value: `${cut.copy.length} / ${fmt(sp.limit)}`, ok: cut.copy.length <= sp.limit }];
  if (sp.alt) {
    const n = cut.alt?.length ?? 0;
    out.push({ label: "Alt text", value: n < 40 ? `${n} chars · too vague` : `${n} / ${sp.alt}`, ok: n >= 40 && n <= sp.alt });
  }
  if (row !== "forum") out.push({ label: "Text contrast", value: `${contrast("#ffffff", th.bg).toFixed(1)}:1 · min 4.5`, ok: contrast("#ffffff", th.bg) >= 4.5 });
  if (row === "vid") {
    const counts = cut.cards!.map(words);
    const max = Math.max(...counts);
    out.push({ label: "On-screen text", value: `${max} words (card ${counts.indexOf(max) + 1}) · max 12`, ok: max <= 12 });
    out.push({ label: "Captions", value: cut.captions ? "captions.vtt attached" : "missing", ok: !!cut.captions });
  }
  if (row === "forum") {
    out.push({ label: "Link text", value: `“${cut.link}”`, ok: !!cut.link && !/click here|read more/i.test(cut.link) });
    out.push({ label: "Sentence length", value: `avg ${avgSentence(cut.copy)} words · max 25`, ok: avgSentence(cut.copy) <= 25 });
  }
  const tags = cut.copy.match(/#\w+/g) ?? [];
  if (tags.length) out.push({ label: "Hashtags", value: `${tags.length} · CamelCase`, ok: tags.every((x) => /^#([A-Z][a-z0-9]*)+$/.test(x)) });
  return out;
}


/* ---- Component ---------------------------------------------------------- */

export default function SocialIntelligence() {
  const sim = useSimulation(STEPS);
  const [theme, setTheme] = useState<ThemeId>("green");
  const [picked, setPicked] = useState<{ tab: Tab; at: number } | null>(null);
  const [mine, setMine] = useState<Record<string, Decision>>({});
  const [log, setLog] = useState<LogItem[]>([]);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [said, setSaid] = useState("");

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const tab: Tab = picked && picked.at === i ? picked.tab : step.tab;
  const th = THEMES[theme];
  const at = (n: number) => (i > n ? 1 : i === n ? p : 0);

  // Listening: how many items have arrived, how many are clustered.
  const collected = i > 0 ? TOTAL : portion(TOTAL, p);
  const clustered = i > 1 ? TOTAL : i === 1 ? portion(TOTAL, p) : 0;
  const count = (pred: (x: (typeof STREAM)[number]) => boolean, n: number) => STREAM.slice(0, n).filter(pred).length;
  const quotesShown = i > 0 ? QUOTES.length : portion(QUOTES.length, p);
  const quotesTagged = i > 1 ? QUOTES.length : i === 1 ? portion(QUOTES.length, p) : 0;

  // Calendar and review state, derived from the step and the visitor's decisions.
  const placed = i > 3 ? SLOTS.length : i === 3 ? portion(SLOTS.length, p) : 0;
  const scripted = i > 8 ? SCRIPT.length : i === 8 ? portion(SCRIPT.length, p) : 0;
  const decisionOf = (id: string): Decision | undefined => mine[id] ?? SCRIPT.slice(0, scripted).find((x) => x.slot === id);
  const statusOf = (id: string, k: number): Status | null => {
    if (k >= placed) return null;
    const dec = i >= 7 ? decisionOf(id) : undefined;
    if (dec) return dec.kind === "sent" ? "sent" : i >= 9 ? "queued" : "approved";
    return i >= 7 ? "review" : i >= 6 ? "draft" : "planned";
  };
  const statuses = SLOTS.map((sl, k) => statusOf(sl.id, k));
  const tally = (...st: Status[]) => statuses.filter((x) => x && st.includes(x)).length;
  const counts = { progress: tally("planned", "draft"), review: tally("review"), approved: tally("approved"), sent: tally("sent"), queued: tally("queued") };

  const queue = SLOTS.map((sl, k) => ({ ...sl, k })).filter((sl) => sl.theme === theme);
  const focus = queue.find((q) => q.id === focusId) ?? queue.find((q) => statuses[q.k] === "review") ?? queue[0];
  const scriptLog: LogItem[] = SCRIPT.map((x) => ({
    t: x.t,
    text: x.kind === "sent" ? <>Sent back <b>{ROW_LABEL[slotRow(x.slot)]}</b>: “{x.note}”</> : <>Approved <b>{ROW_LABEL[slotRow(x.slot)]}</b></>,
    tone: x.kind === "sent" ? "warn" : "ok",
    meta: "reviewer",
  }));

  const decide = (kind: Decision["kind"]) => {
    if (!focus || (kind === "sent" && note.trim().length < 3)) return;
    sim.pause();
    if (i < 7) sim.go(8);
    const n = kind === "sent" ? note.trim() : undefined;
    setMine((m) => ({ ...m, [focus.id]: { kind, note: n } }));
    setLog((l) => [...l, { t: `#${l.length + 1}`, text: kind === "sent" ? <>Sent back <b>{th.code} {ROW_LABEL[focus.row]}</b>: “{n}”</> : <>Approved <b>{th.code} {ROW_LABEL[focus.row]}</b></>, tone: kind === "sent" ? "warn" : "ok", meta: "you" }]);
    setNote("");
    setSaid(`${kind === "sent" ? "Sent back" : "Approved"}: ${ROW_LABEL[focus.row]} for ${th.label}. Calendar updated.`);
  };

  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? `${counts.queued} queued · awaiting final review` : `Paused · step ${i + 1}`;
  const tone: Tone = sim.playing ? "run" : sim.done ? "ok" : "idle";
  const tabs: { id: Tab; label: string; badge?: string }[] = [
    { id: "themes", label: "Themes", badge: i >= 1 ? "4" : "0" },
    { id: "plan", label: "Plan" },
    { id: "brief", label: "Brief" },
    { id: "channels", label: "Channels" },
    { id: "review", label: "Review", badge: String(i >= 7 ? counts.review : 0).padStart(2, "\u2007") },
    { id: "audience", label: "Audience" },
  ];

  const Counters = (
    <ul className={s.counters} aria-label="Slot status counts">
      <li data-tone="idle">In progress <b>{counts.progress}</b></li>
      <li data-tone="run">In review <b>{counts.review}</b></li>
      <li data-tone="ok">Approved <b>{counts.approved}</b></li>
      <li data-tone="warn">Sent back <b>{counts.sent}</b></li>
      <li data-tone="ok">Queued for final review <b>{counts.queued}</b></li>
      <li data-tone="idle">Total <b>{placed}</b></li>
    </ul>
  );

  return (
    <DemoFrame
      label="Social media and content intelligence demonstration: from audience questions to a reviewed content calendar"
      title="content-studio"
      className={s.root}
      path={["Northgate Facilities", "week of 14 Dec"]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Theme</span>
          <Segmented
            label="Theme"
            options={THEME_IDS.map((t) => ({ id: t, label: THEMES[t].short }))}
            value={theme}
            onChange={(t) => {
              setTheme(t);
              setFocusId(null);
              if (sim.index < 4) sim.go(4);
            }}
          />
        </>
      }
    >
      <nav className={s.ribbon} aria-label="Workflow steps">
        {PHASES.map((ph) => (
          <div key={ph.label} className={s.phase}>
            <span className={s.phLabel}>{ph.label}</span>
            <ol>
              {ph.steps.map((n) => (
                <li key={n} data-state={n < i ? "done" : n === i ? "now" : "next"}>
                  <button type="button" onClick={() => sim.go(n)} aria-label={`${n + 1}. ${STEPS[n].label}`} aria-current={n === i ? "step" : undefined}>
                    {String(n + 1).padStart(2, "0")}
                    {n === i && sim.playing && <i style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))}
        <p className={s.caption} aria-hidden="true">
          <b>{String(i + 1).padStart(2, "0")}</b> {step.label} <span>· {step.detail}</span>
        </p>
      </nav>

      <div className={s.grid}>
        <section className={s.listen} aria-label="Listening, example data">
          <header className={s.lHead}>
            <h3>Listening</h3>
            <span className={s.exTag}>Example data</span>
            <span className={s.lCount}>
              <b>{collected}</b> / {TOTAL} items · 7 days
            </span>
          </header>
          <ul className={s.clusters} aria-label="Themes and counts">
            {[...THEME_IDS, "other" as const].map((t) => {
              const n = count((x) => x.t === t, clustered);
              return (
                <li key={t} data-th={t} data-sel={t === theme ? "" : undefined}>
                  <span className={s.cLabel}>{t === "other" ? "Unclustered" : `${THEMES[t].code} ${THEMES[t].short}`}</span>
                  <b>{i >= 1 ? n : "·"}</b>
                  <span className={s.cBar} aria-hidden="true">
                    <i style={{ width: `${(n / TOTAL) * 100}%` }} />
                  </span>
                </li>
              );
            })}
          </ul>
          <p className={s.sum}>{i >= 1 ? `${[...THEME_IDS, "other" as const].map((t) => count((x) => x.t === t, clustered)).join(" + ")} = ${clustered} clustered` : `${collected} collected · not yet clustered`}</p>
          <div className={s.inbox} tabIndex={0} role="region" aria-label="Sample of example audience questions (scrollable)">
          <ul>
            {QUOTES.map((q, k) => (
              <li key={k} data-hidden={k >= quotesShown ? "" : undefined} aria-hidden={k >= quotesShown ? true : undefined} data-th={k < quotesTagged ? q.t : undefined} data-sel={k < quotesTagged && q.t === theme ? "" : undefined}>
                <span className={s.qMeta}>
                  <span>{ROW_LABEL[q.c]}</span>
                  <em>{k < quotesTagged ? (q.t === "other" ? "unclustered" : THEMES[q.t].code) : "unsorted"}</em>
                </span>
                <span className={s.qText}>“{q.text}”</span>
              </li>
            ))}
          </ul>
          </div>
        </section>

        <div className={s.main}>
          <Tabs label="Studio views" tabs={tabs} value={tab} onChange={(t) => setPicked({ tab: t, at: i })} />
          <div className={s.panel} role="tabpanel" aria-label={tabs.find((t) => t.id === tab)?.label} tabIndex={0} data-th={theme}>
            {tab === "themes" && (
              <div className={s.themes}>
                <div className={s.hscroll} tabIndex={0} role="region" aria-label="Questions by theme and channel (scrollable)">
                  <table className={s.matrix}>
                    <caption>Questions by theme and channel · example data</caption>
                    <thead>
                      <tr>
                        <th scope="col">Theme</th>
                        {CHS.map((c) => (
                          <th key={c} scope="col">{ROW_LABEL[c]}</th>
                        ))}
                        <th scope="col">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...THEME_IDS, "other" as const].map((t) => {
                        const top = t === "other" ? [] : topChannels(t);
                        return (
                          <tr key={t} data-th={t} data-sel={t === theme ? "" : undefined}>
                            <th scope="row">{t === "other" ? "Unclustered" : `${THEMES[t].code} ${THEMES[t].short}`}</th>
                            {CHS.map((c) => (
                              <td key={c} data-top={i >= 1 && top.includes(c) ? "" : undefined}>{i >= 1 ? count((x) => x.t === t && x.c === c, clustered) : "·"}</td>
                            ))}
                            <td className={s.tot}>{i >= 1 ? count((x) => x.t === t, clustered) : "·"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <th scope="row">All items</th>
                        {CHS.map((c) => (
                          <td key={c}>{count((x) => x.c === c, collected)}</td>
                        ))}
                        <td className={s.tot}>{collected}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                <p className={s.rule}>
                  <span className={s.swatch} aria-hidden="true" /> Marked cells: the three channels where each theme came up most. That theme’s cut-downs go there.
                </p>
                <ul className={s.keywords} aria-label="Signals per theme">
                  {THEME_IDS.map((t) => (
                    <li key={t} data-th={t} data-sel={t === theme ? "" : undefined}>
                      <b>{THEMES[t].code}</b>
                      {THEMES[t].keywords.map((k) => (
                        <span key={k} data-on={i >= 1 ? "" : undefined}>{k}</span>
                      ))}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "plan" && (
              <div className={s.plan}>
                <ul className={s.pillars} aria-label="Content pillars">
                  {PILLARS.map((pl) => (
                    <li key={pl.id} data-on={i >= 2 ? "" : undefined}>
                      <b>{i >= 2 ? pl.name : "Pillar"}</b>
                      <span>{i >= 2 ? pl.why : "Set at step 3"}</span>
                      <span className={s.pThemes}>
                        {THEME_IDS.filter((t) => THEMES[t].pillar === pl.id).map((t) => (
                          <em key={t} data-th={t} data-hidden={i < 2 ? "" : undefined}>{THEMES[t].code} {THEMES[t].short}</em>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className={s.calWrap} tabIndex={0} role="region" aria-label="Weekly calendar (scrollable)">
                  <div className={s.cal} role="table" aria-label="Weekly calendar, 14 to 18 December">
                    <div role="row" className={s.calRow}>
                      <span role="columnheader" className={s.calCorner}>Channel</span>
                      {DAYS.map((dy) => (
                        <span role="columnheader" key={dy} className={s.calDay}>{dy}</span>
                      ))}
                    </div>
                    {ROWS.map((r) => (
                      <div role="row" className={s.calRow} key={r}>
                        <span role="rowheader" className={s.calCh}>{ROW_LABEL[r]}</span>
                        {DAYS.map((dy, day) => {
                          const k = SLOTS.findIndex((sl) => sl.row === r && sl.day === day);
                          const sl = SLOTS[k];
                          const st = sl ? statuses[k] : null;
                          if (!sl || !st)
                            return (
                              <span role="cell" key={dy} className={s.cell} data-empty={sl ? "slot" : ""}>
                                <span className={d.sr}>{sl ? "Not placed yet" : "Empty"}</span>
                              </span>
                            );
                          return (
                            <span role="cell" key={dy} className={s.cell}>
                              <button
                                type="button"
                                className={s.slot}
                                data-th={sl.theme}
                                data-sel={sl.theme === theme ? "" : undefined}
                                onClick={() => {
                                  setTheme(sl.theme);
                                  setFocusId(sl.id);
                                }}
                                aria-label={`${dy}, ${ROW_LABEL[r]}: ${THEMES[sl.theme].code} ${THEMES[sl.theme].short}, ${FORMAT[r]}, ${STATUS_LABEL[st]}`}
                              >
                                <span className={s.slotTop}>
                                  <b>{THEMES[sl.theme].code}</b> {FORMAT[r]}
                                </span>
                                <span className={s.pill} data-tone={STATUS_TONE[st]}>{st === "queued" ? "Queued" : STATUS_LABEL[st]}</span>
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
                <div className={s.planFoot}>
                  {Counters}
                  <p className={s.noPublish} data-tone={i >= 9 ? "ok" : "idle"}>
                    {i >= 9 ? `Nothing is published. ${counts.queued} approved slot${counts.queued === 1 ? "" : "s"} wait for a person’s final sign-off; auto-publish is off.` : "Slots move to the queue only after a person approves them."}
                  </p>
                </div>
              </div>
            )}

            {tab === "brief" && (
              <div className={s.brief} key={`brief-${theme}`}>
                <div className={s.bMain}>
                  <span className={s.kicker}>Long-form brief · {th.code} {th.label}</span>
                  <h4 className={s.bTitle} data-on={i >= 4 ? "" : undefined}>{i >= 4 ? th.title : "Brief is written at step 5"}</h4>
                  <ul className={s.meta}>
                    <li>Reader <b>{th.reader}</b></li>
                    <li>Length <b>{th.length}</b></li>
                    <li>Pillar <b>{PILLARS.find((x) => x.id === th.pillar)!.name}</b></li>
                    <li>Answers <b>{themeTotal(theme)} questions</b></li>
                  </ul>
                  <h5>Outline</h5>
                  <ol className={s.outline}>
                    {th.outline.map((o, k) => (
                      <li key={k} data-hidden={k >= portion(th.outline.length, at(4)) ? "" : undefined}>
                        <span>H2</span> {o}
                      </li>
                    ))}
                  </ol>
                  <p className={s.slug}>URL · northgate.example.com/insights/{th.slug}</p>
                </div>
                <div className={s.bSide}>
                  <h5>Sources to cite</h5>
                  <ul className={s.sources}>
                    {th.sources.map((src, k) => (
                      <li key={src} data-hidden={k >= portion(th.sources.length, Math.min(1, at(4) * 1.5)) ? "" : undefined}>
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M4 1.5h5l3 3v10H4zM9 1.5v3h3" />
                        </svg>
                        {src}
                      </li>
                    ))}
                  </ul>
                  <h5>Questions it answers</h5>
                  <ul className={s.answers}>
                    {QUOTES.filter((q) => q.t === theme).slice(0, 3).map((q) => (
                      <li key={q.text}>“{q.text}” <span>{ROW_LABEL[q.c]}</span></li>
                    ))}
                  </ul>
                  <h5>Cut-downs from this brief</h5>
                  <ul className={s.cutList}>
                    {queue.filter((q) => q.row !== "site").map((q) => (
                      <li key={q.id}>
                        <b>{ROW_LABEL[q.row]}</b> <span>{SPEC[q.row as Ch].format}</span> <em>{DAYS[q.day]}</em>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {tab === "channels" && (
              <div className={s.cards} key={`cards-${theme}`}>
                {topChannels(theme).map((c) => {
                  const cut = th.cuts[c]!;
                  const sp = SPEC[c];
                  const checks = checksFor(theme, c);
                  const shownCopy = i > 6 ? cut.copy : i === 6 ? cut.copy.slice(0, portion(cut.copy.length, Math.min(1, p * 1.4))) : "";
                  const card = i === 6 ? Math.min((cut.cards?.length ?? 1) - 1, Math.floor(p * (cut.cards?.length ?? 1))) : 0;
                  return (
                    <article key={c} className={s.card} aria-label={`${ROW_LABEL[c]} cut-down`}>
                      <header>
                        <b>{ROW_LABEL[c]}</b>
                        <span>{sp.format}</span>
                      </header>
                      <ul className={s.spec} data-on={i >= 5 ? "" : undefined} aria-label="Format spec">
                        <li>{sp.ratio}</li>
                        <li>{sp.px}</li>
                        <li>≤ {fmt(sp.limit)} chars</li>
                        <li>{sp.alt ? `alt ≤ ${sp.alt}` : c === "vid" ? "captions" : "link"}</li>
                      </ul>
                      <div className={s.stage}>
                        {i < 6 ? (
                          <span className={s.ph} style={{ "--ar": sp.ar || 1.91 } as CSSProperties}>{i >= 5 ? `${sp.ratio} · ${sp.px}` : "Spec at step 6"}</span>
                        ) : c === "forum" ? (
                          <div className={s.post} aria-hidden="true">
                            <span className={s.postHead}>Reply · Northgate Facilities</span>
                            <span className={s.postBody}>{cut.copy}</span>
                            <span className={s.postLink}>{cut.link} ↗</span>
                          </div>
                        ) : (
                          <Art t={theme} c={c} card={card} />
                        )}
                      </div>
                      <div className={s.copy}>
                        <span className={s.lbl}>
                          {c === "vid" ? "Caption" : c === "forum" ? "Answer" : "Copy"} <em>{shownCopy.length} / {fmt(sp.limit)}</em>
                        </span>
                        <p>{shownCopy || " "}</p>
                      </div>
                      <div className={s.alt}>
                        <span className={s.lbl}>{c === "vid" ? "On-screen text" : c === "forum" ? "Image" : "Alt text"}</span>
                        <p>{i < 6 ? " " : c === "vid" ? cut.cards!.map((x, k) => `${k + 1}. ${x}`).join("  ") : c === "forum" ? "Text only; no image, so no alt text needed." : cut.alt}</p>
                      </div>
                      <ul className={s.checks} aria-label="Accessibility checks">
                        {checks.map((ck, k) => {
                          const done = i > 7 || (i === 7 && k < portion(checks.length, p * 1.3));
                          return (
                            <li key={ck.label} data-tone={done ? (ck.ok ? "ok" : "warn") : "idle"}>
                              <i aria-hidden="true">{done ? (ck.ok ? "✓" : "!") : "·"}</i>
                              <span>{ck.label}</span>
                              <em>{done ? ck.value : "pending"}</em>
                            </li>
                          );
                        })}
                      </ul>
                    </article>
                  );
                })}
              </div>
            )}

            {tab === "review" && (
              <div className={s.review}>
                {Counters}
                <div className={s.rCols}>
                  <ul className={s.queue} aria-label={`Review queue for ${th.label}`}>
                    {queue.map((q) => {
                      const st = statuses[q.k];
                      const ck = checksFor(theme, q.row);
                      const bad = ck.filter((x) => !x.ok).length;
                      return (
                        <li key={q.id}>
                          <button type="button" aria-pressed={q.id === focus?.id} onClick={() => setFocusId(q.id)} data-sel={q.id === focus?.id ? "" : undefined}>
                            <span className={s.qRow}>
                              <b>{ROW_LABEL[q.row]}</b>
                              <span className={s.pill} data-tone={st ? STATUS_TONE[st] : "idle"}>{st ? (st === "queued" ? "Queued" : STATUS_LABEL[st]) : "Not placed"}</span>
                            </span>
                            <span className={s.qSub} data-tone={i >= 7 ? (bad ? "warn" : "ok") : "idle"}>
                              {FORMAT[q.row]} · {DAYS[q.day]} · {i >= 7 ? (bad ? `${bad} to fix` : `${ck.length}/${ck.length} pass`) : "checks pending"}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {focus && (
                    <div className={s.detail} aria-label="Selected draft">
                      <span className={s.kicker}>
                        {th.code} · {ROW_LABEL[focus.row]} · {DAYS[focus.day]} {TIME[focus.row]}
                      </span>
                      <p className={s.excerpt}>{focus.row === "site" ? th.title : th.cuts[focus.row]!.copy}</p>
                      <ul className={s.checks} aria-label="Checks for this draft">
                        {checksFor(theme, focus.row).map((ck) => (
                          <li key={ck.label} data-tone={i >= 7 ? (ck.ok ? "ok" : "warn") : "idle"}>
                            <i aria-hidden="true">{i >= 7 ? (ck.ok ? "✓" : "!") : "·"}</i>
                            <span>{ck.label}</span>
                            <em>{i >= 7 ? ck.value : "pending"}</em>
                          </li>
                        ))}
                      </ul>
                      {i >= 7 ? (
                        <div className={s.decide}>
                          <label className={s.noteLbl}>
                            Note for the writer
                            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Required to send back" maxLength={120} />
                          </label>
                          <div className={s.chips}>
                            {NOTES.map((n) => (
                              <button key={n} type="button" onClick={() => setNote(n)}>{n}</button>
                            ))}
                          </div>
                          <div className={s.actions}>
                            <button type="button" className={d.btn} data-primary="" onClick={() => decide("approved")}>Approve</button>
                            <button type="button" className={d.btn} onClick={() => decide("sent")} disabled={note.trim().length < 3}>Send back with note</button>
                          </div>
                        </div>
                      ) : (
                        <div className={s.decide} data-wait="">
                          <p>Drafts reach review after the accessibility checks.</p>
                          <button type="button" className={d.btn} onClick={() => sim.go(8)}>Jump to review</button>
                        </div>
                      )}
                    </div>
                  )}
                  <div className={s.rSide}>
                    {focus && (
                      <Inspector
                        key={`${focus.id}-${statuses[focus.k]}`}
                        label="Queue entry"
                        head={`queue/${focus.id}.json`}
                        status={statuses[focus.k] === "queued" ? "Awaiting sign-off" : statuses[focus.k] === "sent" ? "Returned" : "Not queued"}
                        tone={statuses[focus.k] === "queued" ? "ok" : statuses[focus.k] === "sent" ? "warn" : "idle"}
                        body={JSON.stringify(
                          {
                            slot: focus.id,
                            theme: `${th.code} ${theme}`,
                            channel: focus.row,
                            date: `2026-12-${14 + focus.day}T${TIME[focus.row]}`,
                            status: STATUS_KEY[statuses[focus.k] ?? "planned"],
                            auto_publish: false,
                            final_reviewer: "content.lead@example.com",
                            note: decisionOf(focus.id)?.note ?? null,
                          },
                          null,
                          2,
                        )}
                      />
                    )}
                    <div className={s.logBox} tabIndex={0} role="region" aria-label="Review log (scrollable)">
                      <p className={s.empty}>Review log · {scripted + log.length} decision{scripted + log.length === 1 ? "" : "s"}</p>
                      <EventLog label="Review log" items={[...[...log].reverse(), ...scriptLog]} shown={log.length + scripted} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "audience" && (
              <div className={s.audience}>
                <p className={s.audHead}>
                  <span className={s.exTag}>Example data</span> 4 weeks of example posts per theme. Engagement rate = engagements ÷ views; click rate = clicks ÷ views.
                </p>
                <div className={s.hscroll} tabIndex={0} role="region" aria-label="Engagement by theme (scrollable)">
                  <table className={s.matrix} data-aud="">
                    <thead>
                      <tr>
                        <th scope="col">Theme</th>
                        <th scope="col">Questions</th>
                        <th scope="col">Views</th>
                        <th scope="col">Engagements</th>
                        <th scope="col">Eng. rate</th>
                        <th scope="col">Clicks</th>
                        <th scope="col">Click rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {THEME_IDS.map((t) => {
                        const a = audOf(t);
                        return (
                          <tr key={t} data-th={t} data-sel={t === theme ? "" : undefined}>
                            <th scope="row">{THEMES[t].code} {THEMES[t].short}</th>
                            <td>{themeTotal(t)}</td>
                            <td>{fmt(a.v)}</td>
                            <td>{fmt(a.e)}</td>
                            <td className={s.rateCell}>
                              <span aria-hidden="true"><i style={{ width: `${(a.e / a.v / MAX_RATE) * 100}%` }} /></span>
                              {rate(a.e, a.v)}
                            </td>
                            <td>{fmt(a.k)}</td>
                            <td>{rate(a.k, a.v)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      {(() => {
                        const all = THEME_IDS.map(audOf).reduce((x, y) => ({ v: x.v + y.v, e: x.e + y.e, k: x.k + y.k }));
                        return (
                          <tr>
                            <th scope="row">All themes</th>
                            <td>{THEME_IDS.reduce((n, t) => n + themeTotal(t), 0)}</td>
                            <td>{fmt(all.v)}</td>
                            <td>{fmt(all.e)}</td>
                            <td>{rate(all.e, all.v)}</td>
                            <td>{fmt(all.k)}</td>
                            <td>{rate(all.k, all.v)}</td>
                          </tr>
                        );
                      })()}
                    </tfoot>
                  </table>
                </div>
                <div className={s.byCh} aria-label={`${th.label} by channel`}>
                  <h4>{th.code} {th.label} · by channel</h4>
                  <ul>
                    {CHS.map((c) => {
                      const [v, e] = AUD[theme][c];
                      return (
                        <li key={c} data-top={topChannels(theme).includes(c) ? "" : undefined}>
                          <span>{ROW_LABEL[c]}</span>
                          <span className={s.chBar} aria-hidden="true"><i style={{ width: `${(e / v / MAX_RATE) * 100}%` }} /></span>
                          <b>{rate(e, v)}</b>
                          <em>{fmt(e)} / {fmt(v)}</em>
                        </li>
                      );
                    })}
                  </ul>
                  <p className={s.rule}>Listening volume and engagement are separate signals; both are read before next week’s plan. Marked rows carry this week’s cut-downs.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className={d.sr} aria-live="polite">{said}</p>
    </DemoFrame>
  );
}

/** A drafted visual: CSS and SVG only, sized to the channel's aspect ratio. Its text equivalent is the alt text shown below it. */
function Art({ t, c, card }: { t: ThemeId; c: Ch; card: number }) {
  const th = THEMES[t];
  const cut = th.cuts[c]!;
  const head = c === "img" ? cut.slides![0] : c === "vid" ? cut.cards![card] : cut.headline!;
  return (
    <div className={s.art} data-th={t} data-ch={c} style={{ "--ar": SPEC[c].ar, "--bg": th.bg } as CSSProperties} aria-hidden="true">
      <span className={s.artK}>{th.label}</span>
      <svg viewBox="0 0 24 24" className={s.artIcon}>
        <path d={ICON[t]} />
      </svg>
      <span className={s.artH}>{head}</span>
      <span className={s.artMark}>Northgate Facilities</span>
      {c === "img" && <span className={s.artDots}><i data-on="" /><i /><i /></span>}
      {c === "vid" && <span className={s.artCc}>CC · {card + 1}/{cut.cards!.length}</span>}
    </div>
  );
}

/* ---- Example data (fictional business, fictional audience) -------------- */

type Cut = { copy: string; alt?: string; headline?: string; slides?: string[]; cards?: string[]; captions?: boolean; link?: string };
type Theme = {
  code: string; label: string; short: string; pillar: string; bg: string; counts: Record<Ch, number>; keywords: string[];
  title: string; reader: string; length: string; outline: string[]; sources: string[]; heroAlt: string; slug: string; cuts: Partial<Record<Ch, Cut>>;
};

const THEME_IDS: ThemeId[] = ["access", "green", "pricing", "hygiene"];
const OTHER_COUNTS: Record<Ch, number> = { pro: 1, img: 1, vid: 0, forum: 1 };
const ICON: Record<ThemeId, string> = {
  access: "M9 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12.5 12H21M18 12v3M21 12v2",
  green: "M5 19C5 10 11 5 20 5c0 9-5 15-14 14zM5 19l8-8",
  pricing: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4",
  hygiene: "M3 5h18v14H3zM3 12h18M12 5v14M7 8.5h.01M16 15.5h.01",
};
const PILLARS = [
  { id: "trust", name: "Trust after hours", why: "Who is in the building, and how you know" },
  { id: "health", name: "Healthier workplaces", why: "What we clean with, where and how often" },
  { id: "clarity", name: "Clear scope, clear price", why: "What a quote covers, line by line" },
];

const THEMES: Record<ThemeId, Theme> = {
  access: {
    code: "T1", label: "After-hours access", short: "After-hours access", pillar: "trust", bg: "#0b3140",
    counts: { pro: 6, img: 1, vid: 2, forum: 5 }, keywords: ["keys and fobs", "alarm codes", "night crews", "vetting"],
    title: "Who is in your building at 2 a.m.? How after-hours cleaning access works", reader: "Office and facilities managers", length: "1,400–1,600 words",
    outline: ["Key and fob custody: sign-out, logs and returns", "Alarm codes: one per person, and what happens on a trigger", "Vetting and induction for night crews", "What you see the next morning: the visit log", "Questions to ask any cleaning provider"],
    sources: ["Site Access and Key Control SOP v3 (internal, example)", "Night Crew Induction Checklist (internal, example)", "Visit log export, sample (internal, example)"],
    heroAlt: "A cleaner signing a key fob out at a reception desk at night, with the sign-out log open on a tablet.", slug: "after-hours-access",
    cuts: {
      pro: { headline: "Who is in your building at 2 a.m.?", copy: "Who holds the keys to your office overnight? Our guide walks through key custody, individual alarm codes, how night crews are vetted, and the visit log you can read the next morning. northgate.example.com/insights/after-hours-access #FacilitiesManagement", alt: "Graphic with a key icon and the headline 'Who is in your building at 2 a.m.?' on a dark teal background." },
      vid: { cards: ["Who holds your keys at night?", "Every fob is signed out and logged.", "Each cleaner has their own alarm code.", "The visit log is yours by 7 a.m."], captions: true, copy: "How after-hours access works, in 30 seconds. Full guide in the link." },
      forum: { link: "After-hours access, explained", copy: "Good question. On our sites keys and fobs are signed out per shift and logged. Every cleaner has an individual alarm code, so a trigger is traceable to one person. Night crews complete a vetting and induction checklist before their first shift. We wrote up the whole process in After-hours access, explained (northgate.example.com/insights/after-hours-access)." },
    },
  },
  green: {
    code: "T2", label: "Green products and allergies", short: "Green products", pillar: "health", bg: "#0f3a2c",
    counts: { pro: 3, img: 6, vid: 5, forum: 5 }, keywords: ["fragrance-free", "asthma", "safety data sheets", "eco labels"],
    title: "Fragrance-free, low-irritant cleaning: what we use in your office and why", reader: "Office managers and HR leads", length: "1,500–1,800 words",
    outline: ["What “eco” means on our product list, and what it does not", "Fragrance-free by default: when and why", "Safety data sheets: how to request them before a first visit", "Ventilation and dwell times in occupied offices", "How to flag an allergy or sensitivity for your site"],
    sources: ["Approved Products Register 2026 (internal, example)", "Safety data sheet index (internal, example)", "Site Sensitivity Request Form (internal, example)"],
    heroAlt: "Unlabelled refill bottles and microfibre cloths on a trolley beside an open office window.", slug: "fragrance-free",
    cuts: {
      img: { slides: ["Fragrance-free by default", "Safety data sheets on request", "Tell us about sensitivities"], copy: "Three things to know about the products we use in your office. Swipe through, then read the full guide via the link in our profile. #HealthyWorkplace #FragranceFree", alt: "Slide 1 of 3: a leaf icon above the words 'Fragrance-free by default' on dark green. Slides 2 and 3 repeat the layout for the other two points." },
      vid: { cards: ["Headaches after the cleaners leave?", "We use fragrance-free products by default in every single office that we look after.", "Safety data sheets are yours on request.", "Read the full guide."], captions: true, copy: "Fragrance-free by default, and the data sheets to back it up. Full guide in the link." },
      forum: { link: "What we clean with, and why", copy: "Short answer: yes, you can ask for fragrance-free. It is our default in occupied offices. We can share the safety data sheet for every product before the first visit. If someone on your team has asthma or another sensitivity, tell us through the site request form and we adjust the product list and timing. More detail in What we clean with, and why (northgate.example.com/insights/fragrance-free)." },
    },
  },
  pricing: {
    code: "T3", label: "Pricing and contract scope", short: "Pricing & scope", pillar: "clarity", bg: "#3a2a0c",
    counts: { pro: 7, img: 0, vid: 1, forum: 4 }, keywords: ["quotes differ", "what is included", "minimum term", "add-ons"],
    title: "What goes into a commercial cleaning quote, and what should not surprise you", reader: "Finance and facilities leads", length: "1,400–1,700 words",
    outline: ["The four inputs: floor area, frequency, fit-out and access", "Standard scope versus add-ons, line by line", "Contract terms: notice periods and reviews", "How scope changes are priced mid-contract", "A checklist for comparing quotes like for like"],
    sources: ["Quote Calculator Methodology (internal, example)", "Standard Scope of Works v5 (internal, example)", "Master Service Agreement template (internal, example)"],
    heroAlt: "A printed cleaning quote with four highlighted lines for floor area, frequency, fit-out and access hours.", slug: "cleaning-quotes",
    cuts: {
      pro: { headline: "What goes into a cleaning quote?", copy: "Two quotes for the same office can differ a lot, usually because the scope differs. Our guide breaks a quote into its four inputs, shows standard scope versus add-ons line by line, and ends with a checklist for comparing quotes like for like. northgate.example.com/insights/cleaning-quotes #FacilitiesManagement", alt: "Graphic listing four quote inputs, floor area, frequency, fit-out and access, under the headline 'What goes into a cleaning quote?' on dark amber." },
      vid: { cards: ["Why do cleaning quotes differ?", "Floor area and frequency.", "Fit-out and access hours.", "Compare scope line by line."], captions: true, copy: "Four inputs behind every cleaning quote. Full checklist in the link." },
      forum: { link: "How to read a cleaning quote", copy: "Internal glass is in our standard scope. External windows are an add-on, priced separately because they need different access and equipment. That one difference explains a lot of the gap between quotes. We put a line-by-line breakdown, with questions to ask any provider, in How to read a cleaning quote (northgate.example.com/insights/cleaning-quotes)." },
    },
  },
  hygiene: {
    code: "T4", label: "Shared-space hygiene", short: "Shared-space hygiene", pillar: "health", bg: "#1e2152",
    counts: { pro: 4, img: 5, vid: 4, forum: 3 }, keywords: ["kitchens", "washrooms", "touch points", "how often"],
    title: "Kitchens, washrooms and touch points: a practical hygiene schedule for shared offices", reader: "Office and workplace managers", length: "1,300–1,600 words",
    outline: ["Where shared offices pick up the most contact: a touch-point map", "Daily, midday and weekly tasks by room", "Colour-coded cloths and why they matter", "Restocking and the washroom check sheet", "Adjusting frequency as occupancy changes"],
    sources: ["Touch-Point Map, template (internal, example)", "Colour-Coding Standard (internal, example)", "Washroom Check Sheet v2 (internal, example)"],
    heroAlt: "An office kitchen with numbered markers on the kettle, fridge handle, tap and light switch.", slug: "hygiene-schedule",
    cuts: {
      img: { slides: ["Map the touch points", "Midday checks where it counts", "Colour-coded, never mixed"], copy: "Kitchens, washrooms and touch points: our three-part hygiene schedule for shared offices. Full guide via the link in our profile. #WorkplaceHygiene", alt: "Clean kitchen." },
      pro: { headline: "A hygiene schedule for shared offices", copy: "How often should kitchen surfaces be wiped, and when does a midday washroom check make sense? Our guide sets out daily, midday and weekly tasks by room, with a touch-point map you can adapt. northgate.example.com/insights/hygiene-schedule #OfficeManagement", alt: "Graphic with a floor-plan icon marking touch points and the headline 'A hygiene schedule for shared offices' on dark indigo." },
      vid: { cards: ["Door handles. Lift buttons. Kettles.", "We map every touch point.", "Then set a check for each one.", "Full schedule in the link."], captions: true, copy: "The touch points shared offices miss. Full schedule in the link." },
    },
  },
};

/* Next week's slots: each theme's article plus its three busiest channels. */
const SLOTS: { id: string; theme: ThemeId; row: Row; day: number }[] = (
  [
    ["green", "site", 0], ["green", "img", 1], ["green", "vid", 1], ["green", "forum", 1],
    ["hygiene", "site", 1], ["hygiene", "pro", 2], ["hygiene", "img", 2], ["hygiene", "vid", 2],
    ["access", "site", 2], ["access", "pro", 3], ["access", "vid", 3], ["access", "forum", 3],
    ["pricing", "site", 3], ["pricing", "pro", 4], ["pricing", "vid", 4], ["pricing", "forum", 4],
  ] as [ThemeId, Row, number][]
).map(([theme, row, day]) => ({ id: `${theme}-${row}`, theme, row, day }));
const slotRow = (id: string) => SLOTS.find((x) => x.id === id)!.row;

/* The scripted reviewer works through the top theme (T2) at step 9. */
const SCRIPT: (Decision & { slot: string; t: string })[] = [
  { slot: "green-site", kind: "approved", t: "14:02" },
  { slot: "green-img", kind: "approved", t: "14:05" },
  { slot: "green-vid", kind: "sent", note: "Card 2 has 14 on-screen words; cut it to 12 or fewer.", t: "14:09" },
  { slot: "green-forum", kind: "approved", t: "14:12" },
];

const QUOTES: { t: ThemeId | "other"; c: Ch; text: string }[] = [
  { t: "green", c: "img", text: "Are your products safe for staff with asthma?" },
  { t: "access", c: "forum", text: "Who actually holds the keys to our office overnight?" },
  { t: "hygiene", c: "img", text: "How often are kitchen surfaces actually wiped?" },
  { t: "pricing", c: "pro", text: "Why do quotes vary so much between providers?" },
  { t: "green", c: "vid", text: "Do you have fragrance-free options? Our team gets headaches." },
  { t: "access", c: "pro", text: "Are night crews background-checked before they start?" },
  { t: "hygiene", c: "pro", text: "Can you add a midday washroom check?" },
  { t: "pricing", c: "forum", text: "Is window cleaning included or extra?" },
  { t: "green", c: "forum", text: "What does “eco” actually mean on your product list?" },
  { t: "access", c: "forum", text: "What happens if the alarm goes off while you’re cleaning?" },
  { t: "hygiene", c: "vid", text: "Do you clean door handles and lift buttons?" },
  { t: "other", c: "forum", text: "Are you hiring in the north district?" },
];

/* Engagement over the last 4 weeks of example posts: [views, engagements, link clicks]. */
const AUD: Record<ThemeId, Record<Ch, [number, number, number]>> = {
  access: { pro: [4200, 189, 46], img: [1800, 61, 9], vid: [6100, 244, 31], forum: [2300, 138, 52] },
  green: { pro: [3900, 129, 28], img: [5400, 297, 22], vid: [8800, 431, 40], forum: [2600, 164, 61] },
  pricing: { pro: [5100, 255, 88], img: [1200, 31, 5], vid: [3900, 117, 19], forum: [2900, 203, 94] },
  hygiene: { pro: [3600, 137, 30], img: [4700, 216, 17], vid: [7300, 336, 33], forum: [1900, 95, 38] },
};
const audOf = (t: ThemeId) => CHS.reduce((a, c) => ({ v: a.v + AUD[t][c][0], e: a.e + AUD[t][c][1], k: a.k + AUD[t][c][2] }), { v: 0, e: 0, k: 0 });
const MAX_RATE = Math.max(...THEME_IDS.flatMap((t) => CHS.map((c) => AUD[t][c][1] / AUD[t][c][0])));

/* The 64 example items in arrival order, interleaved across themes and channels. */
const STREAM: { t: ThemeId | "other"; c: Ch }[] = [];
for (let k = 0; k < 10; k++)
  for (const t of [...THEME_IDS, "other" as const]) for (const c of CHS) if (k < (t === "other" ? OTHER_COUNTS : THEMES[t].counts)[c]) STREAM.push({ t, c });
const TOTAL = STREAM.length;

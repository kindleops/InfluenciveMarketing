"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { STEADY, WEEKS, YOURS, first, house, measure, money, roomIn, season, stepOf, total, turn, untouched, upTo, type LineResult, type LineState, type WeekResult } from "./model";
import { Poster, seen } from "./Poster";
import type { Account, Line, Move, Term } from "./types";
import { Weave } from "./Weave";
import s from "./paid.module.css";

/*
 * The wall and the weave. The wall is this week's money: every ad stands as
 * wide as its share of the budget (as tall, on a phone), and the seams
 * between them are what the visitor drags. What nobody spends is open glass
 * at the end. Under it the season runs down as threads, a row to a week,
 * with a mark for every booking the books can show.
 *
 * The first eight weeks were run by the house. On screen for the first time
 * they are laid down one by one, and stop at the ninth: the visitor's. The
 * server renders that ninth Monday, finished. Anything the visitor does ends
 * the replay for good. Reduced motion: nothing plays.
 */

type Draft = { spend: Record<string, number> | null; strike: { id: string; q: string }[]; fresh: string[]; page: string[] };
const EMPTY: Draft = { spend: null, strike: [], fresh: [], page: [] };
const toMoves = (d: Draft): Move[] => [
  ...(d.spend ? [{ do: "spend", to: d.spend } as Move] : []),
  ...d.strike.map((x) => ({ do: "strike", ...x }) as Move),
  ...d.fresh.map((id) => ({ do: "fresh", id }) as Move),
  ...d.page.map((id) => ({ do: "page", id }) as Move),
];

const num = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const plural = (n: number, u: Account["unit"]) => `${n.toLocaleString("en-US")} ${n === 1 ? u.one : u.many}`;
const ROUND = [1, 2, 5, 10, 20, 50, 100, 200, 500];
const budgeted = (a: Account, room: number) => `${money(a.budget)} to spend. Room for ${plural(room, a.unit)}.`;
/** About how wide a line runs, in letters: enough to find the widest of twelve. */
const wide = (line: string) => [...line].reduce((n, c) => n + (/[iljtfr1.,:;’ ]/.test(c) ? 0.5 : /[mwMW]/.test(c) ? 1.5 : 1), 0);
/** What the week brings: said by the account, or read off its demand against the week before. */
const moodOf = (a: Account, w: number) => {
  const { brings, demand } = a.weeks[w];
  const before = w > 0 ? a.weeks[w - 1].demand : demand;
  return brings ?? (demand > before + 0.03 ? "Demand is rising" : demand < before - 0.03 ? "Demand is easing" : "A steady week");
};
const cap1 = (t: string) => t[0].toUpperCase() + t.slice(1);

/** What a Monday's moves amounted to, for the visitor's own weeks. */
function said(a: Account, before: Record<string, LineState>, moves: Move[]): string {
  const out: string[] = [];
  const name = (id: string) => a.lines.find((l) => l.id === id)!.name;
  for (const m of moves) {
    if (m.do === "strike") out.push(`dropped “${m.q}”`);
    if (m.do === "fresh") out.push(`new ad for ${name(m.id)}`);
    if (m.do === "page") out.push(`new page for ${name(m.id)}`);
    if (m.do === "spend") {
      const by = Object.entries(m.to)
        .map(([id, v]) => ({ id, d: v - before[id].spend }))
        .filter((x) => x.d)
        .sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
      if (by.length) out.push(by[0].d > 0 ? `${money(by[0].d)} more on ${name(by[0].id)}` : `${money(-by[0].d)} less on ${name(by[0].id)}`);
    }
  }
  if (!out.length) return "You held still";
  return `You: ${out[0]}${out.length > 1 ? `, and ${num[out.length - 1]} more` : ""}`;
}

export function Season({ a, who }: { a: Account; who: { mark: string; name: string; color: string } }) {
  const [cur, setCur] = useState(YOURS);
  const [mine, setMine] = useState<Move[][]>([]);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [view, setView] = useState<number | null>(null);
  const [pick, setPick] = useState(a.lines[0].id);
  const [claims, setClaims] = useState(false);
  const [auto, setAuto] = useState<"" | "intro" | "house">("");
  const [byHouse, setByHouse] = useState(false);
  const [price, setPrice] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [live, setLive] = useState(false);
  const [still, setStill] = useState(false);
  const [note, setNote] = useState("");
  // `fold`: how many weeks the ledger shows before it is asked for the rest; 0 shows them all.
  const [size, setSize] = useState({ w: 1000, tall: 528, least: 44, lead: 64, fold: 0 });
  const [all, setAll] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const river = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const visible = useRef(false);

  const plan = useMemo(() => house(a), [a]);
  const step = stepOf(a);

  /* Every week as it ran, and the week on the wall as it stands. */
  const { states, results, now, base } = useMemo(() => {
    const states: Record<string, LineState>[] = [];
    const results: WeekResult[] = [];
    let st = first(a);
    for (let w = 0; w < cur; w++) {
      st = turn(a, st, w < YOURS ? plan[w] : (mine[w - YOURS] ?? []));
      states.push(st);
      results.push(measure(a, st, w));
    }
    const wk = Math.min(cur, WEEKS - 1);
    const base = turn(a, cur < WEEKS ? st : (states[WEEKS - 2] ?? st), []);
    const next = cur < WEEKS ? turn(a, st, cur < YOURS ? plan[cur] : auto === "house" ? plan[cur] : toMoves(draft)) : st;
    return { states, results, now: measure(a, next, wk), base };
  }, [a, plan, cur, mine, draft, auto]);

  const done = cur >= WEEKS;
  const past = view != null && view < cur ? view : null;
  const shownWeek = past ?? Math.min(cur, WEEKS - 1);
  const shown = past != null ? results[past] : done ? results[WEEKS - 1] : now;
  const free = !auto && past == null && !done && cur >= YOURS;
  const wk = a.weeks[shownWeek];
  const line = a.lines.find((l) => l.id === pick)!;

  const left = useMemo(() => season(a, untouched(a)), [a]);
  const alone = total(left);
  const ours = useMemo(() => total(season(a, plan)), [a, plan]);
  const yours = total(results);
  const ran = Math.max(0, cur - YOURS);
  const soFar = total(left.slice(0, cur));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- marks the hydrated page; the server's frame has no controls to work
    setLive(true);
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = river.current;
    if (!el) return;
    const read = () => {
      const cs = getComputedStyle(el);
      // None on a phone, where the threads begin with the first week.
      const lead = parseFloat(cs.getPropertyValue("--season-lead"));
      setSize({ w: Math.max(80, Math.round(el.getBoundingClientRect().width)), tall: parseFloat(cs.getPropertyValue("--tall")) || 528, least: parseFloat(cs.getPropertyValue("--least-thread")) || 44, lead: Number.isNaN(lead) ? 64 : lead, fold: parseInt(cs.getPropertyValue("--fold")) || 0 });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* The replay: a week at a time, only while the wall is on screen. */
  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = !!e?.isIntersecting;
        if (e && e.intersectionRatio >= 0.45 && !touched.current && !reduce) {
          touched.current = true;
          setCur(0);
          setAuto("intro");
        }
      },
      { threshold: [0, 0.45] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(
      () => {
        if (!visible.current || document.hidden) return;
        setCur((c) => Math.min(c + 1, auto === "intro" ? YOURS : WEEKS));
      },
      auto === "intro" ? 1250 : 1900,
    );
    return () => clearInterval(id);
  }, [auto]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the replay ends where the visitor's weeks begin
    if ((auto === "intro" && cur >= YOURS) || (auto === "house" && cur >= WEEKS)) setAuto("");
  }, [auto, cur]);

  /** The visitor takes over: a replay ends, on the Monday it was heading for. */
  const take = useCallback(() => {
    touched.current = true;
    setAuto((m) => {
      if (m === "intro") setCur(YOURS);
      if (m === "house") setCur(WEEKS);
      return "";
    });
  }, []);

  const spends = useCallback(() => Object.fromEntries(a.lines.map((l) => [l.id, now.lines[l.id].spend])), [a, now]);
  const setSpend = (to: Record<string, number>, byPrice = false) => {
    if (!byPrice) setPrice(null);
    setDraft((d) => ({ ...d, spend: to }));
    setNote("");
  };
  /** Money between one ad and its neighbour, or what is held back. */
  const between = (i: number, left: number) => {
    const s0 = spends();
    const L = a.lines[i].id;
    const R = a.lines[i + 1]?.id;
    const both = s0[L] + (R ? s0[R] : now.held);
    const v = Math.max(0, Math.min(both, Math.round(left / step) * step));
    setSpend(R ? { ...s0, [L]: v, [R]: both - v } : { ...s0, [L]: v });
  };
  const nudge = (id: string, d: number) => {
    const s0 = spends();
    if (d < 0) {
      setSpend({ ...s0, [id]: Math.max(0, s0[id] - step) });
      return;
    }
    if (now.held >= step) {
      setSpend({ ...s0, [id]: s0[id] + step });
      setNote(`${money(step)} from what is held back.`);
      return;
    }
    const from = a.lines
      .filter((l) => l.id !== id && s0[l.id] >= step)
      .sort((x, y) => now.lines[y.id].edge - now.lines[x.id].edge)[0];
    if (!from) return;
    setSpend({ ...s0, [from.id]: s0[from.id] - step, [id]: s0[id] + step });
    setNote(`${money(step)} from ${from.name}, where the next ${a.unit.one} costs the most.`);
  };

  const run = () => {
    touched.current = true;
    setView(null);
    setMine((m) => [...m, toMoves(draft)]);
    setDraft(EMPTY);
    setPrice(null);
    setCur((c) => c + 1);
    setNote(`Week ${cur + 1} ran. ${cap1(plural(now.booked, a.unit))} in the books. The platforms claim ${now.claimed.toLocaleString("en-US")}.${now.turned ? ` ${now.turned.toLocaleString("en-US")} turned away.` : ""}`);
  };
  const again = () => {
    touched.current = true;
    setAuto("");
    setMine([]);
    setDraft(EMPTY);
    setPrice(null);
    setView(null);
    setByHouse(false);
    setCur(YOURS);
    setNote("Back to the Monday of week nine.");
  };
  const watch = () => {
    touched.current = true;
    setMine(plan.slice(YOURS));
    setDraft(EMPTY);
    setPrice(null);
    setView(null);
    setByHouse(true);
    setNote("");
    setCur(YOURS);
    if (still) setCur(WEEKS);
    else setAuto("house");
  };

  const drag = (e: RPointerEvent<HTMLSpanElement>, i: number) => {
    const box = wall.current?.getBoundingClientRect();
    const seg = wall.current?.querySelectorAll<HTMLElement>("[data-seg]");
    if (!box || !seg) return;
    e.preventDefault();
    take();
    const tall = matchMedia("(max-width: 47.5em)").matches;
    const least = parseFloat(getComputedStyle(wall.current!).getPropertyValue("--least"));
    const n = a.lines.length + 1;
    const per = a.budget / ((tall ? box.height : box.width) - least * n);
    const r = seg[i].getBoundingClientRect();
    const from = tall ? r.top : r.left;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    setDragging(true);
    setPick(a.lines[i].id);
    const move = (ev: PointerEvent) => between(i, ((tall ? ev.clientY : ev.clientX) - from - least) * per);
    const up = () => {
      setDragging(false);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  /* The most the next booking may cost: a season's average either side. */
  const mean = useMemo(() => {
    const t = total(season(a, plan), 0);
    return t.spent / t.booked;
  }, [a, plan]);
  const unit = mean > 600 ? 50 : mean > 120 ? 10 : mean > 40 ? 5 : 1;
  const lo = Math.max(unit, Math.round((mean * 0.4) / unit) * unit);
  const hi = Math.round((mean * 3.2) / unit) * unit;
  const dearest = Math.max(...a.lines.map((l) => (now.lines[l.id].spend ? now.lines[l.id].edge : 0)));
  const asked = Math.max(lo, Math.min(hi, price ?? Math.round(dearest / unit) * unit));

  const rows = results.map((r, week) => ({ week, r })).reverse();
  // The cloth keeps its length: eight rows fill it, and every week after draws them closer.
  const folded = size.fold > 0 && !all;
  const drawn = folded ? rows.slice(0, size.fold) : rows;
  const count = folded ? size.fold : Math.max(YOURS, rows.length);
  const mood = moodOf(a, shownWeek);
  const room = roomIn(a, shownWeek);
  const longest = useMemo(() => a.weeks.map((_, w) => `${moodOf(a, w)}. ${budgeted(a, roomIn(a, w))}`).reduce((x, y) => (wide(y) > wide(x) ? y : x)), [a]);
  const hint = done ? "Four weeks run. Every one of them can be opened below." : "The house ran the first eight weeks. Move the money, or run it as it stands.";
  const n = a.lines.length + 1;
  /* What one mark on the cloth stands for. Beside the ledger on a phone it stands for more, so there are few enough to count. */
  const most = useMemo(() => Math.max(...season(a, plan).flatMap((r) => a.lines.map((l) => r.lines[l.id].booked))), [a, plan]);
  const dot = size.fold ? (ROUND.find((x) => x >= a.dot && x >= most / 10) ?? a.dot) : a.dot;

  return (
      <div ref={root} className={s.stage} data-live={live ? "" : undefined} data-auto={auto || undefined}>
        <div className={s.room}>
          <div className={s.head}>
            <p className={s.site}>
              <span className={s.logo} style={{ background: who.color }} aria-hidden="true">
                {who.mark}
              </span>
              <span className={s.siteName}>{who.name}</span>
              <span className={s.example}>Example business, simulated season</span>
            </p>
            <h3 className={s.week}>
              <span className={s.count}>
                Week {shownWeek + 1} of {WEEKS}, {wk.on}
              </span>
              <span className={s.now} data-longest={longest}>
                <span>
                  <span className={s.mood}>{mood}.</span>{" "}
                  <span className={s.terms}>{past != null || done ? `${money(shown.spent)} spent, ${plural(shown.booked, a.unit)}.` : budgeted(a, room)}</span>
                </span>
              </span>
            </h3>
            <div className={s.drive}>
              {past != null ? (
                <button type="button" className={s.go} onClick={() => setView(null)}>
                  {done ? "Back to the result" : `Back to week ${cur + 1}`}
                </button>
              ) : auto ? (
                <button type="button" className={s.quiet} onClick={take}>
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" />
                  </svg>
                  Stop
                </button>
              ) : done ? (
                <button type="button" className={s.go} onClick={again}>
                  Run them again
                </button>
              ) : (
                <button type="button" className={s.go} data-run="" onClick={run}>
                  Run week {cur + 1}
                </button>
              )}
            </div>
            <p className={s.status} role="status" data-idle={past == null && !note ? "" : undefined}>
              {past != null ? `As it ran: ${a.weeks[past].on}. ${past < YOURS || byHouse ? a.weeks[past].say : said(a, states[past - 1], mine[past - YOURS] ?? [])}.` : note || (auto ? (auto === "intro" ? "The house’s eight weeks, one Monday at a time." : "Our four weeks, one Monday at a time.") : hint)}
            </p>
            {/* What it has come to, beside the button that changes it. */}
            <p className={s.verdict}>
              {done ? (
                <>
                  <b>
                    {byHouse ? "Our" : "Your"} four weeks: {plural(yours.booked, a.unit)} for {money(yours.spent)}.
                  </b>{" "}
                  Left alone, the same ads book {alone.booked.toLocaleString("en-US")} for {money(alone.spent)}.
                  {byHouse ? null : (
                    <>
                      {" "}
                      Our own plan books {ours.booked.toLocaleString("en-US")} for {money(ours.spent)}.
                    </>
                  )}{" "}
                  <i>These figures come from a simple invented model. They are not a forecast.</i>
                </>
              ) : ran ? (
                <>
                  <b>
                    {auto === "house" ? "Our plan" : "You"}, after {num[ran]} {ran === 1 ? "week" : "weeks"}: {plural(yours.booked, a.unit)} for {money(yours.spent)}.
                  </b>{" "}
                  Left alone, the same ads book {soFar.booked.toLocaleString("en-US")} for {money(soFar.spent)}.
                </>
              ) : (
                <>
                  <b>
                    Left alone from here, this simple model books {plural(alone.booked, a.unit)} for {money(alone.spent)} in the last four weeks.
                  </b>{" "}
                  Your turn.
                </>
              )}
            </p>
            <button type="button" className={`${s.quiet} ${s.watch}`} onClick={watch} data-gone={byHouse && done ? "" : undefined}>
              Watch how we would run them
            </button>
          </div>

          <div className={s.loom}>
            {/* The wall: this week's money. */}
            <div
              ref={wall}
              className={s.wall}
              data-drag={dragging ? "" : undefined}
              data-past={past != null ? "" : undefined}
              role="group"
              aria-label={`The week’s ${money(a.budget)}, by ad`}
              style={{ "--n": n } as CSSProperties}
            >
              {a.lines.map((l, i) => {
                const r = shown.lines[l.id];
                const right = a.lines[i + 1];
                // Money on the ads to its left: where this one starts.
                const before = a.lines.slice(0, i).reduce((sum, x) => sum + shown.lines[x.id].spend, 0);
                const pair = r.spend + (right ? shown.lines[right.id].spend : shown.held);
                return (
                  <span key={l.id} className={s.pair}>
                    <span className={s.seg} data-seg="" data-i={i} data-picked={pick === l.id ? "" : undefined} data-off={r.spend ? undefined : ""} style={{ "--i": i, "--before": before / a.budget, "--share": r.spend / a.budget, "--f": r.fresh } as CSSProperties}>
                      <button
                        type="button"
                        className={s.face}
                        aria-pressed={pick === l.id}
                        aria-label={`${l.name}, ${l.where}: ${r.spend ? `${money(r.spend)} this week` : "off this week"}`}
                        onClick={() => {
                          take();
                          setPick(l.id);
                        }}
                      >
                        <Poster a={a} l={l} r={r} i={i} />
                        <span className={s.tag} aria-hidden="true">
                          <b>{r.spend ? money(r.spend) : "Off"}</b> <i>{l.name}</i>
                        </span>
                        {l.tires && r.fresh < 0.8 ? (
                          <span className={s.stale} aria-hidden="true">
                            Seen {seen(r.age)} times
                          </span>
                        ) : null}
                      </button>
                    </span>
                    <span className={s.seam} hidden={!free} style={{ "--i": i + 1, "--before": (before + r.spend) / a.budget } as CSSProperties}>
                      <input
                        type="range"
                        min={0}
                        max={pair}
                        step={step}
                        value={r.spend}
                        aria-label={`Money between ${l.name} and ${right ? right.name : "what is held back"}`}
                        aria-valuetext={`${l.name} ${money(r.spend)}, ${right ? `${right.name} ${money(shown.lines[right.id].spend)}` : `held back ${money(shown.held)}`}`}
                        onFocus={() => setPick(l.id)}
                        onChange={(e) => {
                          take();
                          between(i, +e.target.value);
                        }}
                      />
                      <span className={s.grip} aria-hidden="true" onPointerDown={(e) => drag(e, i)}>
                        <i />
                      </span>
                    </span>
                  </span>
                );
              })}
              <span className={s.held} data-seg="" data-pane={live && !still ? "" : undefined} style={{ "--i": n - 1, "--before": 1 - shown.held / a.budget, "--share": shown.held / a.budget } as CSSProperties}>
                <span className={s.heldWords}>
                  <b>{money(shown.held)}</b>
                  <i>held back</i>
                </span>
              </span>
            </div>

            {/* The desk: what can be done about the ad in hand. */}
            <Desk
              a={a}
              l={line}
              r={shown.lines[line.id]}
              was={base[line.id]}
              last={results[shownWeek - 1]?.lines[line.id]}
              free={free}
              draft={draft}
              step={step}
              full={shown.booked >= room}
              claims={claims}
              onNudge={(d) => {
                take();
                nudge(line.id, d);
              }}
              onStrike={(t) =>
                setDraft((d) => {
                  const on = d.strike.some((x) => x.id === line.id && x.q === t.q);
                  return { ...d, strike: on ? d.strike.filter((x) => !(x.id === line.id && x.q === t.q)) : [...d.strike, { id: line.id, q: t.q }] };
                })
              }
              onFlip={(k) => setDraft((d) => ({ ...d, [k]: d[k].includes(line.id) ? d[k].filter((x) => x !== line.id) : [...d[k], line.id] }))}
            />

            {/* The ledger and the weave: one row to a week, the latest on top. */}
            <div className={s.ledger}>
              <div className={s.ledgerHead}>
                <h3>The season so far</h3>
                <button type="button" role="switch" aria-checked={claims} className={s.switch} onClick={() => {
                    take();
                    setClaims((c) => !c);
                  }}>
                  <span aria-hidden="true" />
                  Show platform claims
                </button>
              </div>
              <ol id="season-weeks" className={s.weeks} data-all={all ? "" : undefined} style={{ "--rows": count } as CSSProperties}>
                {rows.map(({ week, r }) => {
                  const text = week < YOURS || byHouse ? a.weeks[week].say : said(a, states[week - 1], mine[week - YOURS] ?? []);
                  return (
                    <li key={week}>
                      <button
                        type="button"
                        aria-pressed={past === week}
                        data-yours={week >= YOURS && !byHouse ? "" : undefined}
                        onClick={() => {
                          take();
                          setView(past === week ? null : week);
                        }}
                      >
                        <span className={s.on}>{a.weeks[week].on}</span>
                        <span className={s.say}>{text}</span>
                        <span className={s.got}>
                          {r.booked.toLocaleString("en-US")}
                          {claims ? (
                            <em>
                              <span className={s.sr}>in the books, the platforms claim </span>
                              {r.claimed.toLocaleString("en-US")}
                            </em>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div ref={river} className={s.river} style={{ "--rows": count } as CSSProperties}>
              <Weave a={a} top={shown} rows={drawn} w={size.w} least={size.least} pitch={(all && size.fold ? size.tall * 3 : size.tall) / count} lead={size.lead} picked={pick} claims={claims} marked={drawn.some((x) => x.week === past) ? past : null} dot={dot} coarse={size.fold > 0} />
            </div>
            <button type="button" className={`${s.quiet} ${s.more}`} data-gone={rows.length > 4 ? undefined : ""} aria-expanded={all} aria-controls="season-weeks" onClick={() => setAll((v) => !v)}>
              {all ? "Show the last four weeks" : `Show the ${num[Math.max(2, rows.length - 4)]} weeks before`}
            </button>
          </div>

          <div className={s.foot}>
            <p className={s.key}>
              <span className={s.keyMark} aria-hidden="true" /> {dot === 1 ? `One mark, one ${a.unit.one} in the books.` : `One mark, about ${dot} ${a.unit.many} in the books.`}{" "}
              {claims ? (
                <>
                  <span className={s.keyMark} data-open="" aria-hidden="true" /> Counted only by a platform.
                </>
              ) : null}
            </p>
            <div className={s.target}>
              <label htmlFor="season-price">Buy on every ad until the next {a.unit.one} costs</label>
              <b aria-hidden="true">{money(asked)}</b>
              <input
                id="season-price"
                type="range"
                min={lo}
                max={hi}
                step={unit}
                value={asked}
                disabled={!free}
                aria-valuetext={money(asked)}
                onChange={(e) => {
                  take();
                  const p = +e.target.value;
                  setPrice(p);
                  setSpend(upTo(a, states[cur - 1] ? turn(a, states[cur - 1], toMoves({ ...draft, spend: null })) : first(a), cur, p, step), true);
                }}
              />
            </div>
            <p className={s.credit}>An invented account on a simple model, worked out on this page. Platforms are named as examples of where ads run; no partnership with them, or endorsement by them, is implied.</p>
          </div>
        </div>
      </div>
  );
}

/* ---- The desk ------------------------------------------------------------------ */

function Desk({ a, l, r, was, last, free, draft, step, full, claims, onNudge, onStrike, onFlip }: { a: Account; l: Line; r: LineResult; was: LineState; last?: LineResult; free: boolean; draft: Draft; step: number; full: boolean; claims: boolean; onNudge: (d: number) => void; onStrike: (t: Term) => void; onFlip: (k: "fresh" | "page") => void }) {
  const fresh = draft.fresh.includes(l.id);
  const page = draft.page.includes(l.id);
  const waits = a.review.weeks > 0;
  const firstGood = l.terms?.find((t) => t.books)?.q;
  const moved = was.spend > 0 && Math.abs(r.spend - was.spend) / was.spend > STEADY;
  return (
    <div className={s.desk} aria-live="off">
      <h3 className={s.name}>
        {l.name} <span>{l.where}</span>
      </h3>
      <div className={s.money}>
        <button type="button" aria-label={`Take ${money(step)} from ${l.name}`} disabled={!free || r.spend <= 0} onClick={() => onNudge(-1)}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <b>{r.spend ? money(r.spend) : "Off"}</b>
        <button type="button" aria-label={`Put ${money(step)} into ${l.name}`} disabled={!free} onClick={() => onNudge(1)}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <p className={s.next}>
        {moved && free ? "A change of more than a fifth: it learns again, and delivers less this week. " : null}
        {r.next == null ? (
          <>
            <b>No room for another.</b> {l.room && !full ? `${l.room.word}.` : `That is all the ${a.room.word.replace(/^extra /, "")}.`}
          </>
        ) : (
          <>
            The next {a.unit.one} here costs <b>{money(r.next)}</b>.
          </>
        )}
      </p>

      <ul className={s.acts}>
        {l.terms ? (
          <li className={s.typed}>
            <h4>What people typed</h4>
            <ul>
              {l.terms.map((t) => {
                const gone = was.struck.includes(t.q);
                const now = r.struck.includes(t.q);
                return (
                  <li key={t.q}>
                    <button type="button" aria-pressed={now} disabled={!free || gone} onClick={() => onStrike(t)}>
                      <q data-off={now ? "" : undefined}>{t.q}</q>
                      <span>{gone ? t.note : now ? "Dropped from Monday" : `About 1 click in ${Math.round(1 / t.share)}${t.q === firstGood ? "" : ", nothing credited"}`}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ) : null}
        {/* Before the first week there is nothing to say here, and the place is kept. */}
        {!l.terms ? (
          <li data-none={last ? undefined : ""} aria-hidden={last ? undefined : true}>
            <h4>Last week</h4>
            <p>
              {last?.spend ? `${cap1(plural(last.booked, a.unit))} for ${money(last.spend)}.` : "Off."}
              {last?.booked && last.spend ? ` About ${money(last.spend / last.booked)} each.` : ""}
            </p>
          </li>
        ) : null}
        {l.tires ? (
          <li>
            <h4>The ad itself</h4>
            <p>{r.fresh > 0.97 ? `Week ${num[r.age + 1] ?? r.age + 1} of this picture. Still fresh.` : `Seen ${seen(r.age)} times by the same people. ${r.fresh > 0.72 ? "It is starting to tire." : "It is worn out."}`}</p>
            <button type="button" className={s.act} aria-pressed={fresh} disabled={!free || (was.waiting.includes("fresh") && !fresh)} onClick={() => onFlip("fresh")}>
              {fresh ? (waits ? `Goes live next week, ${a.review.word} now` : "New picture from Monday") : "Put up a new picture"}
            </button>
          </li>
        ) : null}
        {l.page ? (
          <li>
            <h4>Where a click lands</h4>
            <p>{r.page ? l.page.to : l.page.from}</p>
            {was.page && !page ? null : (
              <button type="button" className={s.act} aria-pressed={page} disabled={!free} onClick={() => onFlip("page")}>
                {page && waits && !r.page ? `Goes live next week, ${a.review.word} now` : page ? "New page from Monday" : `Change it to: ${l.page.to}`}
              </button>
            )}
          </li>
        ) : null}
      </ul>
      <p className={s.rule}>
        {claims ? (
          <>
            <b>
              The platform claims {r.claimed.toLocaleString("en-US")}, the books show {r.booked.toLocaleString("en-US")}.
            </b>{" "}
            {l.gap}
          </>
        ) : (
          <>
            <s>{a.rule.label}</s> {a.rule.why}
          </>
        )}
      </p>
    </div>
  );
}

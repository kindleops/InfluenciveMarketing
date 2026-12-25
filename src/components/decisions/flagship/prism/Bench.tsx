"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import c from "@/components/optic/controls.module.css";
import { Slider } from "@/components/optic/controls";
import o from "@/components/optic/optic.module.css";
import { Button } from "@/components/ui/Button";
import { ALL, CAUSES, CHANNELS, CLICK, MODELS, NONE, SYSTEMS, WINDOWS, agreed, bench, changes, clock, credit, date, ledger, shares, visits, whole, type Cause, type Change, type Model, type On, type System } from "./model";
import { FACE, OUT, PANES, START, THICK, TOP, across, beam, colours, haze, inside, settle, spread } from "./light";
import type { Ledger } from "./shops";
import s from "./prism.module.css";

/*
 * The bench. Three counts of one month enter as light; five panes each settle
 * one reason they differ and bend the light by exactly the orders behind it;
 * when all five are in, the three are one, and a prism splits it by channel.
 * Everything drawn is counted from the ledger of orders (./model.ts).
 *
 * The panes go in one by one the first time it is seen, and never again after
 * the visitor touches anything. The server renders the finished bench.
 */

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const usd = (x: number) => `$${x.toLocaleString("en-US", { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const SOURCE: Record<System, string> = { ads: "The ad platforms", site: "Site analytics", books: "The shop’s books" };
const SHORT: Record<System, string> = { ads: "ad platforms", site: "analytics", books: "books" };
const PANE: Record<Cause, string> = { twice: "Counted twice", seen: "Seen, not clicked", month: "Which month", refunds: "Refunds and tests", click: "Which click" };
const TURN = 1050;
/** A place on the bench as a length, rounded so server and browser write the same one. */
const pct = (x: number) => `${(x / 10).toFixed(2)}%`;

export function Bench({ l, guide }: { l: Ledger; guide?: { href: string; label: string } }) {
  const [on, setOn] = useState<On>(ALL);
  const [window_, setWindow] = useState(7);
  const [model, setModel] = useState<Model>("last");
  const [pane, setPane] = useState<Cause>("twice");
  const [nth, setNth] = useState(0);
  const [playing, setPlaying] = useState(false);
  const orders = useMemo(() => ledger(l.shop), [l]);
  const zone = l.shop.zone;
  const b = useMemo(() => bench(orders, on, window_, zone), [orders, on, window_, zone]);
  const max = useMemo(() => bench(orders, NONE, 7, zone).ends[0], [orders, zone]);
  const kept = useMemo(() => agreed(orders, window_, zone), [orders, window_, zone]);
  const by = useMemo(() => credit(kept, model), [kept, model]);
  const shown = whole(by);
  const moved = useMemo(() => changes(orders, pane, on, window_, zone), [orders, pane, on, window_, zone]);

  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const touch = () => {
    touched.current = true;
    setPlaying(false);
  };

  /* The light eases to where the counts are. */
  const goal = useMemo(() => [...b.beams.flatMap((x) => x.steps), ...CHANNELS.map((c) => by[c.key]), b.met ? 1 : 0, b.unknown], [b, by]);
  const [now, setNow] = useState(goal);
  const live = useRef({ now: goal, raf: 0, still: false, seen: false });
  useEffect(() => {
    const e = live.current;
    cancelAnimationFrame(e.raf);
    if (e.still || !e.seen) {
      e.now = goal;
      e.raf = requestAnimationFrame(() => setNow(goal));
      return () => cancelAnimationFrame(e.raf);
    }
    const from = e.now;
    let t0 = 0;
    const step = (ts: number) => {
      t0 ||= ts;
      const t = Math.min(1, (ts - t0) / 620);
      const k = 1 - Math.pow(1 - t, 3);
      e.now = t < 1 ? goal.map((g, i) => (from[i] ?? g) + (g - (from[i] ?? g)) * k) : goal;
      setNow(e.now);
      if (t < 1) e.raf = requestAnimationFrame(step);
    };
    e.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(e.raf);
  }, [goal]);

  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const e = live.current;
    e.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (all) => {
        // A busy page hands over several at once; the last is where it stands.
        const x = all[all.length - 1];
        e.seen = x.isIntersecting;
        setInView(x.isIntersecting && !document.hidden);
        if (x.intersectionRatio >= 0.55 && !touched.current && !e.still) {
          touched.current = true;
          setOn(NONE);
          setPlaying(true);
        }
      },
      { threshold: [0, 0.55] },
    );
    const hide = () => setInView(e.seen && !document.hidden);
    io.observe(el);
    document.addEventListener("visibilitychange", hide);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  /* One pane at a time while it plays. */
  useEffect(() => {
    if (!playing || !inView) return;
    const next = CAUSES.find((c) => !on[c]);
    const id = setTimeout(() => {
      if (!next) return setPlaying(false);
      setPane(next);
      setOn((x) => ({ ...x, [next]: true }));
    }, next === "twice" ? 1500 : TURN);
    return () => clearTimeout(id);
  }, [playing, inView, on]);

  const steps = SYSTEMS.map((_, i) => now.slice(i * 6, i * 6 + 6));
  const split = Object.fromEntries(CHANNELS.map((c, i) => [c.key, now[18 + i]])) as typeof by;
  const joined = now[23];
  const ends = SYSTEMS.map((x) => b.ends[SYSTEMS.indexOf(x)]);
  const names = spread(
    SYSTEMS.map((_, i) => across(b.beams[i].steps[0], max, true)),
    152,
    66,
    900,
  );
  const lands = spread(
    colours(shown, true).map((c) => c.mid),
    76,
    60,
    940,
  );
  // Stood up, each name goes as near under its own band as its neighbours allow, and a thread joins the two.
  const tall = colours(shown, false).map((c) => c.mid);
  const under = settle(tall, [82, 68, 54, 74, 56], 22);
  // One of them, followed: three visits, so the models have something to disagree about.
  const long = kept.filter((x) => visits(x).length === 3);
  const sale = long[nth % Math.max(1, long.length)];

  return (
    <div className={s.stage}>
      <header className={`${o.wrap} ${s.intro}`}>
        <h2 id="tool-title" className={o.headline}>
          Which of the three numbers is true?
        </h2>
        <p className={o.lede}>{l.lead}</p>
        <p className={s.site}>
          <b>{l.name}</b> <span>Example business, simulated orders</span>
        </p>
        <div className={s.acts}>
          <Button
            variant="secondary"
            onClick={() => {
              if (playing) return touch();
              touched.current = true;
              setOn(NONE);
              if (live.current.still) setOn(ALL);
              else setPlaying(true);
            }}
          >
            {playing ? "Pause" : "Settle them one by one"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              touch();
              setOn(b.met ? NONE : ALL);
            }}
          >
            {b.met ? "Take them all out" : "Put them all in"}
          </Button>
        </div>
      </header>

      <div className={o.wrap}>
      <p className={`${o.title} ${s.answer}`} aria-live={playing ? "off" : "polite"}>
        {b.met ? (
          <>
            All three say {n0(ends[0])}. <em>Another {n0(b.unknown)} nobody can place.</em>
          </>
        ) : (
          <>
            {n0(ends[0])}, {n0(ends[1])} or {n0(ends[2])}? <em>Each is right by its own rules.</em>
          </>
        )}
      </p>

      <div className={s.bench} ref={box} data-live="">
        <ul className={s.sources} role="list">
          {SYSTEMS.map((x, i) => (
            <li key={x} data-system={x} style={{ "--y": pct(names[i]) } as CSSProperties}>
              {SOURCE[x]}
              <b>{n0(b.beams[i].steps[0])}</b>
            </li>
          ))}
        </ul>
        {[true, false].map((wide) => {
          const lines = SYSTEMS.map((x, i) => ({ x, d: beam(steps[i], max, wide) }));
          const bands = joined > 0 ? colours(split, wide) : [];
          const fan = (blur: boolean) => (
            <g opacity={joined * joined}>
              {bands.map((c) =>
                split[c.key] >= 0.5 ? (
                  <path key={c.key} d={c.d} fill={`url(#${wide ? "w" : "t"}${blur ? "b" : ""}-${c.key})`} />
                ) : (
                  !blur && <path key={c.key} className={s.none} data-ch={c.key} d={c.line} />
                ),
              )}
            </g>
          );
          return (
            <div key={String(wide)} className={wide ? s.wide : s.tall} aria-hidden="true">
              {/* The same light three times: far glow, near glow, and the line itself. */}
              {(["far", "near", "line"] as const).map((g) => (
                <svg key={g} className={s[g]} viewBox={wide ? "0 0 1000 1000" : `0 ${TOP} 1000 ${1000 - TOP}`} preserveAspectRatio="none">
                  <defs>
                    {wide &&
                      SYSTEMS.map((x) => (
                        <linearGradient key={x} id={`in-${g}-${x}`} className={s.in} data-system={x} gradientUnits="userSpaceOnUse" x1={START} y1="0" x2={START + 56} y2="0">
                          <stop offset="0" stopOpacity="0" />
                          <stop offset="1" />
                        </linearGradient>
                      ))}
                    {g !== "near" &&
                      CHANNELS.map((c) => (
                        <linearGradient key={c.key} id={`${wide ? "w" : "t"}${g === "far" ? "b" : ""}-${c.key}`} x1="0" y1="0" x2={wide ? 1 : 0} y2={wide ? 0 : 1}>
                          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
                          <stop offset="0.16" className={s.stop} data-ch={c.key} stopOpacity="0.92" />
                          <stop offset={wide ? 0.36 : 0.46} className={s.stop} data-ch={c.key} stopOpacity={wide ? 0.24 : 0.36} />
                          <stop offset="1" className={s.stop} data-ch={c.key} stopOpacity={wide ? 0.1 : 0.34} />
                        </linearGradient>
                      ))}
                  </defs>
                  {g === "line" && joined > 0 && <path className={s.haze} d={haze(steps[2][5], now[24], max, wide)} opacity={joined} />}
                  {lines.map(({ x, d }) => (
                    <path key={x} data-system={x} className={s.light} d={d} stroke={wide ? `url(#in-${g}-${x})` : undefined} />
                  ))}
                  {joined > 0 && <path className={s.through} d={inside(steps[2][5], max, wide)} opacity={joined * joined} />}
                  {g !== "near" && joined > 0 && fan(g === "far")}
                </svg>
              ))}
              {!wide && b.met && (
                <svg className={s.threads} viewBox="0 0 1000 100" preserveAspectRatio="none">
                  {CHANNELS.map((c, i) => (
                    <path key={c.key} data-ch={c.key} data-none={shown[c.key] === 0 || undefined} d={`M${tall[i].toFixed(1)} 0C${tall[i].toFixed(1)} 62 ${under[i].toFixed(1)} 38 ${under[i].toFixed(1)} 100`} />
                  ))}
                </svg>
              )}
            </div>
          );
        })}
        {CAUSES.map((c, i) => {
          const effect = SYSTEMS.map((_, j) => b.beams[j].steps[i + 1] - b.beams[j].steps[i]);
          const which = effect.reduce((a, x, j) => (Math.abs(x) > Math.abs(effect[a]) ? j : a), 0);
          const most = effect[which];
          return (
            <button
              key={c}
              type="button"
              className={s.pane}
              aria-pressed={on[c]}
              data-picked={pane === c || undefined}
              style={{ "--a": `${PANES[i] / 10}%`, "--t": `${THICK / 10}%` } as CSSProperties}
              onClick={() => {
                touch();
                setPane(c);
                setOn({ ...on, [c]: !on[c] });
              }}
            >
              <span className={s.slab} aria-hidden="true" />
              <span className={s.paneName}>{PANE[c]}</span>
              <span className={s.effect} data-system={SYSTEMS[which]} aria-hidden="true">
                {on[c] ? (most > 0 ? `+${most}` : most < 0 ? `−${-most}` : "0") : "Out"}
              </span>
            </button>
          );
        })}
        <span className={s.prism} style={{ "--a": `${FACE / 10}%`, "--t": `${(OUT - FACE) / 10}%` } as CSSProperties} data-met={b.met || undefined} aria-hidden="true">
          <i />
        </span>
        {b.met && (
          <p className={s.lost} style={{ "--a": `${(PANES[4] + THICK) / 10 + 2.6}%`, "--y": pct(across(ends[0] + b.unknown, max, true)) } as CSSProperties}>
            {n0(b.unknown)} said no to tracking
          </p>
        )}
        {b.met ? (
          <ul className={s.lands} role="list" aria-label={`Credit by channel, ${MODELS.find((m) => m.key === model)!.label.toLowerCase()}`}>
            {CHANNELS.map((c, i) => (
              <li key={c.key} data-ch={c.key} data-none={shown[c.key] === 0 || undefined} style={{ "--y": pct(lands[i]), "--x": pct(under[i]) } as CSSProperties}>
                <span>{c.label}</span> <b>{n0(shown[c.key])}</b>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.unmet}>Three answers, so nothing to split yet. Choose who gets the credit and the panes go in.</p>
        )}
      </div>

      </div>

      <div className={s.desk}>
        <div className={`${o.wrap} ${s.night}`}>
          <div className={s.why}>
            <h3 className={o.sub}>{PANE[pane]}</h3>
            <p className={s.say}>{why(pane, l, window_)}</p>
          </div>
          <ul className={s.records} role="list" aria-label="Orders it changes">
            {examples(moved).map((x) => (
              <li key={`${x.o.id}-${x.system}`}>
                <span>
                  <b>
                    {l.prefix}
                    {x.o.id}
                  </b>{" "}
                  {story(pane, x, zone, window_)}
                </span>
                <span data-up={x.by > 0 || undefined}>
                  {x.by > 0 ? "+" : "−"}
                  {Math.abs(x.by)} {SHORT[x.system]}
                </span>
              </li>
            ))}
          </ul>
          <div className={s.how}>
            <Slider
              label="Days from click to order"
              value={window_}
              min={WINDOWS[0]}
              max={WINDOWS[1]}
              onChange={(v) => {
                touch();
                // The window is this pane's setting: moving it puts the pane in, or nothing would answer.
                setPane("click");
                setOn((x) => ({ ...x, click: true }));
                setWindow(v);
              }}
            />
            <p className={`${s.say} ${s.more}`}>Longer finds more orders and proves less. No pane settles the {n0(b.unknown)} who said no to tracking, and none should.</p>
          </div>
        </div>
        <div className={`${o.room} ${s.paper}`} data-ground="porcelain">
          <div className={`${o.wrap} ${s.ledger}`}>
            <fieldset className={s.models}>
              <legend className={o.headline}>Who gets the credit?</legend>
              <div className={`${c.segments} ${s.segments}`} style={{ "--n": MODELS.length, "--at": MODELS.findIndex((m) => m.key === model) } as CSSProperties}>
                {MODELS.map((m) => (
                  <label key={m.key} className={c.segment}>
                    <input
                      type="radio"
                      name="prism-model"
                      checked={model === m.key}
                      // With a pane out there is nothing to split, so choosing puts them in; also for the one already chosen.
                      onClick={() => {
                        if (b.met) return;
                        touch();
                        setOn(ALL);
                      }}
                      onChange={() => {
                        touch();
                        setModel(m.key);
                      }}
                    />
                    <span>{m.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <table className={s.split}>
              <caption>{`The ${n0(kept.length)} orders all three can agree on, by channel`}</caption>
              <tbody>
                {CHANNELS.map((ch) => (
                  <tr key={ch.key}>
                    <th scope="row">{ch.label}</th>
                    <td>
                      <i style={{ "--w": Math.max(0, split[ch.key]) / Math.max(1, kept.length) } as CSSProperties} />
                    </td>
                    <td>{n0(shown[ch.key])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sale && (
              <div className={s.one}>
                <p>
                  <span>
                    Order {l.prefix}
                    {sale.id}, {usd(sale.value)}
                  </span>
                  {long.length > 1 && (
                    <button
                      type="button"
                      className={o.link}
                      onClick={() => {
                        touch();
                        setNth(nth + 1);
                      }}
                    >
                      Another
                    </button>
                  )}
                </p>
                <ol role="list">
                  {visits(sale).map((v, i) => (
                    <li key={i}>
                      <span>{CHANNELS.find((x) => x.key === v.ch)!.label}</span>
                      <span>{ago(v.before)}</span>
                      <b>{usd(Math.round(shares(visits(sale).map((x) => x.before), model)[i] * sale.value))}</b>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <p className={`${o.fine} ${s.foot}`}>
              An invented shop and simulated orders; no partnership with the products named is implied. No model is the truth: a holdout test, where one group sees no ads, measures what ads cause.{" "}
              {guide && <Link href={guide.href}>{guide.label}</Link>}
            </p>
          </div>
        </div>
        {/* The bench in one line, docked at the foot of a phone's screen while the choices under it are used. All of it is said above. */}
        <div className={s.dock} aria-hidden="true">
          <p>
            <b>{b.met ? `All three say ${n0(ends[0])}` : `${n0(ends[0])}, ${n0(ends[1])} or ${n0(ends[2])}`}</b> <span>{b.met ? MODELS.find((m) => m.key === model)!.label : "Not agreed"}</span>
          </p>
          {b.met ? (
            <>
              <span className={s.strip}>{CHANNELS.map((c) => shown[c.key] > 0 && <i key={c.key} data-ch={c.key} style={{ flexGrow: shown[c.key] }} />)}</span>
              <span className={s.cells}>
                {CHANNELS.map((c) => (
                  <span key={c.key} data-ch={c.key}>
                    {c.label.split(" ")[0]} <b>{n0(shown[c.key])}</b>
                  </span>
                ))}
              </span>
            </>
          ) : (
            <p>Choose who gets the credit and the panes go in.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function ago(before: number) {
  const d = Math.round(before / 1440);
  return d >= 1 ? `${d} ${d === 1 ? "day" : "days"} before` : before >= 60 ? `${Math.round(before / 60)} hours before` : "At the sale";
}

function why(c: Cause, l: Ledger, days: number) {
  if (c === "twice") return "Two platforms claim one order, or a thank-you page loads twice. One order number settles both.";
  if (c === "seen") return "Meta counts an order when its ad was on a screen in the day before, clicked or not. We count clicks here, and leave the rest to a test.";
  if (c === "click") return `Meta looks back ${CLICK.meta} days and Google ${CLICK.google}, while analytics and the books see only the last visit. We ask one thing of all three: was an ad clicked in the ${days === 1 ? "day" : `${days} days`} before?`;
  return l.say[c];
}

/** Three orders that show the cause from different sides. */
function examples(moved: Change[]) {
  const out: Change[] = [];
  const kinds = new Set<string>();
  for (const x of [...moved.slice(Math.floor(moved.length / 3)), ...moved]) {
    const kind = `${x.system}${Math.sign(x.by)}`;
    if (out.length < 3 && !kinds.has(kind) && !out.some((y) => y.o.id === x.o.id)) {
      kinds.add(kind);
      out.push(x);
    }
  }
  for (const x of moved) if (out.length < 3 && !out.some((y) => y.o.id === x.o.id)) out.push(x);
  return out;
}

function story(c: Cause, { o, system }: Change, zone: number, days: number) {
  if (c === "twice") return system === "ads" ? "Claimed by both" : "Page loaded twice";
  if (c === "seen") return "Ad on screen, never clicked";
  if (c === "refunds") return o.test ? "Placed by the team, to test" : "Sent back, money returned";
  const ad = visits(o)
    .filter((t) => t.ch === "meta" || t.ch === "google")
    .at(-1);
  if (c === "month") {
    if (system === "site") return `Sold ${date(o.at, true)}, ${clock(o.at)}. Analytics: ${date(o.at - zone * 60, true)}`;
    return `Clicked ${date(o.at - (ad?.before ?? 0), true)}, sold ${date(o.at, true)}`;
  }
  const d = Math.max(1, Math.ceil((ad?.before ?? 0) / 1440));
  const back = visits(o).at(-1)!.ch;
  return (ad?.before ?? 0) > days * 1440 ? `Ad clicked ${d} days before` : system === "ads" ? `Ad clicked ${d} days before` : `Clicked an ad, came back by ${back === "organic" ? "search" : back === "email" ? "email" : "typing it in"}`;
}

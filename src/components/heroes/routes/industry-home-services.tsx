"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Backdrop } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./industry-home-services.module.css";

/*
 * Home services: the visitor walks into a working dispatch office. A compact
 * operations bar carries the type; underneath, one board spans the page:
 * inquiries arriving, the service area and today's routes, and an AI
 * receptionist that answers every call but holds anything with money
 * attached for a person. Fictional company, example data.
 */

type Inq = { ch: "CALL" | "FORM" | "LSA" | "TEXT"; what: string; where: string; tag: string; hold?: boolean; x: number; y: number };
const INQ: Inq[] = [
  { ch: "CALL", what: "Furnace won’t ignite", where: "Orchard", tag: "Answered · booked 11:30", x: 360, y: 205 },
  { ch: "FORM", what: "Water heater quote", where: "North", tag: "Estimate sent", x: 140, y: 92 },
  { ch: "LSA", what: "No heat upstairs", where: "Harbor", tag: "Fee waiver held", hold: true, x: 395, y: 98 },
  { ch: "TEXT", what: "Missed call, texted back", where: "Central", tag: "Replied in 40 s", x: 170, y: 215 },
  { ch: "CALL", what: "Burst pipe under sink", where: "Station", tag: "Dispatched · Marco L.", x: 300, y: 292 },
  { ch: "CALL", what: "Duct cleaning, 2 floors", where: "Orchard", tag: "Booked Fri 8 am", x: 430, y: 230 },
  { ch: "FORM", what: "Thermostat install", where: "North", tag: "Booked Thu 2 pm", x: 95, y: 120 },
  { ch: "LSA", what: "Out of area", where: "—", tag: "Rated a mismatch", x: 500, y: 320 },
];
const SLOTS = 7;
const at = (n: number) => INQ[((n % INQ.length) + INQ.length) % INQ.length];
/* The board's clock: one working day, starting at 9:52 in the morning. */
const minute = (n: number) => 592 + n * 4;
const clock = (n: number) => `${(Math.floor(minute(n) / 60) + 11) % 12 + 1}:${String(minute(n) % 60).padStart(2, "0")}`;
const half = (n: number) => (Math.floor(minute(n) / 60) % 24 < 12 ? "am" : "pm");

const ZONES: { name: string; d: string; cov: number; lx: number; ly: number }[] = [
  { name: "NORTH", d: "M30 30 L240 22 L256 140 L46 158 Z", cov: 0.34, lx: 52, ly: 50 },
  { name: "HARBOR", d: "M240 22 L486 44 L494 150 L256 140 Z", cov: 0.26, lx: 400, ly: 64 },
  { name: "CENTRAL", d: "M46 158 L256 140 L272 254 L66 282 Z", cov: 0.4, lx: 66, ly: 270 },
  { name: "ORCHARD", d: "M256 140 L494 150 L482 268 L272 254 Z", cov: 0.3, lx: 404, ly: 170 },
  { name: "STATION · THIN", d: "M66 282 L272 254 L482 268 L456 330 L96 330 Z", cov: 0.1, lx: 190, ly: 322 },
];
const ROUTES: { d: string; c: string }[] = [
  { d: "M150 300 L150 250 L170 215 L260 200 L360 205 L430 230", c: "#5fd4c0" },
  { d: "M150 300 L220 300 L300 292", c: "#ff9a52" },
  { d: "M150 300 L110 230 L95 120 L140 92 L240 80 L395 98", c: "#9db0ff" },
];

const DAY: { tech: string; trade: string; jobs: [number, number, string, boolean?][] }[] = [
  { tech: "Dana R.", trade: "HVAC", jobs: [[7.5, 9, "Okafor"], [9.5, 11, "Brandt"], [11.5, 12.5, "Alvarez · heat"], [14, 15.5, "Nguyen"]] },
  { tech: "Marco L.", trade: "PLB", jobs: [[8, 9, "Hollis"], [9.7, 12, "Ferreira · burst pipe", true], [13.5, 15, "Kowalski"]] },
  { tech: "Priya S.", trade: "HVAC+PLB", jobs: [[8, 9.5, "Mensah"], [10, 11, "Duarte"], [11.5, 12.5, "Haddad"], [12.75, 14, "Lindgren"]] },
];
const H0 = 7;
const H1 = 17;
const pct = (h: number) => ((h - H0) / (H1 - H0)) * 100;

export default function Hero({ data }: { data: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const [tick, setTick] = useState(0);
  const [live, setLive] = useState(false);
  const [motion, setMotion] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    if (ref.current) io.observe(ref.current);
    return () => {
      mq.removeEventListener("change", sync);
      io.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!live || !motion) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 3400);
    return () => window.clearInterval(id);
  }, [live, motion]);

  const newest = at(tick);
  const t = (9 + 52 / 60 + tick * (4 / 60) - H0) / (H1 - H0);

  return (
    <section ref={ref} aria-labelledby="page-title" className={s.root}>
      {/* The premium backdrop (src/components/premium): the grid, and its light behind the demonstration. */}
      <Backdrop />
      <div className="container">
        <div className={s.bar}>
          <div className={s.barTop}>
            <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
            <span className={s.status}>
              <i aria-hidden="true" />
              <span>
                Dispatch · Thursday <b>{`${clock(tick)} ${half(tick)}`}</b> · example data
              </span>
            </span>
          </div>
          <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
            {data.title[0]} <em>{data.title[1]}</em>
          </h1>
          <p className={s.lead}>{data.lead}</p>
          <div className={s.ctas}>
            <Button href={data.primary.href} arrow>
              {data.primary.label}
            </Button>
            {data.secondary && (
              <Button href={data.secondary.href} variant="secondary">
                {data.secondary.label}
              </Button>
            )}
          </div>
        </div>

        <div className={s.board}>
          <div className={s.pane}>
            <p className={s.paneHead}>
              <span>Inquiries</span>
              <span>
                <b>{23 + tick}</b> today · 0 missed
              </span>
            </p>
            <ul className={s.feed} aria-label="Example inquiries arriving">
              {Array.from({ length: SLOTS }, (_, k) => {
                const n = tick - k;
                const q = at(n);
                return (
                  <li key={n} className={s.item} style={{ "--slot": k } as CSSProperties} data-new={k === 0 && tick > 0 ? "" : undefined} aria-hidden={k > 4 ? true : undefined}>
                    <span className={s.chan}>{q.ch}</span>
                    <span className={s.what}>{q.what}</span>
                    <span className={s.when}>{clock(n)}</span>
                    <span className={s.where}>{q.where}</span>
                    <span className={s.tag} data-hold={q.hold ? "" : undefined}>
                      {q.tag}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={s.pane}>
            <p className={s.paneHead}>
              <span>Coverage · today’s routes</span>
              <span>
                <b>3</b> technicians out
              </span>
            </p>
            <div className={s.map} role="img" aria-label="Example service area in five zones, with three technicians’ routes from the depot and the newest inquiry marked.">
              <svg viewBox="0 0 520 340" preserveAspectRatio="xMidYMid meet" focusable="false">
                {[70, 140, 210, 280].map((y) => (
                  <path key={y} d={`M0 ${y}H520`} className={s.road} />
                ))}
                {[100, 200, 300, 400].map((x) => (
                  <path key={x} d={`M${x} 0V340`} className={s.road} />
                ))}
                {ZONES.map((z) => (
                  <g key={z.name}>
                    <path d={z.d} className={s.zone} style={{ fill: `rgb(95 212 192 / ${z.cov})` }} />
                    <text x={z.lx} y={z.ly} className={s.zoneName}>
                      {z.name}
                    </text>
                  </g>
                ))}
                {ROUTES.map((r) => (
                  <path key={r.d} d={r.d} className={s.route} style={{ stroke: r.c }} />
                ))}
                {ROUTES.map((r, i) => (
                  <circle key={i} r={6} className={s.van} style={{ fill: r.c }} cx={live && motion ? 0 : Number(r.d.split(" ").slice(-2)[0].slice(1))} cy={live && motion ? 0 : Number(r.d.split(" ").slice(-1)[0])}>
                    {live && motion && <animateMotion path={r.d} dur={`${22 + i * 5}s`} repeatCount="indefinite" begin={`-${i * 6}s`} />}
                  </circle>
                ))}
                <rect x={142} y={292} width={16} height={16} rx={3} className={s.depot} />
                <g key={tick} className={s.ping}>
                  <circle cx={newest.x} cy={newest.y} r={4} />
                  <circle cx={newest.x} cy={newest.y} r={9} />
                </g>
              </svg>
              <p className={s.legend} aria-hidden="true">
                <span>
                  <i />
                  Covered
                </span>
                <span>
                  <i />
                  Thin coverage
                </span>
              </p>
            </div>
          </div>

          <div className={s.pane}>
            <p className={s.paneHead}>
              <span>AI reception</span>
              <span>
                <b>{18 + Math.floor(tick / 2)}</b> calls answered
              </span>
            </p>
            <div className={s.calls}>
              <div className={s.call}>
                <p className={s.callMeta}>
                  <span>Line 2 · answered, 1st ring</span>
                  <span>0:48</span>
                </p>
                <p className={s.say}>
                  <b>Caller:</b> The heat is out upstairs and it’s 31° outside.
                </p>
                <p className={s.say}>
                  <b>Reception:</b> I can get Dana to you this afternoon, 2 to 4. Shall I book it?
                </p>
              </div>
              <ul className={s.recent} aria-label="Earlier calls, example data">
                <li>
                  <span>9:47</span> Water heater quote <em>estimate sent</em>
                </li>
                <li>
                  <span>9:31</span> Burst pipe <em>Marco dispatched</em>
                </li>
                <li>
                  <span>9:24</span> Duct cleaning <em>booked Fri 8 am</em>
                </li>
              </ul>
              <div className={s.hold} data-ok={ok ? "" : undefined}>
                <p className={s.holdHead} aria-live="polite">
                  {ok ? "Approved · sent to the customer" : "Held for approval"}
                </p>
                <p>Repeat customer asks to waive the $89 diagnostic fee. Reception will not promise money; a person decides.</p>
                <button type="button" className={s.approve} aria-pressed={ok} onClick={() => setOk((v) => !v)}>
                  {ok ? "Undo approval" : "Approve the waiver"}
                </button>
              </div>
              <p className={s.tally}>
                <span>
                  Booked <b>{11 + Math.floor(tick / 3)}</b>
                </span>
                <span>
                  Held <b>{ok ? 1 : 2}</b>
                </span>
                <span>
                  Missed <b>0</b>
                </span>
              </p>
            </div>
          </div>

          <div className={s.day} role="img" aria-label="Example schedule for three technicians today, with the current time marked.">
            {DAY.map((d) => (
              <div key={d.tech} style={{ display: "contents" }}>
                <span className={s.tech}>
                  {d.tech}
                  <small>{d.trade}</small>
                </span>
                <span className={s.lane}>
                  {d.jobs.map(([a, b, name, hot]) => (
                    <span key={name} className={s.job} data-hot={hot ? "" : undefined} style={{ left: `${pct(a)}%`, width: `${pct(b) - pct(a)}%` }}>
                      {name}
                    </span>
                  ))}
                </span>
              </div>
            ))}
            <i className={s.now} style={{ "--t": Math.min(t, 1) } as CSSProperties} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}

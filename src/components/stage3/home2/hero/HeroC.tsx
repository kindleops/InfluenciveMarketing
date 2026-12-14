"use client";

import { memo, useCallback, useRef } from "react";
import { brand } from "@/config/brand";
import { useLive, useTimeline, ease, span, type Beat } from "../live/hooks";
import { Transport } from "../live/Controls";
import { Ctas } from "./Ctas";
import { usePointerVars } from "./pointer";
import sh from "./shared.module.css";
import s from "./heroC.module.css";

/* Hero C, "Monumental type".
   BUILD. AUTOMATE. GROW. set as one justified block: the width axis brings
   three words of different lengths to the same measure (BUILD and GROW at
   their widest, AUTOMATE condensed). At rest the letters are black chrome.
   When a word's part of the system runs, its letters turn to dark optical
   glass and the work shows through them: code assembling under BUILD,
   workflow packets moving through AUTOMATE, demand curves rising under GROW.
   The same activity runs faintly on the wall behind, so it reads as one
   system seen through the letterforms. The pointer moves a light across the
   metal. Renders purely from the timeline's (i, p); the still is all three
   lit at once. */

const BEATS: readonly (Beat & { label: string })[] = [
  { id: "build", dur: 5.6, label: "Build: code assembling" },
  { id: "automate", dur: 6.2, label: "Automate: work moving" },
  { id: "grow", dur: 5.6, label: "Grow: demand rising" },
  { id: "system", dur: 4.2, label: "One system" },
];

/* Geometry of each word, in its own viewBox (W × H). Widths are the measured
   advance of Archivo 800 at size 200 for the given width axis, so
   textLength never visibly distorts the glyphs. */
const VB_W = 860;
const VB_H = 152;
const BASE = 147;
const WORDS = [
  { k: "build", text: "BUILD.", wdth: 125, len: 853 },
  { k: "automate", text: "AUTOMATE.", wdth: 64, len: 858 },
  { k: "grow", text: "GROW.", wdth: 125, len: 855 },
] as const;

const CAPTIONS = [
  { n: "01", name: "Build", text: "Web apps, portals and internal tools, front end to back end." },
  { n: "02", name: "Automate", text: "AI agents and workflows that act inside your tools, with a person on the costly calls." },
  { n: "03", name: "Grow", text: "Search, paid media and conversion that bring the demand in." },
];

/* ----------------------------------------------------- BUILD: the code */
type Tok = [string, "k" | "s" | "i" | "p" | "c" | "n"];
const KW = new Set(["export", "async", "function", "const", "await", "return", "import", "from", "type", "if", "throw", "new", "test", "expect"]);
function tokenize(line: string): Tok[] {
  const out: Tok[] = [];
  const re = /(\/\/.*$)|("[^"]*")|(\b\d+\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\sA-Za-z_$"\d]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) out.push([m[1], "c"]);
    else if (m[2]) out.push([m[2], "s"]);
    else if (m[3]) out.push([m[3], "n"]);
    else if (m[4]) out.push([m[4], KW.has(m[4]) ? "k" : "i"]);
    else if (m[5]) out.push([m[5], "p"]);
    else out.push([m[6], "p"]);
  }
  return out;
}
const CODE = [
  'import { db, queue } from "@/server";  import { z } from "zod";  // bookings service, typed end to end',
  'const Booking = z.object({ account: z.string(), slot: z.string(), source: z.string() });',
  'export async function POST(req: Request) {  const body = Booking.parse(await req.json());',
  '  const account = await db.account.upsert({ where: { domain: body.account }, create: body });',
  '  await queue.send("qualify", { id: account.id, idempotencyKey: req.headers.get("x-key") });',
  '  return Response.json({ ok: true, id: account.id }, { status: 201 });  }  // traced, retried',
  'test("books a call once, even when retried", async () => {  const a = await post(fixture);',
  '  const b = await post(fixture);  expect(b.id).toBe(a.id);  expect(await db.booking.count()).toBe(1);  });',
  '// release: types ok · 148 tests passed · contract checks ok · deployed behind a rollback',
].map(tokenize);
const CODE_CHARS = CODE.map((l) => l.reduce((a, t) => a + t[0].length, 0));
const CODE_TOTAL = CODE_CHARS.reduce((a, b) => a + b, 0);

// Where each line and each token starts in the typing order.
const LINE_AT = CODE_CHARS.map((_, r) => CODE_CHARS.slice(0, r).reduce((a, b) => a + b, 0));
const TOKEN_AT = CODE.map((line) => line.map((_, j) => line.slice(0, j).reduce((a, tk) => a + tk[0].length, 0)));

function Code({ p }: { p: number }) {
  const typedAll = Math.round(CODE_TOTAL * Math.min(1, p));
  return (
    <g className={s.code}>
      {CODE.map((line, r) => {
        const shown = Math.max(0, Math.min(CODE_CHARS[r], typedAll - LINE_AT[r]));
        const typing = shown > 0 && shown < CODE_CHARS[r];
        return (
          <text key={r} x="6" y={19 + r * 15.4} xmlSpace="preserve">
            {line.map(([tk, c], j) => {
              const n = shown - TOKEN_AT[r][j];
              if (n <= 0) return null;
              return (
                <tspan key={j} className={s[`t${c}`]}>
                  {tk.slice(0, n)}
                </tspan>
              );
            })}
            {typing ? <tspan className={s.caret}>▍</tspan> : null}
          </text>
        );
      })}
    </g>
  );
}

/* ------------------------------------------------ AUTOMATE: the workflow */
type Pt = [number, number];
const LANES = [26, 60, 94, 128];
const ROUTES: Pt[][] = [
  [[0, 26], [150, 26], [150, 60], [430, 60], [430, 94], [700, 94], [700, 60], [860, 60]],
  [[0, 94], [260, 94], [260, 60], [430, 60], [430, 128], [600, 128], [600, 94], [860, 94]],
  [[0, 128], [330, 128], [330, 94], [430, 94], [430, 26], [760, 26], [760, 128], [860, 128]],
  [[0, 60], [200, 60], [200, 26], [520, 26], [520, 94], [860, 94]],
];
const NODES: { at: Pt; kind?: "person" }[] = [
  { at: [150, 26] }, { at: [260, 94] }, { at: [330, 128] }, { at: [200, 60] },
  { at: [430, 60] }, { at: [430, 94] }, { at: [520, 26] },
  { at: [600, 128], kind: "person" }, { at: [700, 94] }, { at: [760, 26] },
];
function lengthOf(r: Pt[]) {
  let L = 0;
  for (let k = 1; k < r.length; k++) L += Math.abs(r[k][0] - r[k - 1][0]) + Math.abs(r[k][1] - r[k - 1][1]);
  return L;
}
const ROUTE_LEN = ROUTES.map(lengthOf);
function pointOn(r: Pt[], f: number): Pt {
  let d = f * lengthOf(r);
  for (let k = 1; k < r.length; k++) {
    const seg = Math.abs(r[k][0] - r[k - 1][0]) + Math.abs(r[k][1] - r[k - 1][1]);
    if (d <= seg) {
      const t = seg ? d / seg : 0;
      return [r[k - 1][0] + (r[k][0] - r[k - 1][0]) * t, r[k - 1][1] + (r[k][1] - r[k - 1][1]) * t];
    }
    d -= seg;
  }
  return r[r.length - 1];
}
const PACKETS = Array.from({ length: 11 }, (_, k) => ({ route: k % ROUTES.length, off: k / 11 }));
const routeD = (r: Pt[]) => r.map(([x, y], k) => `${k ? "L" : "M"}${x} ${y}`).join(" ");

function Flow({ p, still }: { p: number; still: boolean }) {
  const reveal = still ? 1 : ease(Math.min(1, p * 2.2));
  return (
    <g className={s.flow}>
      {LANES.map((y) => (
        <line key={y} x1="0" x2={VB_W} y1={y} y2={y} className={s.lane} />
      ))}
      {ROUTES.map((r, k) => (
        <path key={k} d={routeD(r)} className={s.route} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - reveal} />
      ))}
      {NODES.map((n, k) => (
        <g key={k} transform={`translate(${n.at[0]} ${n.at[1]})`} className={n.kind === "person" ? s.nodeP : s.node}>
          <rect x="-11" y="-11" width="22" height="22" rx="5" />
        </g>
      ))}
      {PACKETS.map((pk, k) => {
        const f = (pk.off + p * 1.35) % 1;
        const [x, y] = pointOn(ROUTES[pk.route], f);
        const L = ROUTE_LEN[pk.route];
        const done = f > 0.82;
        const waiting = pk.route === 1 && f > 0.55 && f < 0.7;
        const vis = still ? 1 : Math.min(1, span(p, 0.05 + (k % 4) * 0.04, 0.2 + (k % 4) * 0.04));
        return (
          <rect key={k} x={x - 13} y={y - 5} width="26" height="10" rx="5" opacity={vis} className={done ? s.pkOk : waiting ? s.pkWait : s.pk} data-l={L} />
        );
      })}
    </g>
  );
}

/* --------------------------------------------------- GROW: the demand */
const SERIES = [
  { cls: "s1", pts: [10, 11, 10, 12, 13, 12, 15, 19, 26, 35, 47, 62, 80, 101, 118, 134] },
  { cls: "s2", pts: [6, 7, 7, 8, 8, 9, 10, 12, 15, 19, 24, 31, 39, 48, 57, 66] },
  { cls: "s3", pts: [3, 3, 4, 4, 4, 5, 5, 6, 7, 9, 11, 14, 17, 21, 25, 30] },
];
function Curves({ p }: { p: number }) {
  const n = SERIES[0].pts.length;
  const xr = 0.3 + 0.7 * ease(p);
  const X = (k: number) => (k / (n - 1)) * VB_W;
  const Y = (v: number) => VB_H - 4 - (v / 140) * (VB_H - 10);
  const path = (pts: number[]) => {
    const last = xr * (n - 1);
    const out: string[] = [];
    for (let k = 0; k < n; k++) {
      if (k > last) {
        const f = last - (k - 1);
        out.push(`L${(X(k - 1) + (X(k) - X(k - 1)) * f).toFixed(1)} ${Y(pts[k - 1] + (pts[k] - pts[k - 1]) * f).toFixed(1)}`);
        break;
      }
      out.push(`${k ? "L" : "M"}${X(k).toFixed(1)} ${Y(pts[k]).toFixed(1)}`);
    }
    return out.join(" ");
  };
  const main = path(SERIES[0].pts);
  const endX = Math.min(VB_W, xr * VB_W);
  return (
    <g className={s.curves}>
      {Array.from({ length: n }, (_, k) => (
        <line key={k} x1={X(k)} x2={X(k)} y1="0" y2={VB_H} className={s.vgrid} />
      ))}
      <path d={`${main} L${endX.toFixed(1)} ${VB_H} L0 ${VB_H} Z`} fill="url(#hc-area)" />
      {SERIES.map((sr) => (
        <path key={sr.cls} d={path(sr.pts)} className={s[sr.cls]} />
      ))}
      <line x1={endX} x2={endX} y1="0" y2={VB_H} className={s.scan} />
    </g>
  );
}

/* ---------------------------------------------------------------- words */
const Word = memo(function Word({ w, k, lit, p, still, register }: { w: (typeof WORDS)[number]; k: number; lit: number; p: number; still: boolean; register: (k: number, svg?: SVGSVGElement | null, spot?: SVGRadialGradientElement | null) => void }) {
  const id = `hc-${w.k}`;
  const textProps = { x: 3, y: BASE, textLength: w.len, lengthAdjust: "spacingAndGlyphs" as const, className: s.glyphs, style: { fontVariationSettings: `"wdth" ${w.wdth}` } };
  const act = w.k === "build" ? <Code p={p} /> : w.k === "automate" ? <Flow p={p} still={still} /> : <Curves p={p} />;
  return (
    <svg ref={(el) => register(k, el, undefined)} className={s.word} viewBox={`0 0 ${VB_W} ${VB_H}`} data-lit={lit > 0.5 || undefined} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-clip`}>
          <text {...textProps}>{w.text}</text>
        </clipPath>
        <radialGradient ref={(el) => register(k, undefined, el)} id={`${id}-spot`} gradientUnits="userSpaceOnUse" cx="220" cy="-20" r="300">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#c9d4ff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* the activity on the wall behind, faint */}
      <g className={s.behind} style={{ opacity: w.k === "build" ? 0.03 : 0.035 + lit * 0.045 }}>
        <g id={`${id}-act`}>{act}</g>
      </g>
      {/* depth: the slab's lower faces */}
      <text {...textProps} transform="translate(0 7)" className={`${s.glyphs} ${s.depth2}`}>
        {w.text}
      </text>
      <text {...textProps} transform="translate(0 3.5)" className={`${s.glyphs} ${s.depth1}`}>
        {w.text}
      </text>
      {/* black chrome */}
      <text {...textProps} fill="url(#hc-chrome)">
        {w.text}
      </text>
      {/* optical glass, with the system running inside it */}
      <g clipPath={`url(#${id}-clip)`} style={{ opacity: lit }}>
        <rect width={VB_W} height={VB_H} fill="url(#hc-glass)" />
        <use href={`#${id}-act`} />
        <rect width={VB_W} height={VB_H} fill="url(#hc-sheen)" />
      </g>
      {/* the pointer's light on the metal, and the machined bevel */}
      <text {...textProps} fill={`url(#${id}-spot)`} className={`${s.glyphs} ${s.spot}`}>
        {w.text}
      </text>
      <text {...textProps} className={`${s.glyphs} ${s.bevel}`} style={{ ...textProps.style, opacity: 0.55 + lit * 0.45 }}>
        {w.text}
      </text>
    </svg>
  );
});

function Status({ k, p, lit }: { k: number; p: number; lit: number }) {
  let t = "";
  let tone: "run" | "ok" | "wait" | undefined;
  if (k === 0) {
    const steps = ["schema.ts · types ok", "POST /api/bookings · 201", "worker: qualify · retried once", "148 tests passed", "deployed behind a rollback"];
    const j = Math.min(steps.length - 1, Math.floor(p * steps.length));
    t = steps[j];
    tone = p >= 1 ? "ok" : "run";
  } else if (k === 1) {
    const j = Math.min(5, Math.floor(p * 6));
    t = j === 4 ? "run 2187 · waiting for the owner" : j >= 5 ? "run 2187 · 6 of 6 steps · logged" : `run 2187 · step ${j + 1} of 6`;
    tone = j === 4 ? "wait" : j >= 5 ? "ok" : "run";
  } else {
    const v = Math.round(19 + (62 - 19) * ease(p));
    t = `qualified requests · ${v} this week`;
    tone = p >= 1 ? "ok" : "run";
  }
  return (
    <span className={s.status} data-tone={lit > 0.5 ? tone : undefined}>
      {t}
    </span>
  );
}

export function HeroC() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.5);
  const tl = useTimeline(BEATS, { active, reduced, hold: 2.6 });
  const { i, p } = tl;
  const heroRef = useRef<HTMLElement>(null);
  const svgs = useRef<(SVGSVGElement | null)[]>([]);
  const spots = useRef<(SVGRadialGradientElement | null)[]>([]);
  const register = useCallback((k: number, svg?: SVGSVGElement | null, spot?: SVGRadialGradientElement | null) => {
    if (svg !== undefined) svgs.current[k] = svg;
    if (spot !== undefined) spots.current[k] = spot;
  }, []);

  // The light follows the pointer across all three words.
  const onMove = useCallback((x: number, y: number) => {
    const hero = heroRef.current;
    if (!hero) return;
    const hr = hero.getBoundingClientRect();
    const cx = hr.left + ((x + 1) / 2) * hr.width;
    const cy = hr.top + ((y + 1) / 2) * hr.height;
    svgs.current.forEach((svg, k) => {
      const g = spots.current[k];
      if (!svg || !g) return;
      const r = svg.getBoundingClientRect();
      const sc = VB_W / Math.max(1, r.width);
      g.setAttribute("cx", ((cx - r.left) * sc).toFixed(0));
      g.setAttribute("cy", ((cy - r.top) * sc).toFixed(0));
    });
  }, []);
  usePointerVars(heroRef, ref, !reduced, onMove);

  const system = i === 3;
  const litOf = (k: number) => {
    if (system) return 1;
    if (k !== i) return 0;
    // the glass comes up at the start of the beat and holds
    return ease(span(p, 0, 0.12));
  };
  const progOf = (k: number) => (system || k < i ? 1 : k === i ? Math.min(1, p / 0.92) : 0);

  return (
    <section ref={heroRef} className={`${sh.hero} ${s.hero}`} aria-labelledby="hero-title">
      <div className={s.backdrop} aria-hidden="true" />
      <svg className={s.defs} aria-hidden="true" width="0" height="0">
        <defs>
          <linearGradient id="hc-chrome" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={VB_H}>
            <stop offset="0" stopColor="#4a4d55" />
            <stop offset="0.16" stopColor="#202227" />
            <stop offset="0.44" stopColor="#0c0d10" />
            <stop offset="0.5" stopColor="#6d717b" />
            <stop offset="0.535" stopColor="#24262c" />
            <stop offset="0.8" stopColor="#0e0f12" />
            <stop offset="1" stopColor="#2a2d34" />
          </linearGradient>
          <linearGradient id="hc-glass" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={VB_H}>
            <stop offset="0" stopColor="#0b1230" />
            <stop offset="0.5" stopColor="#060a1c" />
            <stop offset="1" stopColor="#0d1a52" />
          </linearGradient>
          <linearGradient id="hc-sheen" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={VB_W} y2={VB_H}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
            <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.66" stopColor="#fff" stopOpacity="0.07" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hc-bevel" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={VB_H}>
            <stop offset="0" stopColor="#f2f0ea" />
            <stop offset="0.3" stopColor="#8d8a84" />
            <stop offset="0.6" stopColor="#3b3a38" />
            <stop offset="1" stopColor="#9a978f" />
          </linearGradient>
          <linearGradient id="hc-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f5bff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#2f5bff" stopOpacity="0.05" />
          </linearGradient>
        </defs>
      </svg>

      <div className={s.inner}>
        <h1 id="hero-title" className="sr-only">
          Build. Automate. Grow.
        </h1>
        <div className={s.h1}>
          <div ref={ref} className={s.words} data-active={active || undefined}>
            {WORDS.map((w, k) => {
              const lit = litOf(k);
              return (
                <div key={w.k} className={s.line} data-lit={lit > 0.5 || undefined}>
                  <Word w={w} k={k} lit={lit} p={progOf(k)} still={reduced} register={register} />
                  <span className={s.cap}>
                    <span className={s.capN}>
                      {CAPTIONS[k].n} <b>{CAPTIONS[k].name}</b>
                    </span>
                    <span className={s.capT}>{CAPTIONS[k].text}</span>
                    <Status k={k} p={progOf(k)} lit={lit} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={s.foot}>
          <p className={`${sh.lead} ${s.lead}`}>
            {brand.name} designs and engineers AI agents, workflow automation and the web apps around them, front end to back end, and runs the growth work that
            brings demand in, with the evaluation, guardrails and monitoring production needs.
          </p>
          <div className={s.actions}>
            <Ctas />
            <div className={s.tools}>
              <Transport label="Build, automate, grow" i={i} n={BEATS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={BEATS[i].label} />
              <p className={sh.syn}>Illustrative activity · synthetic data</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

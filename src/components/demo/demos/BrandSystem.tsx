"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { CodeView } from "../code";
import { useSimulation, type Step } from "../sim";
import { DemoFrame, Segmented, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./brand.module.css";

/*
 * Branding and creative direction: one fictional identity, "Orrin & Vale"
 * (a maker of coastal weather instruments, invented for this demo), grown
 * from a construction grid into a complete system.
 *
 * Everything is computed here, not drawn elsewhere: the symbol's points come
 * from the grid unit and the golden ratio, the colour ramps from HSL, the
 * contrast ratios from the WCAG luminance formula, and the type scale from
 * the chosen ratio. Switching the colour system rewrites one set of tokens,
 * and every swatch, check and application reads from those tokens.
 */

type PaletteId = "tide" | "moor" | "dusk";
type RatioId = "1.200" | "1.250" | "1.333";
type RampId = "primary" | "secondary" | "neutral";

const STEPS: (Step & { short: string })[] = [
  { id: "strategy", label: "Brand strategy", short: "Strategy", ms: 4400 },
  { id: "grid", label: "Grid and ratios", short: "Grid", ms: 4400 },
  { id: "draw", label: "Draw the symbol", short: "Construct", ms: 6200 },
  { id: "symbol", label: "Symbol rules", short: "Symbol", ms: 3800 },
  { id: "type", label: "Typography", short: "Type", ms: 4200 },
  { id: "colour", label: "Colour system", short: "Colour", ms: 4600 },
  { id: "material", label: "Material exploration", short: "Material", ms: 3800 },
  { id: "motion", label: "Motion identity", short: "Motion", ms: 4200 },
  { id: "apps", label: "Applications", short: "Applications", ms: 4800 },
];
const COLOUR = 5;

/* ---- Geometry: every coordinate derives from the unit and φ ------------- */

const U = 12; // grid unit
const C = 120; // centre of the 240 × 240 artboard (20u × 20u)
const R = 6 * U; // ring radius
const PHI = (1 + Math.sqrt(5)) / 2;
const RI = R / PHI; // inner radius: the V's depth
const GAP = 60; // opening at the top, degrees
const SW = U; // stroke weight: 1u
const DOT_R = 0.75 * U; // point: ⌀ 1.5u
const DOT_Y = C - R / 2;
const X = 3 * U; // clear space
const f2 = (n: number) => Math.round(n * 100) / 100;
const sinH = Math.sin(((GAP / 2) * Math.PI) / 180);
const cosH = Math.cos(((GAP / 2) * Math.PI) / 180);
const TL = { x: f2(C - R * sinH), y: f2(C - R * cosH) };
const TR = { x: f2(C + R * sinH), y: TL.y };
const VX = { x: C, y: f2(C + RI) };
const RING = `M${TR.x} ${TR.y} A${R} ${R} 0 1 1 ${TL.x} ${TL.y}`;
const ARM_L = `M${TL.x} ${TL.y} L${VX.x} ${VX.y}`;
const ARM_R = `M${VX.x} ${VX.y} L${TR.x} ${TR.y}`;
const MARK_D = `M${TL.x} ${TL.y} L${VX.x} ${VX.y} L${TR.x} ${TR.y} A${R} ${R} 0 1 1 ${TL.x} ${TL.y}`;
const ARC_LEN = (2 * Math.PI * R * (360 - GAP)) / 360;
const ARM_LEN = Math.hypot(VX.x - TL.x, VX.y - TL.y);
const BOX = { x: C - R - SW / 2, y: TL.y - SW / 2, w: 2 * R + SW, h: C + R + SW / 2 - (TL.y - SW / 2) };
const MARK_VB = `${BOX.x} ${f2(BOX.y + BOX.h / 2 - BOX.w / 2)} ${BOX.w} ${BOX.w}`;
const circlePath = (rr: number) => `M${C - rr} ${C} A${rr} ${rr} 0 1 1 ${C + rr} ${C} A${rr} ${rr} 0 1 1 ${C - rr} ${C}`;
const GRID_D = Array.from({ length: 21 }, (_, k) => `M${k * U} 0V240M0 ${k * U}H240`).join("");

const seg = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const dash = (t: number): CSSProperties => ({ strokeDasharray: "1 1", strokeDashoffset: 1 - t, opacity: t > 0 ? 1 : 0 });

/** The final mark. Below 24 px it gets an optical adjustment: heavier stroke, larger point. */
function Mark({ size, ink = "currentColor", dot, parts }: { size: number | string; ink?: string; dot?: string; parts?: boolean }) {
  const small = typeof size === "number" && size < 24;
  const sw = small ? SW * 1.25 : SW;
  const dr = small ? U : DOT_R;
  return (
    <svg viewBox={MARK_VB} width={size} height={size} aria-hidden="true" className={s.mark}>
      <g fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        {parts ? (
          <>
            <path d={RING} pathLength={1} className={s.mRing} />
            <path d={ARM_L} pathLength={1} className={s.mArm} />
            <path d={ARM_R} pathLength={1} className={s.mArm} />
          </>
        ) : (
          <path d={MARK_D} />
        )}
      </g>
      <circle cx={C} cy={DOT_Y} r={dr} fill={dot ?? ink} className={parts ? s.mDot : undefined} />
    </svg>
  );
}

/** The construction artboard: grid, guides, measurements and the strokes. */
function Construction({ guides, draw, clear }: { guides: number; draw: number; clear: boolean }) {
  const g = (a: number, b: number) => dash(seg(guides, a, b));
  const lab = (t: number) => ({ opacity: t >= 1 ? 1 : 0 });
  const dotT = seg(draw, 0.9, 1);
  return (
    <svg viewBox="0 0 240 240" className={s.cons} role="img" aria-label={`Construction of the symbol on a 20 by 20 unit grid: ring radius ${R}, inner radius R divided by phi, ${GAP} degree opening, stroke one unit.`}>
      <path d={GRID_D} className={s.gridLines} />
      <path d={`M${C} 0V240M0 ${C}H240`} className={s.axis} />
      <g className={s.guide} style={{ opacity: clear ? 0.35 : 1 }}>
        <path d={circlePath(R)} pathLength={1} style={g(0, 0.35)} />
        <path d={circlePath(RI)} pathLength={1} style={g(0.3, 0.65)} />
        <path d={`M${C} ${C}L${f2(C - (R + 18) * sinH)} ${f2(C - (R + 18) * cosH)}M${C} ${C}L${f2(C + (R + 18) * sinH)} ${f2(C - (R + 18) * cosH)}`} pathLength={1} style={g(0.6, 0.85)} />
        <path d={`M${f2(TL.x - 6)} ${f2(TL.y - 17.8)}L${VX.x} ${VX.y}L${f2(TR.x + 6)} ${f2(TR.y - 17.8)}`} pathLength={1} style={g(0.8, 1)} />
      </g>
      {!clear && (
        <g className={s.meas}>
          <g style={lab(seg(guides, 0, 0.35))}>
            <path d={`M${C} ${C}H${C + R}`} />
            <text x={C + R + 9} y={C - 3}>R {R} = 6u</text>
          </g>
          <g style={lab(seg(guides, 0.3, 0.65))}>
            <path d={`M${C} ${C}V${VX.y}`} />
            <text x={C} y={f2(VX.y + 11)} textAnchor="middle">r = R/φ {f2(RI)}</text>
          </g>
          <g style={lab(seg(guides, 0.6, 0.85))}>
            <path d={`M${f2(C - 22 * sinH)} ${f2(C - 22 * cosH)}A22 22 0 0 1 ${f2(C + 22 * sinH)} ${f2(C - 22 * cosH)}`} />
            <text x={C} y={C - 26} textAnchor="middle">{GAP}°</text>
          </g>
          <g style={lab(seg(guides, 0.1, 0.3))}>
            <path d={`M${U} ${U - 4}V${U - 7}H${2 * U}V${U - 4}`} />
            <text x={2 * U + 4} y={U - 3}>u = {U}</text>
          </g>
          <text x={8} y={232} style={lab(guides)}>
            R : r = {f2(R / RI)} (φ) · stroke 1u · point ⌀ 1.5u
          </text>
        </g>
      )}
      <g fill="none" className={s.stroke} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
        <path d={RING} pathLength={1} style={dash(seg(draw, 0, 0.5))} />
        <path d={ARM_L} pathLength={1} style={dash(seg(draw, 0.5, 0.7))} />
        <path d={ARM_R} pathLength={1} style={dash(seg(draw, 0.7, 0.9))} />
      </g>
      <circle cx={C} cy={DOT_Y} r={DOT_R * dotT} className={s.dot} />
      {clear && (
        <g className={s.clear}>
          <rect x={BOX.x - X} y={f2(BOX.y - X)} width={BOX.w + 2 * X} height={f2(BOX.h + 2 * X)} />
          <rect x={BOX.x} y={f2(BOX.y)} width={BOX.w} height={f2(BOX.h)} className={s.bbox} />
          {[
            [BOX.x - X / 2, C + 4],
            [BOX.x + BOX.w + X / 2, C + 4],
            [C, BOX.y - X / 2 + 3],
            [C, BOX.y + BOX.h + X / 2 + 3],
          ].map(([x, y]) => (
            <text key={`${x}-${y}`} x={f2(x)} y={f2(y)} textAnchor="middle">
              x
            </text>
          ))}
          <text x={8} y={10}>x = 3u = R/2 = {X} · clear on every side</text>
        </g>
      )}
    </svg>
  );
}

/* ---- Colour: ramps from HSL, contrast from WCAG relative luminance ----- */

type RGB = [number, number, number];
const hsl = (h: number, sat: number, l: number): RGB => {
  const S = sat / 100;
  const Lx = l / 100;
  const a = S * Math.min(Lx, 1 - Lx);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round((Lx - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255);
  };
  return [f(0), f(8), f(4)];
};
const hex = (c: RGB) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
const lum = (c: RGB) => {
  const ch = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2]);
};
const contrast = (a: RGB, b: RGB) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const KEYS = ["900", "700", "500", "300", "100"];
const LIGHT: Record<RampId, number[]> = { primary: [15, 27, 42, 62, 88], secondary: [22, 38, 55, 70, 90], neutral: [10, 26, 48, 82, 97] };
const DIRECTIONS: { id: PaletteId; label: string; note: string; hue: Record<RampId, [number, number]> }[] = [
  { id: "tide", label: "Tidewater", note: "Deep sea blue with a signal orange: the colours of buoys and charts.", hue: { primary: [205, 58], secondary: [24, 88], neutral: [208, 12] } },
  { id: "moor", label: "Moorland", note: "Lichen green and ochre on warm stone: quieter, closer to the land.", hue: { primary: [152, 34], secondary: [42, 82], neutral: [38, 14] } },
  { id: "dusk", label: "Dusk", note: "Indigo and a coral flare: the station at last light.", hue: { primary: [248, 38], secondary: [350, 72], neutral: [240, 9] } },
];

type Ref = [RampId, number];
const CHECKS: { id: string; label: string; fg: Ref; bg: Ref; adjust: "fg" | "bg"; order: number[] }[] = [
  { id: "ink", label: "Body text on paper", fg: ["primary", 0], bg: ["neutral", 4], adjust: "fg", order: [0] },
  { id: "action", label: "Button label on brand", fg: ["neutral", 4], bg: ["primary", 2], adjust: "bg", order: [2, 1, 0] },
  { id: "caption", label: "Caption on paper", fg: ["neutral", 2], bg: ["neutral", 4], adjust: "fg", order: [2, 1, 0] },
  { id: "signal", label: "Accent on ink", fg: ["secondary", 2], bg: ["primary", 0], adjust: "fg", order: [2, 3, 4] },
  { id: "accentText", label: "Accent text on paper", fg: ["secondary", 2], bg: ["neutral", 4], adjust: "fg", order: [2, 1, 0] },
];
const RAMP_NAME: Record<RampId, string> = { primary: "Primary", secondary: "Secondary", neutral: "Neutral" };

function buildPalette(dir: (typeof DIRECTIONS)[number]) {
  const ramps = (Object.keys(LIGHT) as RampId[]).map((id) => ({
    id,
    steps: LIGHT[id].map((l, k) => {
      const rgb = hsl(dir.hue[id][0], dir.hue[id][1], l);
      return { k: KEYS[k], rgb, hex: hex(rgb) };
    }),
  }));
  const at = ([rid, k]: Ref) => ramps.find((r) => r.id === rid)!.steps[k];
  const checks = CHECKS.map((c) => {
    const ratio = contrast(at(c.fg).rgb, at(c.bg).rgb);
    const ramp = c.adjust === "fg" ? c.fg[0] : c.bg[0];
    let use: Ref = c.adjust === "fg" ? c.fg : c.bg;
    let fixed = ratio;
    for (const k of c.order) {
      const cand: Ref = [ramp, k];
      fixed = contrast(c.adjust === "fg" ? at(cand).rgb : at(c.fg).rgb, c.adjust === "fg" ? at(c.bg).rgb : at(cand).rgb);
      use = cand;
      if (fixed >= 4.5) break;
    }
    return { ...c, ratio, pass: ratio >= 4.5, use, useName: `${RAMP_NAME[use[0]]} ${KEYS[use[1]]}`, fixed, hex: at(use).hex, fgHex: at(c.fg).hex, bgHex: at(c.bg).hex };
  });
  const role = (id: string) => checks.find((c) => c.id === id)!.hex;
  const tokens = {
    paper: at(["neutral", 4]).hex,
    ink: role("ink"),
    brand: at(["primary", 2]).hex,
    action: role("action"),
    caption: role("caption"),
    accent: at(["secondary", 2]).hex,
    signal: role("signal"),
    accentText: role("accentText"),
    p700: at(["primary", 1]).hex,
    p300: at(["primary", 3]).hex,
    p100: at(["primary", 4]).hex,
    n300: at(["neutral", 3]).hex,
    n900: at(["neutral", 0]).hex,
  };
  return { ...dir, ramps, checks, tokens };
}
const PALETTES = Object.fromEntries(DIRECTIONS.map((dd) => [dd.id, buildPalette(dd)])) as Record<PaletteId, ReturnType<typeof buildPalette>>;
const fmt = (n: number) => `${n.toFixed(2)}:1`;

/* ---- Typography --------------------------------------------------------- */

const RATIOS: { id: RatioId; label: string }[] = [
  { id: "1.200", label: "1.200 minor third" },
  { id: "1.250", label: "1.250 major third" },
  { id: "1.333", label: "1.333 perfect fourth" },
];
const SCALE: { token: string; k: number; family: "serif" | "sans" | "mono" }[] = [
  { token: "display", k: 5, family: "serif" },
  { token: "h1", k: 4, family: "serif" },
  { token: "h2", k: 3, family: "serif" },
  { token: "h3", k: 2, family: "sans" },
  { token: "lead", k: 1, family: "sans" },
  { token: "body", k: 0, family: "sans" },
  { token: "caption", k: -1, family: "mono" },
];

/* ---- Motion ------------------------------------------------------------- */

const MOTION = [
  { part: "Ring draws", from: 0, to: 900, ease: "cubic-bezier(0.65, 0, 0.35, 1)", name: "draw" },
  { part: "Arms descend", from: 700, to: 1200, ease: "cubic-bezier(0.16, 1, 0.3, 1)", name: "out" },
  { part: "Point settles", from: 1100, to: 1700, ease: "cubic-bezier(0.34, 1.56, 0.64, 1)", name: "settle" },
  { part: "Wordmark", from: 1400, to: 1900, ease: "cubic-bezier(0.16, 1, 0.3, 1)", name: "out" },
];
const TOTAL_MS = 1900;
const CURVES = [
  { name: "draw", pts: [0.65, 0, 0.35, 1], dur: 900, delay: 0 },
  { name: "settle", pts: [0.34, 1.56, 0.64, 1], dur: 600, delay: 1100 },
];
// Plot area inside a 200 × 140 box: x 20..180, value 0 at y 118, value 1 at y 58 (headroom for overshoot).
const px = (t: number) => f2(20 + 160 * t);
const py = (v: number) => f2(118 - 60 * v);

/* ---- Component ---------------------------------------------------------- */

export default function BrandSystem() {
  const sim = useSimulation(STEPS);
  const [pal, setPal] = useState<PaletteId>("tide");
  const [ratio, setRatio] = useState<RatioId>("1.250");
  const [run, setRun] = useState(0);
  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const P = PALETTES[pal];
  const T = P.tokens;
  const vars = Object.fromEntries(Object.entries(T).map(([k, v]) => [`--b-${k}`, v])) as CSSProperties;

  const status = sim.playing ? `Stage ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? `System complete · ${P.label}` : `Paused · ${step.label}`;
  const tone: Tone = sim.playing ? "run" : sim.done ? "ok" : "idle";
  const passCount = P.checks.filter((c) => c.pass).length;

  const guides = i === 1 ? p : i > 1 ? 1 : 0;
  const draw = i === 2 ? p : i > 2 ? 1 : 0;
  const rt = Number(ratio);
  const fs = (k: number) => 16 * rt ** k;

  let art: ReactNode;
  let spec: ReactNode;

  if (i === 0) {
    const shown = Math.ceil(p * 4);
    art = (
      <div className={s.strategy}>
        <p className={s.kicker}>Positioning statement</p>
        <blockquote className={s.position}>
          For harbour authorities and coastal researchers who need weather they can act on, Orrin &amp; Vale makes field instruments that turn raw readings into calm, precise reports, built to stay out in the weather for decades.
        </blockquote>
        <ul className={s.attrs} aria-label="Brand attributes and the forms they become">
          {[
            ["Calm", "circle", "ring", <circle key="c" cx="20" cy="20" r="13" />],
            ["Precise", "line", "V", <path key="l" d="M9 9 20 31 31 9" />],
            ["Enduring", "point", "point", <circle key="p" cx="20" cy="20" r="5" className={s.fill} />],
          ].map(([name, form, to, g], k) => (
            <li key={name as string} data-on={k < shown ? "" : undefined}>
              <svg viewBox="0 0 40 40" aria-hidden="true">{g}</svg>
              <b>{name}</b>
              <span>
                {form} → {to}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
    spec = (
      <dl className={s.facts}>
        <div><dt>Audience</dt><dd>Harbour masters · coastal research stations · sailing schools</dd></div>
        <div><dt>Category</dt><dd>Marine field instruments (a fictional company)</dd></div>
        <div><dt>Promise</dt><dd>Readings you can act on, in plain language</dd></div>
        <div><dt>Voice</dt><dd>Plain, measured, specific. Numbers before adjectives.</dd></div>
        <div><dt>Principle</dt><dd>Every form in the identity is drawn from three primitives: a circle, a line and a point.</dd></div>
      </dl>
    );
  } else if (i <= 3) {
    art = <Construction guides={guides} draw={draw} clear={i === 3} />;
    if (i === 1) {
      const rows: [string, string, number][] = [
        ["Grid unit u", `${U} · 20 × 20`, 0.1],
        ["Ring radius R", `6u = ${R}`, 0.35],
        ["Inner radius r", `R ÷ φ = ${f2(RI)}`, 0.65],
        ["Ratio R : r", `${f2(R / RI)} (φ = ${PHI.toFixed(3)})`, 0.65],
        ["Opening", `${GAP}° (±${GAP / 2}° from vertical)`, 0.85],
        ["V vertex", `(${VX.x}, ${VX.y}) = centre + r`, 1],
      ];
      spec = (
        <table className={s.table}>
          <caption>Construction measurements</caption>
          <tbody>
            {rows.map(([k, v, at]) => (
              <tr key={k} data-on={p >= at ? "" : undefined}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    } else if (i === 2) {
      const strokes: [string, string, string, number, number][] = [
        ["Ring", `arc ${360 - GAP}°`, ARC_LEN.toFixed(2), 0, 0.5],
        ["Left arm", "line", ARM_LEN.toFixed(2), 0.5, 0.7],
        ["Right arm", "line", ARM_LEN.toFixed(2), 0.7, 0.9],
        ["Point", `circle ⌀ ${DOT_R * 2}`, "—", 0.9, 1],
      ];
      spec = (
        <div className={s.stack}>
          <ol className={s.strokes} aria-label="Strokes in drawing order">
            {strokes.map(([n, kind, len, a, b], k) => {
              const t = seg(draw, a, b);
              return (
                <li key={n} data-state={t >= 1 ? "done" : t > 0 ? "now" : "next"} style={{ "--t": t } as CSSProperties}>
                  <span>{String(k + 1).padStart(2, "0")}</span>
                  <b>{n}</b>
                  <em>{kind}</em>
                  <code>{len}</code>
                </li>
              );
            })}
          </ol>
          <p className={s.note}>One continuous path, {(ARC_LEN + 2 * ARM_LEN).toFixed(2)} units long, plus the point.</p>
          <div className={s.codeBox}>
            <CodeView lang="text" numbers={false} label="Symbol path" code={`<path\n  d="M${TL.x} ${TL.y} L${VX.x} ${VX.y} L${TR.x} ${TR.y}\n     A${R} ${R} 0 1 1 ${TL.x} ${TL.y}"\n  stroke-width="${SW}" stroke-linecap="round" />\n<circle cx="${C}" cy="${DOT_Y}" r="${DOT_R}" />`} />
          </div>
        </div>
      );
    } else {
      spec = (
        <div className={s.stack}>
          <dl className={s.facts}>
            <div><dt>Clear space</dt><dd>x = 3u on every side; nothing enters the outer box.</dd></div>
            <div><dt>Minimum size</dt><dd>16 px on screen · 8 mm in print</dd></div>
            <div><dt>Optical size</dt><dd>Below 24 px the stroke thickens to 1.25u and the point grows to ⌀ 2u.</dd></div>
          </dl>
          <div className={s.ladder} aria-label="The symbol at 48, 32, 24 and 16 pixels">
            {[48, 32, 24, 16].map((z) => (
              <figure key={z}>
                <div><Mark size={z} ink="#f4f5f7" /></div>
                <figcaption>{z} px{z < 24 ? " · adjusted" : ""}</figcaption>
              </figure>
            ))}
          </div>
          <p className={s.note}>Never rotate, outline, stretch or recolour the symbol outside the colour system.</p>
        </div>
      );
    }
  } else if (i === 4) {
    art = (
      <div className={s.specimen} style={{ "--fs-d": `${fs(5)}px`, "--fs-h2": `${fs(3)}px`, "--fs-l": `${fs(1)}px`, "--fs-b": `${fs(0)}px`, "--fs-c": `${fs(-1)}px` } as CSSProperties}>
        <div className={s.lockup}>
          <Mark size="1em" ink="#f4f5f7" />
          <span>Orrin &amp; Vale</span>
        </div>
        <p className={s.spH2}>Instruments for the edge of the weather.</p>
        <p className={s.spLead}>Wind, pressure and swell, reported every minute in plain language.</p>
        <p className={s.spBody}>Each station reads its sensors, checks them against the last hour and writes a short report a harbour master can read at a glance. The typography follows the same rule: a calm serif to name things, a clear sans to explain them, a mono for the numbers.</p>
        <p className={s.spData}>WIND 14 kn SW · PRESS 1012 hPa · SWELL 1.8 m / 9 s · 06:40</p>
      </div>
    );
    spec = (
      <div className={s.stack}>
        <Segmented label="Type scale ratio" options={RATIOS} value={ratio} onChange={setRatio} />
        <table className={s.table}>
          <caption>Scale · base 16 px × {ratio}ⁿ</caption>
          <thead>
            <tr><th>token</th><th>n</th><th>px</th><th>rem</th><th>face</th></tr>
          </thead>
          <tbody>
            {SCALE.map((r) => (
              <tr key={r.token} data-on="">
                <th scope="row">{r.token}</th>
                <td>{r.k}</td>
                <td>{fs(r.k).toFixed(1)}</td>
                <td>{(fs(r.k) / 16).toFixed(3)}</td>
                <td>{r.family}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={s.pair}>
          <span className={s.aaSerif}>Aa<small>Serif · name</small></span>
          <span className={s.aaSans}>Aa<small>Sans · explain</small></span>
          <span className={s.aaMono}>Aa<small>Mono · measure</small></span>
        </div>
      </div>
    );
  } else if (i === COLOUR) {
    art = (
      <div className={s.ramps}>
        {P.ramps.map((r) => (
          <div key={r.id} className={s.ramp}>
            <span className={s.rampName}>{RAMP_NAME[r.id]}</span>
            <ol>
              {r.steps.map((st) => {
                const onDark = contrast(st.rgb, [255, 255, 255]) > contrast(st.rgb, [12, 13, 16]);
                return (
                  <li key={st.k} style={{ background: st.hex, color: onDark ? "#fff" : "#0c0d10" }}>
                    <b>{st.k}</b>
                    <code>{st.hex}</code>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
        <p className={s.rampNote}>
          <b>{P.label}.</b> {P.note}
        </p>
        <div className={s.swatchLock} style={{ background: T.paper }}>
          <Mark size={40} ink={T.brand} dot={T.accent} />
          <span style={{ color: T.ink }}>Orrin &amp; Vale</span>
          <span className={s.swBtn} style={{ background: T.action, color: T.paper }}>Station status</span>
        </div>
      </div>
    );
    spec = (
      <div className={s.stack}>
        <p className={s.specLead}>
          WCAG contrast, computed from relative luminance. AA body text needs 4.5:1. {passCount} of {P.checks.length} pairs pass as drawn; failures move along their ramp until they pass.
        </p>
        <ul className={s.checks} aria-label="Contrast checks">
          {P.checks.map((c) => (
            <li key={c.id} data-pass={c.pass ? "" : undefined}>
              <span className={s.chip} style={{ background: c.bgHex, color: c.fgHex }} aria-hidden="true">Aa</span>
              <span className={s.chkLabel}>
                {c.label}
                <small>{c.pass ? "Used as drawn" : `→ ${c.useName} · ${fmt(c.fixed)}`}</small>
              </span>
              <code>{fmt(c.ratio)}</code>
              <span className={s.verdict} data-tone={c.pass ? "ok" : "err"}>{c.pass ? "AA pass" : "Fail"}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  } else if (i === 6) {
    art = (
      <div className={s.materials}>
        <figure className={s.glass}>
          <div className={s.glassPane}><Mark size="46%" ink="rgb(255 255 255 / 0.92)" dot="var(--b-accent)" /></div>
          <figcaption><b>Glass</b>Frosted acrylic · etched</figcaption>
        </figure>
        <figure className={s.matte}>
          <div className={s.matteSheet}>
            <Mark size="40%" ink="var(--b-brand)" dot="var(--b-accent)" />
            <span>Orrin &amp; Vale</span>
          </div>
          <figcaption><b>Matte</b>Uncoated stock · printed</figcaption>
        </figure>
        <figure className={s.metal}>
          <div className={s.metalPlate}><Mark size="46%" ink="rgb(0 0 0 / 0.38)" /></div>
          <figcaption><b>Metal</b>Anodised aluminium · debossed</figcaption>
        </figure>
      </div>
    );
    spec = (
      <dl className={s.facts}>
        <div><dt>Glass</dt><dd>6 mm frosted acrylic, symbol etched, point edge-lit in accent {T.accent}. Station enclosures and lobby panels.</dd></div>
        <div><dt>Matte</dt><dd>350 gsm uncoated stock, symbol printed in primary 500 {T.brand}, text in ink {T.ink}. Stationery and reports.</dd></div>
        <div><dt>Metal</dt><dd>Brushed aluminium anodised from primary 700 {T.p700} to 300 {T.p300}, symbol debossed 0.3 mm. Instrument plates and signage.</dd></div>
        <div><dt>Rule</dt><dd>One finish per object; the symbol is formed in the material, never applied as a sticker on top of it.</dd></div>
      </dl>
    );
  } else if (i === 7) {
    art = (
      <div className={s.motion}>
        <div className={s.motionStage} key={run}>
          <div className={s.motionLock}>
            <Mark size={88} ink={T.paper} dot={T.signal} parts />
            <span className={s.mWord}>Orrin &amp; Vale</span>
          </div>
          <i className={s.playhead} aria-hidden="true" />
        </div>
        <button type="button" className={d.btn} onClick={() => setRun((n) => n + 1)} disabled={sim.reduced}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M3 8a5 5 0 1 0 1.5-3.6M3 3v3h3" />
          </svg>
          Replay the logo animation
        </button>
        <p className={s.note}>{sim.reduced ? "Reduced motion is on: the symbol appears complete, without movement." : `${TOTAL_MS / 1000} s, plays once; under reduced motion the symbol appears complete.`}</p>
      </div>
    );
    spec = (
      <div className={s.stack}>
        <div className={s.plot} key={run}>
          <svg viewBox="0 0 200 140" role="img" aria-label="Easing curves: draw, an ease-in-out, and settle, which overshoots before coming to rest.">
            <path d={`M20 ${py(0)}H180M20 ${py(1)}H180M20 ${py(1)}V${py(0)}M180 ${py(1)}V${py(0)}`} className={s.plotGrid} />
            {CURVES.map((c) => {
              const [x1, y1, x2, y2] = c.pts;
              return (
                <g key={c.name} data-curve={c.name}>
                  <path d={`M${px(0)} ${py(0)}L${px(x1)} ${py(y1)}M${px(1)} ${py(1)}L${px(x2)} ${py(y2)}`} className={s.handle} />
                  <path d={`M${px(0)} ${py(0)}C${px(x1)} ${py(y1)} ${px(x2)} ${py(y2)} ${px(1)} ${py(1)}`} className={s.curve} />
                  <circle cx={px(x1)} cy={py(y1)} r="2.4" className={s.cp} />
                  <circle cx={px(x2)} cy={py(y2)} r="2.4" className={s.cp} />
                </g>
              );
            })}
            <text x="20" y="131">time →</text>
            <text x={px(0.64)} y={py(0.3)} className={s.lgDraw}>draw</text>
            <text x={px(0.12)} y={py(1.18)} className={s.lgSettle}>settle</text>
            <text x="180" y={py(1) - 5} textAnchor="end">1.0</text>
          </svg>
          <div className={s.tracers} aria-hidden="true">
            {CURVES.map((c) => (
              <i key={c.name} className={s.trX} data-curve={c.name} style={{ animationDuration: `${c.dur}ms`, animationDelay: `${c.delay}ms` }}>
                <i className={s.trY} style={{ animationDuration: `${c.dur}ms`, animationDelay: `${c.delay}ms`, animationTimingFunction: `cubic-bezier(${c.pts.join(",")})` }} />
              </i>
            ))}
          </div>
        </div>
        <ol className={s.timeline} aria-label="Animation timeline">
          {MOTION.map((m) => (
            <li key={m.part}>
              <span>{m.part}</span>
              <i style={{ "--a": m.from / TOTAL_MS, "--b": m.to / TOTAL_MS } as CSSProperties} data-curve={m.name} aria-hidden="true" />
              <code>
                {m.from}–{m.to} ms
              </code>
            </li>
          ))}
        </ol>
      </div>
    );
  } else {
    art = (
      <div className={s.apps}>
        <div className={s.web} aria-label="Website header">
          <div className={s.webBar} aria-hidden="true"><i /><i /><i /><span>orrinvale.example</span></div>
          <div className={s.webNav}>
            <span className={s.webLogo}><Mark size={18} ink={T.brand} dot={T.accent} />Orrin &amp; Vale</span>
            <span className={s.webLinks}>Instruments<span>Stations</span><span>Field notes</span></span>
            <span className={s.webBtn}>Station status</span>
          </div>
          <div className={s.webHero}>
            <b>Weather you can act on.</b>
            <span>Wind, pressure and swell, reported in plain language.</span>
          </div>
        </div>
        <div className={s.cards} aria-label="Business card, front and back">
          <div className={s.cardBack}>
            <b>Mira Castell</b>
            <span className={s.cardRole}>Field engineer</span>
            <span>mira.castell@example.com</span>
          </div>
          <div className={s.cardFront}>
            <Mark size={30} ink={T.brand} dot={T.accent} />
            <span>Orrin &amp; Vale</span>
          </div>
        </div>
        <div className={s.icon} aria-label="App icon">
          <div className={s.iconTile}><Mark size="62%" ink={T.paper} dot={T.signal} /></div>
          <span>App icon</span>
        </div>
        <div className={s.avatar} aria-label="Social avatar">
          <div className={s.avatarDisc}><Mark size="58%" ink={T.paper} dot={T.signal} /></div>
          <span>Avatar</span>
        </div>
        <div className={s.sign} aria-label="Wayfinding sign">
          <div className={s.signHead}><Mark size={26} ink={T.paper} dot={T.signal} /><b>Field Station 04</b></div>
          <div className={s.signRow}>Instrument hall<span aria-hidden="true">→</span></div>
          <div className={s.signRow}>Pier access<span aria-hidden="true">↑</span></div>
        </div>
      </div>
    );
    const pad = (k: string) => `--ov-${k}:`.padEnd(14);
    spec = (
      <div className={s.stack}>
        <p className={s.specLead}>Every application reads the same tokens. Switching the colour system rewrites this file, and nothing else.</p>
        <div className={s.codeBox}>
          <CodeView
            lang="css"
            label="Design tokens"
            code={`/* tokens/orrin-vale.css · ${P.label} */
:root {
  ${pad("paper")}${T.paper}; /* neutral 100 */
  ${pad("ink")}${T.ink}; /* ${fmt(P.checks[0].fixed)} */
  ${pad("brand")}${T.brand}; /* symbol */
  ${pad("action")}${T.action}; /* ${fmt(P.checks[1].fixed)} */
  ${pad("caption")}${T.caption}; /* ${fmt(P.checks[2].fixed)} */
  ${pad("accent")}${T.accent}; /* graphics */
  ${pad("signal")}${T.signal}; /* ${fmt(P.checks[3].fixed)} */
}`}
          />
        </div>
        <ul className={s.uses}>
          <li><i style={{ background: T.paper }} />Card front, web header</li>
          <li><i style={{ background: T.ink }} />Card back, avatar, sign</li>
          <li><i style={{ background: T.brand }} />Symbol, app icon</li>
          <li><i style={{ background: T.action }} />Buttons</li>
          <li><i style={{ background: T.signal }} />Point on dark surfaces</li>
        </ul>
      </div>
    );
  }

  return (
    <DemoFrame
      label="Branding demonstration: an example identity built from a construction grid into a complete brand system"
      title="identity-studio"
      path={["orrin-and-vale", step.id]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Colour system</span>
          <Segmented
            label="Colour system"
            options={DIRECTIONS.map((x) => ({ id: x.id, label: x.label }))}
            value={pal}
            onChange={(v) => {
              setPal(v);
              if (sim.index < COLOUR) sim.go(COLOUR);
            }}
          />
          <span className={s.tbMeta}>
            {passCount}/{P.checks.length} pairs pass AA as drawn · {P.checks.filter((c) => c.fixed >= 4.5).length}/{P.checks.length} after fixes
          </span>
        </>
      }
    >
      <div className={s.root} style={vars}>
        <ol className={s.stages} aria-label="Identity stages">
          {STEPS.map((st, k) => (
            <li key={st.id} data-state={k < i ? "done" : k === i ? "now" : "next"}>
              <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined} title={st.label}>
                <span>{String(k + 1).padStart(2, "0")}</span>
                {st.short}
                {k === i && sim.playing && <i style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ol>
        <div className={s.grid}>
          <div className={s.art} data-stage={step.id} role="region" tabIndex={0} aria-label={`Artboard: ${step.label} (scrollable)`}>
            {art}
          </div>
          <div className={s.spec} role="region" aria-label={`Specification: ${step.label}`}>
            <p className={s.eyebrow}>
              {String(i + 1).padStart(2, "0")} · {step.label}
            </p>
            {spec}
          </div>
        </div>
      </div>
      <p className={d.sr}>Orrin &amp; Vale is a fictional company invented for this demonstration. Choose a stage to look at it; the colour system applies from the colour stage onward.</p>
    </DemoFrame>
  );
}

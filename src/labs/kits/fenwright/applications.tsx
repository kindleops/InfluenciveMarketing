/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Fenwright applications, each one an SVG artefact at its real size in
 * millimetres (or pixels for social posts). Colours and type come from the
 * --fw-* custom properties of the surrounding kit, so the customiser redraws
 * them; on export the variables are replaced with literal values
 * (see exportSvg in KitBook). Every artefact carries the fictional notice.
 * Fictional brand · example by Ascervon Labs. */

import type { CSSProperties, ReactNode } from "react";
import { DrawingMarks } from "@/labs/sites/fenwright/drawing/svg";
import { BUILDINGS } from "@/labs/sites/fenwright/drawing/examples";
import { axo, elevation, plan, section } from "@/labs/sites/fenwright/drawing/views";
import { MARK, letter, widthFromAxis } from "@/labs/sites/fenwright/marks";
import { NOTICE } from "./kit";

const INK = "var(--fw-ink)";
const PAPER = "var(--fw-paper)";
const RED = "var(--fw-accent)";
const SANS = "var(--fw-sans)";
const SERIF = "var(--fw-serif)";

type TextProps = { x: number; y: number; size: number; children: ReactNode; fill?: string; weight?: number; wdth?: number; anchor?: "start" | "middle" | "end"; serif?: boolean; tracking?: number; upper?: boolean };

function T({ x, y, size, children, fill = INK, weight = 440, wdth = 86, anchor = "start", serif, tracking = 0, upper }: TextProps) {
  const style: CSSProperties = {
    fill,
    fontFamily: serif ? SERIF : SANS,
    fontSize: size,
    fontWeight: weight,
    fontVariationSettings: serif ? undefined : `"wdth" ${wdth}`,
    letterSpacing: tracking ? `${tracking}em` : undefined,
    textTransform: upper ? "uppercase" : undefined,
  };
  return (
    <text x={x} y={y} textAnchor={anchor} style={style}>
      {children}
    </text>
  );
}

/** The mark at (x, y) with a given size, in the units of the parent. */
export function MarkG({ x, y, size, ink = INK, accent = RED, pen = 2.6 }: { x: number; y: number; size: number; ink?: string; accent?: string; pen?: number }) {
  const k = size / MARK.size;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cx={MARK.circle.cx} cy={MARK.circle.cy} r={MARK.circle.r} style={{ fill: "none", stroke: ink, strokeWidth: pen }} />
      <path d={MARK.line} style={{ fill: "none", stroke: ink, strokeWidth: pen, strokeLinecap: "square" }} />
      <path d={MARK.pointer} style={{ fill: accent }} />
    </g>
  );
}

/** The lettered wordmark with its cap height `cap`, top-left at (x, y). */
export function WordG({ x, y, cap, wdth, pen, ink = INK, text = "FENWRIGHT" }: { x: number; y: number; cap: number; wdth: number; pen: number; ink?: string; text?: string }) {
  const l = letter(text, { width: widthFromAxis(wdth), pen });
  const k = cap / 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={l.d} style={{ fill: "none", stroke: ink, strokeWidth: pen, strokeLinecap: "square", strokeLinejoin: "miter", strokeMiterlimit: 2.5 }} />
    </g>
  );
}

export function wordWidth(cap: number, wdth: number, pen: number, text = "FENWRIGHT") {
  return (letter(text, { width: widthFromAxis(wdth), pen }).width * cap) / 10;
}

type AppProps = { wdth: number; pen: number; id: string };

const cropMarks = (w: number, h: number, bleed: number, slug: number) => {
  const d: string[] = [];
  const o = bleed + 1;
  const e = bleed + slug - 1;
  for (const [cx, cy, sx, sy] of [
    [0, 0, -1, -1],
    [w, 0, 1, -1],
    [0, h, -1, 1],
    [w, h, 1, 1],
  ]) {
    d.push(`M${cx + sx * o} ${cy}H${cx + sx * e}`, `M${cx} ${cy + sy * o}V${cy + sy * e}`);
  }
  return <path d={d.join("")} style={{ fill: "none", stroke: "#000", strokeWidth: 0.15 }} />;
};

/* ---------- business card, 85 x 55 mm, 3 mm bleed ---------- */

export function BusinessCard({ side, wdth, pen, id }: AppProps & { side: "front" | "back" }) {
  const W = 85;
  const H = 55;
  const B = 3;
  const SL = 9;
  const vb = `${-B - SL} ${-B - SL} ${W + 2 * (B + SL)} ${H + 2 * (B + SL)}`;
  const b = BUILDINGS["four-yards"];
  return (
    <svg viewBox={vb} role="img" aria-labelledby={`${id}-t`} data-export={id} style={{ display: "block", height: "auto", justifySelf: "stretch" }}>
      <title id={`${id}-t`}>{`Fenwright business card, ${side}: 85 by 55 mm with 3 mm bleed and crop marks. ${NOTICE}.`}</title>
      <rect x={-B - SL} y={-B - SL} width={W + 2 * (B + SL)} height={H + 2 * (B + SL)} style={{ fill: "#ffffff" }} />
      {cropMarks(W, H, B, SL)}
      {side === "front" ? (
        <g>
          <rect x={-B} y={-B} width={W + 2 * B} height={H + 2 * B} style={{ fill: PAPER }} />
          <MarkG x={5.2} y={4.4} size={11} pen={2.7} />
          <path d={`M${-B} 33.5H${W + B}`} style={{ stroke: RED, strokeWidth: 0.35, strokeDasharray: "6 1.2 1 1.2" }} />
          <path d={`M${W - 16} 33.5H${W - 8}L${W - 16} 25.5Z`} style={{ fill: RED }} />
          <WordG x={6} y={41} cap={5.4} wdth={wdth} pen={pen} />
          <T x={W - 6} y={46.4} size={2.3} anchor="end" weight={520} wdth={80} tracking={0.08} upper>
            Architects
          </T>
        </g>
      ) : (
        <g>
          <rect x={-B} y={-B} width={W + 2 * B} height={H + 2 * B} style={{ fill: INK }} />
          <DrawingMarks view={elevation(b, { annotate: false })} id={`${id}-el`} x={-4} y={34} width={W + 8} height={22} palette={{ ink: PAPER, paper: INK, accent: RED, concrete: "var(--fw-graphite)", tone: INK, glass: INK, font: SANS }} />
          <T x={6} y={10.5} size={3.6} fill={PAPER} weight={600} wdth={78}>
            Project architect
          </T>
          <T x={6} y={15.4} size={2.7} fill={PAPER} wdth={86}>
            studio@fenwright.example
          </T>
          <T x={6} y={19.6} size={2.7} fill={PAPER} wdth={86}>
            Studio address, by appointment
          </T>
          <MarkG x={W - 15} y={4} size={10} ink={PAPER} accent={RED} pen={2.7} />
          <T x={6} y={29.5} size={1.7} fill={PAPER} wdth={82}>
            {NOTICE}
          </T>
        </g>
      )}
      <T x={-B - SL + 1} y={H + B + SL - 2.4} size={1.9} fill="#000000" wdth={82}>
        {`Fenwright · business card, ${side} · 85 × 55 mm, 3 mm bleed · ${NOTICE}`}
      </T>
    </svg>
  );
}

/* ---------- letterhead, A4 ---------- */

const LETTER = [
  "Thank you for showing us the shed on Tuesday. We have measured it, and",
  "the survey drawings are enclosed: four sheets at 1:50, with the existing",
  "structure drawn in black.",
  "",
  "The building is in better condition than either of us expected. The roof",
  "timbers are sound apart from two rafters at the north end, and the brick",
  "needs repointing rather than rebuilding. We think the gallery can stand",
  "on its own columns, which would leave the old walls untouched.",
  "",
  "We suggest a meeting on site to walk through the options before we draw",
  "anything new. Any morning in the next fortnight would suit us.",
];

export function Letterhead({ wdth, pen, id }: AppProps) {
  const W = 210;
  const H = 297;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t`} data-export={id} style={{ display: "block", height: "auto", justifySelf: "stretch" }}>
      <title id={`${id}-t`}>{`Fenwright letterhead, A4, with an example letter. ${NOTICE}.`}</title>
      <rect width={W} height={H} style={{ fill: PAPER }} />
      <MarkG x={20} y={17} size={13} />
      <WordG x={37} y={21} cap={4.4} wdth={wdth} pen={pen} />
      <g style={{ fill: "none", stroke: INK, strokeWidth: 0.25 }}>
        <rect x={120} y={16} width={70} height={26} />
        <path d="M120 24.7H190M120 33.3H190M146 16V42" />
      </g>
      {[
        ["Date", "2 December 2026"],
        ["Our ref", "FW-02 / L-014"],
        ["Project", "The Weighhouse"],
      ].map(([k, v], i) => (
        <g key={k}>
          <T x={122} y={21.6 + i * 8.65} size={2.2} fill="var(--fw-graphite)" wdth={80} tracking={0.06} upper>
            {k}
          </T>
          <T x={148} y={21.8 + i * 8.65} size={2.9} weight={520} wdth={84}>
            {v}
          </T>
        </g>
      ))}
      <path d="M0 99H5M0 198H5" style={{ stroke: RED, strokeWidth: 0.35 }} />
      <T x={20} y={66} size={3.6} wdth={88}>
        Dear Members of the Cooperative,
      </T>
      {LETTER.map((l, i) => (
        <T key={i} x={20} y={76 + i * 5.6} size={3.6} wdth={88}>
          {l}
        </T>
      ))}
      <T x={20} y={150} size={3.6} wdth={88}>
        With best wishes,
      </T>
      <T x={20} y={168} size={3.6} weight={600} wdth={84}>
        Project architect, Fenwright
      </T>
      <path d="M20 270H190" style={{ stroke: INK, strokeWidth: 0.25 }} />
      <T x={20} y={276} size={2.5} weight={560} wdth={82}>
        Fenwright · Architects
      </T>
      <T x={20} y={280.4} size={2.5} wdth={84}>
        studio@fenwright.example
      </T>
      <T x={190} y={276} size={2.5} anchor="end" wdth={84} fill="var(--fw-graphite)">
        {NOTICE}
      </T>
      <T x={190} y={280.4} size={2.5} anchor="end" wdth={84} fill="var(--fw-graphite)">
        Example letter: no real client, project or person.
      </T>
    </svg>
  );
}

/* ---------- drawing sheet with title block, A3 landscape ---------- */

export function TitleBlockSheet({ wdth, pen, id }: AppProps) {
  const W = 420;
  const H = 297;
  const m = 10;
  const tbX = 322;
  const b = BUILDINGS["the-weighhouse"];
  const rows: [string, string, number][] = [
    ["Project", "The Weighhouse", 4.4],
    ["Drawing", "Section A–A", 4.4],
  ];
  const zoneW = (W - 2 * m) / 8;
  const zoneH = (H - 2 * m) / 6;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t`} data-export={id} style={{ display: "block", height: "auto", justifySelf: "stretch" }}>
      <title id={`${id}-t`}>{`Fenwright drawing sheet, A3 landscape: section A–A of The Weighhouse with the practice title block, revision table and grid zones. ${NOTICE}.`}</title>
      <rect width={W} height={H} style={{ fill: PAPER }} />
      <rect x={m} y={m} width={W - 2 * m} height={H - 2 * m} style={{ fill: "none", stroke: INK, strokeWidth: 0.7 }} />
      <rect x={m + 5} y={m + 5} width={W - 2 * m - 10} height={H - 2 * m - 10} style={{ fill: "none", stroke: INK, strokeWidth: 0.25 }} />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={`c${i}`}>
          {i > 0 ? <path d={`M${m + i * zoneW} ${m}v5M${m + i * zoneW} ${H - m}v-5`} style={{ stroke: INK, strokeWidth: 0.25 }} /> : null}
          <T x={m + i * zoneW + zoneW / 2} y={m + 3.7} size={2.6} anchor="middle" wdth={80}>
            {i + 1}
          </T>
          <T x={m + i * zoneW + zoneW / 2} y={H - m - 1.3} size={2.6} anchor="middle" wdth={80}>
            {i + 1}
          </T>
        </g>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={`r${i}`}>
          {i > 0 ? <path d={`M${m} ${m + i * zoneH}h5M${W - m} ${m + i * zoneH}h-5`} style={{ stroke: INK, strokeWidth: 0.25 }} /> : null}
          <T x={m + 2.5} y={m + i * zoneH + zoneH / 2 + 1} size={2.6} anchor="middle" wdth={80}>
            {String.fromCharCode(65 + i)}
          </T>
          <T x={W - m - 2.5} y={m + i * zoneH + zoneH / 2 + 1} size={2.6} anchor="middle" wdth={80}>
            {String.fromCharCode(65 + i)}
          </T>
        </g>
      ))}
      <DrawingMarks view={section(b)} id={`${id}-sec`} x={m + 14} y={m + 16} width={tbX - m - 28} height={H - 2 * m - 32} />
      <T x={m + 14} y={H - m - 12} size={3} weight={600} wdth={80}>
        Section A–A
      </T>
      <T x={m + 14} y={H - m - 7.6} size={2.4} wdth={84} fill="var(--fw-graphite)">
        1:200 at A3 · existing in black, new work in red
      </T>
      {/* the title block */}
      <g style={{ fill: "none", stroke: INK, strokeWidth: 0.25 }}>
        <path d={`M${tbX} ${m + 5}V${H - m - 5}`} style={{ strokeWidth: 0.5 }} />
        <path d={`M${tbX} 60H${W - m - 5}M${tbX} 118H${W - m - 5}M${tbX} 150H${W - m - 5}M${tbX} 168H${W - m - 5}M${tbX} 186H${W - m - 5}M${tbX} 214H${W - m - 5}M${tbX} 232H${W - m - 5}M${tbX} 256H${W - m - 5}`} />
        <path d={`M${(tbX + W - m - 5) / 2} 214V256`} />
        <path d={`M${tbX} 126H${W - m - 5}M${tbX + 10} 118V150M${tbX + 28} 118V150`} />
      </g>
      <MarkG x={tbX + 6} y={22} size={14} />
      <WordG x={tbX + 24} y={26.6} cap={4.2} wdth={wdth} pen={pen} />
      <T x={tbX + 24} y={36.4} size={2.3} wdth={80} tracking={0.08} upper fill="var(--fw-graphite)">
        Architects
      </T>
      <T x={tbX + 6} y={50} size={2.2} wdth={84} fill="var(--fw-graphite)">
        studio@fenwright.example
      </T>
      <T x={tbX + 6} y={67} size={2.2} wdth={80} tracking={0.06} upper fill="var(--fw-graphite)">
        General notes
      </T>
      {[
        "1. Do not scale from this drawing.",
        "2. All dimensions to be checked on site",
        "   before work starts.",
        "3. Existing fabric in black, new work",
        "   in red.",
        "4. Read with the structural engineer's",
        "   drawings and the specification.",
      ].map((l, i) => (
        <T key={i} x={tbX + 6} y={73 + i * 4.6} size={2.5} wdth={84}>
          {l}
        </T>
      ))}
      <T x={tbX + 2.5} y={123.4} size={2} wdth={80} upper tracking={0.06} fill="var(--fw-graphite)">
        Rev
      </T>
      <T x={tbX + 12} y={123.4} size={2} wdth={80} upper tracking={0.06} fill="var(--fw-graphite)">
        Date
      </T>
      <T x={tbX + 30} y={123.4} size={2} wdth={80} upper tracking={0.06} fill="var(--fw-graphite)">
        Description
      </T>
      {[
        ["A", "02.11.26", "First issue for comment", INK],
        ["B", "16.11.26", "Gallery stair moved north", RED],
      ].map(([r, d, t, c], i) => (
        <g key={r}>
          <T x={tbX + 3} y={133 + i * 9} size={2.6} weight={600} fill={c}>
            {r}
          </T>
          <T x={tbX + 12} y={133 + i * 9} size={2.5} wdth={84}>
            {d}
          </T>
          <T x={tbX + 30} y={133 + i * 9} size={2.5} wdth={84} fill={c}>
            {t}
          </T>
        </g>
      ))}
      {rows.map(([k, v, s], i) => (
        <g key={k}>
          <T x={tbX + 6} y={155 + i * 18} size={2} wdth={80} upper tracking={0.06} fill="var(--fw-graphite)">
            {k}
          </T>
          <T x={tbX + 6} y={162.5 + i * 18} size={s} weight={600} wdth={wdth}>
            {v}
          </T>
        </g>
      ))}
      <T x={tbX + 6} y={191} size={2} wdth={80} upper tracking={0.06} fill="var(--fw-graphite)">
        Client
      </T>
      <T x={tbX + 6} y={197} size={2.6} wdth={84}>
        A cooperative of furniture makers
      </T>
      <T x={tbX + 6} y={201.6} size={2.6} wdth={84}>
        (fictional)
      </T>
      {[
        ["Scale", "1:200 at A3", tbX + 6, 219],
        ["Date", "Nov 2026", (tbX + W - m - 5) / 2 + 4, 219],
        ["Drawn", "Project architect", tbX + 6, 237],
        ["Checked", "Technologist", (tbX + W - m - 5) / 2 + 4, 237],
      ].map(([k, v, x, y]) => (
        <g key={k as string}>
          <T x={x as number} y={y as number} size={2} wdth={80} upper tracking={0.06} fill="var(--fw-graphite)">
            {k}
          </T>
          <T x={x as number} y={(y as number) + 6.6} size={2.7} weight={520} wdth={84}>
            {v}
          </T>
        </g>
      ))}
      <T x={tbX + 6} y={262} size={2} wdth={80} upper tracking={0.06} fill="var(--fw-graphite)">
        Drawing no. / Rev
      </T>
      <T x={tbX + 6} y={272} size={7} weight={620} wdth={72}>
        FW-02-01
      </T>
      <T x={W - m - 10} y={272} size={7} weight={620} wdth={72} anchor="end" fill={RED}>
        B
      </T>
      <T x={tbX + 6} y={279} size={2.2} wdth={84} fill="var(--fw-graphite)">
        {NOTICE}
      </T>
    </svg>
  );
}

/* ---------- site hoarding panel, 2440 x 1220 mm ---------- */

export function Hoarding({ wdth, pen, id }: AppProps) {
  const W = 2440;
  const H = 1220;
  const b = BUILDINGS["long-room"];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t`} data-export={id} style={{ display: "block", height: "auto", justifySelf: "stretch" }}>
      <title id={`${id}-t`}>{`Fenwright site hoarding panel, 2440 by 1220 mm, for Long Room: an axonometric of the building and the words "A reading room is being built here". ${NOTICE}.`}</title>
      <rect width={W} height={H} style={{ fill: PAPER }} />
      <DrawingMarks view={axo(b, { gap: 0, ground: true })} id={`${id}-axo`} x={60} y={120} width={1360} height={860} />
      <T x={80} y={110} size={34} weight={560} wdth={80} tracking={0.06} upper fill="var(--fw-graphite)">
        Long Room · a new library for the school
      </T>
      <T x={1500} y={300} size={128} weight={wdth > 80 ? 500 : 540} wdth={wdth}>
        A reading room
      </T>
      <T x={1500} y={430} size={128} weight={wdth > 80 ? 500 : 540} wdth={wdth}>
        is being built
      </T>
      <T x={1500} y={560} size={128} weight={wdth > 80 ? 500 : 540} wdth={wdth}>
        here.
      </T>
      <path d="M1500 640H2360" style={{ stroke: RED, strokeWidth: 4 }} />
      {[
        ["Building", "Eight bays of timber, one long table"],
        ["Site hours", "Monday to Friday, 8 am to 6 pm"],
        ["Questions", "studio@fenwright.example"],
      ].map(([k, v], i) => (
        <g key={k}>
          <T x={1500} y={710 + i * 78} size={26} weight={560} wdth={80} tracking={0.06} upper fill="var(--fw-graphite)">
            {k}
          </T>
          <T x={1500} y={746 + i * 78} size={34} wdth={86}>
            {v}
          </T>
        </g>
      ))}
      <rect x={0} y={1040} width={W} height={180} style={{ fill: INK }} />
      <MarkG x={80} y={1070} size={120} ink={PAPER} pen={2.6} />
      <WordG x={230} y={1104} cap={52} wdth={wdth} pen={pen} ink={PAPER} />
      <T x={W - 80} y={1124} size={30} anchor="end" fill={PAPER} wdth={84}>
        Architects for the school (fictional) · {NOTICE}
      </T>
    </svg>
  );
}

/* ---------- social posts ---------- */

export function SocialSquare({ wdth, pen, id }: AppProps) {
  const b = BUILDINGS["four-yards"];
  return (
    <svg viewBox="0 0 1080 1080" role="img" aria-labelledby={`${id}-t`} data-export={id} style={{ display: "block", height: "auto", justifySelf: "stretch" }}>
      <title id={`${id}-t`}>{`Fenwright social post, square: the ground floor plan of Four Yards. ${NOTICE}.`}</title>
      <rect width="1080" height="1080" style={{ fill: PAPER }} />
      <T x={64} y={96} size={30} weight={560} wdth={80} tracking={0.06} upper fill="var(--fw-graphite)">
        Plate 02 · Four Yards · ground floor
      </T>
      <DrawingMarks view={plan(b, 0)} id={`${id}-plan`} x={40} y={130} width={1000} height={760} />
      <path d="M64 930H1016" style={{ stroke: INK, strokeWidth: 2 }} />
      <MarkG x={64} y={954} size={64} />
      <WordG x={146} y={972} cap={26} wdth={wdth} pen={pen} />
      <T x={1016} y={996} size={24} anchor="end" wdth={84} fill="var(--fw-graphite)">
        {NOTICE}
      </T>
    </svg>
  );
}

export function SocialPortrait({ wdth, pen, id }: AppProps) {
  return (
    <svg viewBox="0 0 1080 1350" role="img" aria-labelledby={`${id}-t`} data-export={id} style={{ display: "block", height: "auto", justifySelf: "stretch" }}>
      <title id={`${id}-t`}>{`Fenwright social post, portrait: a line from the journal essay "The red line". ${NOTICE}.`}</title>
      <rect width="1080" height="1350" style={{ fill: INK }} />
      <T x={72} y={120} size={30} weight={560} wdth={80} tracking={0.06} upper fill="var(--fw-concrete)">
        Journal · The red line
      </T>
      {["The red line is", "also a kind of", "promise. It says:", "this is all we", "intend to change."].map((l, i) => (
        <T key={i} x={72} y={330 + i * 112} size={104} serif weight={380} fill={PAPER}>
          {l}
        </T>
      ))}
      <path d="M72 960H1008" style={{ stroke: RED, strokeWidth: 3 }} />
      <path d="M1008 957L1008 925L976 957Z" style={{ fill: RED }} />
      <MarkG x={72} y={1170} size={84} ink={PAPER} />
      <WordG x={178} y={1196} cap={32} wdth={wdth} pen={pen} ink={PAPER} />
      <T x={1008} y={1290} size={24} anchor="end" fill="var(--fw-concrete)" wdth={84}>
        {NOTICE}
      </T>
    </svg>
  );
}

export const APPLICATION_FILES: { id: string; file: string; title: string }[] = [
  { id: "app-card-front", file: "applications/business-card-front.svg", title: "Business card, front" },
  { id: "app-card-back", file: "applications/business-card-back.svg", title: "Business card, back" },
  { id: "app-letterhead", file: "applications/letterhead-a4.svg", title: "Letterhead, A4" },
  { id: "app-title-block", file: "applications/drawing-sheet-a3.svg", title: "Drawing sheet with title block, A3" },
  { id: "app-hoarding", file: "applications/site-hoarding.svg", title: "Site hoarding, 2440 × 1220 mm" },
  { id: "app-social-square", file: "applications/social-square.svg", title: "Social post, square" },
  { id: "app-social-portrait", file: "applications/social-portrait.svg", title: "Social post, portrait" },
];

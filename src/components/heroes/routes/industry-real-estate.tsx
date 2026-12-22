import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./industry-real-estate.module.css";

/*
 * Real estate: the plat is the page. A cyanotype survey of Fernhill, a
 * fictional town, fills the first screen. Flagged parcels carry their
 * public-record signals; the headline, the call to action and a glimpse of
 * the acquisition pipeline sit in the drawing's title block, the way a
 * surveyor signs a sheet. Server-rendered; the only motion is a slow survey
 * sweep and the selected parcel's boundary being walked.
 */

const VW = 1600;
const VH = 1000;
const PX = 172;
const PY = 132;
const ST = 24;
const COLS = 10;
const ROWS = 8;
const hash = (n: number) => (((n * 9301 + 49297) % 233280) + 233280) % 233280 / 233280;
const bx = (c: number) => -60 + c * PX + ST / 2;
const by = (r: number) => -50 + r * PY + ST / 2;
const BW = PX - ST;
const BH = PY - ST;

const PARK = new Set(["1-1", "2-1"]);
const SCHOOL = new Set(["7-6"]);

/** Every block's lot lines and house footprints, folded into two paths. */
function town() {
  let lots = "";
  let homes = "";
  let blocks = "";
  for (let c = 0; c < COLS; c++)
    for (let r = 0; r < ROWS; r++) {
      const x = bx(c);
      const y = by(r);
      blocks += `M${x} ${y}h${BW}v${BH}h${-BW}Z`;
      const key = `${c}-${r}`;
      if (PARK.has(key) || SCHOOL.has(key)) continue;
      const n = 3 + Math.floor(hash(c * 31 + r * 17) * 4);
      const w = BW / n;
      const h = BH / 2;
      lots += `M${x} ${y + h}h${BW}`;
      for (let i = 1; i < n; i++) lots += `M${(x + i * w).toFixed(1)} ${y}v${BH}`;
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < n; i++) {
          const k = hash(c * 7 + r * 13 + row * 5 + i * 3);
          const hw = w * (0.42 + k * 0.22);
          const hh = h * (0.36 + ((k * 10) % 1) * 0.16);
          const hx = x + i * w + (w - hw) / 2;
          const hy = row === 0 ? y + 7 : y + BH - hh - 7;
          homes += `M${hx.toFixed(1)} ${hy.toFixed(1)}h${hw.toFixed(1)}v${hh.toFixed(1)}h${(-hw).toFixed(1)}Z`;
        }
    }
  return { lots, homes, blocks };
}
const TOWN = town();

/* Terrain under the town, and a watch list shaded by signal strength. */
const CONTOURS = Array.from({ length: 9 }, (_, i) => {
  const y = 80 + i * 118;
  const a = 40 + hash(i * 3) * 50;
  return `M-20 ${y} C 300 ${y - a}, 520 ${y + a}, 820 ${y - a * 0.4} S 1300 ${y + a * 0.8}, 1640 ${y - a * 0.3}`;
});
const HEAT = Array.from({ length: 46 }, (_, i) => {
  const c = Math.floor(hash(i * 11 + 3) * COLS);
  const r = Math.floor(hash(i * 5 + 9) * ROWS);
  return { at: lot(c, r, i % 2, Math.floor(hash(i * 7) * 3)), a: 0.05 + hash(i * 13) * 0.14 };
}).filter((h, i) => !PARK.has(`${Math.floor(hash(i * 11 + 3) * COLS)}-${Math.floor(hash(i * 5 + 9) * ROWS)}`) && h.at.w > 0);
const ROAD = "M300 1060 C 640 820, 960 700, 1240 560 S 1520 380, 1660 300";

function lot(c: number, r: number, row: number, i: number) {
  const n = 3 + Math.floor(hash(c * 31 + r * 17) * 4);
  const w = BW / n;
  return { x: bx(c) + i * w, y: by(r) + row * (BH / 2), w, h: BH / 2 };
}

/* Flagged parcels: four public-record signals each (points out of 25). */
type Flag = { id: string; at: ReturnType<typeof lot>; sig: [number, number, number, number] };
const SEL = lot(6, 3, 0, 1);
const FLAGS: Flag[] = [
  { id: "sel", at: SEL, sig: [18, 20, 8, 22] },
  { id: "b", at: lot(5, 1, 1, 2), sig: [12, 0, 18, 6] },
  { id: "c", at: lot(8, 2, 0, 0), sig: [20, 8, 0, 14] },
  { id: "d", at: lot(7, 4, 1, 2), sig: [6, 22, 10, 0] },
  { id: "e", at: lot(5, 5, 0, 1), sig: [14, 4, 16, 9] },
  { id: "f", at: lot(4, 2, 1, 0), sig: [9, 12, 0, 20] },
];
const mid = (l: { x: number; y: number; w: number; h: number }) => ({ x: l.x + l.w / 2, y: l.y + l.h / 2 });

function arc(cx: number, cy: number, r: number, q: number) {
  const a0 = ((-90 + q * 90 + 14) * Math.PI) / 180;
  const a1 = ((-90 + (q + 1) * 90 - 14) * Math.PI) / 180;
  const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`;
}

const STREETS: { name: string; x: number; y: number; rot?: boolean }[] = [
  { name: "Linden Ave", x: 1180, y: -50 + 3 * PY + 4 },
  { name: "Alder St", x: 860, y: -50 + 5 * PY + 4 },
  { name: "Quarry Rd", x: 1290, y: -50 + 6 * PY + 4 },
  { name: "Wren St", x: -60 + 6 * PX - 4, y: 250, rot: true },
  { name: "Hollow Rd", x: -60 + 8 * PX - 4, y: 620, rot: true },
  { name: "Birch Ln", x: -60 + 5 * PX - 4, y: 120, rot: true },
];

const SIGNALS: [string, string, number][] = [
  ["Ownership", "18 yrs", 18],
  ["Tax status", "2 past due", 20],
  ["Permits", "none since 2011", 8],
  ["Listing", "lapsed, 96 days", 22],
];

const PIPE: [string, number][] = [
  ["Researched", 14],
  ["Approval", 3],
  ["Contacted", 9],
  ["Conversation", 4],
  ["Appointment", 2],
  ["Offer", 1],
  ["Contract", 1],
];

function Plat() {
  const c = mid(SEL);
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className={s.plat} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="re-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" className={s.gridLine} />
        </pattern>
        <linearGradient id="re-sweep" x1="0" x2="1">
          <stop offset="0" stopColor="#9fc0ff" stopOpacity="0" />
          <stop offset="1" stopColor="#9fc0ff" stopOpacity="0.09" />
        </linearGradient>
      </defs>
      <rect width={VW} height={VH} fill="url(#re-grid)" />
      {CONTOURS.map((d, i) => (
        <path key={i} d={d} className={s.terrain} />
      ))}
      <path d={TOWN.blocks} className={s.blk} />
      {HEAT.map((h, i) => (
        <rect key={i} x={h.at.x} y={h.at.y} width={h.at.w} height={h.at.h} className={s.heat} style={{ opacity: h.a }} />
      ))}
      <path d={TOWN.lots} className={s.lots} />
      <path d={TOWN.homes} className={s.homes} />
      {/* Old Mill Road cuts across the grid. */}
      <path id="re-road" d={ROAD} className={s.roadEdge} />
      <path d={ROAD} className={s.road} />
      <path d={ROAD} className={s.roadMid} />
      <text className={s.street} dy={-22}>
        <textPath href="#re-road" startOffset="42%">
          Old Mill Road
        </textPath>
      </text>
      {/* Fern Creek park: contours and a pond. */}
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={272} cy={136} rx={130 - i * 24} ry={44 - i * 8} className={s.contour} transform={`rotate(-6 272 136)`} />
      ))}
      <text x={300} y={104} className={s.place}>
        Fern Creek Park
      </text>
      <rect x={bx(7) + 10} y={by(6) + 10} width={BW - 20} height={BH - 20} className={s.school} />
      <text x={bx(7) + 22} y={by(6) + 60} className={s.place}>
        Fernhill School
      </text>
      {/* The railway along the north edge. */}
      <path d="M560 -4 C 760 28, 1060 20, 1604 -8" className={s.rail} />
      {STREETS.map((st) => (
        <text key={st.name} x={st.x} y={st.y} className={s.street} transform={st.rot ? `rotate(90 ${st.x} ${st.y})` : undefined}>
          {st.name}
        </text>
      ))}
      {/* Survey crosshair on the selected parcel, edge to edge. */}
      <path d={`M${c.x} 0V${VH}M0 ${c.y}H${VW}`} className={s.cross} />
      {FLAGS.map((f) => {
        const p = mid(f.at);
        return (
          <g key={f.id} className={s.flag} data-sel={f.id === "sel" ? "" : undefined}>
            <rect x={f.at.x} y={f.at.y} width={f.at.w} height={f.at.h} className={s.parcel} />
            {f.sig.map((pts, q) => (
              <path key={q} d={arc(p.x, p.y, f.id === "sel" ? 15 : 11, q)} style={{ strokeWidth: pts ? 1.6 + (pts / 25) * 3 : 1 }} data-zero={pts ? undefined : ""} />
            ))}
            <circle cx={p.x} cy={p.y} r={2.8} className={s.core} />
          </g>
        );
      })}
      <path d={`M${SEL.x + SEL.w + 4} ${c.y}H${SEL.x + SEL.w + 70}`} className={s.leader} />
      <g className={s.sweep}>
        <rect x={-90} y={0} width={90} height={VH} fill="url(#re-sweep)" />
        <path d={`M0 0V${VH}`} className={s.sweepLine} />
      </g>
      {/* Sheet edge ticks: a survey grid reference every 200 ft. */}
      {Array.from({ length: 9 }, (_, i) => (
        <text key={i} x={i * 200 + 6} y={VH - 10} className={s.tick}>
          E{String(400 + i * 200).padStart(4, "0")}
        </text>
      ))}
    </svg>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const c = mid(SEL);
  return (
    <section aria-labelledby="page-title" className={s.root} style={HERO_SERIFS} data-pause-offscreen="">
      <div className={s.map}>
        <div className={s.sheet}>
          <Plat />
          <div className={s.record} style={{ left: `${((SEL.x + SEL.w + 74) / VW) * 100}%`, top: `${(c.y / VH) * 100}%` } as CSSProperties} role="img" aria-label="Example parcel record: 214 Linden Avenue, scored 68 out of 100 from four public-record signals.">
            <p className={s.recordHead}>
              <span>214 Linden Ave</span>
              <span>APN 07-118-022</span>
            </p>
            <ul>
              {SIGNALS.map(([k, v, pts]) => (
                <li key={k}>
                  <span>{k}</span>
                  <b>{v}</b>
                  <em>+{pts}</em>
                </li>
              ))}
            </ul>
            <p className={s.recordFoot}>
              Score <b>68</b>/100 · 5 sources → 1 record
            </p>
          </div>
        </div>
      </div>

      <div className={s.frame}>
        <div className={s.block}>
          <div className={s.rowTop}>
            <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
            <span className={s.sheetNo}>Plat RE-01 · Fernhill, an example town</span>
          </div>
          <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
            <span>{data.title[0]}</span> <em>{data.title[1]}</em>
          </h1>
          <div className={s.rowLead}>
            <p className={s.lead}>{data.lead}</p>
            <div className={s.ctas}>
              <Button href={data.primary.href} arrow size="lg">
                {data.primary.label}
              </Button>
              {data.secondary && (
                <Button href={data.secondary.href} variant="secondary">
                  {data.secondary.label}
                </Button>
              )}
            </div>
          </div>
          <div className={s.pipe} role="img" aria-label="Example acquisition pipeline: 14 researched, 3 awaiting approval, 9 contacted, 4 in conversation, 2 appointments, 1 offer, 1 under contract. 214 Linden is awaiting a person's approval.">
            {PIPE.map(([name, n], i) => (
              <span key={name} data-here={i === 1 ? "" : undefined} style={{ "--n": n } as CSSProperties}>
                <b>{n}</b>
                <i>{name}</i>
              </span>
            ))}
          </div>
          <div className={s.rowFoot} aria-hidden="true">
            <span className={s.scale}>
              <i />
              200 ft
            </span>
            <span className={s.north}>
              <svg viewBox="0 0 12 16" focusable="false">
                <path d="M6 0 11 16 6 12 1 16Z" />
              </svg>
              N
            </span>
            <span>Signals · ownership, tax, permits, listing</span>
            <span>Example data</span>
          </div>
        </div>
      </div>
    </section>
  );
}

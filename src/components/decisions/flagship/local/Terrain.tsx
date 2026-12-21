import { DISTRICTS } from "./data";
import { COAST, RIVER, VIEW, smooth } from "./geo";
import { rng, type Pt } from "./model";

/*
 * The invented town, drawn as a daylight map: limestone land, a street
 * fabric that turns with each district, a downtown of small buildings with
 * their shadows, hills with contour lines, a park, Mill River and the bay
 * with its depth lines. Rendered once on the server as one SVG (decorative:
 * every name on it is also in the instrument's text) and laid on the
 * instrument's tilted ground plane. Patterns keep it light.
 */

const C = {
  land: "#e5e0d3",
  street: "#f7f5ef",
  block: "#dcd5c6",
  blockLow: "#e0dacd",
  house: "#d3cbba",
  bldg: "#cfc6b3",
  park: "#c9d3bb",
  parkEdge: "#b8c4a7",
  water: "#a7bec1",
  deep: "#8eaab0",
  shore: "#c9d8d6",
  art: "#fbf4e2",
  artCase: "#d6c49c",
  hwy: "#f1dcaa",
  hwyCase: "#c3a46b",
  ink: "#6a665c",
};

const pts = (a: Pt[]) => a.map((p) => `${p.x},${p.y}`).join(" ");

/** An irregular closed loop around a centre: a contour line or a park edge. */
function loop(c: Pt, r: number, seed: number, wobble = 0.16, squash = 0.72) {
  const rand = rng(seed);
  const ph = [rand() * 6.28, rand() * 6.28, rand() * 6.28];
  const out: Pt[] = [];
  for (let i = 0; i < 18; i++) {
    const t = (i / 18) * Math.PI * 2;
    const k = 1 + wobble * (Math.sin(2 * t + ph[0]) * 0.6 + Math.sin(3 * t + ph[1]) * 0.3 + Math.sin(5 * t + ph[2]) * 0.1);
    out.push({ x: c.x + Math.cos(t) * r * k, y: c.y + Math.sin(t) * r * k * squash });
  }
  return smooth(out, true);
}

/** Shift a polyline by a fixed offset. */
const shift = (a: Pt[], dx: number, dy: number) => a.map((p) => ({ x: p.x + dx, y: p.y + dy }));

const ZONES = {
  /* North of the river, east of the hills: Northgate's grid, turned a little. */
  north: [
    { x: 300, y: -1200 },
    { x: 1880, y: -1200 },
    { x: 1820, y: -900 },
    { x: 1760, y: -560 },
    { x: 1640, y: 20 },
    { x: 1400, y: 330 },
    { x: 1180, y: 640 },
    { x: 975, y: 465 },
    { x: 700, y: 430 },
    { x: 450, y: 320 },
    { x: 330, y: 270 },
  ],
  /* Harbor Row: the old waterfront grid, square to the shore. */
  harbor: [
    { x: 1010, y: 120 },
    { x: 1330, y: -20 },
    { x: 1560, y: 140 },
    { x: 1400, y: 330 },
    { x: 1300, y: 470 },
    { x: 1180, y: 640 },
    { x: 1060, y: 540 },
    { x: 990, y: 420 },
  ],
  /* Larkfield: plain blocks around the main street. */
  lark: [
    { x: 400, y: 360 },
    { x: 560, y: 410 },
    { x: 700, y: 445 },
    { x: 720, y: 660 },
    { x: 650, y: 800 },
    { x: 470, y: 800 },
    { x: 380, y: 650 },
  ],
  /* Old Mill: downtown, small blocks and buildings. */
  mill: [
    { x: 720, y: 450 },
    { x: 840, y: 425 },
    { x: 975, y: 480 },
    { x: 1080, y: 570 },
    { x: 1165, y: 650 },
    { x: 1130, y: 760 },
    { x: 960, y: 760 },
    { x: 800, y: 720 },
    { x: 720, y: 640 },
  ],
  /* The hills west of Northgate: curving streets, no grid. */
  hills: [
    { x: -1100, y: -1200 },
    { x: 300, y: -1200 },
    { x: 330, y: -560 },
    { x: 380, y: 280 },
    { x: 320, y: 270 },
    { x: 190, y: 300 },
    { x: 40, y: 270 },
    { x: -160, y: 210 },
    { x: -420, y: 230 },
    { x: -700, y: 180 },
    { x: -1100, y: 120 },
  ],
  /* Salt marsh behind the southern shore. */
  marsh: [
    { x: 640, y: 1080 },
    { x: 900, y: 1010 },
    { x: 1085, y: 1020 },
    { x: 1060, y: 1160 },
    { x: 980, y: 1560 },
    { x: 640, y: 1560 },
  ],
};

const PARK = loop({ x: 830, y: 262 }, 132, 7, 0.12, 0.62);
const POND = loop({ x: 860, y: 268 }, 36, 3, 0.2, 0.6);

/* Arterials and the bypass: smooth lines across the town. */
const ROADS = {
  mill: [{ x: -1100, y: 610 }, { x: -700, y: 600 }, { x: -200, y: 575 }, { x: 250, y: 560 }, { x: 620, y: 535 }, { x: 900, y: 540 }, { x: 1120, y: 600 }, { x: 1200, y: 600 }],
  lark: [{ x: 620, y: -1200 }, { x: 610, y: -900 }, { x: 600, y: -560 }, { x: 590, y: 0 }, { x: 575, y: 240 }, { x: 585, y: 420 }, { x: 600, y: 700 }, { x: 560, y: 1000 }, { x: 520, y: 1540 }],
  harbor: [{ x: 780, y: -1200 }, { x: 820, y: -900 }, { x: 880, y: -560 }, { x: 980, y: -100 }, { x: 1100, y: 180 }, { x: 1250, y: 380 }, { x: 1320, y: 450 }],
  ashby: [{ x: -100, y: 1540 }, { x: 150, y: 1150 }, { x: 380, y: 880 }, { x: 600, y: 700 }],
  tide: [{ x: 960, y: 1540 }, { x: 1010, y: 1150 }, { x: 1030, y: 900 }, { x: 1070, y: 760 }, { x: 1110, y: 680 }],
  north: [{ x: 330, y: 270 }, { x: 600, y: 120 }, { x: 900, y: 80 }, { x: 1250, y: 130 }, { x: 1500, y: 160 }],
  bypass: [{ x: -1100, y: 1000 }, { x: -700, y: 960 }, { x: -200, y: 930 }, { x: 200, y: 1000 }, { x: 560, y: 1090 }, { x: 820, y: 1200 }, { x: 960, y: 1540 }],
  west: [{ x: -100, y: 1540 }, { x: -60, y: 900 }, { x: 40, y: 600 }, { x: 120, y: 300 }, { x: 60, y: -100 }, { x: 160, y: -560 }, { x: 120, y: -900 }, { x: 150, y: -1200 }],
};

/* Small parks and squares. */
const SQUARES = [
  { x: 470, y: 590, w: 70, h: 52 },
  { x: 930, y: 640, w: 46, h: 40 },
  { x: 1190, y: 260, w: 60, h: 44 },
  { x: 250, y: 760, w: 90, h: 60 },
  { x: 700, y: 900, w: 80, h: 56 },
  { x: 380, y: 40, w: 70, h: 50 },
];

/*
 * Buildings as prisms, drawn flat for the instrument's fixed camera: the
 * roof is offset toward the far side of the map (a height h shows as about
 * h x tan(tilt) of ground), the south and west walls fill the gap, and the
 * low sun from the south-east casts each shadow to the north-west.
 */
function buildings() {
  const rand = rng(41);
  const up = { x: 0.156, y: -0.988 };
  const lean = 1.5;
  const sun = { x: -0.62, y: -0.42 };
  const sites: { c: Pt; r: number; n: number; hMin: number; hMax: number; big?: boolean }[] = [
    { c: { x: 900, y: 600 }, r: 150, n: 54, hMin: 10, hMax: 46 },
    { c: { x: 1180, y: 420 }, r: 120, n: 26, hMin: 6, hMax: 18, big: true },
    { c: { x: 600, y: 600 }, r: 90, n: 16, hMin: 6, hMax: 16 },
  ];
  const out: { y: number; shadow: string; west: string; south: string; roof: string }[] = [];
  const f = (p: Pt) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  for (const site of sites) {
    const cells = new Set<string>();
    let tries = 0;
    while (cells.size < site.n && tries++ < 400) {
      const gx = Math.round((rand() - 0.5) * 2 * (site.r / 40));
      const gy = Math.round((rand() - 0.5) * 2 * (site.r / 40) * 0.8);
      const key = `${gx},${gy}`;
      if (cells.has(key)) continue;
      const x = site.c.x + gx * 40 + (rand() - 0.5) * 6;
      const y = site.c.y + gy * 40 + (rand() - 0.5) * 6;
      if (Math.hypot(x - site.c.x, (y - site.c.y) / 0.8) > site.r) continue;
      cells.add(key);
      const w = (site.big ? 24 : 16) + rand() * 14;
      const d = (site.big ? 20 : 14) + rand() * 12;
      const near = 1 - Math.hypot(x - site.c.x, y - site.c.y) / site.r;
      const h = site.hMin + (site.hMax - site.hMin) * Math.max(0, near) * (0.5 + rand() * 0.5);
      const A = { x, y };
      const B = { x: x + w, y };
      const C = { x: x + w, y: y + d };
      const D = { x, y: y + d };
      const o = { x: up.x * h * lean, y: up.y * h * lean };
      const s = { x: sun.x * h, y: sun.y * h };
      const add = (p: Pt, v: Pt) => ({ x: p.x + v.x, y: p.y + v.y });
      out.push({
        y: y + d,
        shadow: [B, C, D, add(D, s), add(A, s), add(B, s)].map(f).join(" "),
        west: [A, D, add(D, o), add(A, o)].map(f).join(" "),
        south: [D, C, add(C, o), add(D, o)].map(f).join(" "),
        roof: [add(A, o), add(B, o), add(C, o), add(D, o)].map(f).join(" "),
      });
    }
  }
  return out.sort((a, b) => a.y - b.y);
}

export function Terrain({ uid }: { uid: string }) {
  const id = (s: string) => `${uid}-${s}`;
  const url = (s: string) => `url(#${id(s)})`;
  // Contours: two hills in the north-west, nested loops.
  const hills = [
    { c: { x: 120, y: -40 }, r: 300, n: 8, seed: 11 },
    { c: { x: -380, y: 40 }, r: 260, n: 7, seed: 23 },
  ];
  // Hillside streets: a few loops that follow the contours.
  const lanes = [
    loop({ x: 120, y: -40 }, 250, 11, 0.16),
    loop({ x: 120, y: -40 }, 170, 11, 0.16),
    loop({ x: -380, y: 40 }, 200, 23, 0.16),
  ];
  // Bay depth: the coast repeated offshore, fading.
  const depth = [40, 90, 150, 230, 330];
  const towers = buildings();
  return (
    <svg
      className="terrain-map"
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      width={VIEW.w}
      height={VIEW.h}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Plain blocks. */}
        <pattern id={id("blocks")} width="58" height="58" patternUnits="userSpaceOnUse" patternTransform="scale(0.78)">
          <rect width="58" height="58" fill={C.street} />
          <rect x="4" y="4" width="50" height="50" rx="3" fill={C.block} />
          <rect x="4" y="4" width="50" height="50" rx="3" fill="none" stroke="#000" strokeOpacity="0.035" />
        </pattern>
        {/* Northgate: longer blocks with rear lanes. */}
        <pattern id={id("long")} width="96" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(-12) scale(0.8)">
          <rect width="96" height="52" fill={C.street} />
          <rect x="4" y="4" width="88" height="44" rx="3" fill={C.blockLow} />
          <path d="M8 26 H88" stroke={C.street} strokeWidth="1.4" />
          {[10, 26, 42, 58, 74].map((x) => (
            <g key={x}>
              <rect x={x - 1.6} y="8.6" width="11" height="12" fill="#000" fillOpacity="0.07" />
              <rect x={x} y="10" width="11" height="12" rx="1" fill={C.house} />
              <rect x={x - 1.6} y="29.6" width="11" height="12" fill="#000" fillOpacity="0.07" />
              <rect x={x} y="31" width="11" height="12" rx="1" fill={C.house} />
            </g>
          ))}
        </pattern>
        {/* Harbor Row: square to the shore. */}
        <pattern id={id("harbor")} width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(31) scale(0.8)">
          <rect width="64" height="64" fill={C.street} />
          <rect x="4" y="4" width="56" height="56" rx="2" fill={C.block} />
          <rect x="5" y="7" width="26" height="22" fill="#000" fillOpacity="0.09" />
          <rect x="8" y="10" width="26" height="22" rx="1" fill={C.bldg} />
          <rect x="34" y="9" width="16" height="30" fill="#000" fillOpacity="0.09" />
          <rect x="37" y="12" width="16" height="30" rx="1" fill={C.bldg} />
          <rect x="7" y="37" width="20" height="18" fill="#000" fillOpacity="0.09" />
          <rect x="10" y="40" width="20" height="16" rx="1" fill={C.bldg} />
        </pattern>
        {/* Old Mill: small blocks, built out. */}
        <pattern id={id("mill")} width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(4) scale(0.82)">
          <rect width="46" height="46" fill={C.street} />
          <rect x="3.5" y="3.5" width="39" height="39" rx="2" fill={C.block} />
          <rect x="3" y="4" width="17" height="16" fill="#000" fillOpacity="0.11" />
          <rect x="6" y="7" width="17" height="16" rx="1" fill={C.bldg} />
          <rect x="22" y="4" width="13" height="22" fill="#000" fillOpacity="0.11" />
          <rect x="25" y="7" width="13" height="22" rx="1" fill={C.bldg} />
          <rect x="3" y="25" width="15" height="14" fill="#000" fillOpacity="0.11" />
          <rect x="6" y="28" width="15" height="12" rx="1" fill={C.bldg} />
          <rect x="23" y="31" width="12" height="9" fill="#000" fillOpacity="0.11" />
          <rect x="25" y="33" width="12" height="8" rx="1" fill={C.bldg} />
        </pattern>
        {/* Suburbs: long blocks of small houses. */}
        <pattern id={id("houses")} width="84" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(-3) scale(0.76)">
          <rect width="84" height="46" fill={C.street} />
          <rect x="4" y="4" width="76" height="38" rx="4" fill={C.blockLow} />
          {[8, 21, 34, 47, 60].map((x) => (
            <g key={x}>
              <rect x={x - 1.2} y="7.8" width="9" height="9" fill="#000" fillOpacity="0.06" />
              <rect x={x} y="9" width="9" height="9" rx="1" fill={C.house} />
              <rect x={x - 1.2} y="26.8" width="9" height="9" fill="#000" fillOpacity="0.06" />
              <rect x={x} y="28" width="9" height="9" rx="1" fill={C.house} />
            </g>
          ))}
        </pattern>
        {/* Marsh: reeds. */}
        <pattern id={id("marsh")} width="26" height="18" patternUnits="userSpaceOnUse">
          <rect width="26" height="18" fill="#cdd6c4" />
          <path d="M4 12 h6 M15 5 h6" stroke="#9fb19a" strokeWidth="1.4" strokeLinecap="round" />
        </pattern>
        <linearGradient id={id("bay")} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={C.water} />
          <stop offset="0.5" stopColor="#9bb4b9" />
          <stop offset="1" stopColor={C.deep} />
        </linearGradient>
        {/* Hillshade: light from the south-east, shade on the north-west faces. */}
        <radialGradient id={id("shade")} cx="0.36" cy="0.36" r="0.6">
          <stop offset="0" stopColor="#5b4c30" stopOpacity="0.14" />
          <stop offset="1" stopColor="#5b4c30" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("lit")} cx="0.66" cy="0.66" r="0.6">
          <stop offset="0" stopColor="#fffaf0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fffaf0" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id("sea")}>
          <polygon points={pts([...COAST, { x: VIEW.x + VIEW.w, y: VIEW.y + VIEW.h }, { x: VIEW.x + VIEW.w, y: VIEW.y }])} />
        </clipPath>
        <path id={id("riverline")} d={smooth(shift(RIVER.slice(4, 10), 0, -26))} />
        {/* The house's dusk on the ground: a soft peach light from the west, a cool
            indigo shade on the far side. Colours from the section's environment. */}
        <linearGradient id={id("warm")} x1="0.1" y1="0.55" x2="0.62" y2="0.4">
          <stop offset="0" style={{ stopColor: "rgb(var(--env-4, 252 218 182))", stopOpacity: 0.42 }} />
          <stop offset="0.55" style={{ stopColor: "rgb(var(--env-3, 244 176 148))", stopOpacity: 0 }} />
        </linearGradient>
        <linearGradient id={id("cool")} x1="0.86" y1="0.35" x2="0.42" y2="0.62">
          <stop offset="0" style={{ stopColor: "rgb(var(--env-1, 62 76 176))", stopOpacity: 0.3 }} />
          <stop offset="0.6" style={{ stopColor: "rgb(var(--env-1, 62 76 176))", stopOpacity: 0 }} />
        </linearGradient>
      </defs>

      {/* Ground */}
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={C.land} />
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={url("houses")} />
      <polygon points={pts(ZONES.north)} fill={url("long")} />
      <polygon points={pts(ZONES.harbor)} fill={url("harbor")} />
      <polygon points={pts(ZONES.lark)} fill={url("blocks")} />
      <polygon points={pts(ZONES.mill)} fill={url("mill")} />
      <polygon points={pts(ZONES.hills)} fill={C.land} />
      <polygon points={pts(ZONES.marsh)} fill={url("marsh")} />

      {/* Hills: shade, light, contours and the lanes that follow them. */}
      {hills.map((h) => (
        <g key={h.seed}>
          <ellipse cx={h.c.x} cy={h.c.y} rx={h.r * 1.2} ry={h.r * 0.95} fill={url("shade")} />
          <ellipse cx={h.c.x} cy={h.c.y} rx={h.r * 1.2} ry={h.r * 0.95} fill={url("lit")} />
          {Array.from({ length: h.n }, (_, i) => (
            <path
              key={i}
              d={loop(h.c, h.r * (1 - i / (h.n + 1)), h.seed, 0.16 + i * 0.01)}
              fill="none"
              stroke="#7d6f52"
              strokeOpacity={i % 4 === 0 ? 0.26 : 0.14}
              strokeWidth={i % 4 === 0 ? 1.6 : 1}
            />
          ))}
        </g>
      ))}
      {lanes.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={C.street} strokeWidth="7" strokeLinecap="round" />
      ))}
      <path d="M330 270 C260 180 200 120 220 30 S300 -200 260 -560 S200 -800 240 -900 S300 -1100 260 -1200" fill="none" stroke={C.street} strokeWidth="7" />
      <path d="M-160 210 C-200 120 -260 60 -250 -60" fill="none" stroke={C.street} strokeWidth="6" />

      {/* Parks */}
      <path d={PARK} fill={C.park} stroke={C.parkEdge} strokeWidth="2" />
      <path d="M720 300 C780 250 860 300 940 230 M760 210 C800 260 820 320 860 352" fill="none" stroke="#e4e8d8" strokeWidth="3" strokeLinecap="round" />
      <path d={POND} fill={C.water} />
      {SQUARES.map((q) => (
        <rect key={`${q.x}-${q.y}`} x={q.x} y={q.y} width={q.w} height={q.h} rx="6" fill={C.park} stroke={C.parkEdge} strokeWidth="1.5" />
      ))}
      {/* The greenway along the river's south bank. */}
      <path d={smooth(RIVER.slice(5, 12))} fill="none" stroke={C.park} strokeWidth="70" strokeLinecap="round" />

      {/* Water: the river, the bay and its depth lines. */}
      <path d={smooth(RIVER)} fill="none" stroke={C.shore} strokeWidth="40" strokeLinecap="round" />
      <path d={smooth(RIVER)} fill="none" stroke={C.water} strokeWidth="30" strokeLinecap="round" />
      <polygon points={pts([...COAST, { x: VIEW.x + VIEW.w, y: VIEW.y + VIEW.h }, { x: VIEW.x + VIEW.w, y: VIEW.y }])} fill={url("bay")} />
      <path d={smooth(COAST)} fill="none" stroke={C.shore} strokeWidth="9" />
      <g clipPath={url("sea")} fill="none" stroke="#ffffff">
        {depth.map((d, i) => (
          <path key={d} d={smooth(shift(COAST, d, d * 0.35))} strokeOpacity={0.3 - i * 0.05} strokeWidth="1.4" strokeDasharray={i > 2 ? "6 8" : undefined} />
        ))}
      </g>
      {/* Harbor Row's piers and the marina. */}
      <g fill={C.street} stroke="#b9c7c5" strokeWidth="1">
        <rect x="1300" y="420" width="70" height="9" transform="rotate(31 1300 420)" />
        <rect x="1320" y="388" width="80" height="9" transform="rotate(31 1320 388)" />
        <rect x="1342" y="354" width="70" height="9" transform="rotate(31 1342 354)" />
        <rect x="1366" y="318" width="60" height="9" transform="rotate(31 1366 318)" />
      </g>

      {/* Taller buildings downtown and on the waterfront: shadows, then walls and roofs, far to near. */}
      <g>
        {towers.map((t, i) => (
          <polygon key={`s${i}`} points={t.shadow} fill="#4a3c26" fillOpacity="0.17" />
        ))}
        {towers.map((t, i) => (
          <g key={`b${i}`} stroke="#6b5f4a" strokeOpacity="0.16" strokeWidth="0.8" strokeLinejoin="round">
            <polygon points={t.west} fill="#c7bca8" />
            <polygon points={t.south} fill="#e8dfcd" />
            <polygon points={t.roof} fill="#f3eee4" />
          </g>
        ))}
      </g>

      {/* Roads: casings, then fills, then the bypass over everything. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {Object.entries(ROADS)
          .filter(([k]) => k !== "bypass")
          .map(([k, r]) => (
            <path key={`c${k}`} d={smooth(r)} stroke={C.artCase} strokeWidth="13" />
          ))}
        {Object.entries(ROADS)
          .filter(([k]) => k !== "bypass")
          .map(([k, r]) => (
            <path key={`f${k}`} d={smooth(r)} stroke={C.art} strokeWidth="9.5" />
          ))}
        <path d={smooth(shift(ROADS.bypass, 3, -3))} stroke="#000" strokeOpacity="0.08" strokeWidth="22" />
        <path d={smooth(ROADS.bypass)} stroke={C.hwyCase} strokeWidth="19" />
        <path d={smooth(ROADS.bypass)} stroke={C.hwy} strokeWidth="14.5" />
        <path d={smooth(ROADS.bypass)} stroke="#fffaf0" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="14 12" />
      </g>

      {/* Names on the ground (without script; with it, the instrument sets them upright). */}
      <g data-names="" fontFamily="var(--font-sans), system-ui, sans-serif" textAnchor="middle" style={{ paintOrder: "stroke" }}>
        {DISTRICTS.map((d) => (
          <text
            key={d.name}
            x={d.at.x}
            y={d.at.y}
            fontSize="17"
            fontWeight="600"
            letterSpacing="4.4"
            fill={d.park ? "#56664a" : C.ink}
            stroke={d.park ? C.park : "#efebe2"}
            strokeWidth="4"
            strokeLinejoin="round"
          >
            {d.name.toUpperCase()}
          </text>
        ))}
        <text fontSize="16" fontStyle="italic" fontWeight="500" letterSpacing="2" fill="#4f6f76">
          <textPath href={`#${id("riverline")}`} startOffset="54%">
            Mill River
          </textPath>
        </text>
        <text x="1500" y="760" fontSize="24" fontStyle="italic" fontWeight="500" letterSpacing="6" fill="#56777e">
          The Bay
        </text>
      </g>
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={`url(#${id("warm")})`} />
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={`url(#${id("cool")})`} />
    </svg>
  );
}

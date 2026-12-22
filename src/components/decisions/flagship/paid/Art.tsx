import { useId, type ReactNode } from "react";

/*
 * The pictures in the ads, drawn for these pages: one simple subject each,
 * lit from one side, with room under it for the words. A scene is 400 × 500
 * and is cropped to whatever share of the wall its budget buys, so the
 * subject stands in the middle and the ground runs to every edge. `alt` is
 * the same scene in a second light, for the third ad in a run.
 */

type P = { u: string; alt: boolean };

/** A straight gradient: angle by end point, stops as [offset, colour, opacity]. */
function Lin({ id, x2 = 0, y2 = 1, s }: { id: string; x2?: number; y2?: number; s: [number, string, number?][] }) {
  // Grounds are measured on the page, so they run on past the frame in any crop.
  const far = id.endsWith("bg") ? { gradientUnits: "userSpaceOnUse", x1: 0, y1: -200, x2: 0, y2: 700 } : id.endsWith("water") ? { gradientUnits: "userSpaceOnUse", x1: 0, y1: 292, x2: 0, y2: 692 } : { x1: 0, y1: 0, x2, y2 };
  return (
    <linearGradient id={id} {...far}>
      {s.map(([o, c, a], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
      ))}
    </linearGradient>
  );
}
function Rad({ id, cx = 0.5, cy = 0.5, r = 0.5, s }: { id: string; cx?: number; cy?: number; r?: number; s: [number, string, number?][] }) {
  const far = id.endsWith("bg") ? { gradientUnits: "userSpaceOnUse", cx: 200, cy: -200 + 900 * cy, r: r * 850 } : { cx, cy, r };
  return (
    <radialGradient id={id} {...far}>
      {s.map(([o, c, a], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
      ))}
    </radialGradient>
  );
}
const f = (u: string, k: string) => `url(#${u}${k})`;
const Ground = ({ u, k = "bg" }: { u: string; k?: string }) => <rect x="-1200" y="-1600" width="2800" height="4200" fill={f(u, k)} />;

/* ---- Kestova: enamel, fire, frost ------------------------------------------------ */

function PotShape({ u, body, x = 200, y = 300, k = 1, lid = false }: { u: string; body: string; x?: number; y?: number; k?: number; lid?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx="6" cy="4" rx="128" ry="15" fill="#000" opacity="0.3" />
      <path d="M-128 -104h26v24h-20a6 6 0 0 1-6-6zM128 -104h-26v24h20a6 6 0 0 0 6-6z" fill={body} />
      <path d="M-128 -104h26v24h-20a6 6 0 0 1-6-6zM128 -104h-26v24h20a6 6 0 0 0 6-6z" fill="#000" opacity="0.28" />
      <path d="M-106 -142V-14Q-104 2 0 4Q104 2 106 -14V-142Z" fill={body} />
      <path d="M-106 -142V-14Q-104 2 0 4Q104 2 106 -14V-142Z" fill={f(u, "wall")} />
      {[-84, -52, -70, -18, 14, 38, 62, 84, -36, 50, 2, -90, 76].map((fx, i) => (
        <circle key={i} cx={fx} cy={-122 + ((i * 37) % 110)} r={i % 3 ? 1.4 : 2} fill="#fff" opacity="0.5" />
      ))}
      <ellipse cx="0" cy="-142" rx="108" ry="20" fill={f(u, "steel")} />
      <ellipse cx="0" cy="-141" rx="101" ry="16" fill="#f0e8d8" />
      <ellipse cx="0" cy="-138" rx="96" ry="12" fill="#2a1a12" opacity={lid ? 0 : 0.85} />
      {lid ? (
        <>
          <path d="M-107 -144Q-90 -186 0 -190Q90 -186 107 -144Q60 -128 0 -127Q-60 -128 -107 -144Z" fill={body} />
          <path d="M-107 -144Q-90 -186 0 -190Q90 -186 107 -144Q60 -128 0 -127Q-60 -128 -107 -144Z" fill={f(u, "wall")} />
          <rect x="-15" y="-206" width="30" height="18" rx="7" fill="#23211f" />
          <ellipse cx="-5" cy="-203" rx="7" ry="2.4" fill="#fff" opacity="0.4" />
        </>
      ) : null}
    </g>
  );
}
const enamel = (u: string) => (
  <>
    <Lin id={`${u}wall`} x2={1} y2={0} s={[[0, "#000", 0.3], [0.12, "#fff", 0.1], [0.24, "#fff", 0.42], [0.36, "#fff", 0.06], [0.7, "#000", 0.16], [1, "#000", 0.46]]} />
    <Lin id={`${u}steel`} x2={1} y2={0} s={[[0, "#8b8f8c"], [0.25, "#fbfaf5"], [0.6, "#b4b8b4"], [1, "#7a7e7b"]]} />
  </>
);
const pot = ({ u }: P) => (
  <>
    <defs>
      {enamel(u)}
      <Lin id={`${u}bg`} s={[[0, "#efe3cc"], [0.55, "#e4d2b0"], [0.56, "#c9ad80"], [1, "#b08f60"]]} />
    </defs>
    <Ground u={u} />
    <PotShape u={u} body="#2c5d57" y={310} k={1.12} lid />
  </>
);
const camp = ({ u, alt }: P) => (
  <>
    <defs>
      {enamel(u)}
      <Lin id={`${u}bg`} s={alt ? [[0, "#231a3f"], [0.42, "#7b4a78"], [0.62, "#f0986a"], [1, "#3a1c1c"]] : [[0, "#0e1428"], [0.5, "#243056"], [0.68, "#5a4468"], [1, "#1a1218"]]} />
      <Rad id={`${u}glow`} s={[[0, "#ffb45e", 0.95], [0.35, "#ff7a2f", 0.55], [1, "#ff5a1f", 0]]} />
      <Lin id={`${u}flame`} s={[[0, "#ffe9a8"], [0.5, "#ffab3d"], [1, "#f0541e"]]} />
    </defs>
    <Ground u={u} />
    {alt ? null : [[40, 40], [92, 96], [150, 30], [238, 66], [300, 28], [352, 104], [64, 150], [330, 160], [196, 110]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.2 : 1.9} fill="#fff" opacity="0.8" />)}
    <path d="M-200 262L-60 170L20 226L110 130L196 214L288 146L372 232L470 168L640 262V2600H-200Z" fill={alt ? "#3b2348" : "#141a30"} />
    {[-30, 14, 340, 384, 426].map((x, i) => (
      <path key={i} d={`M${x} 330l26 -${120 + (i % 3) * 26}l26 ${120 + (i % 3) * 26}z`} fill={alt ? "#241433" : "#0b1022"} />
    ))}
    <rect x="-1200" y="318" width="2800" height="2300" fill={alt ? "#2a1620" : "#0c0d18"} />
    <ellipse cx="200" cy="340" rx="250" ry="170" fill={f(u, "glow")} />
    <path d="M118 372L282 340M122 340L284 374" stroke="#3a2116" strokeWidth="17" strokeLinecap="round" />
    <path d="M140 352C124 316 152 306 150 270C182 292 176 318 194 326C188 292 208 276 204 246C240 276 232 312 248 324C254 306 252 300 260 288C280 320 268 348 256 356Z" fill={f(u, "flame")} />
    <path d="M176 352C166 330 184 322 184 304C202 318 200 332 210 338C212 324 220 320 220 306C238 326 232 346 226 354Z" fill="#fff1bd" />
    <path d="M58 344L200 74L342 344" fill="none" stroke="#17120f" strokeWidth="6" strokeLinecap="round" />
    <path d="M200 78V106" stroke="#2c2420" strokeWidth="3" />
    <path d="M116 162Q200 58 284 162" fill="none" stroke="#5c5550" strokeWidth="4" />
    <PotShape u={u} body={alt ? "#c8562c" : "#2c5d57"} y={258} k={0.76} />
    <path d="M160 142C146 120 172 108 158 84M204 140C192 116 218 104 206 78M244 144C234 126 254 114 244 96" fill="none" stroke="#fff" strokeOpacity="0.32" strokeWidth="6" strokeLinecap="round" />
  </>
);
const mug = ({ u }: P) => (
  <>
    <defs>
      {enamel(u)}
      <Lin id={`${u}bg`} s={[[0, "#c9d6e2"], [0.4, "#e9dfdc"], [0.62, "#f6cfae"], [0.63, "#8fa0a8"], [1, "#5d6f7a"]]} />
    </defs>
    <Ground u={u} />
    <circle cx="292" cy="262" r="44" fill="#fff3d9" />
    <path d="M-200 312L-40 232L60 280L170 214L300 296L420 236L640 312V330H-200Z" fill="#a9b8c4" />
    <path d="M-200 330L40 268L190 316L360 274L640 330V340H-200Z" fill="#7f919d" />
    <rect x="-1200" y="318" width="2800" height="2300" fill="#6a5442" />
    <path d="M-200 318H600V332H-200Z" fill="#8d725a" />
    {[356, 398, 446].map((y) => (
      <path key={y} d={`M-200 ${y}H600`} stroke="#59452f" strokeWidth="3" />
    ))}
    <g transform="translate(190 340)">
      <ellipse cx="12" cy="0" rx="104" ry="13" fill="#000" opacity="0.32" />
      <path d="M74 -122C132 -128 134 -40 70 -36" fill="none" stroke="#c8562c" strokeWidth="17" strokeLinecap="round" />
      <path d="M74 -122C132 -128 134 -40 70 -36" fill="none" stroke="#000" strokeOpacity="0.24" strokeWidth="17" strokeLinecap="round" />
      <path d="M-82 -150L-74 -12Q0 6 74 -12L82 -150Z" fill="#c8562c" />
      <path d="M-82 -150L-74 -12Q0 6 74 -12L82 -150Z" fill={f(u, "wall")} />
      {[-60, -30, 4, 40, 58, -44, 20].map((x, i) => (
        <circle key={i} cx={x} cy={-126 + ((i * 41) % 100)} r="1.7" fill="#fff" opacity="0.55" />
      ))}
      <ellipse cx="0" cy="-150" rx="84" ry="16" fill={f(u, "steel")} />
      <ellipse cx="0" cy="-149" rx="77" ry="12.5" fill="#2e1a12" />
      <ellipse cx="-22" cy="-151" rx="22" ry="3" fill="#fff" opacity="0.25" />
    </g>
    <path d="M150 166C128 138 170 116 148 82M196 158C176 124 220 108 196 66M238 168C224 144 254 126 238 100" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="9" strokeLinecap="round" />
  </>
);

/* ---- Wendle: running shoes -------------------------------------------------------- */

function Shoe({ u, x, y, k = 1, r = 0, upper, sole = "#f6efe4", tread = "#c2410c" }: { u: string; x: number; y: number; k?: number; r?: number; upper: string; sole?: string; tread?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
      <path d="M-150 6C-152 -20 -146 -34 -138 -42L-118 -108C-112 -124 -88 -126 -80 -112L-70 -96C-44 -88 -20 -78 -2 -56C28 -34 74 -30 118 -22C150 -16 160 0 156 14Z" fill={upper} />
      <path d="M-150 6C-152 -20 -146 -34 -138 -42L-118 -108C-112 -124 -88 -126 -80 -112L-70 -96C-44 -88 -20 -78 -2 -56C28 -34 74 -30 118 -22C150 -16 160 0 156 14Z" fill={f(u, "shade")} />
      <path d="M92 -27C130 -22 158 -12 156 14L104 12C96 0 92 -14 92 -27Z" fill="#000" opacity="0.18" />
      <path d="M-138 -42C-112 -30 -92 -34 -80 -52L-92 6H-150C-152 -20 -146 -34 -138 -42Z" fill="#000" opacity="0.2" />
      <path d="M-56 -86L-30 -58M-38 -80L-14 -50M-20 -70L4 -42M-2 -58L22 -34" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M-66 2C-40 -34 2 -30 40 0" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.9" />
      <path d="M-118 -108C-108 -98 -90 -98 -80 -112" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="7" strokeLinecap="round" />
      <path d="M-156 4C-100 14 60 6 160 8C168 26 160 40 140 42L-128 42C-154 42 -162 24 -156 4Z" fill={sole} />
      <path d="M-156 18C-100 28 60 20 162 22C164 34 156 42 140 42L-128 42C-148 42 -156 32 -156 18Z" fill="#000" opacity="0.08" />
      <path d="M-140 42H146L138 56L126 44L114 57L100 44L88 57L74 44L62 57L48 44L36 57L22 44L10 57L-4 44L-16 57L-30 44L-42 57L-56 44L-68 57L-82 44L-94 57L-108 44L-120 56L-132 44Z" fill={tread} />
    </g>
  );
}
const shoeDefs = (u: string) => <Lin id={`${u}shade`} s={[[0, "#fff", 0.34], [0.45, "#fff", 0], [1, "#000", 0.28]]} />;
const shoe = ({ u }: P) => (
  <>
    <defs>
      {shoeDefs(u)}
      <Rad id={`${u}bg`} cy={0.42} r={0.7} s={[[0, "#fbeee0"], [0.6, "#f3cfae"], [1, "#e4a373"]]} />
    </defs>
    <Ground u={u} />
    <ellipse cx="204" cy="318" rx="150" ry="14" fill="#7a3413" opacity="0.28" />
    <Shoe u={u} x={200} y={250} r={-9} upper="#c2410c" tread="#2b1a14" />
  </>
);
const wall = ({ u }: P) => (
  <>
    <defs>
      {shoeDefs(u)}
      <Lin id={`${u}bg`} s={[[0, "#e6e1ea"], [1, "#cfc8d8"]]} />
    </defs>
    <Ground u={u} />
    {[0, 1, 2, 3, 4].map((r) => (
      <g key={r}>
        <rect x="-200" y={88 + r * 96} width="800" height="7" fill="#a79fb6" />
        <rect x="-200" y={95 + r * 96} width="800" height="16" fill="#000" opacity="0.07" />
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <Shoe key={c} u={u} x={-70 + c * 112 + (r % 2) * 40} y={72 + r * 96} k={0.31} upper={["#c2410c", "#334155", "#8a8f5a", "#e0a03c", "#6b5a8e", "#9ca3af"][(c + r * 2) % 6]} tread="#3a3340" />
        ))}
      </g>
    ))}
  </>
);
const ridge = ({ u, alt }: P) => (
  <>
    <defs>
      {shoeDefs(u)}
      <Lin id={`${u}bg`} s={alt ? [[0, "#101a3a"], [0.5, "#46417e"], [0.75, "#e08a6c"], [1, "#e08a6c"]] : [[0, "#f7b073"], [0.4, "#fbdcae"], [0.7, "#fdf0d5"], [1, "#fdf0d5"]]} />
    </defs>
    <Ground u={u} />
    <circle cx={alt ? 296 : 110} cy={alt ? 96 : 128} r={alt ? 20 : 46} fill="#fff" opacity="0.92" />
    <path d="M-200 300L-40 190L70 250L190 150L330 262L470 180L640 290V2600H-200Z" fill={alt ? "#322f66" : "#e98f5a"} opacity="0.75" />
    <path d="M-200 350L30 252L180 322L320 246L640 370V2600H-200Z" fill={alt ? "#23204d" : "#c2602f"} />
    <path d="M-200 420C-40 400 60 316 200 318C330 320 420 372 600 344V2600H-200Z" fill={alt ? "#13122f" : "#7c3015"} />
    <path d="M70 700C150 560 330 470 214 330" fill="none" stroke={alt ? "#6d5f9a" : "#f2b27d"} strokeWidth="16" opacity="0.55" />
    <Shoe u={u} x={196} y={272} k={0.98} r={-14} upper={alt ? "#e8e4ff" : "#fff6ea"} sole={alt ? "#c2410c" : "#fffaf2"} tread="#1c1220" />
  </>
);
const sole = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#d8480f"], [1, "#a8330a"]]} />
      <Lin id={`${u}lit`} x2={1} y2={0.4} s={[[0, "#fff", 0.24], [0.5, "#fff", 0], [1, "#000", 0.35]]} />
    </defs>
    <Ground u={u} />
    <g transform="translate(200 236) rotate(16)">
      <path d="M-14 -216C46 -220 82 -164 78 -98C75 -48 52 -16 54 34C56 82 78 110 64 160C52 204 8 222 -28 208C-70 192 -80 144 -72 98C-66 60 -76 24 -86 -24C-104 -110 -78 -212 -14 -216Z" fill="#1b1416" />
      {Array.from({ length: 13 }, (_, i) => {
        const y = -184 + i * 30;
        const w = 58 - Math.abs(i - 3) * 2.4 - (i > 5 && i < 9 ? 14 : 0);
        return <path key={i} d={`M${-w - 4} ${y}l${w} 17l${w} -17v15l${-w} 17l${-w} -17z`} fill="#f4ede2" />;
      })}
      <path d="M-14 -216C46 -220 82 -164 78 -98C75 -48 52 -16 54 34C56 82 78 110 64 160C52 204 8 222 -28 208C-70 192 -80 144 -72 98C-66 60 -76 24 -86 -24C-104 -110 -78 -212 -14 -216Z" fill={f(u, "lit")} />
    </g>
  </>
);

/* ---- Stackmoor: paper and freight --------------------------------------------------- */

const invoice = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#f0b48c"], [1, "#d9825c"]] : [[0, "#3d5bb5"], [1, "#22387c"]]} />
    </defs>
    <Ground u={u} />
    <g transform="translate(200 232) rotate(-7)">
      <rect x="-134" y="-196" width="280" height="420" fill="#000" opacity="0.22" />
      <rect x="-146" y="-210" width="280" height="420" fill="#fbf9f4" />
      <rect x="-122" y="-184" width="92" height="13" fill="#22387c" />
      <rect x="52" y="-184" width="58" height="8" fill="#b9b5c4" />
      <rect x="52" y="-170" width="40" height="8" fill="#d8d5de" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <rect x="-122" y={-138 + i * 28} width={118 - ((i * 23) % 46)} height="7" fill="#c9c6d2" />
          <rect x="36" y={-138 + i * 28} width="24" height="7" fill="#d8d5de" />
          <rect x={86 - (i % 3) * 5} y={-138 + i * 28} width={24 + (i % 3) * 5} height="7" fill="#9a96a8" />
        </g>
      ))}
      <rect x="-130" y="-4" width="250" height="24" fill={alt ? "#ffd9c2" : "#ffd4a8"} />
      <rect x="-122" y="4" width="104" height="8" fill="#1d2546" />
      <rect x="72" y="4" width="40" height="8" fill="#c0301c" />
      <path d="M44 8C44 -24 138 -28 140 6C142 40 48 44 42 14" fill="none" stroke="#e2452b" strokeWidth="6" strokeLinecap="round" />
    </g>
    <g transform="translate(296 330) rotate(38)">
      <rect x="-10" y="-124" width="20" height="142" rx="3" fill="#e2452b" />
      <rect x="-10" y="-124" width="7" height="142" fill="#fff" opacity="0.26" />
      <path d="M-10 18h20L0 46z" fill="#f2dcb8" />
      <path d="M-3.4 36h6.8L0 46z" fill="#e2452b" />
    </g>
  </>
);
const truck = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#f6c9a4"], [0.6, "#f9e3cd"], [0.61, "#4a4f66"], [1, "#33374c"]]} />
      <Lin id={`${u}box`} s={[[0, "#fff"], [1, "#d9dcea"]]} />
    </defs>
    <Ground u={u} />
    <rect x="-200" y="318" width="800" height="5" fill="#fff" opacity="0.35" />
    <rect x="-90" y="112" width="326" height="190" rx="5" fill={f(u, "box")} />
    <rect x="-76" y="126" width="298" height="162" fill="#22284a" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${-66 + i * 46} ${238 - (i === 1 ? 46 : 0)})`}>
        <rect width="44" height={i === 1 ? 92 : 46} fill="#c98f55" />
        <path d={`M18 0h9v${i === 1 ? 92 : 46}h-9z`} fill="#e7bd86" />
        <rect width="44" height="5" fill="#fff" opacity="0.28" />
      </g>
    ))}
    <path d="M90 142V276M214 142V276" stroke="#8fa0e8" strokeWidth="2.5" strokeDasharray="7 7" />
    <path d="M98 208H206M98 208l11 -8M98 208l11 8M206 208l-11 -8M206 208l-11 8" stroke="#ffb98c" strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M242 302V168H306C322 168 330 178 338 196L356 236C362 248 364 256 364 270V302Z" fill="#334e9e" />
    <path d="M262 186H304C314 186 318 192 324 204L336 232H262Z" fill="#cfe0f6" />
    <rect x="-90" y="298" width="460" height="13" fill="#1a1d30" />
    {[-30, 22, 300].map((x) => (
      <g key={x}>
        <circle cx={x} cy="316" r="28" fill="#14151f" />
        <circle cx={x} cy="316" r="12" fill="#b9bccb" />
      </g>
    ))}
  </>
);
const sheet = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#cfd6ea"], [1, "#a3aed0"]] : [[0, "#dfe3ee"], [1, "#bcc4da"]]} />
    </defs>
    <Ground u={u} />
    <g transform={`translate(200 226) rotate(${alt ? 5 : -4})`}>
      <rect x="-150" y="-140" width="310" height="300" fill="#22387c" opacity="0.2" />
      <rect x="-160" y="-152" width="310" height="300" fill="#fff" />
      <rect x="-160" y="-152" width="310" height="34" fill="#4d8b63" />
      {[0, 1, 2, 3, 4, 5, 6].map((r) => (
        <path key={r} d={`M-160 ${-118 + r * 38}H150`} stroke="#cdd2de" strokeWidth="2" />
      ))}
      {[-94, -14, 68].map((x) => (
        <path key={x} d={`M${x} -152V148`} stroke="#cdd2de" strokeWidth="2" />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((r) => (
        <g key={r}>
          <rect x="-82" y={-104 + r * 38} width={56 - ((r * 17) % 26)} height="8" fill="#c3c7d4" />
          <rect x="-146" y={-108 + r * 38} width="16" height="16" fill="none" stroke="#8d94a8" strokeWidth="2.5" />
        </g>
      ))}
    </g>
  </>
);

/* ---- Corbel: heat ---------------------------------------------------------------------- */

const van = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#ffd9a6"], [0.5, "#ffb06b"], [0.62, "#e9763a"], [0.63, "#6d3423"], [1, "#4a2219"]]} />
      <Lin id={`${u}body`} s={[[0, "#fff"], [1, "#e3d6cc"]]} />
    </defs>
    <Ground u={u} />
    <circle cx="300" cy="118" r="52" fill="#fff2d2" />
    <path d="M-200 312V232H-90V184L-30 140L30 184V232H110V206H180V312H600V312Z" fill="#c4552c" opacity="0.55" />
    <ellipse cx="200" cy="352" rx="190" ry="14" fill="#000" opacity="0.32" />
    <path d="M22 336V186C22 172 32 164 46 164H262C278 164 288 170 298 184L336 238L366 252C376 257 380 264 380 276V336Z" fill={f(u, "body")} />
    <path d="M244 182H262C272 182 278 186 284 194L312 238H244Z" fill="#3c4a5c" />
    <path d="M22 292H380V312H22Z" fill="#a3361f" />
    <path d="M118 206C88 238 98 270 122 270C146 270 152 240 132 224C134 240 118 238 118 206Z" fill="#a3361f" />
    <path d="M176 236h38M176 252h26" stroke="#a3361f" strokeWidth="7" strokeLinecap="round" />
    <path d="M60 156H224M74 150V164M210 150V164" stroke="#7a828c" strokeWidth="6" strokeLinecap="round" />
    {[92, 306].map((x) => (
      <g key={x}>
        <circle cx={x} cy="336" r="32" fill="#1c1413" />
        <circle cx={x} cy="336" r="14" fill="#cfc9c4" />
      </g>
    ))}
  </>
);
const filter = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#33424f"], [1, "#1c2730"]] : [[0, "#e8542a"], [1, "#a3361f"]]} />
      <Lin id={`${u}dirt`} x2={1} y2={0} s={[[0, "#fbfaf6"], [0.44, "#f4f0e8"], [0.56, "#8c8172"], [1, "#574d42"]]} />
    </defs>
    <Ground u={u} />
    <g transform="translate(200 222) rotate(-5)">
      <rect x="-138" y="-154" width="300" height="330" fill="#000" opacity="0.25" />
      <rect x="-150" y="-168" width="300" height="330" fill="#d9c3a0" />
      <rect x="-128" y="-146" width="256" height="286" fill={f(u, "dirt")} />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M${-120 + i * 16} -146V140`} stroke="#000" strokeOpacity={i % 2 ? 0.2 : 0.07} strokeWidth="8" />
      ))}
      <path d="M-128 -52H128M-128 44H128M-42 -146V140M44 -146V140" stroke="#d9c3a0" strokeWidth="7" />
      {[[70, -100], [96, -20], [58, 20], [104, 80], [76, 116], [114, -120]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={15 - (i % 3) * 3} ry="8" fill="#3b332b" opacity="0.4" />
      ))}
      <path d="M-24 152l26 -14v28zM2 146h34v12h-34z" fill="#a3361f" />
    </g>
  </>
);
const porch = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#ff9d4d"], [0.6, "#ffd18a"], [1, "#ffe2b0"]]} />
      <Rad id={`${u}sun`} s={[[0, "#fff6da"], [0.45, "#fff0c0"], [0.46, "#fff0c0", 0.4], [0.75, "#fff0c0", 0.16], [1, "#fff0c0", 0]]} />
    </defs>
    <Ground u={u} />
    <circle cx="200" cy="120" r="150" fill={f(u, "sun")} />
    <path d="M36 226L200 122L364 226V236H36Z" fill="#7d2c1a" />
    <rect x="60" y="234" width="280" height="136" fill="#fdf0de" />
    <rect x="60" y="234" width="280" height="20" fill="#000" opacity="0.14" />
    <rect x="176" y="272" width="52" height="98" fill="#a3361f" />
    <circle cx="218" cy="324" r="3.4" fill="#ffe2b0" />
    {[92, 254].map((x) => (
      <g key={x}>
        <rect x={x} y="272" width="58" height="52" fill="#4c6b7c" />
        <path d={`M${x + 29} 272v52M${x} 298h58`} stroke="#fdf0de" strokeWidth="5" />
      </g>
    ))}
    <rect x="286" y="338" width="42" height="34" rx="4" fill="#8f9aa3" />
    <circle cx="307" cy="355" r="11" fill="#5f6a73" />
    <rect x="-1200" y="370" width="2800" height="2300" fill="#7f9152" />
    <path d="M176 370L130 700H290L228 370Z" fill="#e8cfa6" />
    <path d="M10 370C-6 300 40 286 46 370M354 370C350 306 398 300 398 370" fill="#5f7339" />
  </>
);

/* ---- Penmoss: money, kept in order --------------------------------------------------------- */

const card = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#e8efe9"], [1, "#c4d6cb"]]} />
      <Lin id={`${u}c`} x2={1} s={[[0, "#2f7566"], [0.5, "#1f4f46"], [1, "#123430"]]} />
    </defs>
    <Ground u={u} />
    <g transform="translate(200 226) rotate(-14)">
      <rect x="-128" y="-74" width="280" height="176" rx="16" fill="#0c2622" opacity="0.25" />
      <rect x="-140" y="-90" width="280" height="176" rx="16" fill={f(u, "c")} />
      <path d="M-140 -10C-60 -70 40 40 140 -30V70A16 16 0 0 1 124 86H-124A16 16 0 0 1 -140 70Z" fill="#fff" opacity="0.07" />
      <rect x="-112" y="-34" width="42" height="32" rx="6" fill="#e7cf9b" />
      <path d="M-112 -18h42M-91 -34v32" stroke="#a88d50" strokeWidth="2" />
      <path d="M-112 -64h14v-8h10v8h14" fill="none" stroke="#dfeee7" strokeWidth="5" />
      <rect x="-112" y="34" width="120" height="8" rx="4" fill="#dfeee7" opacity="0.8" />
      <rect x="-112" y="52" width="72" height="7" rx="3.5" fill="#dfeee7" opacity="0.5" />
    </g>
  </>
);
const payday = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#f0a47e"], [1, "#cf6d4c"]] : [[0, "#2c6a5e"], [1, "#163b34"]]} />
    </defs>
    <Ground u={u} />
    <g transform="translate(200 226)">
      <rect x="-132" y="-142" width="288" height="316" rx="10" fill="#000" opacity="0.22" />
      <rect x="-144" y="-156" width="288" height="316" rx="10" fill="#fbf7ee" />
      <path d="M-144 -146A10 10 0 0 1 -134 -156H134A10 10 0 0 1 144 -146V-104H-144Z" fill={alt ? "#1f4f46" : "#e9a27c"} />
      {[-92, 0, 92].map((x) => (
        <rect key={x} x={x - 5} y="-172" width="10" height="34" rx="5" fill="#23302d" />
      ))}
      {Array.from({ length: 20 }, (_, i) => {
        const c = i % 5;
        const r = Math.floor(i / 5);
        const fri = c === 4;
        return (
          <g key={i} transform={`translate(${-122 + c * 51} ${-86 + r * 60})`}>
            <rect width="42" height="48" rx="6" fill={fri ? (alt ? "#cf6d4c" : "#1f4f46") : "#ece5d6"} />
            {fri ? <path d="M12 25l7 8l12 -17" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /> : <circle cx="21" cy="24" r="3" fill="#b8ad97" />}
          </g>
        );
      })}
    </g>
  </>
);
const drawer = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#e7b98f"], [1, "#b97a4d"]]} />
    </defs>
    <Ground u={u} />
    {[96, 232].map((y, r) => (
      <g key={y}>
        <rect x="34" y={y} width="336" height="118" rx="8" fill="#000" opacity="0.2" />
        <rect x="28" y={y - 8} width="336" height="118" rx="8" fill={r ? "#1f4f46" : "#fbf4e6"} />
        <rect x="42" y={y + 6} width="308" height="90" rx="5" fill="#000" opacity="0.32" />
        {r
          ? [0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${56 + i * 74} ${y + 16})`}>
                <rect width="64" height="70" rx="3" fill="#7fae97" />
                <rect x="6" y="6" width="52" height="58" rx="2" fill="none" stroke="#dff0e6" strokeWidth="2" />
                <circle cx="32" cy="35" r="12" fill="#dff0e6" />
              </g>
            ))
          : (
              <>
                <circle cx="96" cy={y + 50} r="26" fill="#d8a24c" />
                <circle cx="96" cy={y + 50} r="17" fill="none" stroke="#f4d491" strokeWidth="3" />
                <path d={`M150 ${y + 70}l70 -36l14 26l-70 36z`} fill="#e9785a" />
                <path d={`M262 ${y + 78}v-46a17 17 0 0 1 34 0v46`} fill="none" stroke="#8fa0b4" strokeWidth="9" />
                <circle cx="322" cy={y + 66} r="12" fill="#c9cdd6" />
              </>
            )}
        <rect x="166" y={y + 101} width="60" height="13" rx="6.5" fill={r ? "#e7cf9b" : "#b97a4d"} />
      </g>
    ))}
  </>
);

/* ---- Cassomere: night, then procedure --------------------------------------------------------- */

const door = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#262240"], [1, "#15132a"]]} />
      <Rad id={`${u}lamp`} cy={0.2} r={0.8} s={[[0, "#ffd89a", 0.9], [0.5, "#f0a35c", 0.3], [1, "#f0a35c", 0]]} />
    </defs>
    <Ground u={u} />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((r) => (
      <path key={r} d={`M-200 ${20 + r * 40}H600`} stroke="#fff" strokeOpacity="0.05" strokeWidth="3" />
    ))}
    <rect x="60" y="40" width="280" height="420" fill={f(u, "lamp")} />
    <rect x="114" y="112" width="172" height="290" fill="#0d0b1c" />
    <rect x="126" y="124" width="148" height="278" fill="#7a2f33" />
    {[0, 1].map((c) => [0, 1].map((r) => <rect key={`${c}${r}`} x={140 + c * 64} y={142 + r * 128} width="56" height={r ? 108 : 104} fill="none" stroke="#4f1a20" strokeWidth="5" />))}
    <circle cx="256" cy="268" r="7" fill="#f3cf8a" />
    <rect x="176" y="248" width="46" height="15" rx="3" fill="#f3cf8a" />
    <path d="M186 74h28l10 26h-48z" fill="#f7dfae" />
    <circle cx="200" cy="104" r="9" fill="#fff8e2" />
    <path d="M80 402H320V430H80Z" fill="#3a3558" />
    <path d="M52 430H348V462H52Z" fill="#322d4e" />
    <path d="M20 462H380V2600H20Z" fill="#292545" />
    <path d="M80 402H320V410H80ZM52 430H348V438H52ZM20 462H380V471H20Z" fill="#6a628f" />
  </>
);
const tendays = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#f2b08c"], [0.6, "#c87872"], [1, "#4a3560"]] : [[0, "#3b3550"], [1, "#1c1930"]]} />
    </defs>
    <Ground u={u} />
    {Array.from({ length: 10 }, (_, i) => {
      const x = 74 + (i % 3) * 96;
      const y = 62 + Math.floor(i / 3) * 92;
      const last = i === 9;
      return (
        <g key={i} transform={`translate(${last ? x + 96 : x} ${y}) rotate(${((i * 5) % 7) - 3})`}>
          <rect x="4" y="6" width="76" height="80" fill="#000" opacity="0.26" />
          <rect width="76" height="80" fill={last ? "#e8634a" : "#f8f2e6"} />
          <rect width="76" height="13" fill={last ? "#b53b28" : "#cfc5b3"} />
          <text x="38" y="62" textAnchor="middle" fontSize="44" fontWeight="600" fill={last ? "#fff" : "#2a2440"} fontFamily="inherit">
            {i + 1}
          </text>
          {i < (alt ? 1 : 3) ? <path d="M12 24L64 72M64 24L12 72" stroke="#e8634a" strokeWidth="6" strokeLinecap="round" /> : null}
        </g>
      );
    })}
  </>
);
const road = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#141230"], [0.45, "#3b3566"], [0.58, "#c4766e"], [0.6, "#191729"], [1, "#100f1c"]]} />
      <Lin id={`${u}beam`} s={[[0, "#ffe9b0", 0.95], [1, "#ffe9b0", 0]]} />
    </defs>
    <Ground u={u} />
    <path d="M182 300L-60 700H460L218 300Z" fill="#2a2740" />
    <path d="M198 312L190 372H210L202 312ZM186 402L176 470H224L214 402ZM172 500L160 590H240L228 500Z" fill="#f3cf8a" />
    <path d="M178 298L120 520L210 520L190 298ZM210 298L190 520L282 520L222 298Z" fill={f(u, "beam")} opacity="0.42" />
    <circle cx="184" cy="296" r="8" fill="#fffbe6" />
    <circle cx="216" cy="296" r="8" fill="#fffbe6" />
    <path d="M168 288C172 266 180 262 200 262C220 262 228 266 232 288V304H168Z" fill="#0e0d1c" />
    <circle cx="184" cy="295" r="7" fill="#fffbe6" />
    <circle cx="216" cy="295" r="7" fill="#fffbe6" />
    {[-30, 20, 62, 338, 380, 430].map((x, i) => (
      <path key={i} d={`M${x} 302V${206 + (i % 3) * 22}`} stroke="#0f0e20" strokeWidth={5 + (i % 2) * 3} />
    ))}
    <circle cx="310" cy="96" r="24" fill="#f8ead0" />
    <circle cx="320" cy="90" r="21" fill="#1f1c40" />
  </>
);

/* ---- Halberwick: things to bite ------------------------------------------------------------------ */

const chair = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#d9ece9"], [0.66, "#bfdcd8"], [0.67, "#8fbab5"], [1, "#79a8a3"]]} />
    </defs>
    <Ground u={u} />
    <rect x="52" y="54" width="190" height="132" fill="#f7fbf9" />
    <rect x="62" y="64" width="170" height="112" fill="#f6cfae" />
    <circle cx="190" cy="120" r="24" fill="#fff4dd" />
    <path d="M62 160L120 122L176 158L232 132V176H62Z" fill="#7fae9f" />
    <path d="M300 60V120L262 166" fill="none" stroke="#5d6f74" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M232 152l52 34l-18 22l-54 -30z" fill="#fff" />
    <ellipse cx="206" cy="372" rx="130" ry="13" fill="#17413f" opacity="0.28" />
    <path d="M190 312h40v52h-40z" fill="#5d6f74" />
    <path d="M150 360h120v12H150z" fill="#3d4d52" />
    <path d="M92 196C84 172 118 160 130 184L172 270H296C322 270 330 300 304 306L170 310C152 310 142 304 134 288Z" fill="#1f6f78" />
    <path d="M92 196C84 172 118 160 130 184L140 206L104 224Z" fill="#2f8c95" />
    <path d="M160 246h84v13h-84z" fill="#174f57" />
  </>
);
const apple = ({ u, alt }: P) => (
  <>
    <defs>
      <Rad id={`${u}bg`} cy={0.44} r={0.75} s={alt ? [[0, "#d4e6c0"], [1, "#7fa66b"]] : [[0, "#f9d9cb"], [1, "#e79a86"]]} />
      <Rad id={`${u}skin`} cx={0.34} cy={0.3} r={0.8} s={alt ? [[0, "#d8ec8e"], [0.5, "#8fbf3f"], [1, "#4d7d22"]] : [[0, "#ff8a6a"], [0.45, "#d8322a"], [1, "#7c1118"]]} />
    </defs>
    <Ground u={u} />
    <ellipse cx="206" cy="352" rx="116" ry="14" fill="#000" opacity="0.2" />
    <path d="M200 138C158 108 84 126 82 212C80 290 136 356 172 352C188 350 192 344 204 344C216 344 222 352 238 350C282 344 324 278 320 210C316 126 244 108 200 138Z" fill={f(u, "skin")} />
    <path d="M330 158C304 150 296 170 300 182C280 180 270 200 282 214C262 222 266 246 284 248C278 268 296 282 316 274L350 220Z" fill="#fdf3da" />
    <path d="M300 182C280 180 270 200 282 214C262 222 266 246 284 248C278 268 296 282 316 274" fill="none" stroke="#eed9a6" strokeWidth="5" />
    <rect x="318" y="146" width="80" height="150" fill={f(u, "bg")} opacity="0" />
    <path d="M200 142C198 116 204 98 218 86" fill="none" stroke="#5a3a20" strokeWidth="9" strokeLinecap="round" />
    <path d="M214 108C234 76 272 78 286 92C268 118 234 122 214 108Z" fill={alt ? "#386322" : "#5f9a4a"} />
    <path d="M116 176C124 152 140 144 156 146" fill="none" stroke="#fff" strokeOpacity="0.65" strokeWidth="13" strokeLinecap="round" />
  </>
);
const corn = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#2a7f88"], [1, "#154b53"]]} />
      <Lin id={`${u}lit`} x2={1} y2={0} s={[[0, "#fff", 0.35], [0.4, "#fff", 0], [1, "#7a3d00", 0.42]]} />
    </defs>
    <Ground u={u} />
    <g transform="translate(200 222) rotate(24)">
      <path d="M-50 190C-120 120 -96 0 -62 -70C-64 40 -40 120 0 196ZM50 190C120 120 96 0 62 -70C64 40 40 120 0 196Z" fill="#7fb06a" />
      <clipPath id={`${u}cob`}>
        <path d="M0 -196C42 -176 58 -100 58 -10C58 90 36 160 0 178C-36 160 -58 90 -58 -10C-58 -100 -42 -176 0 -196Z" />
      </clipPath>
      <g clipPath={f(u, "cob")}>
        <rect x="-70" y="-200" width="140" height="390" fill="#e59a1d" />
        {Array.from({ length: 18 }, (_, r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}-${c}`} x={-57 + c * 23} y={-196 + r * 21} width="21" height="19" rx="7" fill={(r * 3 + c * 5) % 7 ? "#ffd04d" : "#ffe28a"} />))}
        <rect x="-70" y="-200" width="140" height="390" fill={f(u, "lit")} />
      </g>
      <path d="M-34 178C-86 150 -98 70 -86 20C-60 80 -36 130 0 178C36 130 60 80 86 20C98 70 86 150 34 178L14 218H-14Z" fill="#9cc67f" />
      <path d="M0 178C-20 150 -46 110 -62 66M0 178C20 150 46 110 62 66" fill="none" stroke="#6d9b56" strokeWidth="3" />
    </g>
    <rect x="236" y="92" width="58" height="36" rx="5" fill="#fff3c2" transform="rotate(24 265 110)" />
  </>
);

/* ---- Bexmoor: doors, clocks, knees ------------------------------------------------------------------ */

const clinic = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#2c4a7a"], [0.5, "#8a7fae"], [0.72, "#f0b08e"], [0.73, "#2b3444"], [1, "#1e2532"]]} />
      <Lin id={`${u}in`} s={[[0, "#fffbea"], [1, "#ffe5b4"]]} />
    </defs>
    <Ground u={u} />
    <rect x="-200" y="158" width="800" height="208" fill="#e8edf2" />
    <rect x="-200" y="138" width="800" height="30" fill="#1f5a73" />
    <rect x="30" y="196" width="100" height="112" fill={f(u, "in")} />
    <rect x="272" y="196" width="100" height="112" fill={f(u, "in")} />
    <rect x="150" y="186" width="102" height="180" fill="#173f52" />
    <rect x="158" y="194" width="41" height="172" fill={f(u, "in")} />
    <rect x="203" y="194" width="41" height="172" fill={f(u, "in")} />
    <g transform="translate(200 92)">
      <circle r="38" fill="#e2574c" />
      <path d="M-7 -20H7V-7H20V7H7V20H-7V7H-20V-7H-7Z" fill="#fff" />
    </g>
    <path d="M158 366H244L300 470H100Z" fill="#ffe5b4" opacity="0.5" />
    <path d="M56 308v-30a12 12 0 0 1 24 0v30zM300 308v-40a13 13 0 0 1 26 0v40z" fill="#1f5a73" opacity="0.75" />
  </>
);
const knee = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#f6c46a"], [0.72, "#ee9a55"], [0.73, "#c26a38"], [1, "#a35327"]] : [[0, "#7fc3d6"], [0.72, "#b9e0e2"], [0.73, "#5f9a63"], [1, "#47804c"]]} />
      <Lin id={`${u}leg`} x2={1} y2={0} s={[[0, "#b87450"], [0.4, "#d89a70"], [1, "#9a5b3c"]]} />
    </defs>
    <Ground u={u} />
    <path d="M118 -40C104 80 108 150 122 212C108 280 112 340 128 398H214C224 330 226 280 220 214C232 140 238 60 236 -40Z" fill={f(u, "leg")} />
    <path d="M92 -60H262V66C220 86 140 86 92 66Z" fill={alt ? "#1f5a73" : "#e2574c"} />
    <path d="M92 48C140 68 220 68 262 48V66C220 86 140 86 92 66Z" fill="#fff" />
    <path d="M128 338H216V396H128Z" fill="#fff" />
    <path d="M128 350H216M128 362H216" stroke={alt ? "#e2574c" : "#1f5a73"} strokeWidth="5" />
    <path d="M112 392H222C250 398 284 408 292 430H112Z" fill="#23303c" />
    <path d="M108 430H296V442H108Z" fill="#fff" />
    <g transform="translate(170 206) rotate(-18)">
      <rect x="-62" y="-20" width="124" height="40" rx="20" fill="#f7cfa4" />
      <rect x="-24" y="-20" width="48" height="40" fill="#fbe6cf" />
      {[-48, -38, 38, 48].map((x) => [-8, 2, 10].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.9" fill="#b07a4c" />))}
    </g>
    <circle cx="318" cy="392" r="42" fill="#fff" />
    <path d="M318 372l18 13l-7 21h-22l-7 -21zM318 350v22M358 380l-22 5M342 426l-13 -20M294 426l13 -20M278 380l22 5" stroke="#23303c" strokeWidth="4" fill="none" />
    <path d="M318 372l18 13l-7 21h-22l-7 -21z" fill="#23303c" />
  </>
);
const clock = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#e2574c"], [1, "#b4342d"]]} />
    </defs>
    <Ground u={u} />
    <circle cx="208" cy="224" r="146" fill="#000" opacity="0.2" />
    <circle cx="200" cy="212" r="146" fill="#fdf8ef" />
    <path d="M200 212V80A132 132 0 0 1 332 212Z" fill="#1f5a73" />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M200 82V100" stroke={i < 3 ? "#fff" : "#23303c"} strokeWidth={i % 3 ? 5 : 9} strokeLinecap="round" transform={`rotate(${i * 30} 200 212)`} />
    ))}
    <path d="M200 212V112" stroke="#23303c" strokeWidth="10" strokeLinecap="round" />
    <path d="M200 212H298" stroke="#e2574c" strokeWidth="8" strokeLinecap="round" />
    <circle cx="200" cy="212" r="13" fill="#23303c" />
  </>
);

/* ---- Kinroth: springs and stillness -------------------------------------------------------------------- */

const hundred = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#e9c7bb"], [0.68, "#dba999"], [0.69, "#8a5a66"], [1, "#6e4256"]] : [[0, "#7d4a63"], [0.68, "#5b3049"], [0.69, "#3d1f33"], [1, "#2d1526"]]} />
    </defs>
    <Ground u={u} />
    <circle cx="214" cy="176" r="118" fill={alt ? "#f7e3d6" : "#f0a987"} />
    <rect x="16" y="336" width="368" height="18" rx="9" fill={alt ? "#3d1f33" : "#d9b7a4"} />
    <path d="M40 354V392M360 354V392" stroke={alt ? "#3d1f33" : "#d9b7a4"} strokeWidth="11" />
    <path d="M58 262C64 238 98 236 104 262C106 276 100 286 92 290C112 300 140 322 172 326C186 328 200 326 210 318L330 152C338 142 356 154 350 166L246 334C240 342 232 344 222 344H140C108 340 78 316 68 290C60 284 56 274 58 262Z" fill={alt ? "#6e4256" : "#2a1322"} />
    <path d="M94 294C128 282 172 272 216 268" fill="none" stroke={alt ? "#c98a74" : "#f6d3bf"} strokeWidth="13" strokeLinecap="round" />
    <path d="M56 262C48 252 44 236 58 230C72 222 98 230 104 252" fill={alt ? "#3d1f33" : "#170a13"} />
  </>
);
const springs = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#f3e4da"], [1, "#d9b8a8"]]} />
    </defs>
    <Ground u={u} />
    {[0, 1, 2, 3].map((i) => {
      const x = 82 + i * 78;
      const c = ["#c2434f", "#6e4256", "#3f7a86", "#d9963c"][i];
      const n = 9 + i;
      const h = 236 / n;
      return (
        <g key={i}>
          <path d={`M${x} 40V84M${x} 320V372`} stroke="#4b3d42" strokeWidth="6" />
          <circle cx={x} cy="380" r="11" fill="none" stroke="#4b3d42" strokeWidth="6" />
          {Array.from({ length: n }, (_, k) => (
            <path key={k} d={`M${x - 23} ${84 + k * h}C${x - 23} ${84 + k * h + h * 0.7} ${x + 23} ${84 + k * h + h * 0.3} ${x + 23} ${84 + (k + 1) * h}`} fill="none" stroke={c} strokeWidth="8" strokeLinecap="round" />
          ))}
          {Array.from({ length: n - 1 }, (_, k) => (
            <path key={k} d={`M${x + 23} ${84 + (k + 1) * h}C${x + 23} ${84 + (k + 1) * h - h * 0.4} ${x - 23} ${84 + (k + 1) * h + h * 0.4} ${x - 23} ${84 + (k + 1) * h}`} fill="none" stroke={c} strokeOpacity="0.38" strokeWidth="7" strokeLinecap="round" />
          ))}
        </g>
      );
    })}
    <rect x="-200" y="26" width="800" height="20" fill="#6e4256" />
  </>
);
const studio = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#f6d9b8"], [1, "#e9b48c"]] : [[0, "#c9a3a8"], [1, "#a1707e"]]} />
      <Lin id={`${u}in`} s={[[0, "#fff6e6"], [1, "#f6d2b0"]]} />
    </defs>
    <Ground u={u} />
    <rect x="28" y="64" width="344" height="316" fill="#4a2538" />
    <rect x="44" y="118" width="312" height="262" fill={f(u, "in")} />
    <rect x="44" y="78" width="312" height="40" fill="#6e4256" />
    <circle cx="86" cy="98" r="9" fill="#f0a987" />
    <path d="M108 98h108" stroke="#f7e3d6" strokeWidth="9" strokeLinecap="round" />
    <path d="M156 118V380M250 118V380" stroke="#4a2538" strokeWidth="9" />
    {alt ? (
      <>
        <path d="M160 122L206 142V398L160 380Z" fill="#6e4256" />
        <circle cx="198" cy="270" r="5" fill="#f0a987" />
        <path d="M60 330H140M268 330H346" stroke="#a1707e" strokeWidth="13" strokeLinecap="round" />
        <path d="M76 336v36M126 336v36M282 336v36M334 336v36" stroke="#a1707e" strokeWidth="7" />
      </>
    ) : (
      <>
        <path d="M44 118H156V300L44 330Z" fill="#e4cbb4" />
        <path d="M254 118H356V336L254 306Z" fill="#e4cbb4" />
        <path d="M64 150h70M64 172h48M272 150h64" stroke="#c4a184" strokeWidth="7" strokeLinecap="round" />
        <g transform="translate(203 236) rotate(-6)">
          <path d="M0 -58L-28 -26M0 -58L28 -26" stroke="#4a2538" strokeWidth="3" />
          <rect x="-40" y="-28" width="80" height="62" rx="4" fill="#f0a987" />
          <path d="M-24 -8H24M-24 10H12" stroke="#4a2538" strokeWidth="7" strokeLinecap="round" />
        </g>
      </>
    )}
    <rect x="-1200" y="380" width="2800" height="2300" fill={alt ? "#c98a64" : "#7e5262"} />
  </>
);

/* ---- Ardosa: red rock ------------------------------------------------------------------------------------ */

function Rocks({ a, b, y = 0 }: { a: string; b: string; y?: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path d="M-200 260V196H-120L-104 150H-40L-28 176H16L30 108H48L56 84H120L130 112H148L160 170H214L226 128H262L272 92H330L340 128H372L388 186H470L486 160H640V260Z" fill={b} />
      <path d="M30 108H48L56 84H88V260H16V176ZM226 128H262L272 92H298V260H214V170ZM-104 150H-70V260H-120V196Z" fill={a} />
      <path d="M-200 214H640M-200 236H640" stroke="#000" strokeOpacity="0.12" strokeWidth="5" />
    </g>
  );
}
const pool = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#17184a"], [0.45, "#564a9a"], [0.7, "#d98a96"], [1, "#d98a96"]] : [[0, "#5d5aa8"], [0.35, "#d58a9a"], [0.6, "#ffc48c"], [1, "#ffc48c"]]} />
      <Lin id={`${u}water`} s={alt ? [[0, "#5a5ab0"], [0.4, "#2a4f8c"], [1, "#12264e"]] : [[0, "#f2a07c"], [0.3, "#4aa0a8"], [1, "#17616e"]]} />
    </defs>
    <Ground u={u} />
    {alt ? [[60, 40], [140, 70], [250, 34], [330, 78], [366, 26], [200, 56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#fff" />) : <circle cx="180" cy="120" r="30" fill="#fff1d2" />}
    <Rocks a={alt ? "#8a4a6a" : "#e2703f"} b={alt ? "#5a2f58" : "#a8432a"} y={18} />
    <rect x="-200" y="278" width="800" height="14" fill={alt ? "#d8c6c0" : "#f8e2c8"} />
    <rect x="-1200" y="292" width="2800" height="2300" fill={f(u, "water")} />
    <g opacity="0.34" transform="translate(0 584) scale(1 -1)">
      <Rocks a={alt ? "#8a4a6a" : "#ffb184"} b={alt ? "#5a2f58" : "#c8603c"} y={32} />
    </g>
    {[318, 344, 372, 408].map((y, i) => (
      <path key={y} d={`M${20 + i * 26} ${y}q34 -8 68 0t68 0M${250 - i * 18} ${y + 10}q28 -7 56 0t56 0`} fill="none" stroke="#fff" strokeOpacity="0.42" strokeWidth="4" strokeLinecap="round" />
    ))}
    <path d="M300 286l12 -40h58l-9 14h-42l-7 26z" fill={alt ? "#e9ddf0" : "#fff"} />
    <path d="M54 280V170M10 178C30 150 80 150 100 178Z" fill={alt ? "#d98a96" : "#fff4e2"} stroke={alt ? "#e9ddf0" : "#7a3a22"} strokeWidth="5" />
  </>
);
const breakfast = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#fbe3c4"], [0.5, "#fff3df"], [1, "#fff3df"]]} />
    </defs>
    <Ground u={u} />
    <circle cx="110" cy="98" r="40" fill="#ffd08a" />
    <Rocks a="#e88a5c" b="#c45c38" y={16} />
    <rect x="-200" y="268" width="800" height="14" fill="#8a4a2c" />
    <rect x="-1200" y="282" width="2800" height="2300" fill="#f4e4cf" />
    <ellipse cx="180" cy="370" rx="122" ry="42" fill="#000" opacity="0.12" />
    <ellipse cx="176" cy="360" rx="122" ry="42" fill="#fff" />
    <ellipse cx="176" cy="358" rx="88" ry="28" fill="#efe6da" />
    <path d="M110 354C108 316 150 306 176 330C204 304 246 318 242 354C224 372 128 372 110 354Z" fill="#d98a3c" />
    <path d="M132 334L144 362M160 324L166 366M192 324L188 366M220 334L210 362" stroke="#a85f1e" strokeWidth="5" strokeLinecap="round" />
    <path d="M296 300H356L348 372H304Z" fill="#fff" opacity="0.65" />
    <path d="M300 322H352L348 368H304Z" fill="#ff9d3c" />
    <path d="M330 306L346 266" stroke="#c45c38" strokeWidth="5" strokeLinecap="round" />
  </>
);
const windowed = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#5a3020"], [1, "#3a1c12"]]} />
      <Lin id={`${u}sky`} s={[[0, "#7a86c8"], [0.6, "#ffd0a4"], [1, "#ffd0a4"]]} />
      <clipPath id={`${u}win`}>
        <path d="M66 320V150A134 118 0 0 1 334 150V320Z" />
      </clipPath>
    </defs>
    <Ground u={u} />
    <g clipPath={f(u, "win")}>
      <rect x="40" y="20" width="320" height="320" fill={f(u, "sky")} />
      <Rocks a="#e2703f" b="#a8432a" y={64} />
    </g>
    <path d="M66 320V150A134 118 0 0 1 334 150V320Z" fill="none" stroke="#e8c49c" strokeWidth="13" />
    <path d="M200 34V320" stroke="#e8c49c" strokeWidth="7" />
    <path d="M-20 420V356C-20 340 0 332 40 332H360C400 332 420 340 420 356V2600H-20Z" fill="#f8ecdc" />
    <path d="M-20 388H420V430H-20Z" fill="#c45c38" />
    <rect x="52" y="302" width="116" height="48" rx="18" fill="#fff" />
    <rect x="232" y="302" width="116" height="48" rx="18" fill="#fff" />
    <path d="M52 334C80 346 140 346 168 334M232 334C260 346 320 346 348 334" stroke="#e0cdb6" strokeWidth="4" fill="none" />
  </>
);

/* ---- Halsetter: the house, never the buyer ------------------------------------------------------------------ */

const sign = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#bfe0ea"], [0.62, "#e8f1ec"], [0.63, "#8fb07a"], [1, "#6c9159"]]} />
    </defs>
    <Ground u={u} />
    <path d="M-60 318C-70 210 60 196 66 318ZM330 318C326 188 470 190 470 318Z" fill="#5f8a63" />
    <path d="M94 92H300V104H106V420H94Z" fill="#fdfbf5" />
    <path d="M94 92H300V104H106" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="2" />
    <path d="M140 104V126M264 104V126" stroke="#7f8b92" strokeWidth="5" />
    <rect x="124" y="126" width="160" height="124" rx="4" fill="#24566e" />
    <path d="M204 146L240 176V212H168V176Z" fill="none" stroke="#f3c9a0" strokeWidth="8" strokeLinejoin="round" />
    <path d="M150 230H258" stroke="#fdfbf5" strokeWidth="7" strokeLinecap="round" />
    <path d="M140 250V262M268 250V262" stroke="#7f8b92" strokeWidth="4" />
    <rect x="132" y="262" width="144" height="34" rx="3" fill="#f3a37a" />
    <path d="M156 279H252" stroke="#24353f" strokeWidth="8" strokeLinecap="round" />
  </>
);
const porchlight = ({ u, alt }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={alt ? [[0, "#8fc6dc"], [0.7, "#dff0ee"], [1, "#dff0ee"]] : [[0, "#1f3a5c"], [0.45, "#6a6a9c"], [0.72, "#f2ab88"], [1, "#f2ab88"]]} />
      <Rad id={`${u}lamp`} s={[[0, "#ffe6a8", 0.95], [0.4, "#ffcf7a", 0.4], [1, "#ffcf7a", 0]]} />
    </defs>
    <Ground u={u} />
    <path d="M286 330C262 250 250 160 312 96C330 60 420 66 440 120C480 170 460 280 420 330Z" fill={alt ? "#4f7d53" : "#1a2c3e"} />
    <path d="M346 340C352 280 340 230 350 180" stroke={alt ? "#6b4a30" : "#0f1c2a"} strokeWidth="13" fill="none" />
    <path d="M20 200L160 104L300 200Z" fill={alt ? "#46545c" : "#142233"} />
    <rect x="42" y="198" width="236" height="142" fill={alt ? "#fbf6ea" : "#d8c3b4"} />
    <path d="M12 236H308V250H12Z" fill={alt ? "#46545c" : "#142233"} />
    {[28, 112, 206, 290].map((x) => (
      <rect key={x} x={x - 5} y="250" width="10" height="92" fill={alt ? "#fff" : "#efdccd"} />
    ))}
    <rect x="142" y="262" width="42" height="80" fill="#24566e" />
    <rect x="62" y="264" width="38" height="42" fill={alt ? "#8fb7c4" : "#ffd98f"} />
    <rect x="222" y="264" width="38" height="42" fill={alt ? "#8fb7c4" : "#ffd98f"} />
    <rect x="142" y="140" width="36" height="34" fill={alt ? "#8fb7c4" : "#ffd98f"} />
    {alt ? null : <circle cx="196" cy="268" r="62" fill={f(u, "lamp")} />}
    <rect x="2" y="340" width="316" height="12" fill={alt ? "#d9cbb4" : "#8a6f66"} />
    <rect x="-1200" y="352" width="2800" height="2300" fill={alt ? "#7fa866" : "#2c4a44"} />
    <path d="M136 352H190L236 700H70Z" fill={alt ? "#e6dac4" : "#7a6a6c"} />
  </>
);
const plan = ({ u }: P) => (
  <>
    <defs>
      <Lin id={`${u}bg`} s={[[0, "#2c6884"], [1, "#1a4358"]]} />
    </defs>
    <Ground u={u} />
    {Array.from({ length: 21 }, (_, i) => (
      <path key={i} d={`M${i * 40 - 200} -200V2600M-200 ${i * 40 - 200}H600`} stroke="#fff" strokeOpacity="0.07" strokeWidth="2" />
    ))}
    <g fill="none" stroke="#f2efe4" strokeWidth="9" strokeLinejoin="round">
      <path d="M62 70H338V380H250M190 380H62V70" />
      <path d="M62 196H150M200 196H214V70M214 196H250M306 196H338M190 380V286M190 246V240H62" />
    </g>
    <path d="M190 380A60 60 0 0 1 250 320M150 196A50 50 0 0 1 200 146M250 196A56 56 0 0 0 306 252" fill="none" stroke="#f3a37a" strokeWidth="4" />
    <rect x="216" y="72" width="120" height="122" fill="#f3a37a" opacity="0.34" />
    <path d="M86 100h70v46H86zM238 300h72v44h-72zM86 288h52v64H86z" fill="none" stroke="#a9d0dd" strokeWidth="4" />
    <path d="M62 44H338M62 36v16M338 36v16" stroke="#f3a37a" strokeWidth="4" />
  </>
);

const SCENES: Record<string, (p: P) => ReactNode> = {
  pot, camp, mug, shoe, wall, ridge, sole, invoice, truck, sheet, van, filter, porch, card, payday, drawer, door, tendays, road,
  chair, apple, corn, clinic, knee, clock, hundred, springs, studio, pool, breakfast, window: windowed, sign, porchlight, plan,
};

export function Art({ scene, alt = false, className }: { scene: string; alt?: boolean; className?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const draw = SCENES[scene];
  return (
    <svg className={className} viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {draw ? draw({ u, alt }) : null}
    </svg>
  );
}
export const SCENE_KEYS = Object.keys(SCENES);

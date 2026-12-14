/* One drawing per link of the fictional Datumvale site, so the preview pane
   says what each page is about before you open it. All drawn here in SVG,
   in one drafting manner: ink hairlines, a soft wash, survey orange for the
   one thing that matters. viewBox 240 × 150. Example artwork. */

import type { ReactNode } from "react";

const rand = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function Survey() {
  const r = rand(11);
  const dots: ReactNode[] = [];
  // Three planes of a room corner in perspective: back wall, left wall, floor.
  for (let i = 0; i < 900; i++) {
    const plane = r();
    let x: number;
    let y: number;
    if (plane < 0.42) {
      x = 70 + r() * 120;
      y = 22 + r() * 76;
      if (x > 118 && x < 162 && y > 36 && y < 76) continue; // the window
    } else if (plane < 0.68) {
      const t = r();
      const v = r();
      x = t * 70;
      const top = 22 * t;
      const bot = 140 - 42 * t;
      y = top + v * (bot - top);
    } else {
      const t = r();
      const v = r();
      y = 98 + v * 50;
      const half = 60 + (y - 98) * 1.9;
      x = 130 + (t - 0.5) * 2 * half;
    }
    const depth = y > 98 ? (y - 98) / 50 : 0.15 + r() * 0.2;
    dots.push(<circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={0.55 + depth * 0.5} className="dw-dot" opacity={(0.35 + depth * 0.6).toFixed(2)} />);
  }
  return (
    <>
      {dots}
      <path d="M0 0L70 22H190M70 22V98L0 140M70 98H190L240 140" className="dw-hair" strokeDasharray="1 3" />
      <path d="M118 36h44v40h-44z" className="dw-hair" strokeDasharray="2 2" />
      <g className="dw-acc">
        <path d="M168 132l6-22 6 22M174 110v-6" />
        <circle cx="174" cy="101" r="3.4" />
        <circle cx="174" cy="101" r="9" className="dw-ring" />
        <circle cx="174" cy="101" r="16" className="dw-ring" />
      </g>
    </>
  );
}

function PlanBase({ children }: { children?: ReactNode }) {
  return (
    <>
      <path d="M24 20h192v110H24z" className="dw-wall" />
      <path d="M110 20v52M110 90v40M24 72h64M110 72h106M160 72v58" className="dw-ln" />
      <path d="M88 72a14 14 0 0 1 14 14M110 72" className="dw-hair" />
      {children}
    </>
  );
}

function Condition() {
  const pins: [number, number][] = [
    [62, 44],
    [176, 40],
    [136, 104],
    [64, 104],
  ];
  return (
    <PlanBase>
      <path d="M190 84l-6 6 4 4-5 6 3 5-4 7" className="dw-acc" strokeDasharray="2 1.5" />
      {pins.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="6.5" className="dw-pin" />
          <text x={x} y={y + 2.4} textAnchor="middle" className="dw-pin-t">
            {i + 1}
          </text>
        </g>
      ))}
    </PlanBase>
  );
}

function Photos() {
  const cams: [number, number, number][] = [
    [50, 50, 20],
    [180, 46, 150],
    [130, 110, -60],
    [60, 112, -30],
  ];
  return (
    <PlanBase>
      {cams.map(([x, y, a], i) => {
        const rad = (a * Math.PI) / 180;
        const s = 0.5;
        const L = 34;
        const p1 = [x + L * Math.cos(rad - s), y + L * Math.sin(rad - s)];
        const p2 = [x + L * Math.cos(rad + s), y + L * Math.sin(rad + s)];
        return (
          <g key={i}>
            <path d={`M${x} ${y}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}A${L} ${L} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}z`} className="dw-wash-acc" />
            <circle cx={x} cy={y} r="3" className="dw-pin" />
          </g>
        );
      })}
    </PlanBase>
  );
}

function Plans() {
  return (
    <>
      <path d="M30 24h180v12H42v70h-12z" className="dw-poche" />
      <path d="M122 36v40h-8V36zM122 96v34h-8V96z" className="dw-poche" />
      <path d="M42 106h72v-6H42z" className="dw-poche" />
      <path d="M114 76h8M114 96h8" className="dw-ln" />
      <path d="M122 76v20" className="dw-ln" />
      <path d="M122 76a20 20 0 0 1-20 20" className="dw-hair" />
      <path d="M150 36v94M150 60h60" className="dw-hair" strokeDasharray="1.5 2" />
      <g className="dw-acc">
        <path d="M42 120h72M42 116v8M114 116v8" />
        <text x="78" y="134" textAnchor="middle" className="dw-acc-t">
          7 200
        </text>
      </g>
      <text x="80" y="66" textAnchor="middle" className="dw-t">
        Studio
      </text>
      <text x="180" y="98" textAnchor="middle" className="dw-t">
        Store
      </text>
    </>
  );
}

function Sections() {
  const hatch: ReactNode[] = [];
  for (let i = 0; i < 26; i++) hatch.push(<path key={i} d={`M${18 + i * 8} 138l8-8`} className="dw-hair" />);
  return (
    <>
      {hatch}
      <path d="M10 130h220" className="dw-ln" />
      <path d="M40 130V40l60-24 60 24v90" className="dw-ln" />
      {[100, 70, 40].map((y) => (
        <path key={y} d={`M40 ${y}h120v5H40z`} className="dw-poche" />
      ))}
      <path d="M36 130V40h4v90zM160 130V40h4v90z" className="dw-poche" />
      <path d="M70 100v-25M70 70v-25" className="dw-hair" />
      {[
        [130, "+0.00"],
        [100, "+3.60"],
        [70, "+7.20"],
        [40, "+10.80"],
      ].map(([y, t]) => (
        <g key={t as string} className="dw-acc">
          <path d={`M174 ${y}h14M178 ${(y as number) - 5}l4 5 4-5z`} />
          <text x="192" y={(y as number) + 2} className="dw-acc-t">
            {t}
          </text>
        </g>
      ))}
    </>
  );
}

function Schedules() {
  const rows = [
    ["D01", "910 × 2100", "Oak", "FD30"],
    ["D02", "826 × 2040", "Steel", "FD60"],
    ["D03", "910 × 2100", "Oak", "—"],
    ["D04", "1810 × 2100", "Glass", "—"],
    ["D05", "726 × 2040", "Oak", "FD30"],
    ["D06", "910 × 2100", "Oak", "—"],
  ];
  return (
    <>
      <rect x="16" y="16" width="208" height="118" className="dw-paper" />
      <path d="M16 32h208" className="dw-ln" />
      {["Door", "Size", "Leaf", "Fire"].map((h, i) => (
        <text key={h} x={24 + [0, 40, 120, 170][i]} y="27" className="dw-th">
          {h}
        </text>
      ))}
      {rows.map((r, i) => (
        <g key={r[0]}>
          {i === 3 ? <rect x="17" y={33 + i * 16} width="206" height="16" className="dw-wash-acc" /> : null}
          {r.map((c, j) => (
            <text key={j} x={24 + [0, 40, 120, 170][j]} y={45 + i * 16} className="dw-td">
              {c}
            </text>
          ))}
          <path d={`M16 ${48 + i * 16}h208`} className="dw-hair" />
        </g>
      ))}
    </>
  );
}

function iso(x: number, y: number, z: number): [number, number] {
  return [120 + (x - y) * 0.87, 96 + (x + y) * 0.5 - z];
}
function Box({ x, y, w, d, h, acc }: { x: number; y: number; w: number; d: number; h: number; acc?: boolean }) {
  const P = (a: number, b: number, c: number) => iso(a, b, c).map((n) => n.toFixed(1)).join(" ");
  return (
    <g className={acc ? "dw-box dw-box-acc" : "dw-box"}>
      <path d={`M${P(x, y, h)}L${P(x + w, y, h)}L${P(x + w, y + d, h)}L${P(x, y + d, h)}z`} className="dw-top" />
      <path d={`M${P(x, y + d, 0)}L${P(x + w, y + d, 0)}L${P(x + w, y + d, h)}L${P(x, y + d, h)}z`} className="dw-left" />
      <path d={`M${P(x + w, y, 0)}L${P(x + w, y + d, 0)}L${P(x + w, y + d, h)}L${P(x + w, y, h)}z`} className="dw-right" />
    </g>
  );
}

function Assets() {
  const [tx, ty] = iso(30, 10, 44);
  const [ux, uy] = iso(70, 46, 26);
  return (
    <>
      <path d={`M${iso(-40, -40, 0).join(" ")}L${iso(110, -40, 0).join(" ")}L${iso(110, 90, 0).join(" ")}L${iso(-40, 90, 0).join(" ")}z`} className="dw-wash" />
      <Box x={0} y={0} w={60} d={26} h={30} acc />
      <Box x={64} y={40} w={26} d={26} h={22} />
      <Box x={-30} y={46} w={20} d={20} h={34} />
      <path d={`M${tx} ${ty}L${tx + 30} ${ty - 22}h40`} className="dw-acc" />
      <text x={tx + 34} y={ty - 26} className="dw-acc-t">
        AHU-01
      </text>
      <path d={`M${ux} ${uy}L${ux + 26} ${uy - 10}h34`} className="dw-ln" />
      <text x={ux + 30} y={uy - 14} className="dw-t">
        B-02
      </text>
    </>
  );
}

function Manual() {
  return (
    <>
      <path d="M120 30c-30-8-62-8-92 0v100c30-8 62-8 92 0z" className="dw-paper" />
      <path d="M120 30c30-8 62-8 92 0v100c-30-8-62-8-92 0z" className="dw-paper" />
      <path d="M120 30v100" className="dw-ln" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M38 ${48 + i * 10}c22-4 44-4 70 0`} className="dw-hair" />
      ))}
      <path d="M134 46h64v44h-64z" className="dw-ln" />
      <path d="M134 68h30v22M164 46v10" className="dw-hair" />
      <rect x="164" y="68" width="34" height="22" className="dw-wash-acc" />
      <path d="M134 104c20-4 40-4 64 0M134 114c20-4 40-4 48 0" className="dw-hair" />
    </>
  );
}

function cloud(x: number, y: number, w: number, h: number, r = 5) {
  let d = `M${x} ${y}`;
  const nx = Math.round(w / (r * 1.6));
  const ny = Math.round(h / (r * 1.6));
  const pts: [number, number][] = [];
  for (let i = 1; i <= nx; i++) pts.push([x + (i * w) / nx, y]);
  for (let i = 1; i <= ny; i++) pts.push([x + w, y + (i * h) / ny]);
  for (let i = 1; i <= nx; i++) pts.push([x + w - (i * w) / nx, y + h]);
  for (let i = 1; i <= ny; i++) pts.push([x, y + h - (i * h) / ny]);
  for (const [a, b] of pts) d += `A${r} ${r} 0 0 1 ${a.toFixed(1)} ${b.toFixed(1)}`;
  return d;
}

function Architects() {
  return (
    <>
      <rect x="52" y="30" width="150" height="100" className="dw-paper" transform="translate(16 -12)" />
      <rect x="44" y="34" width="150" height="100" className="dw-paper" transform="translate(8 -6)" />
      <rect x="44" y="34" width="150" height="100" className="dw-paper" />
      <path d="M56 46h96v74H56zM104 46v34M56 80h96" className="dw-ln" />
      <path d="M160 108h28v20h-28zM160 116h28" className="dw-hair" />
      <path d={cloud(112, 86, 34, 28)} className="dw-acc" />
      <path d="M140 80l5-8 5 8z" className="dw-acc" />
    </>
  );
}

function Contractors() {
  const items = ["Skirting, room 0.07", "Door closer, D04", "Sealant, window W12", "Ceiling tile, 1.03"];
  return (
    <>
      {items.map((t, i) => (
        <g key={t}>
          <rect x="24" y={26 + i * 26} width="12" height="12" className={i < 2 ? "dw-check-on" : "dw-check"} />
          {i < 2 ? <path d={`M27 ${32 + i * 26}l3 3 5-6`} className="dw-tick" /> : null}
          <text x="44" y={36 + i * 26} className={i < 2 ? "dw-t dw-done" : "dw-t"}>
            {t}
          </text>
        </g>
      ))}
      <path d="M150 24h70v100h-70zM150 74h70M186 24v50" className="dw-ln" />
      <circle cx="200" cy="96" r="6" className="dw-pin" />
      <circle cx="168" cy="46" r="6" className="dw-pin-done" />
    </>
  );
}

function Owners() {
  const floors: ReactNode[] = [];
  for (let i = 0; i < 5; i++) {
    const z = i * 16;
    floors.push(
      <g key={i} transform={`translate(0 ${-z})`}>
        <Box x={-10} y={-10} w={70} d={50} h={14} acc={i === 3} />
      </g>,
    );
  }
  const [cx, cy] = iso(60, 15, 3 * 16 + 7);
  return (
    <>
      {floors}
      <path d={`M${cx} ${cy}l22 -12h40`} className="dw-acc" />
      <text x={cx + 24} y={cy - 16} className="dw-acc-t">
        Level 3 · 1 240 m²
      </text>
    </>
  );
}

function Heritage() {
  const course: ReactNode[] = [];
  for (let row = 0; row < 18; row++) {
    const y = 26 + row * 6;
    course.push(<path key={`h${row}`} d={`M30 ${y}h180`} className="dw-hair" />);
    for (let k = 0; k < 15; k++) {
      const x = 30 + k * 12 + (row % 2 ? 6 : 0);
      if (x < 210) course.push(<path key={`v${row}-${k}`} d={`M${x} ${y}v6`} className="dw-hair" />);
    }
  }
  const arch = (x: number) => `M${x} 128V76a16 16 0 0 1 32 0v52z`;
  return (
    <>
      {course}
      <path d="M30 26h180v104H30z" className="dw-ln" />
      {[46, 104, 162].map((x, i) => (
        <path key={x} d={arch(x)} className={i === 1 ? "dw-arch dw-arch-acc" : "dw-arch"} />
      ))}
      <path d="M24 26h192M24 20h192v6" className="dw-ln" />
    </>
  );
}

function Libraries() {
  const runs: ReactNode[] = [];
  for (let i = 0; i < 7; i++) runs.push(<rect key={i} x={40 + i * 16} y="38" width="6" height="74" className="dw-wash" />);
  return (
    <>
      <path d="M24 24h192v102H24z" className="dw-wall" />
      {runs}
      {[0, 1, 2].map((i) => (
        <rect key={i} x="170" y={40 + i * 26} width="34" height="12" rx="2" className={i === 1 ? "dw-wash-acc" : "dw-paper"} />
      ))}
      <path d="M156 24v102" className="dw-hair" strokeDasharray="2 2" />
    </>
  );
}

function Schools() {
  return (
    <>
      <path d="M20 30h200v90H20z" className="dw-wall" />
      <path d="M20 66h200M20 84h200" className="dw-ln" />
      {[60, 100, 140, 180].map((x) => (
        <path key={x} d={`M${x} 30v36M${x} 84v36`} className="dw-ln" />
      ))}
      <rect x="101" y="85" width="38" height="34" className="dw-wash-acc" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
        <circle key={i} cx={30 + i * 18} cy="75" r="1.2" className="dw-dot" />
      ))}
    </>
  );
}

function Housing() {
  const house = (x: number, acc: boolean) => (
    <g key={x}>
      <path d={`M${x} 124V66l24-22 24 22v58z`} className={acc ? "dw-arch dw-arch-acc" : "dw-paper"} />
      <path d={`M${x + 8} 78h12v14h-12zM${x + 28} 78h12v14h-12zM${x + 8} 104h12v20h-12zM${x + 28} 102h12v12h-12z`} className="dw-ln" />
    </g>
  );
  return (
    <>
      {[24, 72, 120, 168].map((x, i) => house(x, i === 2))}
      <path d="M14 124h212" className="dw-ln" />
    </>
  );
}

function Guide() {
  const stops: [number, number][] = [
    [44, 110],
    [64, 46],
    [134, 40],
    [190, 64],
    [170, 112],
  ];
  return (
    <PlanBase>
      <path d={`M${stops.map((p) => p.join(" ")).join("L")}`} className="dw-acc" strokeDasharray="3 3" />
      {stops.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="7" className="dw-pin" />
          <text x={x} y={y + 2.5} textAnchor="middle" className="dw-pin-t">
            {i + 1}
          </text>
        </g>
      ))}
    </PlanBase>
  );
}

function Standards() {
  return (
    <>
      <rect x="40" y="22" width="160" height="108" className="dw-paper" />
      <path d="M40 92h160M120 92v38M40 110h80M160 110v20" className="dw-ln" />
      {[
        [80, 100, "Project"],
        [80, 120, "Sheet"],
        [140, 120, "Scale"],
        [180, 120, "Rev"],
      ].map(([x, y, t]) => (
        <text key={t as string} x={x as number} y={y as number} textAnchor="middle" className="dw-t">
          {t}
        </text>
      ))}
      <rect x="161" y="111" width="38" height="18" className="dw-wash-acc" />
      <path d="M180 111V60h24" className="dw-acc" />
      <text x="206" y="63" className="dw-acc-t">
        A
      </text>
      <path d="M56 36h72v44H56z" className="dw-hair" strokeDasharray="2 2" />
    </>
  );
}

function Releases() {
  const marks = ["0.7", "0.8", "0.9", "1.0", "1.1"];
  return (
    <>
      <path d="M20 90h200" className="dw-ln" />
      {marks.map((m, i) => (
        <g key={m}>
          <circle cx={36 + i * 42} cy="90" r={i === 4 ? 6 : 4} className={i === 4 ? "dw-pin" : "dw-check"} />
          <text x={36 + i * 42} y="114" textAnchor="middle" className={i === 4 ? "dw-acc-t" : "dw-t"}>
            {m}
          </text>
          <path d={`M${36 + i * 42} 80V${44 + (i % 2) * 12}`} className="dw-hair" />
          <rect x={30 + i * 42} y={36 + (i % 2) * 12} width="34" height="8" className={i === 4 ? "dw-wash-acc" : "dw-wash"} />
        </g>
      ))}
    </>
  );
}

function About() {
  const rings: ReactNode[] = [];
  for (let i = 0; i < 7; i++) rings.push(<path key={i} d={`M${20 + i * 4} ${118 - i * 2}c40 ${-30 + i * 2} 140 ${-30 + i * 2} ${200 - i * 8} 0`} className="dw-hair" />);
  return (
    <>
      {rings}
      <path d="M120 30l-26 44h52z" className="dw-ln" />
      <path d="M86 74h68" className="dw-acc" />
      <circle cx="120" cy="74" r="3" className="dw-pin" />
    </>
  );
}

function Careers() {
  const desks: ReactNode[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      const x = 40 + c * 40;
      const y = 36 + r * 30;
      desks.push(<rect key={`${r}${c}`} x={x} y={y} width="30" height="14" className={r === 1 && c === 2 ? "dw-wash-acc" : "dw-paper"} />);
      desks.push(<circle key={`c${r}${c}`} cx={x + 15} cy={y + 20} r="3.2" className="dw-check" />);
    }
  return (
    <>
      <path d="M24 22h192v110H24z" className="dw-wall" />
      {desks}
    </>
  );
}

function Contact() {
  return (
    <>
      <path d="M0 96c40-10 80 14 120 4s80-24 120-12" className="dw-river" />
      {[30, 70, 110, 150, 190].map((x) => (
        <path key={x} d={`M${x} 10v${x % 80 === 30 ? 74 : 140}`} className="dw-street" />
      ))}
      {[30, 60, 124].map((y) => (
        <path key={y} d={`M0 ${y}h240`} className="dw-street" />
      ))}
      <path d="M128 52c0-8 6-14 13-14s13 6 13 14c0 10-13 22-13 22s-13-12-13-22z" className="dw-pin" />
      <circle cx="141" cy="52" r="4" className="dw-paper" />
    </>
  );
}

const MAP: Record<string, () => ReactNode> = {
  "#survey": Survey,
  "#condition": Condition,
  "#photos": Photos,
  "#plans": Plans,
  "#sections": Sections,
  "#schedules": Schedules,
  "#assets": Assets,
  "#manual": Manual,
  "#architects": Architects,
  "#contractors": Contractors,
  "#owners": Owners,
  "#heritage": Heritage,
  "#libraries": Libraries,
  "#schools": Schools,
  "#housing": Housing,
  "#guide": Guide,
  "#standards": Standards,
  "#releases": Releases,
  "#about": About,
  "#careers": Careers,
  "#contact": Contact,
};

export function LinkDrawing({ href, className }: { href: string; className?: string }) {
  const Draw = MAP[href] ?? About;
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden="true" focusable="false">
      <Draw />
    </svg>
  );
}

export const DRAWN = Object.keys(MAP);

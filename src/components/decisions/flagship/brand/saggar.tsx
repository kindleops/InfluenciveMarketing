import { tile, tileOpts, type TilesShape } from "./marks";
import { Cast, Fall, Grain, Light, Lin, Lines, Lock, Mk, Person, Phone, Shadow, T, U, badOn, inkOn, pal, wrap, type Thing, type View } from "./parts";

/* Saggar Tile Works, applied. Every pattern here is laid from the mark's own two tiles. */

/** A small repeatable shuffle: the same wall every time. */
const pick = (i: number, j: number, n: number) => {
  const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return Math.floor((h - Math.floor(h)) * n);
};

/** Which tile, which way up and which glaze, by the position's own logic. */
function laid(p: string, i: number, j: number): { k: "a" | "b"; r: number; c: "slip" | "tin" | "deep" } {
  if (p === "hand") return { k: pick(i, j, 5) < 3 ? "a" : "b", r: pick(j, i, 4) * 90, c: (["slip", "slip", "slip", "tin", "deep"] as const)[pick(i + 7, j + 3, 5)] };
  if (p === "exact") return { k: (i + j) % 2 ? "b" : "a", r: ((i % 2) * 90 + (j % 2) * 270 + ((i + j) % 2 ? 180 : 0)) % 360, c: "slip" };
  // Everyday: the S itself, over and over, big and plain.
  const x = i % 2;
  const y = j % 2;
  return { k: x === y ? "a" : "b", r: y ? 180 : 0, c: ((i >> 1) + (j >> 1)) % 2 ? "tin" : "slip" };
}

/** A field of tiles, `cols` by `rows`, each `t` units, joint included. `skip` leaves a hole for the mark. */
export function Field({ v, id, x, y, cols, rows, t, skip, base, shades }: { v: View; id: string; x: number; y: number; cols: number; rows: number; t: number; skip?: (i: number, j: number) => boolean; base?: string; shades?: Partial<Record<"slip" | "tin" | "deep", string>> }) {
  const c = pal(v);
  const s = v.shape as TilesShape;
  const j = (s.joint / 45) * t;
  const u = t - j;
  const o = tileOpts(s, "master", 1);
  const f = u / 45;
  const col = { slip: c.slip, tin: c.tin, deep: "#1c6350", ...shades };
  const cells = [];
  for (let r = 0; r < rows; r++)
    for (let q = 0; q < cols; q++) {
      if (skip?.(q, r)) continue;
      const w = laid(v.p.id, q, r);
      const wob = s.loose * (pick(q + 3, r + 9, 5) - 2) * 0.5;
      cells.push(<use key={`${q}-${r}`} href={`#${v.uid}-${id}${w.k}`} fill={col[w.c]} transform={`translate(${+(x + q * t + j / 2).toFixed(2)} ${+(y + r * t + j / 2).toFixed(2)}) rotate(${+(w.r + wob).toFixed(1)} ${+(u / 2).toFixed(2)} ${+(u / 2).toFixed(2)}) scale(${+f.toFixed(4)})`} />);
    }
  return (
    <g>
      <defs>
        <path id={`${v.uid}-${id}a`} d={tile("a", 45, o)} />
        <path id={`${v.uid}-${id}b`} d={tile("b", 45, o)} />
      </defs>
      {base && <rect x={x} y={y} width={cols * t} height={rows * t} fill={base} />}
      {cells}
    </g>
  );
}

/* The same warm light from the right as the van, late in the day, so the showroom’s own lamps carry out onto the pavement. */
const PANES: [x: number, w: number][] = [[108, 244], [372, 244], [760, 184], [964, 128]];
const FRONT: Thing = {
  id: "front",
  alone: true,
  name: "Showroom front",
  about: "A showroom front at dusk, clad in the company’s own tile with the mark set four tiles high, its lamps lighting the pavement",
  w: 1200,
  h: 700,
  mark: [200, 96, 240],
  mm: 3400,
  set: (v) => {
    const u = v.uid;
    return (
      <>
        <Lin id={`${u}-sky`} stops={[[0, "#8d8bc8"], [0.4, "#bdb3dc"], [0.7, "#efc6c6"], [0.9, "#fbd8bf"]]} />
        <rect width="1200" height="700" fill={`url(#${u}-sky)`} />
        <radialGradient id={`${u}-sun`} cx="1200" cy="420" r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff0dc" stopOpacity=".95" />
          <stop offset=".4" stopColor="#ffd9bd" stopOpacity=".4" />
          <stop offset="1" stopColor="#ffd9bd" stopOpacity="0" />
        </radialGradient>
        <rect width="1200" height="700" fill={`url(#${u}-sun)`} />
        {/* the neighbors, in shade on one side and catching the light on the other */}
        <Lin id={`${u}-n1`} x2={1} y2={0.4} stops={[[0, "#7371ab"], [1, "#585690"]]} />
        <path d="M-10 160H74V150H80V630H-10Z" fill={`url(#${u}-n1)`} />
        <path d="M12 196H44V268H12ZM12 312H44V384H12ZM12 428H44V500H12Z" fill="#46447c" opacity=".7" />
        <Lin id={`${u}-n2`} x2={1} y2={0} stops={[[0, "#8c80ae"], [1, "#d9b1ba"]]} />
        <path d="M1120 96H1200V630H1120Z" fill={`url(#${u}-n2)`} />
        <path d="M1158 140H1190V222H1158ZM1158 268H1190V350H1158ZM1158 396H1190V478H1158Z" fill="#6e6496" opacity=".5" />
        <path d="M1120 96H1200" stroke="#ffe9d6" strokeWidth="3" />
        {/* pavement, curb, road */}
        <Lin id={`${u}-pv`} stops={[[0, "#a29ac0"], [1, "#7774a8"]]} />
        <rect y="622" width="1200" height="50" fill={`url(#${u}-pv)`} />
        <rect y="670" width="1200" height="30" fill="#45447a" />
        <Lin id={`${u}-pr`} x2={1} y2={0} stops={[[0, "#1b1452", 0.36], [0.45, "#1b1452", 0.06], [0.75, "#ffd9c4", 0.06], [1, "#ffdcc6", 0.55]]} />
        <rect y="622" width="1200" height="78" fill={`url(#${u}-pr)`} />
        <path d="M150 626L96 670M330 626L298 670M510 626L498 670M690 626L702 670M870 626L904 670M1050 626L1106 670" stroke="#37356c" strokeOpacity=".22" strokeWidth="1.4" />
        {/* the wall’s own color in the stone, then the lamplight over it */}
        <Lin id={`${u}-rf`} stops={[[0, "#0a362c", 0.6], [1, "#0a362c", 0]]} />
        <rect x="80" y="626" width="1040" height="34" fill={`url(#${u}-rf)`} />
        <Lin id={`${u}-sp`} stops={[[0, "#ffe6c8", 0.78], [0.55, "#ffd3ac", 0.42], [1, "#ffcba0", 0.04]]} />
        <g fill={`url(#${u}-sp)`}>
          {[...PANES, [652, 72] as [number, number]].map(([x, w]) => {
            const out = (n: number) => (x + n - 600) * 0.07;
            return (
              <g key={x}>
                {Array.from({ length: 6 }, (_, i) => (
                  <path key={i} d={`M${x + 8 - i * 3} 628H${x + w - 8 + i * 3}L${(x + w - 6 + i * 9 + out(w)).toFixed(0)} 700H${(x + 6 - i * 9 + out(0)).toFixed(0)}Z`} opacity=".19" />
                ))}
              </g>
            );
          })}
        </g>
        <path d="M0 671H1200" stroke="#fff" strokeOpacity=".4" strokeWidth="2" />
        <path d="M0 675H1200" stroke="#1b1840" strokeOpacity=".4" strokeWidth="6" />
        <Lin id={`${u}-ps`} stops={[[0, "#1b1840", 0.66], [1, "#1b1840", 0.04]]} />
        <path d="M592 633H610L600 698H560Z" fill={`url(#${u}-ps)`} />
        <Grain id={`${u}-gg`} x={0} y={622} w={1200} h={78} o={0.045} k={31} />
      </>
    );
  },
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    return (
      <>
        <Shadow v={v} k="a" cx={600} cy={627} rx={590} ry={11} o={0.8} />
        <rect x="80" y="30" width="1040" height="596" fill={c.bottle} />
        <Field v={v} id="w" x={80} y={36} cols={26} rows={9} t={40} skip={(i, j) => i >= 2 && i < 10 && j >= 1 && j < 8} shades={{ slip: "#1b5a49", tin: "#23705c", deep: "#0b382e" }} />
        {/* glaze: every tile catches the light along two edges */}
        <pattern id={`${u}-gl`} x="80" y="36" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M3 2.6H37.4V37" fill="none" stroke="#fff" strokeOpacity=".13" strokeWidth="1.2" />
        </pattern>
        <path d="M80 36H1120V396H80ZM160 76V356H480V76Z" fillRule="evenodd" fill={`url(#${u}-gl)`} />
        <Lin id={`${u}-lit`} x2={1} y2={0.1} stops={[[0, "#120d44", 0.4], [0.3, "#120d44", 0.15], [0.6, "#120d44", 0], [0.84, "#ffd9c4", 0.02], [1, "#ffe0cd", 0.22]]} />
        <radialGradient id={`${u}-sh`} cx="960" cy="110" r="330" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 40) scale(1 .62)">
          <stop offset="0" stopColor="#fff0e2" stopOpacity=".42" />
          <stop offset=".4" stopColor="#ffdccb" stopOpacity=".16" />
          <stop offset="1" stopColor="#ffdccb" stopOpacity="0" />
        </radialGradient>
        <rect x="80" y="36" width="1040" height="364" fill={`url(#${u}-lit)`} />
        <rect x="80" y="36" width="1040" height="364" fill={`url(#${u}-sh)`} />
        <Mk v={v} x={200} y={96} s={240} fill={c.slip} on={c.bottle} cut="large" />
        <Lin id={`${u}-dn`} stops={[[0, "#04150f", 0.6], [1, "#04150f", 0]]} />
        <rect x="80" y="36" width="1040" height="26" fill={`url(#${u}-dn)`} />
        <Lin id={`${u}-cp`} x2={1} y2={0} stops={[[0, "#a9a4ce"], [0.5, c.tin], [1, "#fff6ea"]]} />
        <rect x="60" y="22" width="1080" height="14" fill={`url(#${u}-cp)`} />
        <rect x="60" y="33" width="1080" height="3" fill="#2b2260" opacity=".34" />
        {/* the fascia stands a hand proud of the wall */}
        <rect x="74" y="400" width="1052" height="58" fill={c.tin} />
        <Lin id={`${u}-fa`} x2={1} y2={0} stops={[[0, "#2b2260", 0.2], [0.45, "#2b2260", 0.02], [1, "#ffe0c8", 0.3]]} />
        <rect x="74" y="400" width="1052" height="58" fill={`url(#${u}-fa)`} />
        <path d="M74 401H1126" stroke="#fff" strokeWidth="2" />
        <T v={v} x={108} y={441} fs={40} fill={inkOn(v, c.bottle, c.tin)}>
          {`${v.b.name} ${v.b.trade}`}
        </T>
        <U fine v={v} x={1092} y={436} fs={20} fill={c.plum} anchor="end">
          Wall tile, made to order
        </U>
        <Lin id={`${u}-wa`} x2={1} y2={0} stops={[[0, "#120d44", 0.46], [0.5, "#120d44", 0.08], [1, "#ffd9c4", 0.14]]} />
        <rect x="80" y="458" width="1040" height="168" fill={`url(#${u}-wa)`} />
        <rect x="80" y="458" width="1040" height="26" fill={`url(#${u}-dn)`} />
        {/* the rooms behind the glass: lamps high, light falling down the back wall */}
        <Lin id={`${u}-in`} stops={[[0, "#f6c9a4"], [0.3, "#ffeacd"], [0.86, "#f3c19c"], [0.87, "#c98a72"], [1, "#a96a60"]]} />
        <radialGradient id={`${u}-lp`}>
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset=".3" stopColor="#fff3dc" stopOpacity=".7" />
          <stop offset="1" stopColor="#fff3dc" stopOpacity="0" />
        </radialGradient>
        {PANES.map(([x, w]) => (
          <g key={x}>
            <rect x={x - 6} y="472" width={w + 12} height="132" fill="#08271f" />
            <rect x={x} y="478" width={w} height="120" fill={`url(#${u}-in)`} />
          </g>
        ))}
        <g>
          {[148, 198, 248, 298].map((x, i) => (
            <g key={x}>
              <rect x={x - 23} y="504" width="40" height="58" fill="#7a3f3a" opacity=".3" />
              <rect x={x - 20} y="501" width="40" height="58" fill={[c.bottle, c.slip, c.tin, c.plum][i]} />
              <path d={`M${x - 20} 501.8H${x + 20}`} stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" />
            </g>
          ))}
          <path d="M112 562H348" stroke="#7a3f3a" strokeOpacity=".55" strokeWidth="3" />
          <ellipse cx="492" cy="592" rx="112" ry="6" fill="#5a2a30" opacity=".4" />
          <path d="M392 566H596M412 566V592M576 566V592" stroke={c.plum} strokeWidth="5" />
          <rect x="430" y="546" width="46" height="18" fill={c.bottle} />
          <rect x="484" y="552" width="60" height="12" fill={c.slip} />
          <path d="M430 547H476M484 553H544M392 564H596" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" />
          <Field v={v} id="i" x={782} y={496} cols={5} rows={3} t={28} shades={{ slip: c.bottle, tin: c.felt ?? "#d58f7f", deep: c.bottle }} />
          <rect x="985" y="503" width="80" height="80" fill="#7a3f3a" opacity=".3" />
          <rect x="988" y="498" width="80" height="80" fill={c.bottle} />
          <Mk v={v} x={1000} y={510} s={56} fill={c.slip} on={c.bottle} />
        </g>
        {[170, 290, 446, 538, 852, 1028].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="495" r={i > 3 ? 26 : 40} fill={`url(#${u}-lp)`} clipPath={`url(#${u}-gp)`} />
            <path d={`M${x} 478V488`} stroke={c.plum} strokeWidth="1.6" />
            <path d={`M${x - 9} 494Q${x - 8} 487 ${x} 487T${x + 9} 494Z`} fill={c.plum} />
          </g>
        ))}
        <clipPath id={`${u}-gp`}>
          {PANES.map(([x, w]) => (
            <rect key={x} x={x} y="478" width={w} height="120" />
          ))}
        </clipPath>
        {/* the reveal’s shade, the sky in the glass, a stone sill */}
        <Lin id={`${u}-rv`} stops={[[0, "#3a2030", 0.5], [1, "#3a2030", 0]]} />
        <Lin id={`${u}-gs`} x2={0.7} y2={1} stops={[[0, "#c9c4f0", 0.5], [0.5, "#c9c4f0", 0.1], [1, "#c9c4f0", 0]]} />
        {PANES.map(([x, w]) => (
          <g key={x}>
            <rect x={x} y="478" width={w} height="9" fill={`url(#${u}-rv)`} />
            <path d={`M${x} 598V552L${x + 62} 478H${x + 96}L${x + 8} 598Z`} fill={`url(#${u}-gs)`} />
            <path d={`M${x + 24} 598L${x + 112} 478H${x + 120}L${x + 32} 598Z`} fill={`url(#${u}-gs)`} />
            <rect x={x - 10} y="600" width={w + 20} height="6" fill={c.tin} />
            <rect x={x - 10} y="606" width={w + 20} height="7" fill="#04150f" opacity=".4" />
          </g>
        ))}
        {/* the door */}
        <rect x="634" y="472" width="108" height="154" fill="#08271f" />
        <rect x="640" y="478" width="96" height="148" fill={c.slip} />
        <rect x="649" y="487" width="78" height="98" fill="#b77f74" />
        <rect x="652" y="490" width="72" height="92" fill={`url(#${u}-in)`} />
        <circle cx="690" cy="506" r="30" fill={`url(#${u}-lp)`} opacity=".8" />
        <path d="M652 582V556L706 490H722L652 576Z" fill={`url(#${u}-gs)`} />
        <Lin id={`${u}-ds`} x2={1} y2={0} stops={[[0, "#5b1f2c", 0.26], [0.4, "#5b1f2c", 0.02], [1, "#fff", 0.22]]} />
        <path d="M640 478H736V626H640ZM652 490V582H724V490Z" fillRule="evenodd" fill={`url(#${u}-ds)`} />
        <rect x="640" y="478" width="96" height="9" fill={`url(#${u}-rv)`} />
        <path d="M730 548V584" stroke={c.plum} strokeWidth="3.6" strokeLinecap="round" />
        <rect x="628" y="622" width="120" height="6" fill={c.tin} />
        <Grain id={`${u}-gw`} x={80} y={36} w={1040} h={590} o={0.03} k={31} />
        <Person x={600} y={634} h={106} fill="#1d1a34" />
        <path d="M611 546q3 4 3.4 11l2 22M608.6 584l-1.6 40" fill="none" stroke="#ffe0cd" strokeOpacity=".85" strokeWidth="1.6" strokeLinecap="round" />
      </>
    );
  },
};

/* On a studio floor: one long softbox above, a peach card to the right, and the floor's own pink coming back up. */
const BODY = "M150 392V112Q150 74 190 72H820C874 72 902 92 926 128L982 214L1056 240Q1088 250 1090 284V392Q1090 404 1078 404H162Q150 404 150 392Z";
const VAN: Thing = {
  id: "van",
  name: "Delivery van",
  about: "The delivery van from the side: bottle green, the mark on the load door",
  w: 1200,
  h: 520,
  mark: [462, 132, 166],
  mm: 1100,
  set: (v) => {
    const u = v.uid;
    return (
      <>
        {/* wall and floor are one sheet of paper: no line where they meet, only the light changing */}
        <Lin id={`${u}-bk`} stops={[[0, "#e6aca4"], [0.5, "#f5c4b6"], [0.76, "#eeb4a8"], [0.86, "#e2a39a"], [1, "#efbcae"]]} />
        <rect width="1200" height="520" fill={`url(#${u}-bk)`} />
        <radialGradient id={`${u}-pl`} cx="820" cy="150" r="640" gradientTransform="translate(0 30) scale(1 .8)" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffece0" stopOpacity=".9" />
          <stop offset=".5" stopColor="#ffdccb" stopOpacity=".3" />
          <stop offset="1" stopColor="#ffdccb" stopOpacity="0" />
        </radialGradient>
        <rect width="1200" height="520" fill={`url(#${u}-pl)`} />
        <Lin id={`${u}-vg`} x2={1} y2={0} stops={[[0, "#6f5a9c", 0.34], [0.3, "#6f5a9c", 0.06], [1, "#6f5a9c", 0]]} />
        <rect width="1200" height="520" fill={`url(#${u}-vg)`} />
        {/* the van in the floor, barely */}
        <radialGradient id={`${u}-rf`}>
          <stop offset="0" stopColor="#0e4538" stopOpacity=".42" />
          <stop offset=".7" stopColor="#0e4538" stopOpacity=".16" />
          <stop offset="1" stopColor="#0e4538" stopOpacity="0" />
        </radialGradient>
        <ellipse cx="620" cy="456" rx="500" ry="62" fill={`url(#${u}-rf)`} />
      </>
    );
  },
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const wheel = (x: number) => (
      <g key={x}>
        <path d={`M${x - 74} 405a74 74 0 0 1 148 0Z`} fill="#061a15" />
        <path d={`M${x - 74} 405a74 74 0 0 1 148 0`} fill="none" stroke="#5c9a86" strokeOpacity=".6" strokeWidth="1.6" />
        <circle cx={x} cy="400" r="56" fill="#17151e" />
        <circle cx={x} cy="400" r="52" fill="none" stroke="#3a3648" strokeWidth="1.4" />
        <path d={`M${x - 34} 361a52 52 0 0 1 62 -6`} fill="none" stroke="#a49cc0" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
        <circle cx={x} cy="400" r="37" fill="#0c0b12" />
        <circle cx={x} cy="400" r="35" fill={`url(#${u}-rim)`} />
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={+(x + Math.cos((i * Math.PI) / 5) * 24).toFixed(1)} cy={+(400 + Math.sin((i * Math.PI) / 5) * 24).toFixed(1)} r="3.6" fill="#4a3f56" />
        ))}
        <circle cx={x} cy="400" r="15.5" fill="#b8aeb8" opacity=".5" />
        <circle cx={x} cy="400" r="14" fill={c.tin} />
        <circle cx={x} cy="400" r="8" fill={c.bottle} />
        <path d={`M${x - 5} 395a7 7 0 0 1 7 -2`} stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
    );
    return (
      <>
        <defs>
          <clipPath id={`${u}-vb`}>
            <path d={BODY} />
          </clipPath>
          <Lin id={`${u}-rim`} x2={0.7} y2={1} stops={[[0, "#fffdf6"], [0.5, "#dcd4d2"], [1, "#e9bfb2"]]} />
          {/* paint: the softbox across the shoulder, green in the flank, the floor below */}
          <Lin id={`${u}-vl`} stops={[[0, "#fff", 0.5], [0.05, "#fff", 0.2], [0.13, "#fff", 0.07], [0.5, "#000", 0.02], [0.66, "#000", 0.2], [0.8, "#f3a898", 0.09], [0.9, "#f3a898", 0.17], [1, "#000", 0.4]]} />
          <Lin id={`${u}-vx`} x2={1} y2={0} stops={[[0, "#120a30", 0.42], [0.12, "#120a30", 0.08], [0.6, "#ffe0cf", 0], [0.86, "#ffe0cf", 0.12], [1, "#ffe6d8", 0.34]]} />
          <linearGradient id={`${u}-gw`} gradientUnits="userSpaceOnUse" x1="838" y1="100" x2="950" y2="214">
            <stop offset="0" stopColor="#d9d3ee" />
            <stop offset=".3" stopColor="#7d78a8" />
            <stop offset=".62" stopColor="#35334f" />
            <stop offset="1" stopColor="#8a6f86" />
          </linearGradient>
        </defs>
        {/* soft room shade, then the tight dark where rubber meets floor */}
        <Shadow v={v} k="v" cx={600} cy={458} rx={590} ry={30} o={0.5} />
        <Shadow v={v} k="u" cx={632} cy={448} rx={470} ry={15} o={0.85} />
        <Lin id={`${u}-ub`} stops={[[0, "#0f0b18"], [0.45, "#0f0b18", 0.86], [1, "#0f0b18", 0]]} />
        <path d="M340 398H924V450H340Z" fill={`url(#${u}-ub)`} />
        <path d={BODY} fill={c.bottle} />
        <g clipPath={`url(#${u}-vb)`}>
          <Field v={v} id="v" x={150} y={72} cols={6} rows={7} t={48} shades={{ slip: "#1b5a49", tin: "#23705c", deep: "#0b382e" }} />
          <path d={BODY} fill={`url(#${u}-vl)`} />
          {/* the softbox's lower edge follows the roof and falls down the pillar */}
          <path d="M150 72H820C874 72 902 92 926 128L934 140C880 118 700 112 520 113T150 124Z" fill="#fff" opacity=".13" />
          <path d="M150 124Q330 113 520 113T934 140" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1.6" />
          {/* a crease along the flank: shade above, light below */}
          <path d="M150 318Q560 306 1092 300" fill="none" stroke="#04201a" strokeOpacity=".6" strokeWidth="3" />
          <path d="M150 321Q560 309 1092 303" fill="none" stroke="#9fd0bd" strokeOpacity=".45" strokeWidth="1.8" />
          <rect x="150" y="362" width="950" height="50" fill="#0a2f27" />
          <path d="M150 363.5H1092" stroke="#f3bbae" strokeOpacity=".34" strokeWidth="1.8" />
          <path d={BODY} fill={`url(#${u}-vx)`} />
        </g>
        <path d={BODY} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="1.4" />
        {/* cab glass, with the room in it */}
        <path d="M834 96H849C877 98 892 109 908 134L956 218H834Z" fill="#071f19" />
        <path d="M839 101H848C873 103 887 113 903 137L947 213H839Z" fill={`url(#${u}-gw)`} />
        <path d="M839 101H848Q858 101.6 867 105L839 176Z" fill="#fff" opacity=".42" />
        <path d="M839 190L874 108L881 112L842 213H839Z" fill="#fff" opacity=".2" />
        {/* doors: a dark gap and the light on its far lip */}
        <g fill="none">
          <path d="M428 84V362M812 84V400M812 232H968V352Q968 400 926 400" stroke="#04201a" strokeWidth="3" />
          <path d="M430.4 84V362M814.4 84V230M814.4 235H965" stroke="#a9d6c4" strokeOpacity=".4" strokeWidth="1.3" />
          <path d="M150 226H424" stroke="#04201a" strokeOpacity=".55" strokeWidth="3" />
        </g>
        {[[826, 250], [768, 330]].map(([x, y]) => (
          <g key={x}>
            <rect x={x} y={y} width="36" height="9" rx="4.5" fill="#04201a" />
            <path d={`M${x + 5} ${y + 1.6}h26`} stroke="#d5efe4" strokeOpacity=".7" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ))}
        {/* mirror */}
        <path d="M934 196h26q10 0 10 10v26q0 10-10 10h-12q-10 0-12-10Z" fill="#0a2f27" />
        <path d="M938 199h21q7 0 8 6" stroke="#fff" strokeOpacity=".5" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {/* lamps */}
        <path d="M1062 260q27 4 28 34h-24q-12-2-12-16 0-15 8-18Z" fill="#5d5470" />
        <path d="M1064 263q23 5 24 29h-21q-10-2-10-14 0-13 7-15Z" fill="#fff6ea" />
        <path d="M1068 267q10 4 13 14h-14q-5-1-4-8Z" fill="#fff" />
        <path d="M1066 289h20" stroke="#cbb6c0" strokeWidth="1.4" />
        <rect x="150" y="256" width="9" height="50" rx="3" fill="#a92c20" />
        <rect x="152" y="260" width="2.6" height="40" rx="1.3" fill="#ff9d84" />
        <Mk v={v} x={462} y={132} s={166} fill={c.slip} on={c.bottle} cut="large" />
        <Lines v={v} x={v.rule === "crowd" ? 606 : 660} y={v.rule === "crowd" ? 212 : 194} fs={v.rule === "crowd" ? 56 : 38} fill={inkOn(v, c.slip, c.bottle)} lines={["Saggar", "Tile", "Works"].slice(0, v.rule === "crowd" ? 2 : 3)} />
        {wheel(318)}
        {wheel(946)}
        <Shadow v={v} k="w1" cx={318} cy={456} rx={58} ry={5} o={0.95} />
        <Shadow v={v} k="w2" cx={946} cy={456} rx={58} ry={5} o={0.95} />
      </>
    );
  },
};

const CARTON: Thing = {
  id: "carton",
  name: "Tile carton",
  about: "A carton of tile with the pattern printed on its lid and the mark on its face",
  w: 620,
  h: 700,
  mark: [92, 296, 96],
  mm: 90,
  set: (v) => {
    const u = v.uid;
    return (
      <>
        {/* the van’s own paper and lamps */}
        <Lin id={`${u}-bk`} stops={[[0, "#e6aca4"], [0.42, "#f5c4b6"], [0.62, "#eeb4a8"], [0.74, "#e2a39a"], [1, "#efbcae"]]} />
        <rect width="620" height="700" fill={`url(#${u}-bk)`} />
        <Light v={v} w={620} h={700} glow={0.95} shade={0} warm="#ffece0" />
        <Lin id={`${u}-vg`} x2={1} y2={0} stops={[[0, "#6f5a9c", 0.42], [0.5, "#6f5a9c", 0.08], [1, "#6f5a9c", 0]]} />
        <rect width="620" height="700" fill={`url(#${u}-vg)`} />
        {/* the box in the floor, barely */}
        <radialGradient id={`${u}-rf`}>
          <stop offset="0" stopColor="#0e4538" stopOpacity=".5" />
          <stop offset=".6" stopColor="#0e4538" stopOpacity=".18" />
          <stop offset="1" stopColor="#0e4538" stopOpacity="0" />
        </radialGradient>
        <ellipse cx="300" cy="540" rx="300" ry="96" fill={`url(#${u}-rf)`} />
        <Grain id={`${u}-gr`} x={0} y={0} w={620} h={700} o={0.03} k={31} />
      </>
    );
  },
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    // Two faces of a box seen from its corner: a sheared front and side under a sheared lid.
    return (
      <>
        {/* away from the lamp, and tight where the box meets the floor */}
        <Fall d="M314 567L78 466L314 372L550 466Z" x={-92} y={14} o={0.8} n={16} spread={2.2} />
        <path d="M74 465L314 568L554 465" fill="none" stroke="#0b0a20" strokeOpacity=".5" strokeWidth="7" strokeLinejoin="round" />
        <clipPath id={`${u}-lid`}>
          <rect width="300" height="300" />
        </clipPath>
        <g transform="matrix(.8 -.34 .8 .34 74 230)">
          <g transform="scale(.985)">
            <rect width="300" height="300" fill={c.bottle} />
            <g clipPath={`url(#${u}-lid)`}>
              <Field v={v} id="l" x={0} y={0} cols={6} rows={6} t={50} />
              <Lin id={`${u}-ld`} x2={1} y2={0} stops={[[0, "#1b1452", 0.3], [0.4, "#1b1452", 0.04], [0.7, "#fff3e8", 0.1], [1, "#fff3e8", 0.42]]} />
              <rect width="300" height="300" fill={`url(#${u}-ld)`} />
              <path d="M0 147.5H300" stroke="#04150f" strokeOpacity=".5" strokeWidth="1.6" />
              <path d="M0 149.4H300" stroke="#fff" strokeOpacity=".28" strokeWidth="1.2" />
            </g>
          </g>
        </g>
        <g transform="matrix(.8 .34 0 1 74 230)">
          <rect width="300" height="236" fill={c.bottle} />
          <Lin id={`${u}-fc`} x2={1} y2={0.5} stops={[[0, "#120d44", 0.4], [0.6, "#120d44", 0.12], [1, "#120d44", 0.04]]} />
          <rect width="300" height="236" fill={`url(#${u}-fc)`} />
          <Mk v={v} x={28} y={38} s={98} fill={c.slip} on={c.bottle} />
          <T v={v} x={v.rule === "crowd" ? 120 : 138} y={78} fs={v.rule === "crowd" ? 40 : 24.5} fill={inkOn(v, c.slip, c.bottle)}>
            Saggar
          </T>
          <T v={v} x={v.rule === "crowd" ? 120 : 138} y={v.rule === "crowd" ? 114 : 110} fs={v.rule === "crowd" ? 40 : 24.5} fill={inkOn(v, c.slip, c.bottle)}>
            {v.rule === "crowd" ? "Tile" : "Tile Works"}
          </T>
          <rect x="28" y="168" width="244" height="44" fill={c.tin} />
          <U v={v} x={40} y={199} fs={25} fill={c.plum} w={600}>
            Bottle, 4 inch
          </U>
        </g>
        <g transform="matrix(.8 -.34 0 1 314 332)">
          <rect width="300" height="236" fill="#155040" />
          <Lin id={`${u}-sd`} x2={1} y2={0} stops={[[0, "#0a362c", 0.5], [0.5, "#0a362c", 0.1], [1, "#ffdccb", 0.26]]} />
          <rect width="300" height="236" fill={`url(#${u}-sd)`} />
          <Lin id={`${u}-ff`} stops={[[0, "#04150f", 0], [0.7, "#04150f", 0.04], [1, "#04150f", 0.4]]} />
          <rect width="300" height="236" fill={`url(#${u}-ff)`} />
          <T v={v} x={26} y={60} fs={27} fill={c.slip}>
            This way up.
          </T>
          <path d="M40 200V120M22 140l18-22 18 22M92 200V120M74 140l18-22 18 22" stroke={c.slip} strokeWidth="7" fill="none" />
        </g>
        <path d="M74 230L314 332" stroke="#d9cdf0" strokeOpacity=".4" strokeWidth="2" fill="none" />
        <path d="M554 230L314 332V568" stroke="#ffe9dc" strokeOpacity=".7" strokeWidth="2" fill="none" />
      </>
    );
  },
};

const APRON: Thing = {
  id: "apron",
  alone: true,
  name: "Setter’s apron",
  about: "A tile setter’s apron on a peg, the mark on the bib",
  w: 620,
  h: 700,
  mark: [252, 196, 116],
  mm: 130,
  set: (v) => (
    <>
      <rect width="620" height="700" fill="#0e4538" />
      <Field v={v} id="bg" x={-30} y={-10} cols={8} rows={9} t={86} shades={{ slip: "#125143", tin: "#175c4c", deep: "#0b392e" }} />
      <Light v={v} w={620} h={700} glow={0.42} shade={0.5} />
      <Grain id={`${v.uid}-gr`} x={0} y={0} w={620} h={700} o={0.035} k={31} />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const d = "M212 160H408C414 246 438 300 508 322L520 640Q520 650 508 650H112Q100 650 100 640L112 322C182 300 206 246 212 160Z";
    return (
      <>
        <Fall d={d} x={-30} y={26} o={0.72} />
        <path d="M220 164C232 90 280 62 310 60C340 62 388 90 400 164" fill="none" stroke={c.plum} strokeWidth="13" />
        <circle cx="310" cy="58" r="11" fill={c.tin} />
        <path d={d} fill={c.slip} />
        <path d="M212 160H408L409 178H211Z" fill={c.plum} opacity=".9" />
        <Mk v={v} x={252} y={196} s={116} fill={c.bottle} on={c.slip} />
        <rect x="388" y="396" width="14" height="70" rx="3" fill={c.tin} />
        <rect x="410" y="410" width="11" height="60" rx="3" fill={c.bottle} />
        <path d="M168 432H452V566Q452 582 436 582H184Q168 582 168 566Z" fill={c.slip} stroke={c.plum} strokeOpacity=".5" strokeWidth="2" strokeDasharray="7 5" />
        <path d="M310 434V582" stroke={c.plum} strokeOpacity=".5" strokeWidth="2" strokeDasharray="7 5" />
        <T v={v} x={186} y={474} fs={27} fill={inkOn(v, c.bottle, c.slip)}>
          Saggar
        </T>
        <Lin id={`${u}-f`} x2={1} y2={0} stops={[[0, "#5b1f2c", 0.24], [0.16, "#5b1f2c", 0.05], [0.45, "#fff", 0.04], [0.78, "#fff", 0.14], [0.9, "#5b1f2c", 0.02], [1, "#5b1f2c", 0.18]]} />
        <path d={d} fill={`url(#${u}-f)`} />
      </>
    );
  },
};

const PLANNER: Thing = {
  id: "planner",
  name: "Wall planner",
  about: "The wall planner app: a kitchen wall laid with the pattern, and the tile count",
  w: 620,
  h: 700,
  mark: [186, 104, 38],
  mm: 7,
  set: (v) => (
    <>
      <rect width="620" height="700" fill="#3a2030" />
      <Light v={v} w={620} h={700} glow={0.42} shade={0.4} warm="#f5b8a8" />
      <Grain id={`${v.uid}-gr`} x={0} y={0} w={620} h={700} o={0.03} k={31} />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const r = (v.shape as TilesShape).soft * 5;
    return (
      <Phone v={v} x={160} y={52} ground={c.tin}>
        <Lock v={v} x={24} y={42} s={52} fill={c.bottle} on={c.tin} cut="small" />
        <Field v={v} id="p" x={0} y={116} cols={6} rows={5} t={50} base={c.bottle} />
        <T v={v} x={24} y={428} fs={32} fill={inkOn(v, c.bottle, c.tin)}>
          Kitchen wall
        </T>
        <U v={v} x={24} y={460} fs={20.5} fill={c.plum}>
          214 tiles and two spares
        </U>
        <g>
          {[c.bottle, c.slip, "#1c6350", c.plum].map((f, i) => (
            <rect key={i} x={24 + i * 46} y="482" width="36" height="36" rx={r / 2} fill={f} stroke={i ? "none" : c.plum} strokeWidth="0" />
          ))}
        </g>
        <rect x="20" y="542" width="260" height="52" rx={r} fill={c.bottle} />
        <T v={v} x={150} y={575} fs={23} fill={c.slip} anchor="middle">
          Order a sample
        </T>
      </Phone>
    );
  },
};

const plate = (v: View) => wrap(v.p.says.door, 14);
const BLADE: Thing = {
  id: "blade",
  alone: true,
  name: "Street sign",
  about: "A hanging street sign: the mark on an enamel square, and a second plate below it with the words",
  w: 620,
  h: 700,
  mark: [206, 146, 208],
  mm: 480,
  set: (v) => (
    <>
      <Lin id={`${v.uid}-bw`} x2={1} y2={0.2} stops={[[0, "#8f8cc4"], [0.36, "#bab1d8"], [0.7, "#e6cbd4"], [1, "#fbdcc8"]]} />
      <rect width="620" height="700" fill={`url(#${v.uid}-bw)`} />
      <Light v={v} w={620} h={700} glow={0.6} shade={0.12} warm="#fff0e2" />
      <Grain id={`${v.uid}-gr`} x={0} y={0} w={620} h={700} o={0.04} k={31} />
      <path d="M40 92H456M54 184L130 92M190 92V126M398 92V126" stroke="#1c1838" strokeOpacity=".18" strokeWidth="10" fill="none" />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const r = Math.max(2, (v.shape as TilesShape).soft * 5);
    return (
      <>
        <rect width="54" height="700" fill={c.bottle} />
        <path d="M52.6 0V700" stroke="#ffdccb" strokeOpacity=".55" strokeWidth="2.8" />
        <path d="M54 78H470M54 168L140 78" stroke={c.plum} strokeWidth="9" fill="none" />
        <path d="M206 78V112M414 78V112" stroke={c.plum} strokeWidth="5" />
        <Cast x={152} y={122} w={286} h={280} o={0.42} />
        <rect x="170" y="110" width="280" height="280" rx={r} fill={c.slip} />
        <path d="M446 111L460 118V384L446 389Z" fill="#ffdccf" />
        <Mk v={v} x={206} y={146} s={208} fill={c.bottle} on={c.slip} />
        <Lin id={`${u}-g`} x1={1} x2={0} y2={1} stops={[[0, "#fff6ea", 0.4], [0.4, "#fff", 0], [1, "#3a2030", 0.16]]} />
        <rect x="170" y="110" width="280" height="280" rx={r} fill={`url(#${u}-g)`} />
        <path d="M206 390V432M414 390V432" stroke={c.plum} strokeWidth="5" />
        <Cast x={78} y={442} w={436} h={(plate(v).length - 1) * 58 + 104} o={0.3} />
        <rect x="92" y="432" width="436" height={(plate(v).length - 1) * 58 + 104} rx={r / 2} fill={c.tin} />
        <Lines v={v} x={122} y={501} fs={50} fill={v.rule === "pair" ? badOn(v.b, c.tin) : c.bottle} lines={plate(v)} />
      </>
    );
  },
};

export const SAGGAR = { FRONT, VAN, CARTON, APRON, PLANNER, BLADE };

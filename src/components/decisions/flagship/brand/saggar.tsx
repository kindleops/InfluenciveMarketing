import { tile, tileOpts, type TilesShape } from "./marks";
import { Cast, Lin, Lines, Lock, Mk, Person, Phone, Shadow, T, U, badOn, inkOn, pal, wrap, type Thing, type View } from "./parts";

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

const FRONT: Thing = {
  id: "front",
  name: "Showroom front",
  about: "A showroom front clad in the company’s own tile, the mark set four tiles high in the wall",
  w: 1200,
  h: 700,
  mark: [200, 96, 240],
  mm: 3400,
  set: (v) => (
    <>
      <Lin id={`${v.uid}-sky`} stops={[[0, "#c4c4e4"], [0.7, "#ecdfe8"], [1, "#f8dccb"]]} />
      <rect width="1200" height="700" fill={`url(#${v.uid}-sky)`} />
      <rect x="-10" y="150" width="90" height="480" fill="#a19fbd" />
      <rect x="1120" y="96" width="100" height="530" fill="#b5aec4" />
      <rect y="622" width="1200" height="78" fill="#9a97b0" />
      <rect y="622" width="1200" height="8" fill="#d8d1dc" />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    return (
      <>
        <Shadow v={v} k="a" cx={600} cy={626} rx={600} ry={22} o={0.5} />
        <rect x="80" y="30" width="1040" height="596" fill={c.bottle} />
        <Field v={v} id="w" x={80} y={36} cols={26} rows={9} t={40} skip={(i, j) => i >= 2 && i < 10 && j >= 1 && j < 8} shades={{ slip: "#1b5a49", tin: "#23705c", deep: "#0b382e" }} />
        <Mk v={v} x={200} y={96} s={240} fill={c.slip} on={c.bottle} cut="large" />
        <g>
          <rect x="60" y="22" width="1080" height="14" fill={c.tin} />
          <rect x="80" y="400" width="1040" height="58" fill={c.tin} />
          <T v={v} x={108} y={441} fs={40} fill={inkOn(v, c.bottle, c.tin)}>
            {`${v.b.name} ${v.b.trade}`}
          </T>
          <U fine v={v} x={1092} y={436} fs={20} fill={c.plum} anchor="end">
            Wall tile, made to order
          </U>
        </g>
        <Lin id={`${u}-in`} stops={[[0, "#f9e3d3"], [1, "#e9b79c"]]} />
        {[108, 372, 760, 964].map((x, i) => (
          <g key={x}>
            <rect x={x} y="478" width={i < 2 ? 244 : i === 2 ? 184 : 128} height="120" fill={`url(#${u}-in)`} />
          </g>
        ))}
        {/* inside: sample boards and a table */}
        <g>
          {[128, 178, 228, 278].map((x, i) => (
            <rect key={x} x={x} y="498" width="40" height="58" fill={[c.bottle, c.slip, c.tin, c.plum][i]} />
          ))}
          <path d="M392 566H596M412 566V598M576 566V598" stroke={c.plum} strokeWidth="5" />
          <rect x="430" y="546" width="46" height="20" fill={c.bottle} />
          <rect x="484" y="552" width="60" height="14" fill={c.slip} />
          <Field v={v} id="i" x={780} y={494} cols={5} rows={3} t={28} shades={{ slip: c.bottle, tin: c.felt ?? "#d58f7f", deep: c.bottle }} />
        </g>
        <path d="M108 598L190 478H230L148 598ZM372 598L470 478H492L394 598ZM760 598L838 478H866L788 598Z" fill="#fff" opacity=".2" />
        <rect x="640" y="478" width="96" height="148" fill={c.slip} />
        <rect x="652" y="490" width="72" height="92" fill={`url(#${u}-in)`} />
        <circle cx="726" cy="566" r="4" fill={c.plum} />
        <Person x={600} y={634} h={106} />
        <rect x="988" y="500" width="80" height="80" fill={c.bottle} />
        <Mk v={v} x={1000} y={512} s={56} fill={c.slip} on={c.bottle} />
        <Lin id={`${u}-lit`} x2={1} y2={0.3} stops={[[0, "#1b1452", 0.34], [0.5, "#1b1452", 0.03], [0.8, "#ffd9c4", 0.02], [1, "#ffe0cd", 0.1]]} />
        <rect x="80" y="36" width="1040" height="590" fill={`url(#${u}-lit)`} />
      </>
    );
  },
};

const VAN: Thing = {
  id: "van",
  name: "Delivery van",
  about: "The delivery van from the side: bottle green, the mark on the load door",
  w: 1200,
  h: 520,
  mark: [462, 132, 166],
  mm: 1100,
  set: (v) => (
    <>
      <rect width="1200" height="520" fill="#f3bbae" />
      <Lin id={`${v.uid}-fl`} stops={[[0, "#d99a90"], [1, "#eab3a6"]]} />
      <rect y="428" width="1200" height="92" fill={`url(#${v.uid}-fl)`} />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const body = "M150 392V112Q150 74 190 72H820C874 72 902 92 926 128L982 214L1056 240Q1088 250 1090 284V392Q1090 404 1078 404H162Q150 404 150 392Z";
    const wheel = (x: number) => (
      <g key={x}>
        <path d={`M${x - 74} 404a74 74 0 0 1 148 0Z`} fill="#0a2a22" />
        <circle cx={x} cy="400" r="56" fill="#1c1a24" />
        <circle cx={x} cy="400" r="35" fill={c.tin} />
        <circle cx={x} cy="400" r="35" fill="none" stroke="#1c1a24" strokeOpacity=".25" strokeWidth="6" />
        <circle cx={x} cy="400" r="8" fill={c.bottle} />
      </g>
    );
    return (
      <>
        <Shadow v={v} k="v" cx={620} cy={456} rx={560} ry={24} o={0.6} />
        <path d={body} fill={c.bottle} />
        <clipPath id={`${u}-vb`}>
          <path d={body} />
        </clipPath>
        <g clipPath={`url(#${u}-vb)`}>
          <Field v={v} id="v" x={150} y={72} cols={6} rows={7} t={48} shades={{ slip: "#1b5a49", tin: "#23705c", deep: "#0b382e" }} />
          <rect x="150" y="352" width="950" height="60" fill="#0a362c" />
        </g>
        <path d="M838 100H848C874 102 888 112 904 136L950 214H838Z" fill="#2b2a3e" />
        <path d="M838 214V100H852L880 214Z" fill="#cfd0ee" opacity=".3" />
        <g fill="none" stroke="#08261f" strokeWidth="3">
          <path d="M428 80V352M812 80V400M812 232H968V352Q968 400 926 400" />
          <path d="M440 214h372" strokeOpacity=".0" />
        </g>
        <rect x="826" y="250" width="34" height="8" rx="4" fill="#08261f" />
        <rect x="440" y="296" width="8" height="34" rx="4" fill="#08261f" />
        <path d="M1064 262q24 4 25 30h-22q-10-2-10-14 0-14 7-16Z" fill="#fdf1e2" />
        <rect x="150" y="256" width="9" height="50" rx="3" fill="#c5412f" />
        <Mk v={v} x={462} y={132} s={166} fill={c.slip} on={c.bottle} cut="large" />
        <Lines v={v} x={v.rule === "crowd" ? 606 : 660} y={v.rule === "crowd" ? 212 : 194} fs={v.rule === "crowd" ? 56 : 38} fill={inkOn(v, c.slip, c.bottle)} lines={["Saggar", "Tile", "Works"].slice(0, v.rule === "crowd" ? 2 : 3)} />
        <Lin id={`${u}-vl`} stops={[[0, "#fff", 0.34], [0.09, "#fff", 0.05], [0.3, "#fff", 0.0], [0.62, "#000", 0], [1, "#000", 0.3]]} />
        <path d={body} fill={`url(#${u}-vl)`} />
        <path d="M156 130Q520 118 906 138" stroke="#fff" strokeOpacity=".22" strokeWidth="2.5" fill="none" />
        {wheel(318)}
        {wheel(946)}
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
  set: () => <rect width="620" height="700" fill="#f6f4ec" />,
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    // Two faces of a box seen from its corner: a sheared front and side under a sheared lid.
    return (
      <>
        <Shadow v={v} k="k" cx={330} cy={516} rx={330} ry={110} o={0.62} />
        <clipPath id={`${u}-lid`}>
          <rect width="300" height="300" />
        </clipPath>
        <g transform="matrix(.8 -.34 .8 .34 74 230)">
          <g transform="scale(.985)">
            <rect width="300" height="300" fill={c.bottle} />
            <g clipPath={`url(#${u}-lid)`}>
              <Field v={v} id="l" x={0} y={0} cols={6} rows={6} t={50} />
            </g>
          </g>
        </g>
        <g transform="matrix(.8 .34 0 1 74 230)">
          <rect width="300" height="236" fill={c.bottle} />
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
          <rect width="300" height="236" fill="#0a362c" />
          <rect x="0" y="0" width="300" height="236" fill="#1b1452" opacity=".12" />
          <T v={v} x={26} y={60} fs={27} fill={c.slip}>
            This way up.
          </T>
          <path d="M40 200V120M22 140l18-22 18 22M92 200V120M74 140l18-22 18 22" stroke={c.slip} strokeWidth="7" fill="none" />
        </g>
        <path d="M74 230L314 332V568" stroke="#fff" strokeOpacity=".25" strokeWidth="2" fill="none" />
        <Lin id={`${u}-bx`} x2={1} y2={0.2} stops={[[0, "#fff", 0.1], [1, "#fff", 0]]} />
      </>
    );
  },
};

const APRON: Thing = {
  id: "apron",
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
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const d = "M212 160H408C414 246 438 300 508 322L520 640Q520 650 508 650H112Q100 650 100 640L112 322C182 300 206 246 212 160Z";
    return (
      <>
        <Shadow v={v} k="p" cx={326} cy={440} rx={300} ry={290} o={0.7} />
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
  set: () => <rect width="620" height="700" fill="#3a2030" />,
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
  name: "Street sign",
  about: "A hanging street sign: the mark on an enamel square, and a second plate below it with the words",
  w: 620,
  h: 700,
  mark: [206, 146, 208],
  mm: 480,
  set: (v) => (
    <>
      <Lin id={`${v.uid}-bw`} x2={1} stops={[[0, "#d8d5e6"], [1, "#f6e2d8"]]} />
      <rect width="620" height="700" fill={`url(#${v.uid}-bw)`} />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const r = Math.max(2, (v.shape as TilesShape).soft * 5);
    return (
      <>
        <rect width="54" height="700" fill={c.bottle} />
        <path d="M54 78H470M54 168L140 78" stroke={c.plum} strokeWidth="9" fill="none" />
        <path d="M206 78V112M414 78V112" stroke={c.plum} strokeWidth="5" />
        <Cast x={170} y={110} w={286} h={280} o={0.3} />
        <rect x="170" y="110" width="280" height="280" rx={r} fill={c.slip} />
        <rect x="450" y="118" width="10" height="266" fill="#c98f84" />
        <Mk v={v} x={206} y={146} s={208} fill={c.bottle} on={c.slip} />
        <Lin id={`${u}-g`} x2={1} y2={1} stops={[[0, "#fff", 0.45], [0.4, "#fff", 0], [1, "#3a2030", 0.12]]} />
        <rect x="170" y="110" width="280" height="280" rx={r} fill={`url(#${u}-g)`} />
        <path d="M206 390V432M414 390V432" stroke={c.plum} strokeWidth="5" />
        <Cast x={92} y={432} w={436} h={(plate(v).length - 1) * 58 + 104} o={0.3} />
        <rect x="92" y="432" width="436" height={(plate(v).length - 1) * 58 + 104} rx={r / 2} fill={c.tin} />
        <Lines v={v} x={122} y={501} fs={50} fill={v.rule === "pair" ? badOn(v.b, c.tin) : c.bottle} lines={plate(v)} />
      </>
    );
  },
};

export const SAGGAR = { FRONT, VAN, CARTON, APRON, PLANNER, BLADE };

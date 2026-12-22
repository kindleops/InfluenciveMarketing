import { Cast, Lin, Lines, Lock, Mk, Person, Phone, Shadow, T, U, inkOn, pal, wrap, type Thing } from "./parts";

/* Sordino Hall, applied. Mostly empty, on purpose: the string needs room to move. */

const HALL: Thing = {
  id: "hall",
  name: "The hall at night",
  about: "The hall’s blank front wall at night with the mark cut into it, nine meters tall",
  w: 1200,
  h: 700,
  mark: [360, 92, 440],
  mm: 9200,
  set: (v) => (
    <>
      <Lin id={`${v.uid}-n`} stops={[[0, "#171633"], [0.6, "#3b3768"], [1, "#a77c8c"]]} />
      <rect width="1200" height="700" fill={`url(#${v.uid}-n)`} />
      <path d="M0 470H70V430H150V500H200V612H0ZM1010 612V456H1080V410H1160V470H1200V612Z" fill="#12112a" />
      <rect y="606" width="1200" height="94" fill="#1a1626" />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    return (
      <>
        <defs>
          <radialGradient id={`${u}-up`} cx=".5" cy="1.02" r="1.05">
            <stop offset="0" stopColor="#ffd6ac" stopOpacity=".75" />
            <stop offset=".45" stopColor="#f4c4a4" stopOpacity=".2" />
            <stop offset="1" stopColor="#1c1640" stopOpacity=".62" />
          </radialGradient>
        </defs>
        <rect x="190" y="44" width="830" height="566" fill={c.ivory} />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M190 ${138 + i * 78}H1020`} stroke="#8b7c74" strokeOpacity=".22" strokeWidth="1.4" />
        ))}
        <Mk v={v} x={360} y={92} s={440} fill={c.felt} on={c.ivory} cut="large" />
        <rect x="190" y="44" width="830" height="566" fill={`url(#${u}-up)`} style={{ mixBlendMode: "multiply" }} />
        {/* the doors */}
        <Lin id={`${u}-d`} stops={[[0, "#ffcf98"], [1, "#fff0d6"]]} />
        <rect x="812" y="452" width="132" height="158" fill={c.felt} />
        <rect x="824" y="464" width="50" height="146" fill={`url(#${u}-d)`} />
        <rect x="882" y="464" width="50" height="146" fill={`url(#${u}-d)`} />
        <path d="M824 610L782 700H992L932 610Z" fill="#ffd9a8" opacity=".34" />
        <T v={v} x={806} y={430} fs={36} fill={inkOn(v, c.ebony, c.ivory)}>
          {`${v.b.name} ${v.b.trade}`}
        </T>
        <rect x="174" y="34" width="862" height="12" fill="#0f0d1c" />
        <Person x={748} y={622} h={84} fill="#120f1c" />
        <Person x={776} y={624} h={80} fill="#120f1c" flip />
        <Person x={250} y={622} h={86} fill="#120f1c" />
      </>
    );
  },
};

const BILLS = [
  { t: "Quartet", d: "March 4" },
  { t: "One cello", d: "March 11" },
  { t: "Two voices", d: "March 18" },
];

const POSTERS: Thing = {
  id: "posters",
  name: "March posters",
  about: "Three posters for March, each a different crop of the same string",
  w: 1200,
  h: 700,
  mark: [470, 224, 260],
  mm: 700,
  set: (v) => (
    <>
      <rect width="1200" height="700" fill="#6b6788" />
      <Lin id={`${v.uid}-wl`} x2={1} y2={0.4} stops={[[0, "#241f4e", 0.55], [0.6, "#241f4e", 0.1], [1, "#ffcfb6", 0.4]]} />
      <g stroke="#3b3760" strokeOpacity=".28" strokeWidth="2">
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} d={`M0 ${i * 42}H1200`} />
        ))}
      </g>
      <rect width="1200" height="700" fill={`url(#${v.uid}-wl)`} />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const W = 330;
    const H = 520;
    const looks = [
      { bg: c.felt, fg: c.ivory, tx: c.ivory, m: [-160, 122, 620] },
      { bg: c.ivory, fg: c.felt, tx: c.ebony, m: [35, 142, 260] },
      { bg: c.ebony, fg: c.ivory, tx: c.ivory, m: [-130, 122, 820] },
    ] as const;
    return (
      <>
        {looks.map((l, i) => {
          const x = 65 + i * 370;
          return (
            <g key={i} transform={`translate(${x} 82)`}>
              <Cast x={0} y={0} w={W} h={H} o={0.4} />
              <clipPath id={`${u}-po${i}`}>
                <rect width={W} height={H} />
              </clipPath>
              <rect width={W} height={H} fill={l.bg} />
              <g clipPath={`url(#${u}-po${i})`}>
                <Mk v={v} x={l.m[0]} y={l.m[1]} s={l.m[2]} fill={l.fg} on={l.bg} cut={i === 1 ? "master" : "large"} />
              </g>
              <T v={v} x={24} y={v.rule === "crowd" ? 84 : 54} fs={v.rule === "crowd" ? 64 : 42} fill={inkOn(v, l.tx, l.bg)}>
                {BILLS[i].t}
              </T>
              <U v={v} x={25} y={v.rule === "crowd" ? H - 26 : 88} fs={20.5} fill={inkOn(v, l.tx, l.bg)}>
                {`${BILLS[i].d}, 8:15`}
              </U>
              <Lin id={`${u}-ps${i}`} x2={1} y2={1} stops={[[0, "#fff", 0.16], [0.4, "#fff", 0], [1, "#1b1452", 0.16]]} />
              <rect width={W} height={H} fill={`url(#${u}-ps${i})`} />
            </g>
          );
        })}
      </>
    );
  },
};

const PROGRAM: Thing = {
  id: "program",
  name: "Evening program",
  about: "The evening’s program and a ticket: a small mark, one sentence, and a great deal of paper",
  w: 760,
  h: 700,
  mark: [120, 96, 92],
  mm: 24,
  set: () => <rect width="760" height="700" fill="#bf1230" />,
  art: (v) => {
    const c = pal(v);
    const said = wrap(v.p.says.news, 19);
    const u = v.uid;
    return (
      <>
        <Cast x={76} y={56} w={430} h={700} o={0.42} />
        <rect x="76" y="56" width="430" height="700" fill={c.ivory} />
        <Lin id={`${u}-sp`} x2={1} y2={0} stops={[[0, "#3a1a14", 0.26], [0.04, "#3a1a14", 0.05], [0.09, "#fff", 0.3], [0.2, "#fff", 0]]} />
        <rect x="76" y="56" width="430" height="700" fill={`url(#${u}-sp)`} />
        <Lock v={v} x={120} y={96} s={92} fill={c.felt} ink={c.ebony} on={c.ivory} />
        <Lines v={v} x={122} y={622 - (said.length - 1) * 42 * v.p.type.size * v.p.type.lead} fs={42} fill={inkOn(v, c.ebony, c.ivory)} lines={said} />
        <g>
          <Cast x={546} y={230} w={170} h={330} o={0.4} />
          <path d="M546 230H716V448a11 11 0 0 0 0 22V560H546V470a11 11 0 0 0 0 -22Z" fill={c.ebony} />
          <path d="M566 459H698" stroke={c.ivory} strokeOpacity=".55" strokeWidth="2" strokeDasharray="3 8" />
        </g>
        <U fine v={v} x={566} y={272} fs={22.5} fill={c.ivory}>
          Row C
        </U>
        <T v={v} x={562} y={376} fs={112} fill={c.ivory} raw>
          12
        </T>
        <U fine v={v} x={566} y={428} fs={22.5} fill={c.ivory}>
          March 4
        </U>
        <U fine v={v} x={566} y={520} fs={22.5} fill={c.ivory}>
          Doors 7:45
        </U>
      </>
    );
  },
};

const DOOR: Thing = {
  id: "door",
  name: "Hall door",
  about: "The padded hall door with a small lit sign that asks for quiet in the company’s voice",
  w: 620,
  h: 700,
  mark: [104, 178, 100],
  mm: 90,
  set: (v) => (
    <>
      <rect width="620" height="700" fill="#8f0c23" />
      <Lin id={`${v.uid}-dr`} x2={1} y2={0.5} stops={[[0, "#22071a", 0.72], [0.55, "#22071a", 0.1], [1, "#ffb994", 0.24]]} />
      <g>
        {Array.from({ length: 5 }, (_, i) =>
          Array.from({ length: 9 }, (_, j) => (
            <g key={`${i}${j}`} transform={`translate(${i * 156 - 2 + (j % 2) * -78} ${j * 90 - 10})`}>
              <path d="M0 0Q34 50 78 90M0 0Q-34 50 -78 90" fill="none" stroke="#5c0616" strokeOpacity=".6" strokeWidth="3" />
              <path d="M4 0Q38 50 82 90" fill="none" stroke="#e2626e" strokeOpacity=".2" strokeWidth="3" />
              <circle r="7" fill="#6d0a1c" />
              <circle cx="-2" cy="-2.4" r="2.6" fill="#e88a8f" opacity=".8" />
            </g>
          )),
        )}
      </g>
      <rect width="620" height="700" fill={`url(#${v.uid}-dr)`} />
      <rect x="560" y="330" width="16" height="220" rx="8" fill="#e6b678" />
      <rect x="563" y="334" width="4" height="210" rx="2" fill="#fff3dc" opacity=".8" />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const lines = wrap(v.p.says.door, 16);
    const fs = v.rule === "crowd" ? 74 : 52;
    return (
      <>
        <defs>
          <radialGradient id={`${v.uid}-gl`}>
            <stop offset="0" stopColor="#ffcf9a" stopOpacity=".7" />
            <stop offset="1" stopColor="#ffcf9a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="310" cy="290" rx="420" ry="380" fill={`url(#${v.uid}-gl)`} />
        <rect x="84" y="150" width="440" height="330" fill={c.ivory} />
        <rect x="84" y="150" width="440" height="330" fill="none" stroke="#fff" strokeWidth="3" />
        <Mk v={v} x={104} y={178} s={100} fill={c.felt} on={c.ivory} />
        <Lines v={v} x={122} y={442 - (lines.length - 1) * fs * v.p.type.size * Math.max(1, v.p.type.lead) * 1.02} fs={fs} fill={inkOn(v, c.ebony, c.ivory)} lines={lines} />
      </>
    );
  },
};

const TICKET: Thing = {
  id: "ticket",
  name: "Ticket",
  about: "The ticket on a phone: tonight’s sentence, the seat, and the string",
  w: 620,
  h: 700,
  mark: [176, 90, 60],
  mm: 9,
  set: () => <rect width="620" height="700" fill="#f3efe6" />,
  art: (v) => {
    const c = pal(v);
    return (
      <Phone v={v} x={160} y={52} ground={c.felt}>
        <g opacity=".13">
          <Mk v={v} x={-70} y={60} s={520} fill={c.ivory} on={c.felt} cut="large" clean />
        </g>
        <Lock v={v} x={18} y={54} s={48} fill={c.ivory} on={c.felt} cut="small" />
        <Lines v={v} x={24} y={216} fs={29} fill={inkOn(v, c.ivory, c.felt)} lines={wrap(v.p.says.news, 19)} />
        <rect y="452" width="300" height="168" fill={c.ivory} />
        <U v={v} x={24} y={492} fs={20.5} fill={c.ebony}>
          Row C, seat
        </U>
        <T v={v} x={22} y={564} fs={78} fill={c.ebony} raw>
          12
        </T>
        <g transform="translate(186 484)" fill={c.ebony}>
          {Array.from({ length: 49 }, (_, i) => {
            const x = i % 7;
            const y = Math.floor(i / 7);
            const eye = (x < 3 && y < 3) || (x > 3 && y < 3) || (x < 3 && y > 3);
            const on = eye ? !((x % 4 === 1 || x === 5) && y % 4 === 1) : (x * 7 + y * 5 + x * y) % 3 !== 0;
            return on ? <rect key={i} x={x * 13} y={y * 13} width="13.3" height="13.3" /> : null;
          })}
        </g>
      </Phone>
    );
  },
};

const TOTE: Thing = {
  id: "tote",
  name: "Music bag",
  about: "A canvas bag sized for scores, the string hanging down one side",
  w: 620,
  h: 700,
  mark: [186, 256, 300],
  mm: 300,
  set: (v) => (
    <>
      <Lin id={`${v.uid}-tb`} x2={1} stops={[[0, "#201c33"], [0.6, "#3c3554"], [1, "#80606c"]]} />
      <rect width="620" height="700" fill={`url(#${v.uid}-tb)`} />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const d = "M130 214L492 208Q500 208 501 216L520 640Q520 654 506 654H118Q104 654 105 640L121 222Q122 214 130 214Z";
    return (
      <>
        <Shadow v={v} k="o" cx={330} cy={450} rx={320} ry={290} o={0.8} />
        <path d="M218 214C214 90 250 52 308 52C366 52 406 90 402 214" fill="none" stroke="#cfc6b4" strokeWidth="20" />
        <path d="M218 214C214 90 250 52 308 52C366 52 406 90 402 214" fill="none" stroke={c.ivory} strokeWidth="15" />
        <path d={d} fill={c.ivory} />
        <Mk v={v} x={186} y={256} s={300} fill={c.felt} on={c.ivory} />
        <T v={v} x={132} y={v.rule === "crowd" ? 560 : 626} fs={v.rule === "crowd" ? 62 : 38} fill={inkOn(v, c.ebony, c.ivory)}>
          {v.b.name}
        </T>
        <Lin id={`${u}-tf`} x2={1} y2={0.12} stops={[[0, "#3d2c28", 0.28], [0.14, "#3d2c28", 0.03], [0.34, "#3d2c28", 0.1], [0.5, "#fff", 0.2], [0.72, "#3d2c28", 0.05], [0.88, "#fff", 0.16], [1, "#3d2c28", 0.2]]} />
        <path d={d} fill={`url(#${u}-tf)`} />
        <path d="M130 238L494 232" stroke="#3d2c28" strokeOpacity=".3" strokeWidth="2" strokeDasharray="6 5" />
        <path d="M206 214h24v34h-24zM390 211h24v34h-24z" fill={c.ivory} stroke="#3d2c28" strokeOpacity=".28" strokeWidth="1.6" />
      </>
    );
  },
};

export const SORDINO = { HALL, POSTERS, PROGRAM, DOOR, TICKET, TOTE };

import { Cast, Grain, Light, Lin, Lines, Lock, Mk, Person, Phone, Shadow, T, U, inkOn, pal, wrap, type Thing } from "./parts";

/* Sordino Hall, applied. Mostly empty, on purpose: the string needs room to move. */

/* Lit only from the ground: lamps at the foot of the wall, and the foyer behind the doors. */
const LAMPS = [282, 446, 610, 742];
const HALL: Thing = {
  id: "hall",
  alone: true,
  name: "The hall at night",
  about: "The hall’s blank front wall at night, lit from the ground, with the mark cut into the stone nine meters tall",
  w: 1200,
  h: 700,
  mark: [360, 92, 440],
  mm: 9200,
  crop: "xMidYMax",
  set: (v) => {
    const c = pal(v);
    const u = v.uid;
    return (
      <>
        <Lin id={`${u}-n`} stops={[[0, "#12112c"], [0.45, "#2c2a5e"], [0.74, "#6a5a92"], [0.87, "#c08f98"]]} />
        <rect width="1200" height="700" fill={`url(#${u}-n)`} />
        <path d="M0 500H46V470H112V520H200V612H0ZM1010 612V492H1064V466H1132V508H1200V612Z" fill="#4b4379" opacity=".7" />
        <Lin id={`${u}-tn`} stops={[[0, "#141230"], [1, "#2b2450"]]} />
        <path d="M0 536H84V452H150V546H200V612H0ZM1010 612V520H1090V436H1156V540H1200V612Z" fill={`url(#${u}-tn)`} />
        <path d="M100 474h7v10h-7zM124 506h7v10h-7zM28 560h7v10h-7zM1106 462h7v10h-7zM1132 494h7v10h-7zM1172 562h7v10h-7z" fill="#ffd2a0" opacity=".8" />
        {/* wet stone: the wall, the doors and the mark's red come back up in it */}
        <Lin id={`${u}-pv`} stops={[[0, "#3a3050"], [0.16, "#231d38"], [1, "#100e20"]]} />
        <rect y="606" width="1200" height="94" fill={`url(#${u}-pv)`} />
        <Lin id={`${u}-wr`} stops={[[0, "#f3c9a6", 0.5], [0.5, "#d9a792", 0.16], [1, "#d9a792", 0]]} />
        <path d="M190 610H1020L1034 690H176Z" fill={`url(#${u}-wr)`} />
        <Lin id={`${u}-dr`} stops={[[0, "#ffe2b4", 0.95], [0.55, "#ffc98c", 0.4], [1, "#ffc98c", 0]]} />
        <path d="M812 610H944L950 700H806Z" fill={c.felt} opacity=".34" />
        <path d="M824 610H874L872 700H818ZM882 610H932L938 700H884Z" fill={`url(#${u}-dr)`} />
        <path d="M0 628H1200M0 654H1200M0 686H1200" stroke="#0a0918" strokeOpacity=".5" strokeWidth="1.6" />
        <path d="M60 610L20 700M330 610L300 700M600 610V700M1100 610L1150 700" stroke="#0a0918" strokeOpacity=".32" strokeWidth="1.4" />
      </>
    );
  },
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const wall = "M190 44H1020V610H190Z";
    return (
      <>
        <defs>
          {/* the night lies on the wall; each lamp lifts it */}
          <Lin id={`${u}-up`} stops={[[0, "#575087"], [0.4, "#9a8ba9"], [0.78, "#e6c8b2"], [1, "#f3e1c6"]]} />
          <Lin id={`${u}-sd`} x2={1} y2={0} stops={[[0, "#5d5798", 0.5], [0.16, "#5d5798", 0], [0.86, "#5d5798", 0], [1, "#5d5798", 0.42]]} />
          <radialGradient id={`${u}-lp`} cx=".5" cy="1" r="1" gradientTransform="translate(0 0)">
            <stop offset="0" stopColor="#ffe6c2" stopOpacity=".95" />
            <stop offset=".3" stopColor="#ffd6b0" stopOpacity=".5" />
            <stop offset="1" stopColor="#ffd6b0" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${u}-wc`}>
            <path d={wall} />
          </clipPath>
          <Lin id={`${u}-d`} stops={[[0, "#e99a5c"], [0.5, "#ffcf98"], [1, "#fff0d6"]]} />
          <Lin id={`${u}-sp`} stops={[[0, "#ffdcae", 0.62], [1, "#ffdcae", 0]]} />
          <pattern id={`${u}-st`} x="190" y="60" width="166" height="156" patternUnits="userSpaceOnUse">
            <path d="M0 78H166M0 156H166M54 0V78M137 78V156" stroke="#5a4a55" strokeOpacity=".26" strokeWidth="1.5" fill="none" />
            <path d="M0 79.4H166M0 1.4H166M55.4 1V77M138.4 79V155" stroke="#fff" strokeOpacity=".3" strokeWidth="1" fill="none" />
            <path d="M54 0H166V78H54ZM0 78H137V156H0Z" fill="#6a5480" opacity=".035" />
          </pattern>
        </defs>
        <g clipPath={`url(#${u}-wc)`}>
          <path d={wall} fill={`url(#${u}-up)`} />
          <path d={wall} fill={`url(#${u}-st)`} />
          <Grain id={`${u}-gr`} x={190} y={44} w={830} h={566} o={0.06} k={31} />
          {LAMPS.map((x) => (
            <ellipse key={x} cx={x} cy={612} rx="104" ry="330" fill={`url(#${u}-lp)`} />
          ))}
          <path d={wall} fill={`url(#${u}-sd)`} />
          {/* cut into the stone: light catches the upper lip, the lower edge holds the shadow */}
          <g transform="translate(0 -2.4)" opacity=".85">
            <Mk v={v} x={360} y={92} s={440} fill="#fff1dd" on={c.ivory} cut="large" />
          </g>
          <g transform="translate(0 2)">
            <Mk v={v} x={360} y={92} s={440} fill="#5a0a20" on={c.ivory} cut="large" />
          </g>
          <Mk v={v} x={360} y={92} s={440} fill={c.felt} on={c.ivory} cut="large" />
          <path d="M190 44H1020V62H190Z" fill="#17132e" opacity=".42" />
        </g>
        {/* the doors: a red reveal, a warm foyer, a stair going up */}
        <rect x="806" y="446" width="144" height="164" fill="#2a1020" opacity=".3" />
        <rect x="812" y="452" width="132" height="158" fill={c.felt} />
        <path d="M812 452H944V464H824V610H812Z" fill="#4a0818" opacity=".5" />
        <rect x="824" y="464" width="50" height="146" fill={`url(#${u}-d)`} />
        <rect x="882" y="464" width="50" height="146" fill={`url(#${u}-d)`} />
        <path d="M824 588H838V574H852V560H866V546H874V610H824ZM882 540H896V526H910V512H924V498H932V610H882Z" fill="#c4713f" opacity=".4" />
        <path d="M849 464V486M907 464V486" stroke="#8a4a28" strokeWidth="1.4" />
        <circle cx="849" cy="491" r="6" fill="#fffaf0" />
        <circle cx="907" cy="491" r="6" fill="#fffaf0" />
        <path d="M824 610V540L858 464H870L824 566ZM882 580L932 470V494L882 604Z" fill="#fff" opacity=".2" />
        <path d="M870 530V562M886 530V562" stroke={c.ebony} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M824 610L776 700H996L932 610Z" fill={`url(#${u}-sp)`} />
        <T v={v} x={806} y={430} fs={36} fill={inkOn(v, c.ebony, c.ivory)}>
          {`${v.b.name} ${v.b.trade}`}
        </T>
        {/* coping, plinth and the lamps themselves */}
        <rect x="174" y="34" width="862" height="12" fill="#0f0d1c" />
        <path d="M174 34.8H1036" stroke="#8a84c4" strokeOpacity=".7" strokeWidth="1.4" />
        <path d="M190 604H812M944 604H1020" stroke="#6a4a4e" strokeOpacity=".5" strokeWidth="3" />
        {LAMPS.map((x) => (
          <g key={x}>
            <rect x={x - 13} y="605" width="26" height="6" rx="2" fill="#17132a" />
            <path d={`M${x - 9} 604.6h18`} stroke="#fff8e8" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ))}
        {/* people stand on the ground and throw their shadows toward us */}
        <g fill="#080613">
          <path d="M740 621H756L738 690H706ZM768 623H784L776 690H746Z" opacity=".42" />
          <path d="M242 621H258L250 690H222Z" opacity=".34" />
          <ellipse cx="748" cy="622" rx="13" ry="2.6" />
          <ellipse cx="776" cy="624" rx="13" ry="2.6" />
          <ellipse cx="250" cy="622" rx="13" ry="2.6" />
        </g>
        <Person x={749.3} y={622} h={84} fill="#ffcf9c" />
        <Person x={748} y={622} h={84} fill="#120f1c" />
        <Person x={777.2} y={624} h={80} fill="#ffcf9c" flip />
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
  set: (v) => (
    <>
      <rect width="760" height="700" fill="#bf1230" />
      <Light v={v} w={760} h={700} glow={0.36} shade={0.5} warm="#ffb994" />
      <Grain id={`${v.uid}-gr`} x={0} y={0} w={760} h={700} o={0.035} k={31} />
    </>
  ),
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
  about: "The ticket on a phone: the hall’s own sentence, the seat, and the string",
  w: 620,
  h: 700,
  mark: [176, 90, 60],
  mm: 9,
  set: (v) => (
    <>
      <rect width="620" height="700" fill="#e9e2e2" />
      <Light v={v} w={620} h={700} glow={0.8} shade={0.36} warm="#fff1e2" />
      <Grain id={`${v.uid}-gr`} x={0} y={0} w={620} h={700} o={0.035} k={31} />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    return (
      <Phone v={v} x={160} y={52} ground={c.felt}>
        <g opacity=".13">
          <Mk v={v} x={-70} y={60} s={520} fill={c.ivory} on={c.felt} cut="large" clean />
        </g>
        <Lock v={v} x={18} y={54} s={48} fill={c.ivory} on={c.felt} cut="small" />
        <Lines v={v} x={24} y={216} fs={36} fill={inkOn(v, c.ivory, c.felt)} lines={wrap(v.p.line, 14)} />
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
      <Light v={v} w={620} h={700} glow={0.3} shade={0.3} warm="#ffcdb4" />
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

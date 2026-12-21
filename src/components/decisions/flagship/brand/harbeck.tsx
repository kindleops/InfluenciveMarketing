import { Lin, Lines, Lock, Mk, Person, Phone, Shadow, T, U, inkOn, pal, wrap, type Thing, type View } from "./parts";

/* Harbeck Towage, applied. Elevations: the working drawings a painter and a sign maker would be given. */

const sky = (v: View, w: number, h: number, top = "#c9c8e6", low = "#f7dccb") => (
  <>
    <Lin id={`${v.uid}-sky`} stops={[[0, top], [0.55, "#e4dcec"], [1, low]]} />
    <rect width={w} height={h} fill={`url(#${v.uid}-sky)`} />
  </>
);

const SHED: Thing = {
  id: "shed",
  name: "Line shed",
  about: "The line shed on the quay, its mark nearly eight meters tall",
  w: 1200,
  h: 700,
  mark: [150, 236, 330],
  mm: 7700,
  set: (v) => (
    <>
      {sky(v, 1200, 700)}
      <rect y="596" width="1200" height="104" fill="#a9a6ba" />
      <rect y="596" width="1200" height="5" fill="#d9d4de" />
      <path d="M0 640H1200" stroke="#8f8ca4" strokeWidth="2" />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    return (
      <>
        <defs>
          <pattern id={`${u}-cor`} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="4" height="12" fill="#5c3b00" opacity=".1" />
            <rect x="8" width="1.5" height="12" fill="#fff" opacity=".16" />
          </pattern>
          <Lin id={`${u}-lit`} x2={1} y2={0.25} stops={[[0, "#2b2260", 0.3], [0.45, "#2b2260", 0.04], [0.75, "#ffd9c4", 0], [1, "#ffe9d6", 0.14]]} />
        </defs>
        <Shadow v={v} k="a" cx={600} cy={602} rx={620} ry={26} o={0.5} />
        <path d="M80 600V214L600 128L1120 214V600Z" fill={c.funnel} />
        <path d="M80 600V214L600 128L1120 214V600Z" fill={`url(#${u}-cor)`} />
        <Mk v={v} x={150} y={236} s={330} fill={c.hull} on={c.funnel} cut="large" />
        <T v={v} x={590} y={306} fs={86} fill={inkOn(v, c.hull, c.funnel)}>
          {v.b.name}
        </T>
        <g>
          <rect x="590" y="346" width="280" height="254" fill={c.hull} />
          {Array.from({ length: 15 }, (_, i) => (
            <rect key={i} x="590" y={346 + i * 16.9} width="280" height="1.6" fill="#fff" opacity=".1" />
          ))}
          <T v={v} x={614} y={462} fs={104} fill={c.funnel} raw>
            4
          </T>
          <rect x="584" y="338" width="292" height="9" fill={c.house} />
        </g>
        <rect x="944" y="446" width="76" height="154" fill={c.house} />
        <rect x="954" y="458" width="56" height="52" fill="#4b4a68" />
        <path d="M954 510V458H1010Z" fill="#fff" opacity=".25" />
        <circle cx="1009" cy="534" r="3.4" fill={c.hull} />
        <path d="M926 430H1038L1046 440H918Z" fill={c.hull} />
        <path d="M66 218L600 128L1134 218V204L600 112L66 204Z" fill={c.hull} />
        <path d="M80 600V214L600 128L1120 214V600Z" fill={`url(#${u}-lit)`} />
        <g fill={c.hull}>
          <path d="M1064 600v-22c0-4-8-5-8-12 0-5 5-7 14-7s14 2 14 7c0 7-8 8-8 12v22Z" />
          <path d="M1150 600v-22c0-4-8-5-8-12 0-5 5-7 14-7s14 2 14 7c0 7-8 8-8 12v22Z" />
        </g>
        <path d="M1078 574Q1114 596 1144 574" fill="none" stroke={c.house} strokeWidth="4.5" />
        <Person x={540} y={606} h={76} />
      </>
    );
  },
};

const TUG: Thing = {
  id: "tug",
  name: "Tug No. 4",
  about: "A harbor tug in side view: black hull, red oxide below the waterline, white deckhouse, and the mark on a yellow funnel",
  w: 1200,
  h: 520,
  mark: [463, 88, 92],
  mm: 2600,
  set: (v) => (
    <>
      {sky(v, 1200, 520, "#bdbde2", "#f8d6c2")}
      <path d="M0 250Q200 236 420 248T860 244T1200 250V420H0Z" fill="#8f90b8" opacity=".45" />
      <rect y="386" width="1200" height="134" fill="#6d6f9c" />
      <path d="M-10 262Q90 330 176 300" fill="none" stroke="#efe9e2" strokeWidth="6" />
    </>
  ),
  over: (v) => (
    <>
      <Lin id={`${v.uid}-sea`} stops={[[0, "#6466a0"], [0.25, "#4b4d86"], [1, "#2c2d58"]]} />
      <path d="M0 398Q60 393 120 398T240 398T360 398T480 398T600 398T720 398T840 398T960 398T1080 398T1200 398V520H0Z" fill={`url(#${v.uid}-sea)`} />
      <path d="M150 406H1010L960 470H230Z" fill="#14181b" opacity=".34" />
      <path d="M452 474h118l4 46H448Z" fill="#f7b90c" opacity=".2" />
      <g stroke="#f4d2c4" strokeLinecap="round">
        <path d="M70 420h90M196 412h64M1030 414h120M880 424h70" strokeOpacity=".6" strokeWidth="2" />
        <path d="M60 446h130M300 440h90M620 436h150M900 452h190M430 462h110" strokeOpacity=".32" strokeWidth="2.6" />
        <path d="M130 486h200M560 490h170M880 498h150" strokeOpacity=".2" strokeWidth="3.4" />
      </g>
      <path d="M1008 398q40 -9 84 6M990 402q60 0 100 14" stroke="#fbeee8" strokeOpacity=".8" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const port = (x: number, y: number, r = 9) => (
      <g key={`${x}${y}`}>
        <circle cx={x} cy={y} r={r} fill="#34364f" stroke={c.hull} strokeWidth="2" />
        <path d={`M${x - r * 0.55} ${y - r * 0.2}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.7} ${-r * 0.45}`} stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" fill="none" />
      </g>
    );
    return (
      <>
        <Lin id={`${u}-hl`} stops={[[0, "#fff", 0.2], [0.18, "#fff", 0.03], [1, "#000", 0.25]]} />
        <Lin id={`${u}-hs`} x2={1} y2={0} stops={[[0, "#2b2260", 0.3], [0.5, "#2b2260", 0.02], [1, "#ffd9c4", 0.22]]} />
        {/* mast and rig */}
        <g stroke={c.hull} strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M664 104V8M664 30h34M664 52h-24M664 8l-46 96" />
          <path d="M646 14h36" strokeWidth="7" />
        </g>
        {/* funnel, behind the house */}
        <path d="M452 64L572 64L578 262H446Z" fill={c.funnel} />
        <path d="M452 64L572 64L573 88H451Z" fill={c.hull} transform="translate(0 -14)" />
        <path d="M478 50v-18h22v18M520 50V38h22v12" fill={c.hull} />
        <Mk v={v} x={463} y={88} s={92} fill={c.hull} on={c.funnel} cut="large" />
        <path d="M452 50L572 50L578 262H446Z" fill={`url(#${u}-hs)`} />
        {/* wheelhouse */}
        <path d="M604 116H792L812 196H604Z" fill={c.house} />
        <path d="M598 104H802L806 118H596Z" fill={c.hull} />
        <g fill="#30324c">
          <path d="M616 130H652V170H616ZM660 130H700V170H660ZM708 130H748V170H708ZM756 130H780L790 170H756Z" />
        </g>
        <path d="M616 170V130H636ZM660 170V130H682ZM708 170V130H730ZM756 170V130H772Z" fill="#cfd0ee" opacity=".4" />
        {/* deckhouse */}
        <path d="M424 196H838Q858 196 860 214L866 272H424Z" fill={c.house} />
        <rect x="418" y="190" width="430" height="8" rx="2" fill={c.funnel} />
        {[470, 520, 640, 690, 740, 790].map((x) => port(x, 232))}
        <path d="M566 214h34v58h-34z" fill={c.oxide} />
        <circle cx="592" cy="244" r="2.6" fill={c.house} />
        <path d="M424 196H838Q858 196 860 214L866 272H424ZM604 116H792L812 196H604Z" fill={`url(#${u}-hs)`} />
        {/* rail */}
        <g stroke={c.house} strokeWidth="2.6" fill="none">
          <path d="M210 262H424M210 278H424" />
          {[210, 252, 294, 336, 378, 420].map((x) => (
            <path key={x} d={`M${x} 260V304`} />
          ))}
        </g>
        {/* winch and bollards aft */}
        <circle cx="330" cy="286" r="20" fill={c.hull} />
        <circle cx="330" cy="286" r="11" fill={c.funnel} />
        <path d="M168 304v-14c0-4-6-5-6-9 0-4 5-5 13-5s13 1 13 5c0 4-6 5-6 9v14Z" fill={c.hull} />
        {/* hull */}
        <path d="M118 296C300 306 620 306 820 282C930 268 1020 244 1090 222C1088 290 1062 366 1016 430C1010 440 1002 444 990 444H206C166 444 128 410 118 296Z" fill={c.hull} />
        <path d="M133 372H1050C1040 392 1029 412 1016 430C1010 440 1002 444 990 444H206C172 444 144 424 133 372Z" fill={c.oxide} />
        <path d="M131 364H1054L1050 373H133Z" fill={c.house} />
        <path d="M118 296C300 306 620 306 820 282C930 268 1020 244 1090 222C1088 290 1062 366 1016 430C1010 440 1002 444 990 444H206C166 444 128 410 118 296Z" fill={`url(#${u}-hl)`} />
        {/* the fender along the sheer, and the tyres */}
        <path d="M116 300C300 311 620 311 822 287C932 273 1022 249 1092 227" fill="none" stroke="#2c3036" strokeWidth="14" strokeLinecap="round" />
        <path d="M116 297C300 308 620 308 822 284C932 270 1022 246 1092 224" fill="none" stroke="#6c7078" strokeWidth="2" strokeDasharray="3 13" />
        {[250, 372, 494, 616].map((x) => (
          <g key={x}>
            <path d={`M${x} 306v16`} stroke="#6c7078" strokeWidth="2" />
            <circle cx={x} cy="340" r="15" fill="none" stroke="#2c3036" strokeWidth="10" />
            <circle cx={x} cy="340" r="19.5" fill="none" stroke="#6c7078" strokeWidth="1" />
          </g>
        ))}
        <g transform="rotate(-6.5 800 340)">
          <T v={v} x={772} y={350} fs={40} fill={c.house}>
            {`${v.b.name} 4`}
          </T>
        </g>
        <g stroke={c.house} strokeOpacity=".6" strokeWidth="2">
          <path d="M1038 262h12M1034 282h12M1030 302h12M1024 322h12M1017 342h12" />
        </g>
      </>
    );
  },
};

const COAT: Thing = {
  id: "coat",
  name: "Deck coat",
  about: "The back of a deck coat with the mark between the shoulders",
  w: 620,
  h: 700,
  mark: [232, 214, 156],
  mm: 260,
  set: (v) => (
    <>
      <Lin id={`${v.uid}-w`} x2={1} stops={[[0, "#bcbad4"], [0.6, "#dcd6e2"], [1, "#f3dfd6"]]} />
      <rect width="620" height="700" fill={`url(#${v.uid}-w)`} />
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const body = "M232 92C262 112 358 112 388 92L452 120C480 132 492 150 496 178L506 640Q506 656 490 656H130Q114 656 114 640L124 178C128 150 140 132 168 120Z";
    const slL = "M168 120C120 138 92 168 80 230L34 560Q32 576 46 580L96 592Q110 594 113 580L128 440Z";
    const slR = "M452 120C500 138 528 168 540 230L586 560Q588 576 574 580L524 592Q510 594 507 580L492 440Z";
    return (
      <>
        <Shadow v={v} k="b" cx={330} cy={400} rx={330} ry={330} o={0.32} />
        <path d="M310 40v34M286 74q24-22 48 0" stroke="#4b4a68" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d={slL} fill={c.funnel} />
        <path d={slR} fill={c.funnel} />
        <Lin id={`${u}-sl`} x2={1} y2={0} stops={[[0, "#3a2100", 0.3], [0.5, "#3a2100", 0.1], [1, "#3a2100", 0.34]]} />
        <path d={slL} fill={`url(#${u}-sl)`} />
        <path d={slR} fill={`url(#${u}-sl)`} />
        <path d="M47 482l84 12-3 34-85-13ZM573 482l-84 12 3 34 85-13Z" fill="#dfe0e6" />
        <path d={body} fill={c.funnel} />
        <path d="M226 94C262 118 358 118 394 94L386 74C360 92 260 92 234 74Z" fill={c.hull} />
        <clipPath id={`${u}-bd`}>
          <path d={body} />
        </clipPath>
        <g clipPath={`url(#${u}-bd)`}>
          <rect x="100" y="436" width="420" height="42" fill={c.hull} />
          <rect x="100" y="444" width="420" height="26" fill="#dfe0e6" />
          <rect x="100" y="560" width="420" height="42" fill={c.hull} />
          <rect x="100" y="568" width="420" height="26" fill="#dfe0e6" />
          <g opacity=".5" stroke="#fff" strokeWidth="1">
            {Array.from({ length: 34 }, (_, i) => (
              <path key={i} d={`M${100 + i * 13} 470l13-26M${100 + i * 13} 594l13-26`} />
            ))}
          </g>
        </g>
        <Mk v={v} x={232} y={214} s={156} fill={c.hull} on={c.funnel} />
        <T v={v} x={310} y={v.rule === "crowd" ? 384 : 412} fs={v.rule === "crowd" ? 46 : 32} fill={inkOn(v, c.hull, c.funnel)} anchor="middle">
          {v.b.name}
        </T>
        <Lin id={`${u}-f`} x2={1} y2={0} stops={[[0, "#3a2100", 0.26], [0.14, "#3a2100", 0.04], [0.5, "#fff", 0.06], [0.8, "#fff", 0.1], [0.9, "#3a2100", 0.02], [1, "#3a2100", 0.2]]} />
        <path d={body} fill={`url(#${u}-f)`} />
        <path d="M172 230C190 320 170 380 176 436M462 236C444 320 456 380 450 436M178 620C182 636 176 646 178 654M250 610C246 630 252 644 248 654M402 612C398 634 404 644 400 654" stroke="#3a2100" strokeOpacity=".13" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M168 122C214 150 406 150 452 122" stroke="#3a2100" strokeOpacity=".3" strokeWidth="2" fill="none" />
      </>
    );
  },
};

const SIGN: Thing = {
  id: "sign",
  name: "Berth sign",
  about: "An enamel sign on the quay with the berth number and a warning in the company’s voice",
  w: 620,
  h: 700,
  mark: [148, 116, 104],
  mm: 210,
  set: () => (
    <>
      <rect width="620" height="700" fill="#8e2f1f" />
      <g fill="#fff" opacity=".045">
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={i * 56} width="28" height="700" />
        ))}
      </g>
    </>
  ),
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    return (
      <>
        <Shadow v={v} k="c" cx={326} cy={380} rx={300} ry={360} o={0.6} />
        <rect x="104" y="72" width="412" height="548" rx="10" fill={c.house} />
        <rect x="104" y="72" width="412" height="548" rx="10" fill="none" stroke="#fff" strokeWidth="2" />
        <Lock v={v} x={148} y={116} s={104} fill={c.hull} on={c.house} />
        <T v={v} x={140} y={470} fs={300} raw fill={inkOn(v, c.hull, c.house)}>
          4
        </T>
        <path d="M148 516H472" stroke={c.hull} strokeWidth="5" />
        <Lines v={v} x={148} y={556} fs={30} fill={inkOn(v, c.hull, c.house)} lines={wrap(v.p.says.door, 22)} />
        <path d="M478 372H398M424 340L392 372L424 404" fill="none" stroke={c.funnel} strokeWidth="20" />
        {[[124, 92], [496, 92], [124, 600], [496, 600]].map(([x, y]) => (
          <g key={`${x}${y}`}>
            <circle cx={x} cy={y} r="7" fill="#b9b7c4" />
            <path d={`M${x - 4} ${y - 3}l8 6`} stroke="#5c5a70" strokeWidth="2" />
          </g>
        ))}
        <Lin id={`${u}-en`} x2={1} y2={1} stops={[[0, "#fff", 0.4], [0.35, "#fff", 0], [0.7, "#2b2260", 0], [1, "#2b2260", 0.14]]} />
        <rect x="104" y="72" width="412" height="548" rx="10" fill={`url(#${u}-en)`} />
      </>
    );
  },
};

const DOCKET: Thing = {
  id: "docket",
  name: "Tow docket",
  about: "The tow docket: a letterhead, a form, and a note in the company’s voice",
  w: 760,
  h: 700,
  mark: [112, 88, 74],
  mm: 16,
  set: () => <rect width="760" height="700" fill="#14181b" />,
  art: (v) => {
    const c = pal(v);
    const ink = inkOn(v, c.hull, c.house);
    const news = wrap(v.p.says.news, 28);
    return (
      <>
        <Shadow v={v} k="d" cx={420} cy={420} rx={420} ry={420} o={0.8} />
        <rect x="118" y="76" width="590" height="760" fill={c.funnel} transform="rotate(3.4 400 400)" />
        <rect x="64" y="46" width="590" height="760" fill={c.house} />
        <Lock v={v} x={112} y={88} s={74} fill={c.hull} on={c.house} cut="small" />
        <U v={v} x={606} y={112} fs={19} fill={ink} anchor="end" w={600}>
          Tow docket
        </U>
        <U v={v} x={606} y={138} fs={19} fill={ink} anchor="end">
          2207
        </U>
        <path d="M112 206H606" stroke={ink} strokeWidth="3" />
        {[
          ["Vessel", "MV Example Star"],
          ["From", "Outer roads"],
          ["To", "Berth 4"],
          ["Tugs", "Two"],
        ].map(([a, b], i) => (
          <g key={a}>
            <U v={v} x={112} y={242 + i * 40} fs={19} fill={ink} o={0.72}>
              {a}
            </U>
            <U v={v} x={260} y={242 + i * 40} fs={19} fill={ink} w={640}>
              {b}
            </U>
            <path d={`M112 ${254 + i * 40}H606`} stroke={ink} strokeOpacity=".22" strokeWidth="1.5" />
          </g>
        ))}
        <Lines v={v} x={112} y={452} fs={40} fill={ink} lines={news} />
        <clipPath id={`${v.uid}-pp`}>
          <rect x="64" y="46" width="590" height="760" />
        </clipPath>
        <g clipPath={`url(#${v.uid}-pp)`}>
          <Mk v={v} x={404} y={560} s={330} fill={c.funnel} on={c.house} clean />
        </g>
      </>
    );
  },
};

const APP: Thing = {
  id: "app",
  name: "Dispatch app",
  about: "The dispatch app, with the tug’s arrival time and the line drawn to the berth",
  w: 620,
  h: 700,
  mark: [184, 104, 40],
  mm: 7,
  set: () => <rect width="620" height="700" fill="#f7b90c" />,
  art: (v) => {
    const c = pal(v);
    const sag = "sag" in v.shape ? v.shape.sag : 0;
    const ink = inkOn(v, c.house, c.hull);
    return (
      <Phone v={v} x={160} y={52} ground={c.hull}>
        <Lock v={v} x={24} y={52} s={40} fill={c.funnel} ink={c.house} on={c.hull} cut="small" />
        <T v={v} x={22} y={198} fs={Math.min(104, 9000 / (v.p.type.stretch ?? 100))} raw fill={inkOn(v, c.funnel, c.hull)}>
          04:10
        </T>
        <U v={v} x={24} y={228} fs={16} fill={ink} o={0.8}>
          Alongside, berth 4
        </U>
        <path d={`M34 300Q150 ${300 + sag * 9} 266 300`} fill="none" stroke={c.funnel} strokeWidth="9" />
        <rect x="24" y="278" width="20" height="44" rx={"round" in v.shape ? v.shape.round : 0} fill={c.house} />
        <rect x="256" y="278" width="20" height="44" rx={"round" in v.shape ? v.shape.round : 0} fill={c.house} />
        <Lines v={v} x={24} y={430} fs={24} fill={ink} lines={wrap(v.p.says.news, 24)} />
        <rect x="20" y="540" width="260" height="54" rx={"round" in v.shape ? Math.min(27, v.shape.round * 3.4) : 0} fill={c.funnel} />
        <T v={v} x={150} y={574} fs={21} fill={c.hull} anchor="middle">
          Call the tug
        </T>
      </Phone>
    );
  },
};

export const HARBECK = { SHED, TUG, COAT, SIGN, DOCKET, APP };

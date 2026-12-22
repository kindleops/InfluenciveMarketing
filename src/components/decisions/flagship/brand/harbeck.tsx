import { Cast, Grain, Lin, Lines, Lock, Mk, Person, Phone, Shadow, T, U, inkOn, pal, wrap, type Thing, type View } from "./parts";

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
        <T v={v} x={v.rule === "crowd" ? 470 : 590} y={306} fs={86} fill={inkOn(v, c.hull, c.funnel)}>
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

/** The boat's outline, shared by the hull, its light and its reflection. */
const HULL = "M118 296C300 306 620 306 820 282C930 268 1020 244 1090 222C1088 290 1062 366 1016 430C1010 440 1002 444 990 444H206C166 444 128 410 118 296Z";

/* First light, low and off the bow: everything that faces right is warm, everything aft is the sky's. */
const TUG: Thing = {
  id: "tug",
  name: "Tug No. 4",
  about: "A harbor tug in side view at first light: black hull, red oxide below the waterline, white deckhouse, and the mark on a yellow funnel",
  w: 1200,
  h: 520,
  mark: [463, 88, 92],
  mm: 2600,
  set: (v) => {
    const u = v.uid;
    return (
      <>
        <Lin id={`${u}-sky`} stops={[[0, "#a5a5d6"], [0.34, "#c9c4e4"], [0.62, "#f0d3cf"], [0.78, "#fbdcc2"]]} />
        <rect width="1200" height="520" fill={`url(#${u}-sky)`} />
        <radialGradient id={`${u}-sun`} cx="1085" cy="338" r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff1dc" />
          <stop offset=".12" stopColor="#ffe3c6" stopOpacity=".85" />
          <stop offset=".45" stopColor="#ffd0b0" stopOpacity=".32" />
          <stop offset="1" stopColor="#ffd0b0" stopOpacity="0" />
        </radialGradient>
        <rect width="1200" height="520" fill={`url(#${u}-sun)`} />
        {/* two shores, the farther one paler */}
        <Lin id={`${u}-far`} x2={1} y2={0} stops={[[0, "#9a99c6", 0.62], [0.7, "#c9b3c8", 0.5], [1, "#f3cdbd", 0.35]]} />
        <path d="M0 300Q110 262 230 280T470 286Q620 252 760 284T1010 292Q1110 280 1200 300V400H0Z" fill={`url(#${u}-far)`} />
        <Lin id={`${u}-near`} x2={1} y2={0} stops={[[0, "#6f6fa6", 0.8], [0.6, "#9a8db4", 0.66], [1, "#dcb2b4", 0.5]]} />
        <path d="M0 346Q90 324 190 338L214 338V322H236V338H262V312H290V340Q420 330 560 348T900 350Q1060 338 1200 354V400H0Z" fill={`url(#${u}-near)`} />
        <rect y="382" width="1200" height="138" fill="#8584b4" />
        <path d="M-10 262Q90 330 176 300" fill="none" stroke="#efe9e2" strokeWidth="6" />
        <path d="M-10 265Q90 333 176 303" fill="none" stroke="#6a608c" strokeOpacity=".5" strokeWidth="2" />
      </>
    );
  },
  over: (v) => {
    const c = pal(v);
    const u = v.uid;
    // Ripples: level slivers, finer and closer together toward the far shore.
    const rip = (n: number, seed: number, y0: number, y1: number, x0: number, x1: number, len: number) =>
      Array.from({ length: n }, (_, i) => {
        const q = Math.abs(Math.sin((i + 1) * 12.9898 * seed) * 43758.5453) % 1;
        const z = Math.abs(Math.sin((i + 1) * 78.233 * seed) * 12543.123) % 1;
        const t = z ** 1.5;
        const w = len * (0.3 + t) * (0.5 + q);
        const h = 0.5 + t * 1.7;
        return `M${(x0 + q * (x1 - x0) - w / 2).toFixed(0)} ${(y0 + t * (y1 - y0)).toFixed(1)}q${(w / 2).toFixed(0)} ${(-h).toFixed(1)} ${w.toFixed(0)} 0q${(-w / 2).toFixed(0)} ${h.toFixed(1)} ${(-w).toFixed(0)} 0`;
      }).join("");
    return (
      <>
        <Lin id={`${u}-sea`} stops={[[0, "#a9a0c8"], [0.1, "#7f7db4"], [0.4, "#55569a"], [1, "#2c2c61"]]} />
        <path id={`${u}-w`} d="M0 398Q60 394 120 398T240 398T360 398T480 398T600 398T720 398T840 398T960 398T1080 398T1200 398V520H0Z" fill={`url(#${u}-sea)`} />
        {/* the boat, upside down in the water: dark first, then house and funnel, thinning out */}
        <Lin id={`${u}-rk`} stops={[[0, "#fff", 0.92], [0.42, "#fff", 0.55], [1, "#fff", 0]]} />
        <mask id={`${u}-rm`} maskUnits="userSpaceOnUse" x="0" y="398" width="1200" height="122">
          <rect y="398" width="1200" height="122" fill={`url(#${u}-rk)`} />
          <path d={rip(56, 1.37, 406, 520, 90, 1130, 190)} stroke="#000" strokeWidth="1.6" />
        </mask>
        <g mask={`url(#${u}-rm)`}>
          <path d="M140 400H1036Q1066 424 1078 458Q940 446 820 440Q470 432 128 440Q124 416 140 400Z" fill="#17162c" />
          <path d="M424 438H866L858 474H430Z" fill={c.house} opacity=".42" />
          <path d="M604 474H810L796 512H608Z" fill={c.house} opacity=".26" />
          <path d="M448 470H576L572 520H454Z" fill={c.funnel} opacity=".62" />
        </g>
        {/* the low sun on the water */}
        <path d={rip(44, 2.11, 401, 520, 900, 1230, 92)} fill="#ffe2c8" stroke="#ffe2c8" strokeWidth=".7" opacity=".6" />
        <path d={rip(18, 3.31, 401, 470, 1010, 1160, 60)} fill="#fff4e6" stroke="#fff4e6" strokeWidth=".6" opacity=".85" />
        <path d={rip(26, 0.73, 404, 520, 0, 1000, 170)} fill="#d9cdf0" stroke="#d9cdf0" strokeWidth=".6" opacity=".24" />
        {/* where hull and water meet: a dark seam, then a broken edge of light */}
        <path d="M150 401Q400 396 640 400T1032 400" stroke="#121126" strokeOpacity=".75" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M168 405h74m22 1h40m46 -1h96m30 1h30m60 -1h120m24 1h44m38 -1h90m26 1h36m20 -1h52" stroke="#efe3f4" strokeOpacity=".5" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M1020 399q36 -8 82 5M1004 404q58 -3 104 11" stroke="#fff3e8" strokeOpacity=".85" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </>
    );
  },
  art: (v) => {
    const c = pal(v);
    const u = v.uid;
    const port = (x: number, y: number, r = 9) => (
      <g key={`${x}${y}`}>
        <circle cx={x} cy={y} r={r + 1.4} fill="#8f8a9c" />
        <circle cx={x} cy={y} r={r} fill={`url(#${u}-gl1)`} stroke={c.hull} strokeWidth="2" />
        <path d={`M${x - r * 0.55} ${y - r * 0.2}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.7} ${-r * 0.45}`} stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" fill="none" />
      </g>
    );
    return (
      <>
        {/* steel rounding away from the light: sky on the shoulder, dark in the middle, the water's own light underneath */}
        <Lin id={`${u}-hl`} stops={[[0, "#d8d4f4", 0.34], [0.16, "#b9b5dc", 0.1], [0.36, "#000", 0.12], [0.6, "#8d86c4", 0.1], [0.68, "#f7c8b0", 0.2], [0.78, "#000", 0.1], [1, "#000", 0.4]]} />
        <Lin id={`${u}-hx`} x2={1} y2={0} stops={[[0, "#120f2c", 0.5], [0.24, "#120f2c", 0.06], [0.7, "#ffd0b0", 0], [0.9, "#ffcfb0", 0.2], [1, "#ffe6d0", 0.42]]} />
        <Lin id={`${u}-hs`} x2={1} y2={0} stops={[[0, "#3a3478", 0.4], [0.34, "#4a4488", 0.14], [0.66, "#ffd9c4", 0], [1, "#ffd3b4", 0.4]]} />
        {/* the funnel is a cylinder */}
        <Lin id={`${u}-fu`} x2={1} y2={0} stops={[[0, "#41215a", 0.5], [0.2, "#41215a", 0.16], [0.52, "#fff", 0], [0.74, "#fff3d8", 0.42], [0.88, "#fff", 0.04], [1, "#6a2b20", 0.3]]} />
        <linearGradient id={`${u}-gl1`} x1="0" y1="0" x2=".7" y2="1">
          <stop offset="0" stopColor="#b9b6e2" />
          <stop offset=".45" stopColor="#5a5890" />
          <stop offset="1" stopColor="#23223c" />
        </linearGradient>
        <linearGradient id={`${u}-gl2`} gradientUnits="userSpaceOnUse" x1="616" y1="128" x2="800" y2="176">
          <stop offset="0" stopColor="#4a4980" />
          <stop offset=".5" stopColor="#8f8cc4" />
          <stop offset=".8" stopColor="#f2c6b8" />
          <stop offset="1" stopColor="#ffe6ce" />
        </linearGradient>
        <clipPath id={`${u}-hc`}>
          <path d={HULL} />
        </clipPath>
        {/* mast and rig */}
        <g stroke={c.hull} strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M664 104V8M664 30h34M664 52h-24M664 8l-46 96" />
          <path d="M646 14h36" strokeWidth="7" />
        </g>
        <path d="M666 100V12M684 12h-8" stroke="#ffd6bc" strokeOpacity=".7" strokeWidth="1.2" fill="none" />
        {/* funnel, behind the house */}
        <path d="M478 50v-18h22v18M520 50V38h22v12" fill={c.hull} />
        <path d="M496 34v16M538 40v10" stroke="#ffcfae" strokeOpacity=".6" strokeWidth="2" />
        <path d="M452 64L572 64L578 262H446Z" fill={c.funnel} />
        <path d="M452 64L572 64L573 88H451Z" fill={c.hull} transform="translate(0 -14)" />
        <path d="M452 50L572 50L578 262H446Z" fill={`url(#${u}-fu)`} />
        <Mk v={v} x={463} y={88} s={92} fill={c.hull} on={c.funnel} cut="large" />
        <path d="M452 50L572 50L578 262H446Z" fill={`url(#${u}-fu)`} opacity=".22" />
        <path d="M451 74.5H573" stroke="#6b4300" strokeOpacity=".45" strokeWidth="2" />
        {/* wheelhouse */}
        <path d="M604 116H792L812 196H604Z" fill={c.house} />
        <path d="M604 116H792L812 196H604Z" fill={`url(#${u}-hs)`} />
        <path d="M604 118H793L795 127H604Z" fill="#2a2450" opacity=".34" />
        <path d="M598 104H802L806 118H596Z" fill={c.hull} />
        <path d="M600 105H801" stroke="#cfc9ec" strokeOpacity=".7" strokeWidth="1.6" />
        <path d="M616 130H652V170H616ZM660 130H700V170H660ZM708 130H748V170H708ZM756 130H780L790 170H756Z" fill={`url(#${u}-gl2)`} />
        <path d="M616 130H652V139H616ZM660 130H700V139H660ZM708 130H748V139H708ZM756 130H780L782 139H756Z" fill="#1c1a36" opacity=".5" />
        <path d="M624 170L638 139H646L632 170ZM718 170L732 139H737L723 170Z" fill="#fff" opacity=".3" />
        <path d="M616 171.5H652M660 171.5H700M708 171.5H748M756 171.5H790" stroke="#fff" strokeWidth="2" />
        {/* deckhouse */}
        <path d="M424 196H838Q858 196 860 214L870 300H424Z" fill={c.house} />
        <path d="M424 196H838Q858 196 860 214L870 300H424Z" fill={`url(#${u}-hs)`} />
        <path d="M424 198H842L852 208H424Z" fill="#2a2450" opacity=".3" />
        <path d="M424 285Q650 287 868 262L870 300H424Z" fill="#2a2450" opacity=".2" />
        <rect x="418" y="190" width="430" height="8" rx="2" fill={c.funnel} />
        <path d="M419 191H847" stroke="#fff1c8" strokeOpacity=".8" strokeWidth="1.4" />
        {[470, 520, 640, 690, 740, 790].map((x) => port(x, 232))}
        <path d="M566 214h34v74h-34z" fill={c.oxide} />
        <path d="M566 214h34v5h-29v69h-5z" fill="#2a0d16" opacity=".5" />
        <circle cx="592" cy="252" r="2.6" fill={c.house} />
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
        <path d="M338 278a11 11 0 0 1 2 12" stroke="#fff3d0" strokeWidth="2" fill="none" />
        <path d="M168 304v-14c0-4-6-5-6-9 0-4 5-5 13-5s13 1 13 5c0 4-6 5-6 9v14Z" fill={c.hull} />
        {/* hull */}
        <path d={HULL} fill={c.hull} />
        <g clipPath={`url(#${u}-hc)`}>
          <path d="M100 372H1100V460H100Z" fill={c.oxide} />
          <path d="M100 364H1100V373H100Z" fill={c.house} />
          <path d={HULL} fill={`url(#${u}-hl)`} />
          <path d={HULL} fill={`url(#${u}-hx)`} />
          {/* plate seams */}
          <path d="M110 331Q520 340 840 324T1084 268M250 304V364M420 306V364M590 306V364M900 278V364" stroke="#000" strokeOpacity=".3" strokeWidth="1.2" fill="none" />
          <path d="M110 332.4Q520 341.4 840 325.4T1084 269.4" stroke="#cdc7ee" strokeOpacity=".16" strokeWidth="1" fill="none" />
          <Grain id={`${u}-gr`} x={110} y={220} w={990} h={230} o={0.07} k={44} />
          <path d="M100 386Q400 380 700 385T1100 384V460H100Z" fill="#1c0b1c" opacity=".3" />
        </g>
        {/* the fender along the sheer, and the tyres */}
        <path d="M116 306C300 317 620 317 822 293C932 279 1022 255 1090 233" fill="none" stroke="#000" strokeOpacity=".4" strokeWidth="12" strokeLinecap="round" />
        <path d="M116 300C300 311 620 311 822 287C932 273 1022 249 1092 227" fill="none" stroke="#2c3036" strokeWidth="14" strokeLinecap="round" />
        <path d="M116 295C300 306 620 306 822 282C932 268 1022 244 1092 222" fill="none" stroke="#a9a5c6" strokeOpacity=".75" strokeWidth="1.8" />
        <path d="M900 273C970 262 1040 241 1092 223" fill="none" stroke="#ffdcc4" strokeWidth="2.4" strokeLinecap="round" />
        {[250, 372, 494, 616].map((x) => (
          <g key={x}>
            <ellipse cx={x - 5} cy="346" rx="22" ry="20" fill="#000" opacity=".34" />
            <path d={`M${x} 306v16`} stroke="#8a8c98" strokeWidth="2" />
            <circle cx={x} cy="340" r="15" fill="none" stroke="#25282e" strokeWidth="10" />
            <path d={`M${x - 11} 324a19.4 19.4 0 0 1 28 6`} fill="none" stroke="#b9b5d6" strokeOpacity=".7" strokeWidth="1.8" strokeLinecap="round" />
            <path d={`M${x + 17} 332a19 19 0 0 1 -1 18`} fill="none" stroke="#ffcfb0" strokeOpacity=".6" strokeWidth="1.8" strokeLinecap="round" />
            <path d={`M${x - 8} 346a10 10 0 0 0 16 0`} fill="none" stroke="#6c7078" strokeWidth="1.4" />
          </g>
        ))}
        <g transform="rotate(-6.5 800 340)">
          <T v={v} x={768} y={350} fs={43} fill={c.house}>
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
  mm: 100,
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
        <Cast x={104} y={72} w={412} h={548} o={0.42} />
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
  about: "The tow docket: a letterhead, a form, and the company’s own sentence",
  w: 760,
  h: 700,
  mark: [112, 88, 74],
  mm: 16,
  set: () => <rect width="760" height="700" fill="#14181b" />,
  art: (v) => {
    const c = pal(v);
    const ink = inkOn(v, c.hull, c.house);
    // Printed once and used for years, so it carries the position, not the day’s news.
    const line = wrap(v.p.line, 20);
    return (
      <>
        <rect x="118" y="76" width="590" height="760" fill={c.funnel} transform="rotate(3.4 400 400)" />
        <Cast x={64} y={46} w={590} h={760} o={0.5} />
        <rect x="64" y="46" width="590" height="760" fill={c.house} />
        <Lock v={v} x={112} y={88} s={74} fill={c.hull} on={c.house} cut="small" />
        <U v={v} x={606} y={112} fs={22} fill={ink} anchor="end" w={600}>
          Tow docket
        </U>
        <U v={v} x={606} y={140} fs={22} fill={ink} anchor="end">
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
            <U v={v} x={112} y={242 + i * 40} fs={22} fill={ink} o={0.72}>
              {a}
            </U>
            <U v={v} x={260} y={242 + i * 40} fs={22} fill={ink} w={640}>
              {b}
            </U>
            <path d={`M112 ${254 + i * 40}H606`} stroke={ink} strokeOpacity=".22" strokeWidth="1.5" />
          </g>
        ))}
        <Lines v={v} x={112} y={456} fs={52} fill={ink} lines={line} />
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
        <Lock v={v} x={24} y={48} s={52} fill={c.funnel} ink={c.house} on={c.hull} cut="small" />
        <T v={v} x={22} y={198} fs={Math.min(104, 9000 / (v.p.type.stretch ?? 100))} raw fill={inkOn(v, c.funnel, c.hull)}>
          04:10
        </T>
        <U v={v} x={24} y={230} fs={20} fill={ink} o={0.8}>
          Alongside, berth 4
        </U>
        <path d={`M34 300Q150 ${300 + sag * 9} 266 300`} fill="none" stroke={c.funnel} strokeWidth="9" />
        <rect x="24" y="278" width="20" height="44" rx={"round" in v.shape ? v.shape.round : 0} fill={c.house} />
        <rect x="256" y="278" width="20" height="44" rx={"round" in v.shape ? v.shape.round : 0} fill={c.house} />
        <Lines v={v} x={24} y={430} fs={24} fill={ink} lines={wrap(v.p.says.news, 24)} />
        <rect x="20" y="540" width="260" height="54" rx={"round" in v.shape ? Math.min(27, v.shape.round * 3.4) : 0} fill={c.funnel} />
        <T v={v} x={150} y={574} fs={24} fill={c.hull} anchor="middle">
          Call the tug
        </T>
      </Phone>
    );
  },
};

export const HARBECK = { SHED, TUG, COAT, SIGN, DOCKET, APP };

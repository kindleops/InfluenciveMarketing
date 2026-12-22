import type { CSSProperties, ReactNode } from "react";
import type { Piece } from "./types";
import s from "./figure.module.css";

/*
 * The drawing each article is given: the one thing in it that is easier to
 * see than to say. Drawn on a 1000 by 460 plate; the words are HTML set over
 * it, so they keep a readable size on a phone, where they have places of
 * their own.
 */
type Tag = { at: [number, number]; phone?: [number, number]; w?: number; text: string; sub?: string; ink?: "red" | "light" };

export function Figure({ figure: f }: { figure: Piece["figure"] }) {
  const { art: Art, tags } = PLATES[f.key];
  return (
    <figure className={s.figure}>
      <div className={s.plate} role="img" aria-label={f.alt} data-plate={f.key}>
        <Art />
        {tags.map((t) => (
          <p
            key={t.text}
            aria-hidden="true"
            data-ink={t.ink}
            style={{ "--x": `${t.at[0] / 10}%`, "--y": `${t.at[1] / 4.6}%`, "--px": `${(t.phone ?? t.at)[0] / 10}%`, "--py": `${(t.phone ?? t.at)[1] / 4.6}%`, "--w": `${t.w ?? 13}em` } as CSSProperties}
          >
            <b>{t.text}</b>
            {t.sub ? <span>{t.sub}</span> : null}
          </p>
        ))}
      </div>
      <figcaption>{f.caption}</figcaption>
    </figure>
  );
}

/* ---- The roof, cut open ------------------------------------------------------------ */
const RIBS = Array.from({ length: 16 }, (_, i) => 14 + i * 64);
function Roof() {
  return (
    <svg viewBox="0 0 1000 460" aria-hidden="true">
      <defs>
        <linearGradient id="cf-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdfcff" />
          <stop offset="1" stopColor="#c9c8dc" />
        </linearGradient>
        <linearGradient id="cf-foam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efd3a8" />
          <stop offset="1" stopColor="#dcb27b" />
        </linearGradient>
        <radialGradient id="cf-wet" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="#4c4a7c" stopOpacity="0.85" />
          <stop offset="0.6" stopColor="#5f5a92" stopOpacity="0.45" />
          <stop offset="1" stopColor="#5f5a92" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cf-pool" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9b4ea" />
          <stop offset="0.5" stopColor="#5c62a8" />
          <stop offset="1" stopColor="#f0b9a4" />
        </linearGradient>
        <linearGradient id="cf-core" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f6dfb9" />
          <stop offset="0.45" stopColor="#e7c08a" />
          <stop offset="1" stopColor="#a9804c" />
        </linearGradient>
        <linearGradient id="cf-corewet" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8b86b8" />
          <stop offset="1" stopColor="#3b3868" />
        </linearGradient>
      </defs>
      {/* The surface, and the light that lies on it. */}
      <path d="M150 128H1000V262H0z" fill="url(#cf-top)" />
      <path d="M430 128 280 262M760 128 690 262" stroke="#15151f" strokeOpacity="0.14" strokeWidth="2" />
      {/* Water, the ring of dirt it left when it stood higher, and the drain. */}
      <ellipse cx="655" cy="200" rx="238" ry="46" fill="none" stroke="#b0331a" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
      <ellipse cx="655" cy="201" rx="206" ry="37" fill="url(#cf-pool)" />
      <path d="M492 190c60-20 170-25 250-14" stroke="#fff" strokeOpacity="0.75" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="655" cy="203" rx="33" ry="10" fill="#1a1a2b" />
      <path d="M632 203h46M640 197h30M640 209h30M655 194v18" stroke="#cfd0ea" strokeWidth="2.5" />
      {/* The hole the core left. */}
      <ellipse cx="255" cy="215" rx="58" ry="17" fill="#2a2744" />
      <path d="M197 215a58 17 0 0 0 116 0 58 12 0 0 1-116 0z" fill="#dcb27b" />
      {/* The face of the cut: membrane, insulation, deck. */}
      <path d="M0 262H1000V274H0z" fill="#17172a" />
      <path d="M0 274H1000V372H0z" fill="url(#cf-foam)" />
      <path d="M0 322H1000" stroke="#a9804c" strokeOpacity="0.6" strokeWidth="1.5" />
      <path d="M180 274V322M520 274V322M860 274V322M340 322V372M700 322V372" stroke="#a9804c" strokeOpacity="0.6" strokeWidth="1.5" />
      <ellipse cx="655" cy="274" rx="250" ry="98" fill="url(#cf-wet)" clipPath="inset(98px 0 0 0)" />
      <path d="M622 262H688L676 292V460H634V292z" fill="#23233a" />
      <path d="M642 292V460" stroke="#8d90c0" strokeWidth="4" strokeOpacity="0.8" />
      <path d={`M-20 375${RIBS.map((x) => `H${x}l8 24h20l8-24`).join("")}H1000`} fill="none" stroke="#5d5f80" strokeWidth="6" strokeLinejoin="round" />
      {/* The core itself. */}
      <path d="M197 66V150a58 17 0 0 0 116 0V66z" fill="url(#cf-core)" />
      <path d="M197 108V150a58 17 0 0 0 116 0V108a58 17 0 0 1-116 0z" fill="url(#cf-corewet)" />
      <path d="M197 54V66a58 17 0 0 0 116 0V54z" fill="#17172a" />
      <ellipse cx="255" cy="54" rx="58" ry="17" fill="#f4f3fb" />
      <path d="M255 182v18" stroke="#b0331a" strokeWidth="2.5" />
      <path d="M232 174c0 7-9 7-9 0 0-4 4.500-6 4.500-10 0 4 4.500 6 4.500 10zM286 180c0 7-9 7-9 0 0-4 4.500-6 4.500-10 0 4 4.500 6 4.500 10z" fill="#4c4a7c" />
    </svg>
  );
}

/* ---- One pallet, one month, three bills ----------------------------------------------- */
const DAY = 22.5;
const day = (n: number) => 60 + n * DAY; // 0 is 22 May
function Month() {
  const bar = (y: number, a: number, b: number, fill: string) => <rect x={day(a) + 1.5} y={y} width={(b - a) * DAY - 3} height="62" rx="4" fill={fill} />;
  return (
    <svg viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="cm-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b4422a" />
          <stop offset="1" stopColor="#94280f" />
        </linearGradient>
        <linearGradient id="cm-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a63310" />
          <stop offset="0.42" stopColor="#b8481f" />
          <stop offset="1" stopColor="#eab49c" />
        </linearGradient>
        <linearGradient id="cm-c" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#34325c" />
          <stop offset="1" stopColor="#8c86c8" />
        </linearGradient>
      </defs>
      {Array.from({ length: 41 }, (_, i) => (
        <path key={i} d={`M${day(i)} ${i === 0 || i === 10 ? 40 : 62}V${i === 0 || i === 10 ? 460 : 72}`} stroke="#15151f" strokeOpacity={i === 0 || i === 10 ? 0.55 : 0.3} strokeWidth={i === 10 ? 2 : 1.5} />
      ))}
      {bar(130, 0, 10, "url(#cm-a)")}
      {bar(130, 10, 40, "url(#cm-b)")}
      {bar(250, 0, 31, "url(#cm-c)")}
      {Array.from({ length: 40 }, (_, i) => (
        <rect key={i} x={day(i) + 3} y="370" width={DAY - 6} height="62" rx="3" fill={i < 10 ? "#34325c" : "#c9c6e4"} />
      ))}
    </svg>
  );
}

/* ---- Two shops and a line ------------------------------------------------------------- */
function Person({ x, y, on }: { x: number; y: number; on?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={on ? "#7a2f45" : "#a9a7bd"}>
      <circle cy="-50" r="12.500" />
      <path d="M-18 0V-16a18 18 0 0 1 36 0V0z" />
    </g>
  );
}
function Shop({ x, tone }: { x: number; tone: [string, string, string] }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 96H330V340H0z" fill={tone[0]} />
      <path d="M-10 84H340V100H-10z" fill={tone[2]} />
      <path d="M28 188H214V312H28z" fill="url(#cl-glass)" />
      <path d="M236 188H304V340H236z" fill={tone[2]} />
      <path d="M246 198H294V276H246z" fill="url(#cl-glass)" />
      {/* Bread in the window. */}
      <path d="M28 276H214V282H28z" fill={tone[2]} />
      {[52, 92, 132, 172].map((a) => (
        <path key={a} d={`M${a - 16} 276a16 15 0 0 1 32 0z`} fill="#c98a4b" />
      ))}
      <path d="M28 236H214V241H28z" fill={tone[2]} />
      {[62, 112, 162].map((a) => (
        <rect key={a} x={a - 20} y="224" width="40" height="12" rx="6" fill="#dda565" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${18 + i * 29.6} 142h29.600l${(i - 4.5) * 1.6 + 0} 46a14.800 12 0 0 1-29.600 0z`} fill={i % 2 ? "#fbf7f4" : tone[1]} />
      ))}
    </g>
  );
}
function Line() {
  return (
    <svg viewBox="0 0 1000 460" aria-hidden="true">
      <defs>
        <linearGradient id="cl-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3da" />
          <stop offset="1" stopColor="#ffd9a0" />
        </linearGradient>
        <linearGradient id="cl-r" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dcd3" />
          <stop offset="1" stopColor="#e9b9ae" />
        </linearGradient>
      </defs>
      <path d="M500-300H1000V460H500z" fill="url(#cl-r)" />
      <path d="M0 340H1000" stroke="#15151f" strokeOpacity="0.3" strokeWidth="1.5" />
      <Shop x={86} tone={["#dcdcea", "#8683a6", "#3e3c5a"]} />
      <Shop x={584} tone={["#f8ece8", "#7a2f45", "#4d1e2d"]} />
      <path d="M500-300V460" stroke="#15151f" strokeWidth="2.5" strokeDasharray="14 9" />
      {Array.from({ length: 9 }, (_, i) => (
        <Person key={i} x={78 + i * 43} y={408} />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <Person key={i} x={592 + i * 52} y={408} on />
      ))}
    </svg>
  );
}

/* ---- One night ------------------------------------------------------------------------ */
/** Where the pressure is at a point in the night: a ramp, then level. */
const air = (x: number) => (x < 372 ? 366 - 110 * (1 - Math.cos((x / 372) * Math.PI)) : 146);
const AIR = Array.from({ length: 101 }, (_, i) => `${i ? "L" : "M"}${i * 10} ${Math.round(air(i * 10) * 10) / 10}`).join("");
const BREATH = `M0 366${Array.from({ length: 50 }, (_, i) => {
  const at = (x: number, up = 0) => `${x} ${Math.round((air(x) - up) * 10) / 10}`;
  const x = i * 20;
  return `Q${at(x + 5, 16)} ${at(x + 10)}Q${at(x + 15, -16)} ${at(x + 20)}`;
}).join("")}`;
function Night() {
  return (
    <svg viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="cn-sky" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#262a5c" />
          <stop offset="0.55" stopColor="#15183a" />
          <stop offset="0.9" stopColor="#3f3f78" />
          <stop offset="1" stopColor="#e6a48c" />
        </linearGradient>
        <linearGradient id="cn-air" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#aebcff" stopOpacity="0.72" />
          <stop offset="1" stopColor="#aebcff" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      <path d="M0 0H1000V460H0z" fill="url(#cn-sky)" />
      <path d={`${AIR}V460H0z`} fill="url(#cn-air)" />
      {/* Each breath, slower as sleep comes. */}
      <path d={BREATH} fill="none" stroke="#f4f4ff" strokeWidth="2.25" vectorEffect="non-scaling-stroke" />
      <path d="M92 20V340M640 20V132" stroke="#ffb59c" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" />
      <path d={`M92 ${Math.round(air(92))}h.01M640 146h.01`} stroke="#ffb59c" strokeWidth="12" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const PLATES: Record<Piece["figure"]["key"], { art: () => ReactNode; tags: Tag[] }> = {
  roof: {
    art: Roof,
    tags: [
      { at: [345, 46], phone: [330, 6], text: "The core comes out", sub: "Wet halfway down", w: 11 },
      { at: [655, 72], phone: [700, 6], text: "Still here after 48 hours", ink: "red", w: 13 },
      { at: [24, 286], phone: [24, 324], text: "Insulation", w: 7 },
      { at: [24, 414], phone: [24, 420], text: "Deck", w: 7 },
    ],
  },
  month: {
    art: Month,
    tags: [
      { at: [70, 8], text: "May 22", w: 6 },
      { at: [295, 8], text: "June 1", w: 6 },
      { at: [70, 98], text: "Split month", w: 9 },
      { at: [78, 148], phone: [78, 145], text: "A half", ink: "light", w: 6 },
      { at: [300, 148], phone: [300, 145], text: "And a whole", ink: "light", w: 9 },
      { at: [70, 218], text: "Anniversary", w: 9 },
      { at: [78, 268], phone: [78, 265], text: "One month, ending June 21", ink: "light", w: 18 },
      { at: [70, 338], text: "Daily", w: 9 },
    ],
  },
  line: {
    art: Line,
    tags: [
      { at: [86, 8], phone: [40, 4], text: "Wisconsin", sub: "Asks nothing of her today", w: 13 },
      { at: [584, 8], phone: [540, 4], text: "Illinois", sub: "The rule reaches her", w: 17, ink: "red" },
    ],
  },
  night: {
    art: Night,
    tags: [
      { at: [108, 20], phone: [120, 22], text: "Off after ten minutes", sub: "Look at the pressure", ink: "light", w: 11 },
      { at: [656, 20], phone: [672, 22], text: "Off at three", sub: "Look at the mask", ink: "light", w: 10 },
      { at: [330, 300], phone: [330, 292], text: "The ramp", sub: "Starts low, climbs while you fall asleep", ink: "light", w: 14 },
    ],
  },
};

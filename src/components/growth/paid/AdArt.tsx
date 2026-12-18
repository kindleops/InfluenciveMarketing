import { useId } from "react";
import { schibsted } from "@/components/stage3/fonts";
import type { Art } from "./model";
import s from "./adart.module.css";

/*
 * Kestova's ads, drawn in SVG (there is no product photography in the
 * repository). One brand system across every ad: the KESTOVA wordmark with
 * its low-sun mark, one heavy display face (Schibsted Grotesk) for every word, and a fixed
 * palette of pine, ember, cream and night. Headlines carry no closing
 * period: the face sets a wide one. The cookware is drawn as product:
 * enamel walls lit from one side, rolled steel rims, white flecks in the
 * glaze, and a contact shadow on the ground it stands on.
 *
 * Square, so the same drawing is the card in Ads Manager and the feed
 * preview. The wordmark and the call to action are small print, so the
 * stylesheet drops them where the drawing is too small to read them.
 */

export const KESTOVA = {
  pine: "#2c5d57",
  pineDeep: "#1b3b37",
  ember: "#c8562c",
  emberDeep: "#9b3a1a",
  cream: "#f2e9d8",
  sand: "#dccaa6",
  night: "#17161b",
  steel: "#cfd2cf",
} as const;

/* White flecks in the enamel, placed once and reused on every piece. */
const FLECKS = [
  [12, 22], [27, 40], [18, 63], [40, 28], [52, 54], [35, 74], [66, 33], [74, 61], [60, 80], [84, 46], [88, 72], [46, 12], [22, 84], [79, 20], [9, 45],
];

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      {/* A cylinder lit from the left: highlight a fifth of the way in, the far wall falling to shadow. */}
      <linearGradient id={`${uid}-wl`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.22" />
        <stop offset="0.08" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="0.2" stopColor="#fff" stopOpacity="0.34" />
        <stop offset="0.28" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.78" stopColor="#000" stopOpacity="0.14" />
        <stop offset="0.95" stopColor="#000" stopOpacity="0.36" />
        <stop offset="1" stopColor="#000" stopOpacity="0.26" />
      </linearGradient>
      {/* The same, lit from the right. */}
      <linearGradient id={`${uid}-wr`} x1="1" x2="0" y1="0" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.22" />
        <stop offset="0.08" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="0.2" stopColor="#fff" stopOpacity="0.34" />
        <stop offset="0.28" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.78" stopColor="#000" stopOpacity="0.14" />
        <stop offset="0.95" stopColor="#000" stopOpacity="0.36" />
        <stop offset="1" stopColor="#000" stopOpacity="0.26" />
      </linearGradient>
      {/* Firelight: warm on the near side, gone by the middle. */}
      <linearGradient id={`${uid}-warm`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#ffb470" stopOpacity="0.55" />
        <stop offset="0.35" stopColor="#ffb470" stopOpacity="0.12" />
        <stop offset="0.6" stopColor="#ffb470" stopOpacity="0" />
      </linearGradient>
      {/* Rolled steel rims. */}
      <linearGradient id={`${uid}-steel`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#8f938f" />
        <stop offset="0.22" stopColor="#f6f6f2" />
        <stop offset="0.5" stopColor="#c3c6c2" />
        <stop offset="0.8" stopColor="#a1a5a1" />
        <stop offset="1" stopColor="#7d817d" />
      </linearGradient>
      {/* Seen from above, lit from the upper left. */}
      <radialGradient id={`${uid}-dome`} cx="0.36" cy="0.32" r="0.75">
        <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.3" />
      </radialGradient>
      <radialGradient id={`${uid}-iron`} cx="0.42" cy="0.36" r="0.7">
        <stop offset="0" stopColor="#4a4d50" />
        <stop offset="0.6" stopColor="#2b2d30" />
        <stop offset="1" stopColor="#1a1b1d" />
      </radialGradient>
    </defs>
  );
}

const MUG = "M0 7L5 85Q50 97 95 85L100 7Q50 17 0 7Z";

/** An enamel mug, `w` wide, standing with its base centre at (x, y). */
function Mug({ uid, x, y, w, body, inner, light = "l", warm = false, coffee = false, flecks = true }: { uid: string; x: number; y: number; w: number; body: string; inner: string; light?: "l" | "r"; warm?: boolean; coffee?: boolean; flecks?: boolean }) {
  const k = w / 100;
  const clip = `${uid}-mug-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(-50 -92)`}>
      <ellipse cx="54" cy="91" rx="62" ry="8" fill="#000" opacity="0.26" />
      {/* The handle: enamel over steel wire, its far edge in shadow. */}
      <path d="M95 22C126 20 128 62 93 64" fill="none" stroke={body} strokeWidth="9" strokeLinecap="round" />
      <path d="M95 22C126 20 128 62 93 64" fill="none" stroke="#000" strokeOpacity="0.26" strokeWidth="9" strokeLinecap="round" />
      <path d="M99 25C119 25 121 56 97 59" fill="none" stroke="#fff" strokeOpacity={light === "r" ? 0.32 : 0.12} strokeWidth="2" strokeLinecap="round" />
      <clipPath id={clip}>
        <path d={MUG} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="100" height="100" fill={body} />
        {flecks && FLECKS.map(([fx, fy]) => <circle key={`${fx}-${fy}`} cx={fx} cy={fy} r="0.7" fill="#fff" opacity="0.4" />)}
        <rect width="100" height="100" fill={`url(#${uid}-w${light})`} />
        {warm && <rect width="100" height="100" fill={`url(#${uid}-warm)`} />}
      </g>
      <path d="M5 84Q50 96 95 84" fill="none" stroke={`url(#${uid}-steel)`} strokeWidth="3" />
      <ellipse cx="50" cy="7" rx="50" ry="9" fill={`url(#${uid}-steel)`} />
      <ellipse cx="50" cy="7.6" rx="46.5" ry="7" fill={inner} />
      {coffee && (
        <>
          <ellipse cx="50" cy="10" rx="43" ry="5.2" fill="#3b2217" />
          <ellipse cx="38" cy="9" rx="10" ry="1.6" fill="#fff" opacity="0.22" />
        </>
      )}
    </g>
  );
}

/** A pot with straight walls and side lugs, `w` wide, `h` tall, standing at (x, y). `lid` adds the domed lid and its knob. */
function Pot({ uid, x, y, w, h, body, inner, lid = false, light = "l" }: { uid: string; x: number; y: number; w: number; h: number; body: string; inner: string; lid?: boolean; light?: "l" | "r" }) {
  const k = w / 100;
  const H = h / k;
  const path = `M0 8V${H - 6}Q50 ${H + 6} 100 ${H - 6}V8Q50 18 0 8Z`;
  const clip = `${uid}-pot-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(-50 ${-H})`}>
      <path d={`M-7 20h8v10h-8zM99 20h8v10h-8z`} fill="#6e726e" />
      <clipPath id={clip}>
        <path d={path} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="100" height={H + 10} fill={body} />
        {FLECKS.map(([fx, fy]) => <circle key={`${fx}-${fy}`} cx={fx} cy={(fy / 100) * H} r="0.7" fill="#fff" opacity="0.38" />)}
        <rect width="100" height={H + 10} fill={`url(#${uid}-w${light})`} />
      </g>
      <ellipse cx="50" cy="8" rx="50" ry="9" fill={`url(#${uid}-steel)`} />
      {lid ? (
        <>
          <path d="M1 8Q50 -16 99 8Q50 18 1 8Z" fill={body} />
          <path d="M1 8Q50 -16 99 8Q50 18 1 8Z" fill={`url(#${uid}-dome)`} />
          <ellipse cx="50" cy="-3" rx="9" ry="3.4" fill="#3a3d3a" />
          <rect x="44" y="-9" width="12" height="6" rx="2" fill="#4c504c" />
          <ellipse cx="47" cy="-8" rx="3" ry="1" fill="#fff" opacity="0.35" />
        </>
      ) : (
        <ellipse cx="50" cy="8.6" rx="46.5" ry="7" fill={inner} />
      )}
    </g>
  );
}

/** The wordmark: a low sun over a ridge, then KESTOVA. */
function Wordmark({ x, y, color, sun }: { x: number; y: number; color: string; sun: string }) {
  return (
    <g data-fine="">
      <circle cx={x + 6} cy={y - 5} r="6" fill={sun} />
      <path d={`M${x - 1} ${y + 1}l5-5 3 3 4-5 5 7z`} fill={color} />
      <text x={x + 21} y={y} className={s.mark} fill={color} data-glyph="">
        KESTOVA
      </text>
    </g>
  );
}

function Cta({ label, color }: { label: string; color: string }) {
  return (
    <text x="186" y="188" textAnchor="end" className={s.cta} fill={color} data-fine="">
      {label}
    </text>
  );
}

export function AdArt({ art }: { art: Art }) {
  const uid = `ad-${art}-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const K = KESTOVA;
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={`${s.svg} ${schibsted.variable}`}>
      <Defs uid={uid} />
      {art === "pour" && (
        <>
          <linearGradient id={`${uid}-dawn`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={K.cream} />
            <stop offset="1" stopColor={K.sand} />
          </linearGradient>
          <rect width="200" height="200" fill={`url(#${uid}-dawn)`} />
          <circle cx="150" cy="112" r="22" fill={K.ember} />
          <path d="M0 118l30-20 18 10 28-26 26 22 20-12 34 24 44-22v106H0z" fill="#6d8a82" />
          <path d="M0 138l40-16 30 10 36-20 40 18 24-8 30 12v66H0z" fill={K.pine} />
          <path d="M0 160h200v40H0z" fill={K.pineDeep} />
          <path d="M84 104c-5 6 5 10 0 17M100 100c-5 6 5 10 0 17M116 104c-5 6 5 10 0 17" fill="none" stroke={K.cream} strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
          <Mug uid={uid} x={100} y={176} w={64} body={K.cream} inner="#d8cdb8" light="r" coffee />
          <text x="14" y="34" className={s.head} fill={K.pineDeep}>
            <tspan x="14">Coffee before</tspan>
            <tspan x="14" dy="24">the ridge</tspan>
          </text>
          <Wordmark x={14} y={190} color={K.cream} sun={K.ember} />
        </>
      )}
      {art === "nest" && (
        <>
          <rect width="200" height="200" fill={K.sand} />
          <path d="M0 150h200v50H0z" fill="#c9b48c" />
          <ellipse cx="104" cy="168" rx="70" ry="8" fill="#000" opacity="0.22" />
          <Pot uid={uid} x={100} y={168} w={104} h={46} body={K.ember} inner={K.emberDeep} />
          <Pot uid={uid} x={100} y={124} w={82} h={36} body={K.pine} inner={K.pineDeep} />
          <Pot uid={uid} x={100} y={90} w={60} h={26} body={K.cream} inner="#d3c8b2" lid />
          <text x="14" y="34" className={s.head} fill={K.pineDeep}>
            <tspan x="14">Three pots</tspan>
            <tspan x="14" dy="24">One pack</tspan>
          </text>
          <Wordmark x={14} y={190} color={K.pineDeep} sun={K.ember} />
          <Cta label="Shop now" color={K.pineDeep} />
        </>
      )}
      {art === "breakfast" && (
        <>
          <rect width="200" height="200" fill={K.pineDeep} />
          <path d="M0 96h200v104H0z" fill="#7a5a3e" />
          <path d="M0 96h200v6H0z" fill="#000" opacity="0.2" />
          <path d="M0 128l200-4M0 162l200-6" stroke="#5d432d" strokeWidth="2" opacity="0.7" />
          {/* The pan, from just above. */}
          <ellipse cx="86" cy="146" rx="62" ry="10" fill="#000" opacity="0.3" />
          <path d="M136 128l52-20" stroke="#232427" strokeWidth="9" strokeLinecap="round" />
          <path d="M140 124l46-18" stroke="#fff" strokeOpacity="0.14" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="82" cy="134" rx="62" ry="28" fill="#202124" />
          <ellipse cx="82" cy="133" rx="56" ry="23.5" fill={`url(#${uid}-iron)`} />
          <path d="M28 126Q82 102 136 126" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="1.6" />
          <path d="M54 124c6-9 22-9 26 0 3 8-6 13-15 12s-14-5-11-12z" fill="#fbf7ee" />
          <ellipse cx="66" cy="126" rx="6.5" ry="5" fill="#f2a326" />
          <ellipse cx="64" cy="124.6" rx="2" ry="1.2" fill="#fff" opacity="0.6" />
          <path d="M86 136c7-8 22-7 25 1 2 7-7 11-15 10s-13-5-10-11z" fill="#fbf7ee" />
          <ellipse cx="98" cy="138" rx="6" ry="4.6" fill="#f2a326" />
          <ellipse cx="96" cy="136.6" rx="2" ry="1.2" fill="#fff" opacity="0.6" />
          <Mug uid={uid} x={164} y={170} w={40} body={K.ember} inner={K.emberDeep} coffee />
          <text x="14" y="34" className={s.head} fill={K.cream}>
            <tspan x="14">Breakfast</tspan>
            <tspan x="14" dy="24">at six</tspan>
          </text>
          <Wordmark x={14} y={190} color={K.cream} sun={K.ember} />
        </>
      )}
      {art === "kit" && (
        <>
          <rect width="200" height="200" fill={K.cream} />
          {/* Laid flat and squared up, lit from the upper left; each piece throws its shadow down and right. */}
          <circle cx="58" cy="84" r="30" fill="#000" opacity="0.14" transform="translate(4 5)" />
          <circle cx="58" cy="84" r="30" fill={K.pine} />
          <circle cx="58" cy="84" r="26" fill="#e9dfcb" />
          <circle cx="58" cy="84" r="30" fill={`url(#${uid}-dome)`} />
          <circle cx="58" cy="84" r="29" fill="none" stroke={`url(#${uid}-steel)`} strokeWidth="2" />
          <circle cx="140" cy="82" r="24" fill="#000" opacity="0.14" transform="translate(4 5)" />
          <circle cx="140" cy="82" r="24" fill={K.ember} />
          <circle cx="140" cy="82" r="24" fill={`url(#${uid}-dome)`} />
          <circle cx="140" cy="82" r="5" fill="#3a3d3a" />
          <circle cx="140" cy="82" r="23" fill="none" stroke={`url(#${uid}-steel)`} strokeWidth="2" />
          <path d="M62 150h34" stroke="#232427" strokeWidth="8" strokeLinecap="round" transform="translate(3 4)" opacity="0.14" />
          <circle cx="58" cy="152" r="22" fill="#000" opacity="0.14" transform="translate(4 5)" />
          <circle cx="58" cy="152" r="22" fill={`url(#${uid}-iron)`} />
          <circle cx="58" cy="152" r="18" fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="1.4" />
          <path d="M80 152h30" stroke="#232427" strokeWidth="8" strokeLinecap="round" />
          <circle cx="146" cy="150" r="17" fill="#000" opacity="0.14" transform="translate(4 5)" />
          <path d="M160 150h12" stroke={K.cream} strokeWidth="6" strokeLinecap="round" />
          <circle cx="146" cy="150" r="17" fill={K.pine} />
          <circle cx="146" cy="150" r="14" fill="#3b2217" />
          <circle cx="146" cy="150" r="17" fill={`url(#${uid}-dome)`} />
          <circle cx="146" cy="150" r="16" fill="none" stroke={`url(#${uid}-steel)`} strokeWidth="2" />
          <text x="14" y="34" className={s.head} fill={K.pineDeep}>
            The full kit
          </text>
          <Wordmark x={14} y={190} color={K.pineDeep} sun={K.ember} />
        </>
      )}
      {art === "fireside" && (
        <>
          <radialGradient id={`${uid}-fire`} cx="0.24" cy="0.8" r="0.8">
            <stop offset="0" stopColor="#7a3a22" />
            <stop offset="0.4" stopColor="#3a2224" />
            <stop offset="1" stopColor={K.night} />
          </radialGradient>
          <rect width="200" height="200" fill={`url(#${uid}-fire)`} />
          <path d="M0 162h200v38H0z" fill="#120f12" />
          {/* The fire: logs crossed, flame in three heats. */}
          <path d="M12 168l70-8M18 158l62 12" stroke="#3a2a22" strokeWidth="7" strokeLinecap="round" />
          <path d="M16 158l4 0M78 168l4 0" stroke={K.ember} strokeWidth="5" strokeLinecap="round" />
          <path d="M30 160c2-22 14-26 16-46 8 14 20 20 18 46z" fill={K.ember} />
          <path d="M38 160c1-12 8-16 9-27 6 9 11 14 10 27z" fill="#e8893a" />
          <path d="M44 160c0-6 3-8 4-13 3 4 5 7 4 13z" fill="#f6c879" />
          <Mug uid={uid} x={134} y={174} w={66} body={K.ember} inner={K.emberDeep} warm coffee />
          <text x="14" y="34" className={s.head} fill={K.cream}>
            <tspan x="14">Last pour</tspan>
            <tspan x="14" dy="24">of the night</tspan>
          </text>
          <Wordmark x={14} y={190} color={K.cream} sun={K.ember} />
          <Cta label="Shop now" color={K.cream} />
        </>
      )}
    </svg>
  );
}

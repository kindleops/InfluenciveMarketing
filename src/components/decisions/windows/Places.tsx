import { useId, type ReactNode } from "react";
import { Shot } from "@/components/optic/product/Shot";

/*
 * The places the demonstrations' pages, listings and emails are about: each
 * the kind its words name, photographed as a listing or a practice would
 * show it. The split-level on its piers is a section, so it stays a drawing.
 */

/** A kitchen a plumber has just finished. */
export function Kitchen() {
  return <Shot id="tervale-sink" at="50% 60%" />;
}

/** A house on its own lot, by day. */
export function Bungalow() {
  return <Shot id="house-day" at="50% 55%" />;
}

/** Brick row houses on a city street, steps to each door. */
export function RowHouses() {
  return <Shot id="row-houses" at="50% 62%" />;
}

/** A clinic's front after sunset, lit from inside. */
export function Clinic() {
  return <Shot id="clinic" at="50% 62%" />;
}

/** A county courthouse from the street. */
export function Courthouse() {
  return <Shot id="courthouse" at="50% 40%" />;
}

function Frame({ defs, children }: { defs?: ReactNode; children: ReactNode }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      {defs && <defs>{defs}</defs>}
      {children}
    </svg>
  );
}

/** A top-to-bottom gradient. */
function Fall({ id, stops }: { id: string; stops: [number, string][] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  );
}

const useKey = () => useId().replace(/:/g, "");

/** Panes in a wall: the frame, the glass, and the light on it. */
function Window({ x, y, w, h, frame = "#f4efe6", glass = "#49606c", cross = true }: { x: number; y: number; w: number; h: number; frame?: string; glass?: string; cross?: boolean }) {
  return (
    <g>
      <rect x={x - 1.6} y={y - 1.6} width={w + 3.2} height={h + 3.2} fill={frame} />
      <rect x={x} y={y} width={w} height={h} fill={glass} />
      <path d={`M${x} ${y + h * 0.62} L${x + w * 0.62} ${y} H${x + w * 0.86} L${x} ${y + h * 0.9} Z`} fill="#fff" opacity="0.14" />
      {cross && <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke={frame} strokeWidth="1.1" />}
    </g>
  );
}

/** A 1970s split-level in section: its garage corner held by steel piers that reach the rock. */
export function SplitLevel() {
  const id = useKey();
  const f = (k: string) => `url(#${id}${k})`;
  const piers = [176, 196, 216, 236, 256];
  return (
    <Frame
      defs={
        <>
          <Fall id={`${id}s`} stops={[[0, "#a9c6d8"], [1, "#e9ece4"]]} />
          <Fall id={`${id}w`} stops={[[0, "#e3dccb"], [1, "#d2c8b2"]]} />
          <Fall id={`${id}e`} stops={[[0, "#a98459"], [1, "#8a6843"]]} />
          <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#66717c" />
            <stop offset="0.4" stopColor="#dfe5ea" />
            <stop offset="1" stopColor="#55606b" />
          </linearGradient>
        </>
      }
    >
      <rect width="320" height="200" fill={f("s")} />
      <g fill="#7f9a72">
        <circle cx="32" cy="82" r="24" />
        <circle cx="54" cy="92" r="17" fill="#6f8b63" />
        <circle cx="292" cy="86" r="21" />
        <circle cx="308" cy="94" r="16" fill="#6f8b63" />
      </g>
      <rect y="108" width="320" height="92" fill={f("e")} />
      <path d="M0 108 H320 V113 H0 Z" fill="#6f8f55" />
      <path d="M0 152 C44 146 92 156 140 150 C196 144 250 156 320 149 V200 H0 Z" fill="#6d7480" />
      <path d="M0 166 C60 160 120 170 190 163 C240 159 290 168 320 163" stroke="#59606b" strokeWidth="1.6" fill="none" />
      <g fill="#bb976b" opacity="0.75">
        <ellipse cx="40" cy="128" rx="6" ry="2.4" />
        <ellipse cx="92" cy="138" rx="5" ry="2" />
        <ellipse cx="128" cy="126" rx="7" ry="2.6" />
        <ellipse cx="288" cy="130" rx="6" ry="2.4" />
      </g>
      <rect x="62" y="56" width="96" height="52" fill={f("w")} />
      <path d="M62 66 H158 M62 74 H158 M62 82 H158" stroke="#bfb49b" strokeWidth="0.8" />
      <rect x="62" y="84" width="96" height="24" fill="#a4553d" />
      <path d="M62 90 H158 M62 96 H158 M62 102 H158 M74 84 V90 M98 84 V90 M122 84 V90 M146 84 V90 M86 90 V96 M110 90 V96 M134 90 V96 M74 96 V102 M98 96 V102 M122 96 V102 M146 96 V102" stroke="#87432f" strokeWidth="0.8" />
      <path d="M54 59 L74 44 H146 L166 59 V63 H54 Z" fill="#5a4a41" />
      <path d="M62 63 H158 V66 H62 Z" fill="#3b2f28" opacity="0.3" />
      <Window x={70} y={68} w={18} h={12} />
      <Window x={98} y={68} w={18} h={12} />
      <Window x={126} y={68} w={18} h={12} />
      <rect x="158" y="74" width="112" height="34" fill={f("w")} />
      <path d="M150 76 L166 58 H262 L280 76 V80 H150 Z" fill="#66554b" />
      <path d="M158 80 H270 V83 H158 Z" fill="#3b2f28" opacity="0.3" />
      <rect x="164" y="86" width="16" height="22" fill="#5b3424" />
      <circle cx="176.5" cy="98" r="1.1" fill="#e6c27a" />
      <rect x="194" y="86" width="64" height="22" fill="#f1ece0" />
      <path d="M194 91.5 H258 M194 97 H258 M194 102.5 H258 M210 86 V108 M226 86 V108 M242 86 V108" stroke="#cfc6b2" strokeWidth="1" />
      <rect x="158" y="108" width="114" height="8" fill="#b9b7b0" />
      <path d="M158 116 H272" stroke="#8f8d86" strokeWidth="1.2" />
      {piers.map((x) => (
        <g key={x}>
          <rect x={x} y="116" width="4.4" height="40" fill={f("p")} />
          <rect x={x - 3} y="114.5" width="10.4" height="4" rx="1" fill="#4a545e" />
          <path d={`M${x} 129 h4.4 M${x} 142 h4.4`} stroke="#4a545e" strokeWidth="1" />
          <path d={`M${x} 156 L${x + 2.2} 160 L${x + 4.4} 156 Z`} fill="#4a545e" />
        </g>
      ))}
    </Frame>
  );
}

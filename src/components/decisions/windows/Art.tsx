import { Shot, type ShotId } from "@/components/optic/product/Shot";

/*
 * Pictures for the demonstrations' ads, emails and pages. What is sold is
 * photographed (public/optic/product); what is a screen or a scheme is
 * drawn: an app on a phone, a product's own interface, the regions of a
 * test. They all fill their box, so any frame can crop them.
 */

const STILLS = {
  bag: "okenfold-low-ridge",
  jar: "saltmere-jar",
  stoneware: "stoneware",
  glasses: "trovella-pair",
  frames: "trovella-frames",
  shoe: "wendle-boxes",
  print: "wendle-print",
  shell: "rain-shell",
} satisfies Record<string, ShotId>;

/** Where a frame of another shape should look: the label, not the middle. */
const AT: Partial<Record<keyof typeof STILLS, string>> = { bag: "20% 74%", jar: "20% 60%", glasses: "50% 54%" };

/** A product on a paper sweep, in morning sun. */
export function StillLife({ kind }: { kind: keyof typeof STILLS }) {
  return <Shot id={STILLS[kind]} at={AT[kind]} />;
}

/** A family house at dusk, every window lit. */
export function HouseDusk() {
  return <Shot id="house-dusk" at="50% 60%" />;
}

/** A pump and its motor on their base. */
export function Pump() {
  return <Shot id="pump" at="50% 60%" />;
}

/** A sitting room: a waiting room, a meeting room or a studio's own work. */
export function Interior() {
  return <Shot id="sitting-room" at="50% 70%" />;
}

/** A phone showing an app's home screen in the product's color: a balance, a card, a few rows. */
export function PhoneApp({ color = "#1f4f46", rows = 3 }: { color?: string; rows?: number }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#e7ebe6" />
      <circle cx="250" cy="40" r="80" fill={color} opacity="0.12" />
      <rect x="112" y="18" width="96" height="190" rx="16" fill="#111" />
      <rect x="117" y="23" width="86" height="180" rx="12" fill="#fbfbf9" />
      <rect x="117" y="23" width="86" height="64" rx="12" fill={color} />
      <rect x="126" y="38" width="30" height="5" rx="2.5" fill="#fff" opacity="0.6" />
      <rect x="126" y="52" width="54" height="12" rx="4" fill="#fff" />
      <rect x="126" y="70" width="68" height="8" rx="4" fill="#fff" opacity="0.25" />
      {Array.from({ length: rows }, (_, i) => (
        <g key={i}>
          <circle cx="131" cy={106 + i * 22} r="6" fill={color} opacity={0.25 + i * 0.15} />
          <rect x="142" y={102 + i * 22} width="34" height="5" rx="2.5" fill="#2a2c2f" opacity="0.7" />
          <rect x="182" y={102 + i * 22} width="14" height="5" rx="2.5" fill="#2a2c2f" opacity="0.4" />
        </g>
      ))}
    </svg>
  );
}

/** A software product's own interface, drawn small: a sidebar, a chart and rows. */
export function ProductUI({ color = "#3b5bdb", dark = false }: { color?: string; dark?: boolean }) {
  const bg = dark ? "#16181d" : "#fbfbfa";
  const line = dark ? "#2b2e35" : "#e8e8e4";
  const ink = dark ? "#e8e9ec" : "#2a2c31";
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill={dark ? "#0f1013" : "#eef0f4"} />
      <rect x="18" y="16" width="300" height="200" rx="8" fill={bg} stroke={line} />
      <rect x="18" y="16" width="56" height="200" rx="8" fill={dark ? "#1c1f25" : "#f3f3f0"} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="28" y={34 + i * 16} width={i === 1 ? 36 : 28} height="6" rx="3" fill={i === 1 ? color : line} />
      ))}
      <rect x="88" y="30" width="80" height="8" rx="4" fill={ink} opacity="0.85" />
      <path d="M90 118 C 120 110, 140 96, 170 100 S 220 70, 250 74 S 290 54, 306 50" stroke={color} strokeWidth="2.5" fill="none" />
      <path d="M90 118 C 120 110, 140 96, 170 100 S 220 70, 250 74 S 290 54, 306 50 V128 H90 Z" fill={color} opacity="0.1" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="88" y={142 + i * 16} width="120" height="6" rx="3" fill={line} />
          <rect x="250" y={142 + i * 16} width="40" height="6" rx="3" fill={i === 0 ? color : line} />
        </g>
      ))}
    </svg>
  );
}

/**
 * A test's matched places as tiles, split into two groups. Each map marks its
 * own half of the same places: filled where the channel stayed on, outlined
 * where it was switched off.
 */
export function Regions({ on, color = "#2459d1", count = 24 }: { on: boolean; color?: string; count?: 16 | 24 }) {
  const cols = count / 4;
  // A fixed shuffle: half the places in each group, spread over every row and column.
  const stayed = (i: number) => (i * (count === 24 ? 7 : 11) + 3) % count < count / 2;
  return (
    <svg viewBox={`0 0 ${cols * 18.5 + 9} 84`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-map="">
      {Array.from({ length: count }, (_, i) => {
        const mine = stayed(i) === on;
        return (
          <rect
            key={i}
            x={6 + (i % cols) * 18.5}
            y={6 + Math.floor(i / cols) * 18.5}
            width="15"
            height="15"
            rx="3"
            fill={!mine ? "#e7e6e1" : on ? color : "#fff"}
            stroke={mine ? color : "#d6d5cf"}
            strokeWidth={mine && !on ? 1.4 : 0.8}
            strokeDasharray={mine && !on ? "3 2" : undefined}
          />
        );
      })}
    </svg>
  );
}

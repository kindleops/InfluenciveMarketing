import type { CSSProperties } from "react";
import u from "./ui.module.css";

/*
 * Small drawn parts the moments share: a line icon set at one stroke, the
 * done mark, and a monogram for people and companies (no faces: nobody in
 * these screens is real).
 */

const PATHS = {
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  check: "m5 12.5 4.5 4.5L19 7.5",
  chev: "m9 6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13Z",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z",
  mail: "M4 6h16v12H4Zm0 0 8 6.5L20 6",
  cal: "M5 6h14v14H5ZM5 10h14M9 4v4M15 4v4",
  pin: "M12 21s-6-6.2-6-11a6 6 0 1 1 12 0c0 4.8-6 11-6 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  home: "M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4Z",
  chart: "M5 19V11M10 19V5M15 19v-6M20 19V9",
  card: "M3.5 6.5h17v11h-17ZM3.5 10h17",
  doc: "M7 4h10v16H7ZM9.5 8.5h5M9.5 12h5M9.5 15.5h3",
  clock: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-12v4.5l3 2",
  star: "m12 4 2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7L9.6 9Z",
  send: "M4 12 20 4l-6 16-2.5-6.5Z",
  plus: "M12 5v14M5 12h14",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15ZM10 20.5h4",
  grid: "M4 4h7v7H4Zm9 0h7v7h-7ZM4 13h7v7H4Zm9 0h7v7h-7Z",
  list: "M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01",
  arrow: "M5 12h13M13 6l6 6-6 6",
  shield: "M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6Z",
  flag: "M6 21V4m0 1h11l-2 4 2 4H6",
  bolt: "M13 3 5 13.5h6L10 21l8-10.5h-6Z",
  image: "M4 5h16v14H4Zm0 10 4.5-4.5 4 4 2.5-2.5L20 17M15.5 9.5h.01",
  play: "M8 5.5v13l10.5-6.5Z",
  filter: "M4 6h16M7 12h10M10 18h4",
  dollar: "M12 3v18M16.5 7.5c-.8-1.4-2.5-2-4.5-2-2.5 0-4 1.2-4 3s1.5 2.6 4 3.2 4.5 1.4 4.5 3.3-1.8 3.3-4.5 3.3c-2.2 0-3.9-.8-4.7-2.3",
  tooth: "M8 3.5c-2.6 0-4 2-4 4.6 0 3 1.3 4.6 2 7.5.5 2.3.9 5.4 2.3 5.4 1.6 0 1.4-4.8 3.7-4.8s2.1 4.8 3.7 4.8c1.4 0 1.8-3.1 2.3-5.4.7-2.9 2-4.5 2-7.5 0-2.6-1.4-4.6-4-4.6-1.7 0-2.6 1-4 1s-2.3-1-4-1Z",
  scale: "M12 4v16M7 20h10M4 8h16M6.5 8 4 14h5L6.5 8Zm11 0L15 14h5l-2.5-6Z",
  wave: "M3 9c2 0 2-1.5 4.5-1.5S9.5 9 12 9s2.5-1.5 4.5-1.5S19 9 21 9M3 14c2 0 2-1.5 4.5-1.5S9.5 14 12 14s2.5-1.5 4.5-1.5S19 14 21 14",
  key: "M14.5 9.5a4 4 0 1 1-1.2-2.8M13.3 6.7 20 13.4V17h-3v-2h-2v-2h-1.8",
} as const;
export type IconName = keyof typeof PATHS;

export function Ic({ n, size = 15, className, style }: { n: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[n]} />
    </svg>
  );
}

/** The done mark: a check in a filled ring. */
export function Done({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <span className={`${u.done} ${className ?? ""}`} style={style} aria-hidden="true">
      <svg width="10" height="10" viewBox="0 0 10 10">
        <path d="M2 5.2 4.1 7.2 8 2.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** A monogram in a tinted circle: initials, never a face. */
export function Mono({ name, tint = "#e8e4dc", ink = "#3a3a36", size = 26 }: { name: string; tint?: string; ink?: string; size?: number }) {
  const t = name
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      style={{ display: "inline-grid", placeItems: "center", flex: "none", width: size, height: size, borderRadius: "50%", background: tint, color: ink, fontSize: Math.max(12, size * 0.44), fontWeight: 600, letterSpacing: "0.02em" }}
    >
      {t}
    </span>
  );
}

import type { CSSProperties, ReactNode } from "react";
import { LOGOS, type LogoSlug } from "@/content/logos";
import w from "./win.module.css";

/*
 * Shared parts of the decision pages' app windows: the app's own top bar,
 * small line icons, integration marks and status labels. Everything is
 * drawn here in one material: light surfaces, hairlines, one working color
 * per app (--accent), and status shown in words, never by a dot alone.
 */

export type IconName =
  | "search" | "home" | "chart" | "list" | "user" | "users" | "mail" | "phone" | "device" | "bolt" | "check" | "x" | "clock" | "pin" | "star"
  | "doc" | "tag" | "gear" | "bell" | "grid" | "cart" | "card" | "calendar" | "chat" | "lock" | "link" | "flag" | "eye" | "plus" | "arrow" | "spark" | "shield" | "filter" | "globe" | "layers" | "play" | "pause" | "split" | "inbox" | "image" | "box";

const ICON: Record<IconName, string> = {
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  home: "M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4Z",
  chart: "M5 19V11M10 19V5M15 19v-6M20 19V9",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6 6 0 0 1 3 6",
  mail: "M3.5 6.5h17v11h-17Zm0 0L12 13l8.5-6.5",
  phone: "M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3A2 2 0 0 1 18.5 20 15.5 15.5 0 0 1 4 5.5a2 2 0 0 1 2.5-2Z",
  // A phone as a screen, where "phone" is a call.
  device: "M9 3.5h6a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2ZM11 17.5h2",
  bolt: "M13 3 5 13.5h6L10 21l8-10.5h-6Z",
  check: "m5 12.5 4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6 6 18",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4.5l3 2",
  pin: "M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  star: "m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8Z",
  doc: "M6.5 3.5h7l4 4v13h-11ZM13.5 3.5v4h4M9 12h6M9 15.5h6",
  tag: "M4 4h7.5L20 12.5 12.5 20 4 11.5ZM8.5 8.5h.01",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0-11.5v2.5m0 12v2.5M3.5 12H6m12 0h2.5M6 6l1.8 1.8m8.4 8.4L18 18M6 18l1.8-1.8m8.4-8.4L18 6",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15ZM10 20.5h4",
  grid: "M4 4h7v7H4Zm9 0h7v7h-7ZM4 13h7v7H4Zm9 0h7v7h-7Z",
  cart: "M3.5 4.5h2.5l2.2 10.5h10l2-7.5H7M9.5 19.5h.01M17.5 19.5h.01",
  card: "M3.5 6.5h17v11h-17ZM3.5 10h17M7 14.5h3",
  calendar: "M4 6.5h16v13H4ZM4 10.5h16M8.5 4v4M15.5 4v4",
  chat: "M4 5h16v11H9.5L5 20v-4H4Z",
  lock: "M6.5 10.5h11v9h-11ZM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  flag: "M5.5 21V4m0 1h11l-2 4 2 4h-11",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  plus: "M12 5v14M5 12h14",
  arrow: "M5 12h13.5M13 6.5l5.5 5.5-5.5 5.5",
  spark: "M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9Z",
  shield: "M12 3.5 19 6v5.5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6Z",
  filter: "M4 5h16l-6 7.5v6l-4 1.5v-7.5Z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.6 3.5 5.6 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.6-3.5-9s1-6.4 3.5-9Z",
  layers: "m12 4 8.5 4.5L12 13 3.5 8.5Zm-8.5 8L12 17l8.5-4.5M3.5 16 12 20.5l8.5-4.5",
  play: "M8 5.5v13l10-6.5Z",
  pause: "M8.5 5.5v13M15.5 5.5v13",
  split: "M6 4v5a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v3M18 4v5a4 4 0 0 1-4 4",
  inbox: "M3.5 13.5 6 5h12l2.5 8.5v5.5h-17Zm0 0h5l1 2.5h5l1-2.5h5",
  image: "M4 5h16v14H4Zm0 10 4.5-4.5 4 4 2.5-2.5L20 17M15.5 9.5h.01",
  box: "M4 7.5 12 4l8 3.5v9L12 20l-8-3.5Zm0 0 8 3.5 8-3.5M12 11v9",
};

export function Icon({ name, size = 14, stroke = 1.7, className, style }: { name: IconName; size?: number; stroke?: number; className?: string; style?: CSSProperties }) {
  const filled = name === "play" || name === "star";
  return (
    <svg className={className} style={{ flex: "none", ...style }} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={ICON[name]} fill={filled ? "currentColor" : "none"} stroke={filled ? "none" : "currentColor"} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** An integration's mark in its owner's color, or in white where its app's bar is dark (light). Marks belong to their owners. */
export function Mark({ slug, size = 14, light = false }: { slug: LogoSlug; size?: number; light?: boolean }) {
  const l = LOGOS[slug];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" style={{ flex: "none" }}>
      <path d={l.path} fill={light ? "#fff" : `#${l.hex === "000000" ? "17191d" : l.hex}`} />
    </svg>
  );
}

/** A lettered square for a product or account with no mark of its own. */
export function Mono({ ch, color = "#3a4a8c", size = 22 }: { ch: string; color?: string; size?: number }) {
  return (
    <span className={w.mono} style={{ background: color, width: size, height: size, fontSize: Math.max(12, size * 0.5) }} aria-hidden="true">
      {ch}
    </span>
  );
}

/** The app's own top bar: its mark and name, a few nav words, and one thing on the right. */
export function AppBar({ mark, name, nav, right, accent }: { mark: ReactNode; name: string; nav?: string[]; right?: ReactNode; accent?: string }) {
  return (
    <div className={w.appbar} style={accent ? ({ "--accent": accent } as CSSProperties) : undefined}>
      <span className={w.appName}>
        {mark}
        {name}
      </span>
      {nav && (
        <span className={w.nav}>
          {nav.map((n, i) => (
            <span key={n} data-on={i === 0 ? "" : undefined}>
              {n}
            </span>
          ))}
        </span>
      )}
      {right && <span className={w.appRight}>{right}</span>}
    </div>
  );
}

export type Tone = "good" | "warn" | "bad" | "info" | "plain";

/** A status in words, with its color as support only. */
export function Status({ tone = "plain", children, className, style }: { tone?: Tone; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={[w.status, className].filter(Boolean).join(" ")} data-tone={tone} style={style}>
      {children}
    </span>
  );
}

/** A person's initials in a soft circle. */
export function Face({ who, color = "#d9d4ca" }: { who: string; color?: string }) {
  const initials = who
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <span className={w.face} style={{ background: color }} aria-hidden="true">
      {initials}
    </span>
  );
}

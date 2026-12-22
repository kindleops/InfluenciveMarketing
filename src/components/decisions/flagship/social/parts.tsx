import type { CSSProperties } from "react";
import type { Job, Take } from "./types";
import s from "./social.module.css";

export const JOB: Record<Job, { name: string; ask: string }> = {
  found: { name: "Be found", ask: "stops someone who has never heard of you" },
  trusted: { name: "Be trusted", ask: "shows you are good at it" },
  answer: { name: "Answer a question", ask: "tells people something they were wondering" },
  back: { name: "Bring someone back", ask: "gives a customer a reason to return" },
};
export const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const NTH = ["one", "two", "three", "four"];
export const when = (day: number) => `${WEEK[day % 7]}, week ${NTH[Math.floor(day / 7)]}`;

export const src = (shoot: string, setup: string, take: Take, small = false) => `/services/social/${shoot}-${setup}-${take}${small ? "-s" : ""}.webp`;

/** One frame, cropped: the picture is moved behind a window, never redrawn. */
export function Crop({ shoot, setup, take, at, alt = "", small, eager }: { shoot: string; setup: string; take: Take; at: { x: number; y: number; w: number; h: number }; alt?: string; small?: boolean; eager?: boolean }) {
  return (
    <img
      className={s.crop}
      src={src(shoot, setup, take, small)}
      alt={alt}
      width={small ? 420 : 960}
      height={small ? 280 : 640}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      style={{ width: `${100 / at.w}%`, height: `${100 / at.h}%`, transform: `translate3d(${-at.x * 100}%, ${-at.y * 100}%, 0)` } as CSSProperties}
    />
  );
}

/* Grease pencil: a ring that does not quite meet itself, a cross, a box. */
export function Ring() {
  return (
    <svg className={s.ring} viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M34 13C62 2 112 3 134 25c18 20 9 49-20 60-31 12-79 11-99-6C-3 62 2 33 26 17c8-6 20-10 33-11" />
    </svg>
  );
}
export function Cross() {
  return (
    <svg className={s.ring} viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M20 14c32 22 74 48 112 73" />
      <path pathLength="1" d="M131 12C98 35 55 62 18 88" />
    </svg>
  );
}

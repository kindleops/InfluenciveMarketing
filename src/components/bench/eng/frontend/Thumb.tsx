import { useId } from "react";
import s from "./demo.module.css";

/* A cabin listing's photo, drawn in code: sky, two ridgelines, the cabin.
   Four variants so a results grid doesn't repeat itself. */
const SCENES = [
  { sky: ["#c9d9e3", "#eef1ea"], far: "#8fa39a", near: "#4f6b5c", roof: "#6b3b2a", wall: "#c99a6b" },
  { sky: ["#e8cfb4", "#f4ece0"], far: "#a39484", near: "#5f5a46", roof: "#3c3f3a", wall: "#b7835a" },
  { sky: ["#bfd3d8", "#e9efe9"], far: "#7f9a8f", near: "#3f5a4b", roof: "#7a2f24", wall: "#d2ae82" },
  { sky: ["#d6dbe6", "#f1f1f3"], far: "#9aa3ad", near: "#56636b", roof: "#2f3437", wall: "#a8784f" },
];

export function Thumb({ variant = 0 }: { variant?: number }) {
  const c = SCENES[variant % SCENES.length];
  const id = useId();
  return (
    <svg className={s.thumb} viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky[0]} />
          <stop offset="1" stopColor={c.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill={`url(#${id})`} />
      <path d="M0 52 L28 34 L52 46 L84 24 L118 44 L142 32 L160 40 V90 H0Z" fill={c.far} />
      <path d="M0 66 L36 52 L70 62 L104 48 L160 60 V90 H0Z" fill={c.near} />
      <path d="M92 70 L108 50 L124 70Z" fill={c.roof} />
      <rect x="96" y="66" width="24" height="14" fill={c.wall} />
      <rect x="105" y="71" width="6" height="9" fill={c.roof} />
    </svg>
  );
}

"use client";

import { useId, useState } from "react";
import s from "./live.module.css";

/* A hint of T1, drawn by the browser itself: one hue's lightness ramp in CSS
   oklch(), from the tool's default light end (L 0.975) to its dark end
   (L 0.27), with chroma eased towards the ends. Turn the hue. The tool adds
   gamut mapping, several seeds, a contrast matrix and exports. */

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

export default function OklchLive() {
  const [h, setH] = useState(264);
  const id = useId();
  const sw = STEPS.map((n, i) => {
    const t = i / (STEPS.length - 1);
    const l = 0.975 - t * (0.975 - 0.27);
    const c = 0.2 * Math.sin(Math.PI * Math.min(1, t * 1.08));
    return { n, l, c, css: `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h})` };
  });
  return (
    <div className={s.oklchStage}>
      <ol className={s.oklchRamp} aria-label={`Lightness ramp at hue ${h}`}>
        {sw.map((x) => (
          <li key={x.n} style={{ background: x.css, color: x.l > 0.62 ? "#111" : "#f4f2ee" }}>
            <span>{x.n}</span>
            <span className={s.oklchL}>L {x.l.toFixed(2)}</span>
          </li>
        ))}
      </ol>
      <div className={s.oklchControl}>
        <label htmlFor={id}>Hue</label>
        <input id={id} type="range" min={0} max={359} value={h} onChange={(e) => setH(Number(e.target.value))} />
        <output htmlFor={id} className={s.mono}>
          {h}°
        </output>
      </div>
    </div>
  );
}

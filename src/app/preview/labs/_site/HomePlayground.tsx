"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import { rovingIndex } from "@/labs/lib/ascervon-motion";
import { SiemensStar } from "./discovery/live/GlassLive";
import s from "./home.module.css";

/* A playground demonstration on the homepage: the optical-glass engine with
   the playground's own presets (real indices of refraction). Pick a material,
   drag the lens across the type, then open the playground with the same
   material set. Loaded only when this section nears the viewport. */

type Material = { v: string; label: string; n: number; bezel: number; thick: number; disp: number; size: number; query: string; note: string };

const MATERIALS: Material[] = [
  { v: "loupe", label: "Crown glass", n: 1.52, bezel: 70, thick: 70, disp: 0.12, size: 260, query: "", note: "A loupe: the bezel bends the type outwards at the rim." },
  { v: "drop", label: "Water", n: 1.333, bezel: 60, thick: 46, disp: 0.05, size: 200, query: "?size=170&bezel=85&n=1.333&thick=46&disp=0.008&spec=1.3", note: "Water bends light least of the four: the rim barely lifts the letters." },
  { v: "prism", label: "Flint", n: 1.62, bezel: 40, thick: 64, disp: 0.45, size: 240, query: "?shape=slab&size=300&bezel=40&n=1.62&thick=64&disp=0.12&spec=0.8&profile=chamfer", note: "Flint glass splits colour at the edge: blue bends further than red." },
  { v: "diamond", label: "Diamond", n: 2.42, bezel: 46, thick: 40, disp: 0.55, size: 230, query: "?size=220&bezel=46&n=2.42&thick=40&disp=0.09&spec=1.4", note: "Diamond, index 2.42: the strongest bend, compressed into a narrow rim." },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export default function HomePlayground() {
  const [m, setM] = useState(MATERIALS[3]);
  const [p, setP] = useState({ x: 34, y: 50 });
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const group = useRef<HTMLDivElement>(null);
  const labelId = useId();

  const at = (e: PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    setP({ x: clamp(((e.clientX - r.left) / r.width) * 100, 4, 96), y: clamp(((e.clientY - r.top) / r.height) * 100, 8, 92) });
  };
  const key = (e: KeyboardEvent<HTMLElement>) => {
    const d = e.shiftKey ? 10 : 3;
    const k: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
    if (!k[e.key]) return;
    e.preventDefault();
    setP((o) => ({ x: clamp(o.x + k[e.key][0], 4, 96), y: clamp(o.y + k[e.key][1], 8, 92) }));
  };
  const pick = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = MATERIALS.findIndex((x) => x.v === m.v);
    const n = rovingIndex(e.key, i, MATERIALS.length);
    if (n < 0) return;
    e.preventDefault();
    setM(MATERIALS[n]);
    group.current?.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };

  return (
    <div className={s.playLive}>
      <div ref={stage} className={s.playStage}>
        <div className={s.playPlate} aria-hidden="true">
          <p className={s.playWords}>
            Light
            <br />
            bends here
          </p>
          <SiemensStar className={s.playStar} />
          <p className={s.playScale}>
            {[62, 75, 90, 100, 112, 125].map((w) => (
              <span key={w} style={{ fontVariationSettings: `"wdth" ${w}` }}>
                Light
              </span>
            ))}
          </p>
        </div>
        <OpticalGlass
          key={m.v}
          className={s.playLens}
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: `min(${m.size}px, 46vw)` }}
          radius={999}
          bezel={m.bezel}
          thickness={m.thick}
          refraction={m.n}
          dispersion={m.disp}
          blur={0}
          tint="#ffffff"
          opacity={0.02}
          role="slider"
          tabIndex={0}
          aria-label={`${m.label} lens position`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(p.x)}
          aria-valuetext={`${Math.round(p.x)} across, ${Math.round(p.y)} down`}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            drag.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => drag.current && at(e)}
          onPointerUp={() => (drag.current = false)}
          onPointerCancel={() => (drag.current = false)}
          onKeyDown={key}
        >
          {null}
        </OpticalGlass>
        <p className={s.playReadout} aria-live="polite">
          <span className={s.playIndex}>n {m.n.toFixed(m.n === 1.333 ? 3 : 2)}</span> {m.label}
        </p>
      </div>
      <div className={s.playSide}>
        <p id={labelId} className={s.playLabel}>
          Material
        </p>
        <div ref={group} role="radiogroup" aria-labelledby={labelId} className={s.playMaterials} onKeyDown={pick}>
          {MATERIALS.map((x) => (
            <button key={x.v} type="button" role="radio" aria-checked={m.v === x.v} tabIndex={m.v === x.v ? 0 : -1} onClick={() => setM(x)}>
              <span>{x.label}</span>
              <code>{x.n}</code>
            </button>
          ))}
        </div>
        <p className={s.playNote}>{m.note}</p>
        <Link href={`/preview/labs/playgrounds/optical-glass${m.query}`} className={s.playOpen}>
          Open the playground with {m.label.toLowerCase()}
        </Link>
      </div>
    </div>
  );
}

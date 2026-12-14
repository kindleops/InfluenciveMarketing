"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import s from "./live.module.css";
import { labsFile } from "@/labs/static-path";

/* A hint of P1 on its own capture: a round optical-glass lens (the same
   engine) you can drag over the still of the playground. The playground
   itself adds shapes, real indices, export and a share link. */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export default function LensLive({ src = labsFile("previews/playground-optical-glass.webp") }: { src?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [p, setP] = useState({ x: 30, y: 40 });
  const drag = useRef(false);
  const at = (e: PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    setP({ x: clamp(((e.clientX - r.left) / r.width) * 100, 6, 94), y: clamp(((e.clientY - r.top) / r.height) * 100, 8, 92) });
  };
  const key = (e: KeyboardEvent<HTMLElement>) => {
    const d = e.shiftKey ? 10 : 3;
    const m: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
    if (!m[e.key]) return;
    e.preventDefault();
    setP((o) => ({ x: clamp(o.x + m[e.key][0], 6, 94), y: clamp(o.y + m[e.key][1], 8, 92) }));
  };
  return (
    <div ref={stage} className={s.lensStage}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
      <img src={src} alt="" className={s.lensImg} width={960} height={600} decoding="async" draggable={false} />
      <OpticalGlass
        className={s.lensGlass}
        style={{ left: `${p.x}%`, top: `${p.y}%` }}
        radius={999}
        bezel={44}
        sheen={0.8}
        thickness={52}
        refraction={1.52}
        dispersion={0.15}
        blur={0}
        tint="#ffffff"
        opacity={0.02}
        role="slider"
        tabIndex={0}
        aria-label="Lens position"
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
    </div>
  );
}

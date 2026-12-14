"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import s from "./live.module.css";

/* U2 in place: a real OpticalGlass bar over an original type and test plate.
   Drag it anywhere on the plate, or focus it and use the arrow keys (it is a
   slider for its horizontal position). Its label is text on glass, so the
   contrast floor is in play. Nothing animates unless you move it. */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** A Siemens star: alternating wedges, used to show where the bezel bends. */
export function SiemensStar({ spokes = 36, className }: { spokes?: number; className?: string }) {
  const d: string[] = [];
  for (let i = 0; i < spokes; i += 2) {
    const a0 = (i / spokes) * Math.PI * 2;
    const a1 = ((i + 1) / spokes) * Math.PI * 2;
    d.push(`M50 50L${(50 + 48 * Math.cos(a0)).toFixed(2)} ${(50 + 48 * Math.sin(a0)).toFixed(2)}A48 48 0 0 1 ${(50 + 48 * Math.cos(a1)).toFixed(2)} ${(50 + 48 * Math.sin(a1)).toFixed(2)}Z`);
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.6" />
      <path d={d.join("")} fill="currentColor" />
    </svg>
  );
}

export default function GlassLive() {
  const stage = useRef<HTMLDivElement>(null);
  const [p, setP] = useState({ x: 30, y: 30 });
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  const local = (e: PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const q = local(e);
    drag.current = { dx: q.x - p.x, dy: q.y - p.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    const q = local(e);
    setP({ x: clamp(q.x - drag.current.dx, 8, 92), y: clamp(q.y - drag.current.dy, 10, 90) });
  };
  const up = () => {
    drag.current = null;
  };
  const key = (e: KeyboardEvent<HTMLElement>) => {
    const step = e.shiftKey ? 10 : 3;
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (e.key === "Home") setP((o) => ({ ...o, x: 8 }));
    else if (e.key === "End") setP((o) => ({ ...o, x: 92 }));
    else if (map[e.key]) setP((o) => ({ x: clamp(o.x + map[e.key][0], 8, 92), y: clamp(o.y + map[e.key][1], 10, 90) }));
    else return;
    e.preventDefault();
  };

  return (
    <div ref={stage} className={s.glassStage}>
      <div className={s.glassPlate} aria-hidden="true">
        <p className={s.glassFigure}>1.52</p>
        <div className={s.glassLadder}>
          {[62, 80, 100, 112, 125].map((w) => (
            <span key={w} style={{ fontVariationSettings: `"wdth" ${w}` }}>
              Light
            </span>
          ))}
        </div>
        <SiemensStar className={s.glassStar} />
        <div className={s.glassBars}>
          {[1, 1.5, 2, 3, 4, 6].map((w) => (
            <span key={w} style={{ width: w * 2 }} />
          ))}
        </div>
      </div>
      <OpticalGlass
        className={s.glassBar}
        style={{ left: `${p.x}%`, top: `${p.y}%` }}
        bezel={20}
        sheen={0.7}
        thickness={22}
        refraction={1.52}
        dispersion={0}
        blur={0}
        radius={10}
        tint="#101215"
        opacity={0.12}
        role="slider"
        tabIndex={0}
        aria-label="Glass position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p.x)}
        aria-valuetext={`${Math.round(p.x)} across, ${Math.round(p.y)} down`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <span className={s.glassLabel}>Crown glass · n 1.52</span>
      </OpticalGlass>
    </div>
  );
}

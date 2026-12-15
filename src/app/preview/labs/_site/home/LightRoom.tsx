"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { rovingIndex } from "@/labs/lib/ascervon-motion";
import { createLightRoom, PRESETS, type LightRoom as Room } from "./light-room";
import s from "../home.module.css";

/* The installation on the Labs front door: a ray-traced room of glass
   columns (light-room.ts). This component owns only the DOM around it: the
   poster that shows first (and stays without WebGL), the canvas, and the
   controls. The pointer steers the sun anywhere over the stage; on touch, a
   sideways drag does (vertical drags still scroll the page). The keyboard
   uses the sun control. The picture itself is decorative: the label beside
   it says what it is. Per-frame work happens outside React. */

const AZ_STEP = 0.05;
const EL_STEP = 0.012;

function describe(az: number, el: number): string {
  const side = az < -0.2 ? "from the left" : az > 0.2 ? "from the right" : "straight ahead";
  const deg = Math.round((el * 180) / Math.PI);
  return `Sun ${side}, ${deg} degrees above the sea`;
}

export function LightRoom({ poster, children }: { poster: ReactNode; children?: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<Room | null>(null);
  const [ready, setReady] = useState(false);
  // "still": no WebGL (or Save-Data, or a lost context): the poster is the work, the controls go.
  const [still, setStill] = useState(false);
  const [paused, setPaused] = useState(false);
  const [preset, setPreset] = useState(0);
  const [az, setAz] = useState(-0.06);
  const [label, setLabel] = useState(describe(-0.06, PRESETS[0].el));
  const touch = useRef<{ id: number; x: number; y: number; steering: boolean } | null>(null);
  const group = useRef<HTMLDivElement>(null);
  const groupLabel = useId();
  const hint = useId();

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const r = createLightRoom(c, {
      preset: 0,
      // Poster renders (scripts/labs-previews.mjs --only home) take the still at full resolution on any renderer.
      restScale: (window as Window & { __labsPosterRender?: boolean }).__labsPosterRender ? 1 : undefined,
      onReady: () => setReady(true),
      onLost: () => {
        setReady(false);
        setStill(true);
      },
      onError: (m) => console.warn(`Light room kept its poster: ${m}`),
    });
    room.current = r;
    if (!r) setStill(true);
    return () => {
      r?.dispose();
      room.current = null;
    };
  }, []);

  const sync = () => {
    const st = room.current?.state();
    if (!st) return;
    setAz(st.az);
    setLabel(describe(st.az, st.el));
  };

  const local = (e: RPointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as const;
  };

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!room.current) return;
    if (e.pointerType === "mouse" || e.pointerType === "pen") {
      const [x, y] = local(e);
      room.current.point(x, y);
      return;
    }
    const t = touch.current;
    if (!t || t.id !== e.pointerId) return;
    if (!t.steering) {
      // A sideways drag steers; anything else is left to the page scroll.
      if (Math.abs(e.clientX - t.x) > 8 && Math.abs(e.clientX - t.x) > Math.abs(e.clientY - t.y)) t.steering = true;
      else return;
    }
    const [x, y] = local(e);
    room.current.point(x, y);
  };
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY, steering: false };
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const t = touch.current;
    if (t && t.id === e.pointerId) {
      if (!t.steering && e.type === "pointerup" && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 8 && room.current) {
        // A tap places the sun.
        const [x, y] = local(e);
        room.current.point(x, y);
      }
      touch.current = null;
    }
    room.current?.release();
  };

  const onSunKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const r = room.current;
    if (!r) return;
    const big = e.shiftKey ? 3 : 1;
    const map: Record<string, [number, number]> = {
      ArrowLeft: [-AZ_STEP * big, 0],
      ArrowRight: [AZ_STEP * big, 0],
      ArrowUp: [0, EL_STEP * big],
      ArrowDown: [0, -EL_STEP * big],
      Home: [-2, 0],
      End: [2, 0],
    };
    const d = map[e.key];
    if (!d) return;
    e.preventDefault();
    r.nudge(d[0], d[1]);
    sync();
  };

  const choose = (i: number) => {
    setPreset(i);
    room.current?.setPreset(i);
    sync();
  };
  const onPresetKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = rovingIndex(e.key, preset, PRESETS.length, "horizontal");
    if (n < 0) return;
    e.preventDefault();
    choose(n);
    group.current?.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };

  const togglePause = () => {
    const p = !paused;
    setPaused(p);
    room.current?.setPaused(p);
  };

  const azDeg = Math.round((az * 180) / Math.PI);

  return (
    <div ref={stage} className={s.stage} onPointerMove={onMove} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={onUp}>
      <div className={s.media} aria-hidden="true" data-ready={ready ? "" : undefined}>
        {poster}
        <canvas ref={canvas} className={s.canvas} />
      </div>
      <div className={s.shade} aria-hidden="true" />
      {children}
      <aside className={s.plaque} aria-label="About the installation">
        <p className={s.plaqueTitle}>Light room</p>
        <p className={s.plaqueText}>
          Seven thick-walled glass columns, a window onto the sea, a low sun. Every reflection, refraction and line of light on the floor is ray traced live in your browser.
        </p>
        <p id={hint} className={s.plaqueHint}>
          {still ? (
            "Shown as a still here: the live room needs WebGL."
          ) : (
            <>
              <span className={s.onPointer}>Move across the room to steer the sun.</span>
              <span className={s.onTouch}>Drag sideways to steer the sun.</span>
              <span className={s.srOnly}> With the keyboard, Left and Right move the sun along the sea; Up and Down raise and lower it.</span>
            </>
          )}
        </p>
        <div className={s.controls} hidden={still}>
          <div ref={group} role="radiogroup" aria-labelledby={groupLabel} className={s.presets} onKeyDown={onPresetKey}>
            <span id={groupLabel} className={s.srOnly}>
              Time of day
            </span>
            {PRESETS.map((p, i) => (
              <button key={p.id} type="button" role="radio" aria-checked={preset === i} tabIndex={preset === i ? 0 : -1} onClick={() => choose(i)}>
                {p.label}
              </button>
            ))}
          </div>
          <div
            className={s.sun}
            role="slider"
            tabIndex={0}
            aria-label="Sun position"
            aria-describedby={hint}
            aria-valuemin={-36}
            aria-valuemax={36}
            aria-valuenow={azDeg}
            aria-valuetext={label}
            onKeyDown={onSunKey}
          >
            <span className={s.sunTrack} aria-hidden="true">
              <span className={s.sunDot} style={{ left: `${50 + (azDeg / 36) * 50}%` }} />
            </span>
            <span className={s.sunText} aria-hidden="true">
              Sun
            </span>
          </div>
          <button type="button" className={s.pause} aria-pressed={paused} onClick={togglePause}>
            {paused ? "Resume drift" : "Pause drift"}
          </button>
        </div>
      </aside>
    </div>
  );
}

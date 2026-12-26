"use client";

import { useRef, useState, type PointerEvent } from "react";
import s from "./pressed.module.css";

/*
 * The button in the opening photograph, answering. One camera took three
 * pictures of it: at rest, pressed, and with the ring of light in its groove.
 * This is a real button laid over the picture; it only chooses which of the
 * three is seen. A pointer over it lights the ring, a press sinks it, the
 * keyboard's focus lights the ring too, and one line, which invites the
 * press at first, says what the state is called.
 */
type State = "rest" | "hover" | "pressed" | "focus";
const NAME: Record<State, string> = { rest: "Press it", hover: "Hover", pressed: "Pressed", focus: "Focus" };
/** A line around the button, as the camera would draw it in each frame (from the scene's own measures). */
const GROOVE = {
  wide: {
    box: "0 0 200 120",
    d: "M67.8 90.8L68.0 88.1L68.6 85.5L69.5 82.9L70.8 80.3L72.5 77.9L79.7 68.1L81.2 66.3L82.9 64.6L84.8 63.1L86.9 61.6L164.9 12.2L166.5 11.2L168.4 10.3L170.3 9.6L172.5 8.9L174.7 8.4L177.0 7.9L179.4 7.6L181.8 7.4L184.3 7.3L186.8 7.4L189.3 7.5L191.8 7.8L194.3 8.2L196.7 8.7L199.0 9.3L201.2 10.1L203.3 10.9L205.2 11.8L207.0 12.9L208.7 14.0L210.2 15.1L211.4 16.4L212.5 17.7L219.1 27.4L220.2 29.2L221.0 31.0L221.5 32.9L221.7 34.8L221.5 36.7L221.1 38.6L220.3 40.4L219.1 42.2L217.7 43.9L215.9 45.5L142.3 105.1L139.4 107.3L136.1 109.3L132.6 111.1L128.8 112.6L124.8 114.0L120.6 115.0L116.4 115.8L112.0 116.3L107.6 116.5L103.3 116.4L99.0 116.0L94.9 115.3L90.9 114.3L87.1 113.1L83.6 111.6L80.4 109.9L77.5 108.0L75.0 105.9L72.8 103.6L71.0 101.2L69.6 98.7L68.6 96.1L68.0 93.4Z",
  },
  tall: {
    box: "0 0 100 120",
    d: "M0.7 98.2L0.7 95.8L1.0 93.5L1.7 91.2L2.6 89.0L3.8 86.8L5.3 84.8L10.6 77.2L11.9 75.7L13.4 74.3L15.0 73.0L71.9 30.8L73.1 30.0L74.3 29.3L75.8 28.7L77.3 28.1L78.9 27.6L80.6 27.2L82.3 26.9L84.1 26.7L86.0 26.5L87.9 26.5L89.8 26.5L91.7 26.6L93.6 26.9L95.4 27.2L97.2 27.5L99.0 28.0L100.7 28.6L102.3 29.2L103.8 29.9L105.2 30.6L106.5 31.5L107.6 32.3L108.6 33.3L109.5 34.2L110.1 35.3L115.1 43.1L115.8 44.5L116.2 46.0L116.4 47.4L116.4 48.8L116.0 50.3L115.5 51.7L114.6 53.0L113.5 54.4L63.8 106.8L61.6 108.9L59.2 110.9L56.4 112.6L53.5 114.3L50.3 115.7L46.9 116.8L43.4 117.8L39.8 118.5L36.1 118.9L32.4 119.1L28.8 119.0L25.2 118.6L21.8 117.9L18.5 117.0L15.4 115.9L12.5 114.5L9.9 112.9L7.6 111.2L5.7 109.2L4.0 107.2L2.7 105.0L1.7 102.8L1.0 100.5Z",
  },
};
/** A tap is shorter than an eye: a press stays down at least this long. */
const DOWN = 240;

/** One of the camera's pictures. A light alone is kept on black and laid over its picture with `screen`. */
function Shot({ name, light }: { name: string; light?: boolean }) {
  const at = (frame: string, type: string) => `/optic/still/${name}-${frame}.${type}`;
  return (
    <picture className={s.shot} data-light-only={light ? "" : undefined}>
      <source media="(max-width: 69.9375em)" type="image/avif" srcSet={at("tall", "avif")} width={1000} height={1200} />
      <source media="(max-width: 69.9375em)" type="image/webp" srcSet={at("tall", "webp")} width={1000} height={1200} />
      <source type="image/avif" srcSet={at("wide", "avif")} width={2000} height={1200} />
      <img src={at("wide", "webp")} alt="" width={2000} height={1200} decoding="async" fetchPriority="low" />
    </picture>
  );
}

export function Pressed() {
  const [over, setOver] = useState(false);
  const [held, setHeld] = useState(false);
  const [keyed, setKeyed] = useState(false);
  const since = useRef(0);
  const later = useRef(0);
  const state: State = held ? "pressed" : keyed ? "focus" : over ? "hover" : "rest";

  const press = () => {
    window.clearTimeout(later.current);
    since.current = performance.now();
    setHeld(true);
  };
  const release = () => {
    window.clearTimeout(later.current);
    later.current = window.setTimeout(() => setHeld(false), Math.max(0, DOWN - (performance.now() - since.current)));
  };
  const mouse = (e: PointerEvent) => e.pointerType !== "touch";

  return (
    <div className={s.over} data-lit={over || keyed ? "" : undefined} data-down={held ? "" : undefined}>
      <div className={s.frame}>
        <div className={s.layer} data-layer="lit">
          <Shot name="frontend-button" />
          <Shot name="frontend-button-focus" light />
        </div>
        <div className={s.layer} data-layer="down">
          <Shot name="frontend-button-pressed" />
          <Shot name="frontend-button-pressed-focus" light />
        </div>
        <button
          type="button"
          className={s.button}
          aria-label="Check dates, the button in the photograph"
          aria-describedby="button-state"
          onPointerEnter={(e) => mouse(e) && setOver(true)}
          onPointerLeave={(e) => {
            if (mouse(e)) setOver(false);
            release();
          }}
          onPointerDown={press}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={(e) => {
            if (!e.repeat && (e.key === " " || e.key === "Enter")) press();
          }}
          onKeyUp={release}
          onFocus={(e) => setKeyed(e.currentTarget.matches(":focus-visible"))}
          onBlur={() => {
            setKeyed(false);
            release();
          }}
        />
        {(["wide", "tall"] as const).map((frame) => (
          <svg key={frame} className={s.groove} data-frame={frame} viewBox={GROOVE[frame].box} aria-hidden="true">
            <path d={GROOVE[frame].d} vectorEffect="non-scaling-stroke" />
          </svg>
        ))}
        <p id="button-state" className={s.state} role="status">
          {NAME[state]}
        </p>
      </div>
    </div>
  );
}

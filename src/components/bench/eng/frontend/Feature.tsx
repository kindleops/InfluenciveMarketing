"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Slider } from "../Slider";
import { Thumb } from "./Thumb";
import l from "../lower.module.css";
import s from "./feature.module.css";

/*
 * "Drag the edge": the cabin search page from the hero, in a window you
 * can resize. The layout changes at its breakpoints (columns, the filter
 * panel, the menu) and the readout says what the browser is given at that
 * width, worked out from the layout itself: columns, card width and the
 * photo size the image set serves at double pixel density.
 */

const CABINS = [
  { name: "Laurel Ridge A-frame", place: "Asheville, NC", price: 189 },
  { name: "Hollow Creek cabin", place: "Gatlinburg, TN", price: 164 },
  { name: "Spruce Knob loft", place: "Davis, WV", price: 142 },
  { name: "Blue Hollow cottage", place: "Boone, NC", price: 176 },
  { name: "Cove Road cabin", place: "Townsend, TN", price: 151 },
  { name: "Fox Run treehouse", place: "Brevard, NC", price: 212 },
];
const SIZES = [320, 480, 640, 960, 1280];
const MIN = 320;
const MAX = 1280;
const PRESETS = [
  { w: 375, name: "Phone" },
  { w: 768, name: "Tablet" },
  { w: 1280, name: "Laptop" },
];

function layout(w: number) {
  const side = w >= 1024;
  const cols = w >= 1200 ? 3 : w >= 640 ? 2 : 1;
  const pad = w >= 640 ? 32 : 16;
  const gap = 16;
  const card = Math.round((w - pad * 2 - (side ? 240 + 24 : 0) - gap * (cols - 1)) / cols);
  const served = SIZES.find((x) => x >= card * 2) ?? SIZES[SIZES.length - 1];
  const band = w < 640 ? "Phone" : w < 1024 ? "Tablet" : "Laptop";
  return { side, cols, card, served, band, menu: w < 768 };
}

export function Viewport() {
  const id = useId();
  const [w, setW] = useState(768);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; w: number; scale: number } | null>(null);
  const L = layout(w);

  const down = (e: PointerEvent<HTMLSpanElement>) => {
    const el = stage.current;
    if (!el) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w, scale: MAX / el.clientWidth };
  };
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (!d) return;
    const next = Math.round(d.w + (e.clientX - d.x) * d.scale);
    setW(Math.max(MIN, Math.min(MAX, next)));
  };
  const up = () => {
    drag.current = null;
  };

  return (
    <section className={l.feature} id="viewport" aria-labelledby="viewport-title">
      <div className={`${l.wrap} ${l.featureGrid}`}>
        <div>
          <h2 id="viewport-title" className={l.title}>
            Drag the edge.
          </h2>
          <p className={l.featureLead}>One page, built once, at every width between a small phone and a laptop. Resize it and watch what changes, and what the browser is sent.</p>
          <div className={s.controls}>
            <Slider id={`${id}-w`} label="Window width" value={w} min={MIN} max={MAX} step={1} onChange={setW} format={(v) => `${v} px`} />
            <div className={s.presets} role="group" aria-label="Common widths">
              {PRESETS.map((p) => (
                <button key={p.w} type="button" aria-pressed={w === p.w} onClick={() => setW(p.w)}>
                  {p.name} <span>{p.w}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={s.right}>
          <div className={s.stage} ref={stage}>
            <div className={s.window} style={{ width: `${(w / MAX) * 100}%` }} data-band={L.band}>
              <div className={s.page} data-testid="viewport-page" data-cols={L.cols}>
                <header className={s.top}>
                  <b>Pinemark</b>
                  {L.menu ? (
                    <span className={s.menu}>Menu</span>
                  ) : (
                    <span className={s.nav}>
                      <span>Cabins</span>
                      <span>Trips</span>
                      <span>Sign in</span>
                    </span>
                  )}
                </header>
                <p className={s.search}>
                  <b>Asheville area</b>
                  <span>Jan 16–18 · 3 guests</span>
                  {!L.side && <span className={s.filterBtn}>Filters</span>}
                </p>
                <div className={s.body}>
                  {L.side && (
                    <div className={s.filters} aria-hidden="true">
                      <b>Filters</b>
                      <span>Pets allowed</span>
                      <span>Hot tub</span>
                      <span>Mountain view</span>
                      <span>Under $200</span>
                    </div>
                  )}
                  <ul className={s.grid} role="list" style={{ gridTemplateColumns: `repeat(${L.cols}, minmax(0, 1fr))` }}>
                    {CABINS.map((c, i) => (
                      <li key={c.name} className={s.cabin}>
                        <Thumb variant={i} lazy />
                        <p>
                          <b>{c.name}</b>
                          <span>
                            {c.place} · ${c.price} a night
                          </span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <span className={s.handle} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden="true" />
            </div>
          </div>

          <dl className={s.readout} aria-live="polite">
            <div>
              <dt>Width</dt>
              <dd>
                {w} px · {L.band}
              </dd>
            </div>
            <div>
              <dt>Columns</dt>
              <dd>{L.cols}</dd>
            </div>
            <div>
              <dt>Filters</dt>
              <dd>{L.side ? "Side panel" : "Behind a button"}</dd>
            </div>
            <div>
              <dt>Photo sent</dt>
              <dd>
                {L.served} px <small>for a {L.card} px card</small>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

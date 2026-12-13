"use client";

import type { CSSProperties } from "react";
import { CausticField } from "@/labs/ui/caustic-field/CausticField";
import { Check, Colour, CopyButton, Range, Segments, clamp, hexOr, useLiveUrlState } from "../optical-glass/controls";
import s from "./demo.module.css";

/* Live demonstration: the field behind an example composition, controls for
   every prop, a reduced-motion still beside it, settings in the URL. */

const PALETTES = [
  { v: "stone", label: "Stone", ink: "#07090b", light: "#f2e7cf" },
  { v: "pool", label: "Pool", ink: "#04110f", light: "#9fe3d2" },
  { v: "brass", label: "Brass", ink: "#0b0806", light: "#e9b25c" },
] as const;

const DEFAULTS = {
  ink: "#07090b",
  light: "#f2e7cf",
  scale: 260,
  speed: 0.35,
  intensity: 1,
  focus: 2.4,
  disp: 0.12,
  seed: 7,
  still: false,
};
type Settings = typeof DEFAULTS;

function accept(n: Settings): Settings {
  return {
    ...n,
    ink: hexOr(n.ink, DEFAULTS.ink),
    light: hexOr(n.light, DEFAULTS.light),
    scale: clamp(n.scale, 80, 600),
    speed: clamp(n.speed, 0, 2),
    intensity: clamp(n.intensity, 0.2, 2.5),
    focus: clamp(n.focus, 0.4, 3.5),
    disp: clamp(n.disp, 0, 1),
    seed: Math.round(clamp(n.seed, 0, 9999)),
  };
}

const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${Math.min(1, a).toFixed(3)})`;
};

export function Demo({ gzipBytes }: { gzipBytes: number }) {
  const { value: v, set, merge, reset, link } = useLiveUrlState(DEFAULTS, accept);
  const props = { ink: v.ink, light: v.light, scale: v.scale, speed: v.speed, intensity: v.intensity, focus: v.focus, dispersion: v.disp, seed: v.seed };
  const palette = PALETTES.find((p) => p.ink === v.ink && p.light === v.light)?.v ?? null;
  const kb = (gzipBytes / 1024).toFixed(1);

  const jsx = [
    `<section style={{ position: "relative" }}>`,
    "  <CausticField",
    `    ink="${v.ink}"`,
    `    light="${v.light}"`,
    `    scale={${v.scale}}`,
    `    speed={${v.speed}}`,
    `    intensity={${v.intensity}}`,
    `    focus={${v.focus}}`,
    `    dispersion={${v.disp}}`,
    `    seed={${v.seed}}`,
    ...(v.still ? ["    still"] : []),
    "  />",
    "  {/* your content, positioned above it */}",
    "</section>",
  ].join("\n");

  return (
    <div className={s.demo}>
      <div className={s.left}>
        <figure className={s.hero}>
          <CausticField {...props} still={v.still} />
          <div className={s.scrim} aria-hidden="true" />
          <div className={s.heroText}>
            <p className={s.kicker}>Saltglass Baths · fictional brand · example composition</p>
            <p className={s.headline}>The pools open at six</p>
            <p className={s.sub}>Three pools under north light. Cold, warm and still.</p>
          </div>
          <figcaption className={s.meta}>
            <span>Seed {v.seed}</span>
            <span>Wavelength {v.scale} px</span>
            <span>30 fps cap</span>
            <span>{kb} KB of source gzipped, GPU runtime and comments included</span>
          </figcaption>
        </figure>

        <div className={s.pair}>
          <figure className={s.small}>
            <div className={s.smallStage}>
              <CausticField {...props} still />
            </div>
            <figcaption className={s.caption}>
              <b>Reduced motion</b> One frame, drawn once at 4.2 s, then nothing runs. The same frame appears when <code>still</code> is set.
            </figcaption>
          </figure>
          <figure className={s.small}>
            <div className={`${s.smallStage} ${s.poster}`}>
              <div className={s.posterOnly} style={{ "--ink": v.ink, "--glow": alpha(v.light, 0.16 * v.intensity), "--glow-2": alpha(v.light, 0.06 * v.intensity) } as CSSProperties} />
            </div>
            <figcaption className={s.caption}>
              <b>Poster</b> What shows before the first frame, and for good where WebGL is unavailable or Save-Data is on: a gradient in the same colours.
            </figcaption>
          </figure>
        </div>
      </div>

      <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the caustic field">
        <Segments
          label="Palette"
          options={PALETTES}
          value={palette}
          onChange={(p) => {
            const pick = PALETTES.find((x) => x.v === p);
            if (pick) merge({ ink: pick.ink, light: pick.light });
          }}
        />
        <Colour label="Ink" value={v.ink} onChange={(x) => set("ink", hexOr(x, v.ink))} />
        <Colour label="Light" value={v.light} onChange={(x) => set("light", hexOr(x, v.light))} />
        <fieldset className={s.group}>
          <legend>Surface</legend>
          <Range label="Scale" unit="px" min={80} max={600} step={10} value={v.scale} onChange={(x) => set("scale", x)} hint="The typical wavelength of the water's surface." />
          <Range label="Speed" min={0} max={2} step={0.05} digits={2} value={v.speed} onChange={(x) => set("speed", x)} />
          <Range label="Focus" min={0.4} max={3.5} step={0.05} digits={2} value={v.focus} onChange={(x) => set("focus", x)} hint="How deep the floor lies: below 1 the light only ripples; above it, lines form." />
          <Range label="Intensity" min={0.2} max={2.5} step={0.05} digits={2} value={v.intensity} onChange={(x) => set("intensity", x)} />
          <Range label="Dispersion" min={0} max={1} step={0.02} digits={2} value={v.disp} onChange={(x) => set("disp", x)} />
        </fieldset>
        <fieldset className={s.group}>
          <legend>Seed</legend>
          <Range label="Seed" min={0} max={999} value={v.seed} onChange={(x) => set("seed", x)} />
          <button type="button" className={s.ghost} onClick={() => set("seed", Math.floor(Math.random() * 1000))}>
            Another surface
          </button>
        </fieldset>
        <Check label="Still frame" checked={v.still} onChange={(x) => set("still", x)} hint="Your reduced-motion setting does this for you." />
        <div className={s.actions}>
          <CopyButton label="Copy link to these settings" text={link} />
          <button type="button" className={s.ghost} onClick={reset}>
            Reset
          </button>
        </div>
      </form>

      <div className={s.snippet}>
        <div className={s.snippetHead}>
          <p className={s.snippetLabel}>Current settings as code</p>
          <CopyButton label="Copy JSX" text={() => jsx} className={s.ghost} />
        </div>
        <pre className={s.code}>
          <code>{jsx}</code>
        </pre>
      </div>
    </div>
  );
}

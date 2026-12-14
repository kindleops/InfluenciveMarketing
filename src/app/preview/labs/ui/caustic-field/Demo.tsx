"use client";

import type { CSSProperties } from "react";
import { CausticField } from "@/labs/ui/caustic-field/CausticField";
import { PreviewStage, StageAction } from "../../_site/stage/PreviewStage";
import { installed } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import { Check, Colour, Range, Segments, clamp, hexOr, useLiveUrlState } from "../optical-glass/controls";
import s from "./demo.module.css";

/* Live demonstration on the shared stage: the field behind an example
   composition, controls for every prop, settings in the URL; the
   reduced-motion still and the poster below. No light environment: the
   field is light in dark water, and its colours are props. */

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
  ripples: true,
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
  const stage = useStage();
  const { value: v, set, merge, reset, link } = useLiveUrlState(DEFAULTS, accept);
  const props = { ink: v.ink, light: v.light, scale: v.scale, speed: v.speed, intensity: v.intensity, focus: v.focus, dispersion: v.disp, seed: v.seed };
  const live = { ...props, ripples: v.ripples };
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
    ...(v.ripples ? ["    ripples"] : []),
    ...(v.still ? ["    still"] : []),
    "  />",
    "  {/* your content, positioned above it */}",
    "</section>",
  ].join("\n");

  const controls = (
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
      </fieldset>
      <Check label="Ripples" checked={v.ripples} onChange={(x) => set("ripples", x)} hint="A click or touch on the stage sends a ring across the water; a passing mouse sends smaller ones." />
      <Check label="Still frame" checked={v.still} onChange={(x) => set("still", x)} hint="Your reduced-motion setting does this for you." />
    </form>
  );

  return (
    <div className={s.demo}>
      <PreviewStage
        stage={stage}
        label="Caustic field, live preview"
        slug="caustic-field"
        component="CausticField"
        code={jsx}
        controls={controls}
        onReset={reset}
        link={link}
        align="stretch"
        actions={<StageAction onClick={() => set("seed", Math.floor(Math.random() * 1000))}>Another surface</StageAction>}
        phoneNote="The wavelength is set in CSS pixels, so the water keeps its physical scale on a phone."
        example={() => ({
          title: "Caustic field",
          slug: "caustic-field",
          component: "CausticField",
          imports: [`import { CausticField } from "${installed("caustic-field", "CausticField")}";`],
          jsx: jsx.replace("<section style={{ position: \"relative\" }}>", '<section style={{ position: "relative", minHeight: 480, color: "#f4f1ea", padding: 40 }}>').replace(
            "  {/* your content, positioned above it */}",
            '  <h1 style={{ position: "relative", margin: 0 }}>The pools open at six</h1>',
          ),
        })}
      >
        <figure className={s.hero}>
          <CausticField {...live} still={v.still} />
          <div className={s.scrim} aria-hidden="true" />
          <div className={s.heroText}>
            <p className={s.kicker}>Brinehall Baths · fictional brand · example composition</p>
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
      </PreviewStage>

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
  );
}

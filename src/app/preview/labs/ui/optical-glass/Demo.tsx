"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { OpticalGlass, type GlassResolution, type OpticalGlassProps } from "@/labs/ui/optical-glass/OpticalGlass";
import { glassSupport, parseHex, worstContrast, type Support, type Tier } from "@/labs/ui/optical-glass/glass-optics";
import { Plate } from "./Plate";
import { PreviewStage } from "../../_site/stage/PreviewStage";
import { installed } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import { Check, Colour, Range, Segments, clamp, hexOr, oneOf, useLiveUrlState } from "./controls";
import s from "./demo.module.css";

/* Live demonstration on the shared stage: glass panels over an original
   typographic plate, controls for every prop, settings in the URL, the
   current settings as JSX, and all three tiers side by side below. The
   stage's light environment is the paper plate. */

const TIERS = ["auto", "refract", "frost", "solid"] as const;
const PROFILES = ["convex", "squircle", "chamfer"] as const;
const TINTS = [
  { v: "#101215", label: "Smoke" },
  { v: "#f3f1ec", label: "Paper" },
  { v: "#8a8d93", label: "Titanium" },
] as const;

const DEFAULTS = {
  tier: "auto",
  profile: "convex",
  bezel: 16,
  thick: 22,
  n: 1.5,
  disp: 0.3,
  sheen: 0.5,
  blur: 2,
  sat: 1.5,
  tint: "#101215",
  ink: "",
  op: 0.2,
  aa: "AA",
  radius: 4,
  light: -45,
  follow: true,
  still: false,
  plate: "",
};
type Settings = typeof DEFAULTS;

function accept(n: Settings): Settings {
  return {
    ...n,
    tier: oneOf(n.tier, TIERS, "auto"),
    profile: oneOf(n.profile, PROFILES, "convex"),
    bezel: clamp(n.bezel, 2, 48),
    thick: clamp(n.thick, 0, 64),
    n: clamp(n.n, 1, 2.4),
    disp: clamp(n.disp, 0, 1),
    sheen: clamp(n.sheen, 0, 1),
    plate: n.plate === "paper" || n.plate === "obsidian" ? n.plate : "",
    blur: clamp(n.blur, 0, 16),
    sat: clamp(n.sat, 0.5, 2.5),
    tint: hexOr(n.tint, "#101215"),
    ink: n.ink === "" ? "" : hexOr(n.ink, ""),
    op: clamp(n.op, 0, 1),
    aa: oneOf(n.aa, ["AA", "AAA"] as const, "AA"),
    radius: clamp(n.radius, 0, 40),
    light: clamp(n.light, -180, 180),
  };
}

function reason(requested: Tier, got: Tier | undefined, sup: Support | null): string {
  if (!sup || !got) return "Checking what this browser can draw.";
  if (sup.forcedSolid) return `Opaque, because ${sup.forcedSolid} is on in this browser or system.`;
  if (requested === got) {
    if (got === "refract") return `${sup.engine} draws SVG filters in backdrop-filter, so the bezel map bends the plate.`;
    if (got === "frost") return `Blur and saturation through backdrop-filter, in ${sup.engine}.`;
    return "An opaque tint: the tier every browser can draw, and the one forced colours and reduced transparency get.";
  }
  if (got === "frost") return `${sup.engine} accepts the SVG filter syntax in backdrop-filter but does not draw it, so it gets frost.`;
  return `${sup.engine} has no backdrop-filter, so it gets solid.`;
}

function Lens({ glass, size, thick, start }: { glass: OpticalGlassProps; size: number; thick: number; start: { x: number; y: number } }) {
  const [pos, setPos] = useState(start);
  const [said, setSaid] = useState("");
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const place = (clientX: number, clientY: number) => {
    const stage = box.current?.parentElement?.getBoundingClientRect();
    if (!stage || !drag.current) return;
    setPos({ x: clamp((clientX - drag.current.dx - stage.left) / stage.width, 0, 1), y: clamp((clientY - drag.current.dy - stage.top) / stage.height, 0, 1) });
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const keys = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 0.08 : 0.02;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = { x: clamp(pos.x + d[0], 0, 1), y: clamp(pos.y + d[1], 0, 1) };
    setPos(next);
    setSaid(`${Math.round(next.x * 100)} across, ${Math.round(next.y * 100)} down, of 100`);
  };

  return (
    <div ref={box} className={s.lens} style={{ "--x": pos.x, "--y": pos.y, "--size": `${size}px` } as CSSProperties}>
      <OpticalGlass {...glass} className={s.lensGlass} radius={size} bezel={size / 2 - 2} thickness={thick * 2} />
      <button
        type="button"
        className={s.lensHandle}
        aria-label="Round glass, empty, so it has no contrast floor. Drag it, or use the arrow keys (Shift for larger steps)."
        onPointerDown={down}
        onPointerMove={(e) => drag.current && place(e.clientX, e.clientY)}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={keys}
      />
      <span className={s.sr} role="status">
        {said}
      </span>
    </div>
  );
}

function TierPanel({ requested, glass, plate, support }: { requested: Tier; glass: OpticalGlassProps; plate: "paper" | "obsidian"; support: Support | null }) {
  const [got, setGot] = useState<GlassResolution | null>(null);
  return (
    <figure className={s.tier}>
      <div className={s.tierStage}>
        <Plate tone={plate} variant="mini" />
        <OpticalGlass {...glass} tier={requested} className={s.tierGlass} onResolve={setGot}>
          <span className={s.tierName}>{requested}</span>
          <span className={s.tierGot}>{got ? (got.tier === requested ? "drawn as asked" : `drawn as ${got.tier}`) : "checking"}</span>
        </OpticalGlass>
      </div>
      <figcaption className={s.tierCaption}>
        <b>Requested {requested}</b> {reason(requested, got?.tier, support)}
      </figcaption>
    </figure>
  );
}

export function Demo() {
  const stage = useStage();
  const { value: v, set, reset, link } = useLiveUrlState(DEFAULTS, accept);
  const [support, setSupport] = useState<Support | null>(null);
  const [res, setRes] = useState<GlassResolution | null>(null);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 700px)");
    const read = () => {
      setSupport(glassSupport());
      setNarrow(mq.matches);
    };
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);
  const onResolve = useCallback((r: GlassResolution) => setRes(r), []);

  const glass: OpticalGlassProps = {
    tier: v.tier as "auto" | Tier,
    bezel: v.bezel,
    thickness: v.thick,
    refraction: v.n,
    dispersion: v.disp,
    sheen: v.sheen,
    blur: v.blur,
    saturation: v.sat,
    profile: v.profile as OpticalGlassProps["profile"],
    tint: v.tint,
    ink: v.ink || undefined,
    opacity: v.op,
    contrast: v.aa as "AA" | "AAA",
    radius: v.radius,
    lightAngle: v.light,
    followPointer: v.follow,
    forceReducedMotion: v.still,
  };
  // ?plate= (the playground's hand-off) wins over the stage's light environment.
  const plate = v.plate === "paper" || v.plate === "obsidian" ? v.plate : stage.env === "light" ? "paper" : "obsidian";
  const small = narrow || stage.view === "phone";
  const worst = res ? worstContrast(parseHex(res.tint) ?? [0, 0, 0], parseHex(res.ink) ?? [1, 1, 1], res.opacity) : null;

  const jsx = [
    "<OpticalGlass",
    `  tier="${v.tier}"`,
    `  bezel={${v.bezel}}`,
    `  thickness={${v.thick}}`,
    `  refraction={${v.n}}`,
    `  dispersion={${v.disp}}`,
    `  sheen={${v.sheen}}`,
    `  blur={${v.blur}}`,
    `  saturation={${v.sat}}`,
    `  profile="${v.profile}"`,
    `  tint="${v.tint}"`,
    ...(v.ink ? [`  ink="${v.ink}"`] : []),
    `  opacity={${v.op}}`,
    `  contrast="${v.aa}"`,
    `  radius={${v.radius}}`,
    `  lightAngle={${v.light}}`,
    ...(v.follow ? [] : ["  followPointer={false}"]),
    ">",
    "  {children}",
    "</OpticalGlass>",
  ].join("\n");

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the glass">
      <Segments label="Tier" options={TIERS.map((t) => ({ v: t, label: t[0].toUpperCase() + t.slice(1) }))} value={v.tier as (typeof TIERS)[number]} onChange={(t) => set("tier", t)} />
      <Segments
        label="Bezel profile"
        options={PROFILES.map((t) => ({ v: t, label: t[0].toUpperCase() + t.slice(1) }))}
        value={v.profile as (typeof PROFILES)[number]}
        onChange={(t) => set("profile", t)}
      />
      <fieldset className={s.group}>
        <legend>Optics</legend>
        <Range label="Bezel" unit="px" min={2} max={48} value={v.bezel} onChange={(x) => set("bezel", x)} />
        <Range label="Thickness" unit="px" min={0} max={64} value={v.thick} onChange={(x) => set("thick", x)} />
        <Range label="Refraction" min={1} max={2.4} step={0.01} digits={2} value={v.n} onChange={(x) => set("n", x)} hint="Index of refraction. Water 1.33, crown glass about 1.52, diamond 2.42." />
        <Range label="Dispersion" min={0} max={1} step={0.05} digits={2} value={v.disp} onChange={(x) => set("disp", x)} hint="Five wavelengths, each bent a little further: a smooth spectrum at the edge." />
        <Range label="Sheen" min={0} max={1} step={0.05} digits={2} value={v.sheen} onChange={(x) => set("sheen", x)} hint="Light and shade on the bevel. Frost always draws at least 0.6." />
        <Range label="Blur" unit="px" min={0} max={16} step={0.5} digits={1} value={v.blur} onChange={(x) => set("blur", x)} />
        <Range label="Saturation" min={0.5} max={2.5} step={0.1} digits={1} value={v.sat} onChange={(x) => set("sat", x)} />
      </fieldset>
      <fieldset className={s.group}>
        <legend>Substrate and contrast</legend>
        <Segments label="Tint" options={TINTS} value={TINTS.find((t) => t.v === v.tint)?.v ?? null} onChange={(t) => set("tint", t)} />
        <Colour label="Custom tint" value={v.tint} onChange={(x) => set("tint", hexOr(x, v.tint))} />
        <Check label="Choose the ink for me" checked={!v.ink} onChange={(on) => set("ink", on ? "" : (res?.ink ?? "#f4f2ee"))} />
        {v.ink ? <Colour label="Ink" value={v.ink} onChange={(x) => set("ink", hexOr(x, v.ink))} /> : null}
        <Range
          label="Opacity"
          min={0}
          max={1}
          step={0.01}
          digits={2}
          value={v.op}
          onChange={(x) => set("op", x)}
          hint="Requested. Below the contrast floor, the floor is used: try 0 and watch it hold."
        />
        <Segments
          label="Contrast target"
          options={[
            { v: "AA", label: "AA 4.5:1" },
            { v: "AAA", label: "AAA 7:1" },
          ]}
          value={v.aa as "AA" | "AAA"}
          onChange={(x) => set("aa", x)}
        />
      </fieldset>
      <fieldset className={s.group}>
        <legend>Shape and light</legend>
        <Range label="Radius" unit="px" min={0} max={40} value={v.radius} onChange={(x) => set("radius", x)} />
        <Range label="Light angle" unit="°" min={-180} max={180} value={v.light} onChange={(x) => set("light", x)} />
        <Check label="Light follows the pointer" checked={v.follow} onChange={(x) => set("follow", x)} />
        <Check
          label="Preview reduced motion"
          checked={v.still}
          onChange={(x) => set("still", x)}
          hint="The rim light holds at the light angle. Your system setting does the same."
        />
      </fieldset>
      <Segments
        label="Plate"
        options={[
          { v: "", label: "Follow stage" },
          { v: "paper", label: "Paper" },
          { v: "obsidian", label: "Obsidian" },
        ]}
        value={v.plate as "" | "paper" | "obsidian"}
        onChange={(x) => set("plate", x)}
      />
      <p className={s.panelNote}>Paper flips the ink to keep its contrast. Follow stage uses the stage&rsquo;s Light setting.</p>
    </form>
  );

  return (
    <div className={s.demo}>
      <PreviewStage
        stage={stage}
        label="Optical glass, live preview"
        slug="optical-glass"
        component="OpticalGlass"
        themes
        code={jsx}
        controls={controls}
        onReset={reset}
        link={link}
        align="stretch"
        phoneNote="The bezel map is redrawn for each panel's size once a resize settles, so refraction stays true at phone width."
        example={() => ({
          title: "Optical glass",
          slug: "optical-glass",
          component: "OpticalGlass",
          imports: [`import { OpticalGlass } from "${installed("optical-glass", "OpticalGlass")}";`],
          before: `/* Glass needs something behind it: here a striped ${plate} field. Put yours in its place. */\nconst field = "repeating-linear-gradient(90deg, ${plate === "paper" ? "#d9d5cc 0 3px, #f3f1ec 3px 14px" : "#f2efe8 0 3px, #0b0c0e 3px 14px"})";`,
          jsx: `<div style={{ minHeight: 420, padding: 40, display: "grid", alignContent: "start", background: field }}>\n${jsx.replace("  {children}", '  <p style={{ margin: 0, fontSize: 20 }}>Plano-convex lens · example data</p>').replace(/^/gm, "  ")}\n</div>`,
        })}
      >
        <div className={s.stageBox}>
          <Plate tone={plate} />
          <OpticalGlass as="nav" aria-label="This page" className={s.nav} {...glass} onResolve={onResolve}>
            <span className={s.navMark}>Optical glass</span>
            <span className={s.navLinks}>
              <a href="#install">Install</a>
              <a href="#tutorial">Tutorial</a>
              <a href="#source">Source</a>
            </span>
          </OpticalGlass>
          <OpticalGlass as="article" aria-label="Plano-convex lens, a fictional object" className={s.card} {...glass}>
            <p className={s.cardKicker}>Fictional object · Example data</p>
            <p className={s.cardTitle}>Plano-convex lens</p>
            <dl className={s.spec}>
              <dt>Focal length</dt>
              <dd>100 mm</dd>
              <dt>Diameter</dt>
              <dd>40 mm</dd>
              <dt>Glass</dt>
              <dd>
                Crown, n<sub>d</sub> 1.52
              </dd>
            </dl>
          </OpticalGlass>
          <Lens key={small ? "n" : "w"} glass={glass} size={small ? 136 : 200} thick={v.thick} start={small ? { x: 0.42, y: 0.17 } : { x: 0.3, y: 0.42 }} />
        </div>
      </PreviewStage>

      <p className={s.readout}>
        <span>
          <b>Received</b> {res ? res.tier : "…"}
        </span>
        <span>
          <b>Ink</b> {res ? res.ink.toUpperCase() : "…"}
        </span>
        <span>
          <b>Tint opacity</b> {res ? res.opacity.toFixed(3) : "…"} <i>requested {v.op.toFixed(2)}, floor {res ? res.floor.toFixed(3) : "…"}</i>
        </span>
        <span>
          <b>Worst case</b> {worst ? `${worst.toFixed(2)}:1` : "…"} <i>over pure white or black, target {v.aa === "AAA" ? "7" : "4.5"}:1</i>
        </span>
        <span className={s.lensNote}>
          The round glass is a full dome (bezel equal to its radius) at twice the thickness. It holds no text, so it has no floor. Drag it, or focus it and use the
          arrow keys.
        </span>
      </p>

      <section className={s.tiers} aria-labelledby="tiers-h">
        <h2 id="tiers-h" className={s.tiersTitle}>
          The same glass, each tier requested · {support ? `this browser: ${support.engine}` : "checking this browser"}
        </h2>
        <div className={s.tierRow}>
          {(["refract", "frost", "solid"] as const).map((t) => (
            <TierPanel key={t} requested={t} glass={glass} plate={plate} support={support} />
          ))}
        </div>
      </section>
    </div>
  );
}

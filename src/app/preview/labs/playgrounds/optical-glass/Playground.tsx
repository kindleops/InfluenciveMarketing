"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import { Check, Range, Segments, clamp, oneOf, useLiveUrlState } from "../../ui/optical-glass/controls";
import { componentLink } from "./component-link";
import { createGlassRenderer, halfSize, type GlassRenderer, type Profile, type Scene, type Shape } from "./glass-gl";
import { drawPlate, loadPlateFonts, type PlateFonts } from "./plate";
import s from "./playground.module.css";

/* The optical glass playground: a typographic plate you write, refracted in
   WebGL through a glass object you move. Not shipped as a component; its
   settings map onto <OpticalGlass> for "Copy as component". */

const SHAPES = [
  { v: "lens", label: "Lens" },
  { v: "pill", label: "Pill" },
  { v: "slab", label: "Slab" },
] as const;
const PROFILES = [
  { v: "convex", label: "Convex" },
  { v: "squircle", label: "Squircle" },
  { v: "chamfer", label: "Chamfer" },
] as const;

type Optics = { shape: Shape; size: number; bezel: number; n: number; thick: number; disp: number; frost: number; spec: number; profile: Profile };
// Indices are real (water 1.333, crown glass 1.52, flint 1.62, fused quartz 1.46, diamond 2.42); dispersion is exaggerated so the screen shows it.
const PRESETS: { v: string; label: string; o: Optics }[] = [
  { v: "loupe", label: "Loupe", o: { shape: "lens", size: 300, bezel: 150, n: 1.52, thick: 70, disp: 0.02, frost: 0, spec: 0.9, profile: "convex" } },
  { v: "drop", label: "Water drop", o: { shape: "lens", size: 170, bezel: 85, n: 1.333, thick: 46, disp: 0.008, frost: 0, spec: 1.3, profile: "convex" } },
  { v: "prism", label: "Flint bar", o: { shape: "slab", size: 300, bezel: 40, n: 1.62, thick: 64, disp: 0.12, frost: 0, spec: 0.8, profile: "chamfer" } },
  { v: "pebble", label: "Quartz pill", o: { shape: "pill", size: 250, bezel: 70, n: 1.46, thick: 52, disp: 0.03, frost: 5, spec: 0.5, profile: "squircle" } },
  { v: "diamond", label: "Diamond", o: { shape: "lens", size: 220, bezel: 46, n: 2.42, thick: 40, disp: 0.09, frost: 0, spec: 1.4, profile: "convex" } },
];

const DEFAULTS = {
  text: "Light bends here",
  tone: "paper",
  shape: "lens",
  profile: "convex",
  size: 300,
  bezel: 150,
  n: 1.52,
  thick: 70,
  disp: 0.02,
  frost: 0,
  spec: 0.9,
  light: -45,
  x: 340,
  y: 360,
};
type Settings = typeof DEFAULTS;

function accept(v: Settings): Settings {
  return {
    ...v,
    text: v.text.slice(0, 48),
    tone: oneOf(v.tone, ["paper", "obsidian"] as const, "paper"),
    shape: oneOf(v.shape, ["lens", "pill", "slab"] as const, "lens"),
    profile: oneOf(v.profile, ["convex", "squircle", "chamfer"] as const, "convex"),
    size: clamp(v.size, 80, 440),
    bezel: clamp(v.bezel, 4, 220),
    n: clamp(v.n, 1, 2.42),
    thick: clamp(v.thick, 0, 140),
    disp: clamp(v.disp, 0, 0.2),
    frost: clamp(v.frost, 0, 12),
    spec: clamp(v.spec, 0, 1.6),
    light: clamp(v.light, -180, 180),
    x: Math.round(clamp(v.x, 0, 1000)),
    y: Math.round(clamp(v.y, 0, 1000)),
  };
}

/** Narrow stages show the same glass smaller, so it never swallows the plate. Exports keep the set values. */
const fit = (w: number) => Math.min(1, Math.max(0.45, w / 900));

const presetOf = (v: Settings) =>
  PRESETS.find((p) => (Object.keys(p.o) as (keyof Optics)[]).every((k) => (k === "n" ? Math.abs(p.o.n - v.n) < 1e-6 : p.o[k] === v[k as keyof Settings])))?.v ?? null;

export function Playground() {
  const { value: v, set, merge, reset, link } = useLiveUrlState(DEFAULTS, accept);
  const reduced = usePrefersReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLCanvasElement>(null);
  const glCanvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const renderer = useRef<GlassRenderer | null>(null);
  const live = useRef(v);
  const boxRef = useRef({ w: 0, h: 0 });
  const driftAt = useRef<{ x: number; y: number } | null>(null);
  const grab = useRef<{ dx: number; dy: number } | null>(null);
  // Release with inertia: the glass keeps the hand's velocity and slows like a puck on paper.
  const vel = useRef({ x: 0, y: 0, t: 0 });
  const glide = useRef(0);
  const [gl, setGl] = useState<"pending" | "ready" | "none">("pending");
  const [fonts, setFonts] = useState<PlateFonts | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [drift, setDrift] = useState(true);
  const [status, setStatus] = useState("");
  const hintId = useId();
  const textId = useId();
  const drifting = drift && !reduced && gl === "ready";

  const dpr = () => Math.min(2, window.devicePixelRatio || 1);

  // Paint one frame from the latest settings; positions the keyboard handle too.
  const draw = useCallback(() => {
    const st = live.current;
    const { w, h } = boxRef.current;
    if (!w || !h) return;
    const at = driftAt.current ?? { x: st.x / 1000, y: st.y / 1000 };
    const k = fit(w);
    const [hx, hy, r] = halfSize(st.shape as Shape, st.size * k);
    const scene: Scene = {
      x: at.x * w,
      y: at.y * h,
      shape: st.shape as Shape,
      size: st.size * k,
      bezel: st.bezel * k,
      thick: st.thick * k,
      ior: st.n,
      disp: st.disp,
      frost: st.frost * k,
      light: st.light,
      spec: st.spec,
      profile: st.profile as Profile,
      tone: st.tone as Scene["tone"],
    };
    renderer.current?.render(scene, dpr());
    const el = handle.current;
    if (el) {
      el.style.left = `${scene.x - hx}px`;
      el.style.top = `${scene.y - hy}px`;
      el.style.width = `${hx * 2}px`;
      el.style.height = `${hy * 2}px`;
      el.style.borderRadius = `${r}px`;
    }
  }, []);

  useEffect(() => {
    live.current = v;
    draw();
  }, [v, draw]);

  useEffect(() => {
    let on = true;
    loadPlateFonts().then((f) => on && setFonts(f));
    return () => {
      on = false;
    };
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const next = { w: Math.round(el.clientWidth), h: Math.round(el.clientHeight) };
      boxRef.current = next;
      setBox(next);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = glCanvas.current;
    if (!c) return;
    const r = createGlassRenderer(c, () => {
      renderer.current = null;
      setGl("none");
    });
    renderer.current = r;
    if (!r) setGl("none");
    return () => {
      r?.dispose();
      renderer.current = null;
    };
  }, []);

  // The plate: redrawn when its size, words, tone or fonts change.
  useEffect(() => {
    const c = poster.current;
    if (!c || !fonts || !box.w || !box.h) return;
    const t = window.setTimeout(() => {
      drawPlate(c, { width: box.w, height: box.h, dpr: dpr(), text: v.text, tone: v.tone as "paper" | "obsidian", fonts });
      if (renderer.current) {
        renderer.current.setPlate(c);
        draw();
        setGl("ready");
      }
    }, 80);
    return () => window.clearTimeout(t);
  }, [fonts, box, v.text, v.tone, draw]);

  // Idle drift: a slow figure around where the glass rests, until the visitor takes it.
  useEffect(() => {
    if (!drifting) return;
    let raf = 0;
    const t0 = performance.now();
    const base = { x: live.current.x / 1000, y: live.current.y / 1000 };
    // Only draw while the stage is on screen and the tab is visible (about 30 fps is plenty for a drift).
    let onScreen = true;
    let last = 0;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    if (glCanvas.current) io.observe(glCanvas.current);
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!onScreen || document.hidden || now - last < 31) return;
      last = now;
      const t = (now - t0) / 1000;
      driftAt.current = { x: clamp(base.x + 0.16 * Math.sin(t * 0.23), 0.06, 0.94), y: clamp(base.y + 0.1 * Math.sin(t * 0.37), 0.06, 0.94) };
      draw();
    };
    raf = requestAnimationFrame(step);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      const at = driftAt.current;
      driftAt.current = null;
      if (at) merge({ x: Math.round(at.x * 1000), y: Math.round(at.y * 1000) });
    };
  }, [drifting, draw, merge]);

  const takeOver = () => {
    if (drift) setDrift(false);
  };

  const stopGlide = useCallback(() => {
    if (!glide.current) return;
    cancelAnimationFrame(glide.current);
    glide.current = 0;
    const at = driftAt.current;
    driftAt.current = null;
    if (at) merge({ x: Math.round(at.x * 1000), y: Math.round(at.y * 1000) });
  }, [merge]);
  useEffect(() => () => cancelAnimationFrame(glide.current), []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const el = stage.current;
    if (!el || e.button !== 0) return;
    stopGlide();
    takeOver();
    vel.current = { x: 0, y: 0, t: e.timeStamp };
    const r = el.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const at = driftAt.current ?? { x: v.x / 1000, y: v.y / 1000 };
    const [hx, hy] = halfSize(v.shape as Shape, v.size * fit(r.width));
    const ox = px - at.x * r.width;
    const oy = py - at.y * r.height;
    grab.current = Math.abs(ox) <= hx && Math.abs(oy) <= hy ? { dx: ox, dy: oy } : { dx: 0, dy: 0 };
    el.setPointerCapture(e.pointerId);
    move(e);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = stage.current;
    if (!el || !grab.current) return;
    const r = el.getBoundingClientRect();
    const x = clamp((e.clientX - r.left - grab.current.dx) / r.width, 0, 1) * 1000;
    const y = clamp((e.clientY - r.top - grab.current.dy) / r.height, 0, 1) * 1000;
    const now = e.timeStamp;
    const dt = Math.max(1, now - vel.current.t);
    const prev = live.current;
    vel.current = { x: vel.current.x * 0.6 + ((x - prev.x) / dt) * 0.4, y: vel.current.y * 0.6 + ((y - prev.y) / dt) * 0.4, t: now };
    merge({ x: Math.round(x), y: Math.round(y) });
  };
  const up = () => {
    if (!grab.current) return;
    grab.current = null;
    let { x: vx, y: vy } = vel.current;
    if (reduced || performance.now() - vel.current.t > 80 || Math.hypot(vx, vy) < 0.05) return;
    let x = live.current.x;
    let y = live.current.y;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      x += vx * dt;
      y += vy * dt;
      // A soft cushion at the plate's edge.
      if (x < 0 || x > 1000) {
        vx *= -0.35;
        x = clamp(x, 0, 1000);
      }
      if (y < 0 || y > 1000) {
        vy *= -0.35;
        y = clamp(y, 0, 1000);
      }
      const k = Math.exp(-dt / 260);
      vx *= k;
      vy *= k;
      driftAt.current = { x: x / 1000, y: y / 1000 };
      draw();
      if (Math.hypot(vx, vy) < 0.004) {
        glide.current = 0;
        driftAt.current = null;
        merge({ x: Math.round(x), y: Math.round(y) });
        return;
      }
      glide.current = requestAnimationFrame(step);
    };
    glide.current = requestAnimationFrame(step);
  };

  const keys = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 50 : 10;
    const d = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step], Home: [500 - v.x, 500 - v.y] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    stopGlide();
    takeOver();
    const x = Math.round(clamp(v.x + d[0], 0, 1000));
    const y = Math.round(clamp(v.y + d[1], 0, 1000));
    merge({ x, y });
    setStatus(`Glass at ${Math.round(x / 10)} across, ${Math.round(y / 10)} down, of 100`);
  };

  const preset = presetOf(v);
  const exportGeom = (() => {
    const [hx, hy, r] = halfSize(v.shape as Shape, v.size);
    return { hx, hy, r, bezel: Math.min(v.bezel, hx, hy) };
  })();
  const asComponent = componentLink(v, exportGeom.r, exportGeom.bezel);
  const jsx = (() => {
    const [hx, hy, r] = halfSize(v.shape as Shape, v.size);
    return [
      "<OpticalGlass",
      '  tier="auto"',
      `  style={{ width: ${Math.round(hx * 2)}, height: ${Math.round(hy * 2)} }}`,
      `  radius={${Math.round(r)}}`,
      `  bezel={${Math.round(Math.min(v.bezel, hx, hy))}}`,
      `  thickness={${v.thick}}`,
      `  refraction={${v.n}}`,
      `  dispersion={${Math.min(1, Math.round((v.disp / 0.2) * 100) / 100)}}`,
      `  blur={${v.frost}}`,
      `  profile="${v.profile}"`,
      `  lightAngle={${v.light}}`,
      ">",
      "  {children}",
      "</OpticalGlass>",
    ].join("\n");
  })();

  const [manual, setManual] = useState<"jsx" | "link" | null>(null);
  const manualRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (manual) manualRef.current?.focus();
  }, [manual]);
  const copy = async (what: "jsx" | "link") => {
    const text = what === "jsx" ? jsx : link();
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (ok) {
      setManual(null);
      setStatus(what === "jsx" ? "Copied the component JSX" : "Copied a link to these settings");
    } else {
      setManual(what);
      setStatus("Clipboard unavailable here. The text is selected below: press Ctrl+C or Cmd+C to copy it.");
    }
  };

  const savePng = () => {
    const c = renderer.current && glCanvas.current ? glCanvas.current : poster.current;
    if (!c) return;
    draw(); // the drawing buffer is read in this same task
    c.toBlob((blob) => {
      if (!blob) {
        setStatus("This browser could not export the image");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const name = `optical-glass-${c.width}-by-${c.height}.png`;
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      setStatus(`Saved ${name}${renderer.current ? "" : ", the plate only: WebGL is unavailable here"}`);
    }, "image/png");
  };

  const k = fit(box.w || 900);
  const [hx, hy, hr] = halfSize(v.shape as Shape, v.size * k);

  return (
    // The page wraps this in its main element, with where the playground belongs in Labs after it.
    <div className={s.main}>
      <div
        ref={stage}
        className={s.stage}
        data-tone={v.tone}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <canvas ref={poster} className={s.canvas} aria-hidden="true" />
        <canvas
          ref={glCanvas}
          className={s.canvas}
          data-ready={gl === "ready" ? "" : undefined}
          role="img"
          aria-label={`A typographic plate reading “${v.text || DEFAULTS.text}”, seen through a ${v.shape} of glass with index ${v.n}`}
        />
        {gl === "none" && box.w ? (
          <OpticalGlass
            className={s.cssGlass}
            style={{ left: (v.x / 1000) * box.w - hx, top: (v.y / 1000) * box.h - hy, width: hx * 2, height: hy * 2 } as CSSProperties}
            radius={hr}
            bezel={Math.min(v.bezel * k, hx, hy) - 1}
            thickness={v.thick * k}
            refraction={v.n}
            dispersion={Math.min(1, v.disp / 0.2)}
            blur={v.frost}
            profile={v.profile as Profile}
            lightAngle={v.light}
            opacity={0.08}
          />
        ) : null}
        <button
          ref={handle}
          type="button"
          className={s.handle}
          aria-label={`Glass ${v.shape}, ${Math.round(v.x / 10)} across and ${Math.round(v.y / 10)} down`}
          aria-describedby={hintId}
          onKeyDown={keys}
          style={gl === "none" && box.w ? { left: (v.x / 1000) * box.w - hx, top: (v.y / 1000) * box.h - hy, width: hx * 2, height: hy * 2, borderRadius: hr } : undefined}
        />
        <p id={hintId} className={s.sr}>
          Arrow keys move the glass; Shift moves it further; Home centres it.
        </p>
        {gl === "none" ? (
          <p className={s.notice}>
            WebGL is unavailable in this browser, so the plate is shown with the optical-glass component over it: its CSS tiers, without the per-pixel shader.
          </p>
        ) : null}
      </div>

      <aside className={s.panel} aria-label="Playground controls">
        <header className={s.head}>
          <p className={s.meta}>
            <span>Playground P1</span>
            <span>Founding Collection</span>
            <span>v0.2.0</span>
            <span>Local preview</span>
          </p>
          <h1 className={s.title}>Optical glass</h1>
          <p className={s.lede}>Light through a glass object, over type you set. Drag the glass, or focus it and use the arrow keys.</p>
        </header>

        <form className={s.form} onSubmit={(e) => e.preventDefault()}>
          <div className={s.field}>
            <label htmlFor={textId}>Your line</label>
            <input id={textId} type="text" value={v.text} maxLength={48} onChange={(e) => set("text", e.target.value)} />
          </div>
          <Segments
            label="Preset"
            options={PRESETS}
            value={preset}
            columns={3}
            onChange={(p) => {
              const pick = PRESETS.find((x) => x.v === p);
              if (pick) merge(pick.o);
            }}
          />
          <Segments label="Shape" options={SHAPES} value={v.shape as Shape} onChange={(x) => set("shape", x)} />
          <Segments label="Bezel profile" options={PROFILES} value={v.profile as Profile} onChange={(x) => set("profile", x)} />
          <fieldset className={s.group}>
            <legend>Glass</legend>
            <Range label="Size" unit="px" min={80} max={440} step={2} value={v.size} onChange={(x) => set("size", x)} />
            <Range label="Bezel" unit="px" min={4} max={220} value={v.bezel} onChange={(x) => set("bezel", x)} hint="As wide as the radius makes a full dome." />
            <Range label="Index" min={1} max={2.42} step={0.001} digits={3} value={v.n} onChange={(x) => set("n", x)} hint="Of refraction. Water 1.333, crown glass 1.52, diamond 2.42." />
            <Range label="Thickness" unit="px" min={0} max={140} value={v.thick} onChange={(x) => set("thick", x)} />
            <Range label="Dispersion" min={0} max={0.2} step={0.002} digits={3} value={v.disp} onChange={(x) => set("disp", x)} hint="Index step from red to green and green to blue." />
            <Range label="Frost" unit="px" min={0} max={12} step={0.5} digits={1} value={v.frost} onChange={(x) => set("frost", x)} />
          </fieldset>
          <fieldset className={s.group}>
            <legend>Light and plate</legend>
            <Range label="Light angle" unit="°" min={-180} max={180} value={v.light} onChange={(x) => set("light", x)} />
            <Range label="Specular" min={0} max={1.6} step={0.05} digits={2} value={v.spec} onChange={(x) => set("spec", x)} />
            <Segments
              label="Plate"
              options={[
                { v: "paper", label: "Paper" },
                { v: "obsidian", label: "Obsidian" },
              ]}
              value={v.tone as "paper" | "obsidian"}
              onChange={(x) => set("tone", x)}
            />
            <Check
              label="Drift while idle"
              checked={drifting}
              disabled={reduced || gl !== "ready"}
              onChange={setDrift}
              hint={reduced ? "Off: your system asks for reduced motion, so nothing moves unless you move it." : "Stops as soon as you take the glass."}
            />
          </fieldset>
        </form>

        <div className={s.exports}>
          <button type="button" className={s.primary} onClick={savePng}>
            Download PNG
          </button>
          <button type="button" className={s.secondary} onClick={() => copy("jsx")}>
            Copy as component
          </button>
          <a className={s.secondary} href={asComponent.href}>
            Open as a component
          </a>
          <button type="button" className={s.secondary} onClick={() => copy("link")}>
            Copy share link
          </button>
          <button type="button" className={s.secondary} onClick={reset}>
            Reset
          </button>
          <p className={s.status} role="status">
            {status}
          </p>
          {manual ? (
            <label className={s.manual}>
              <span>{manual === "link" ? "Share link, selected for copying" : "Component JSX, selected for copying"}</span>
              <textarea ref={manualRef} readOnly rows={manual === "link" ? 3 : 8} value={manual === "link" ? link() : jsx} onFocus={(e) => e.currentTarget.select()} />
            </label>
          ) : null}
          <p className={s.handoff}>
            Open as a component carries the profile, bezel, thickness, index, dispersion, frost, radius, light angle and plate to the optical glass component page
            {asComponent.clamped.length ? `; its controls stop sooner, so ${asComponent.clamped.join(", ")}` : ""}.
          </p>
        </div>

        <details className={s.code}>
          <summary>The matching component</summary>
          <pre>
            <code>{jsx}</code>
          </pre>
          <p>
            <a href="/preview/labs/ui/optical-glass">Optical glass (U2)</a> draws the same bezel optics in CSS and SVG, with tiers for every browser and enforced text
            contrast.
          </p>
        </details>
      </aside>
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import g from "./liquidGlass.module.css";

/*
 * Liquid glass: a pane that bends the light behind it at its rim.
 *
 * The server renders frosted glass that is finished as it stands (a blurred
 * backdrop a touch lighter than the page, a hairline rim, a specular top
 * edge, an inner edge highlight and a wide soft shadow), so the first frame
 * and the no-script page are complete. In Chromium, once the pane nears the screen, a displacement map
 * is drawn for its exact size and used in an SVG filter as the
 * backdrop-filter of a rim layer under the body: the rim refracts what is
 * behind it (Snell's law over a rounded-box bevel), and the frosted body
 * above it fades out across the bevel. Safari and Firefox keep the frosted
 * glass; prefers-reduced-transparency gets a
 * solid surface (the CSS).
 *
 * The pointer lights the glass where it is (--mx, --my, --mo), on devices
 * that hover and without reduced motion.
 */

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  children: ReactNode;
  /** Classes for the inner content wrapper. */
  contentClassName?: string;
  /** Width of the refracting rim, px. */
  bevel?: number;
  /** Displacement strength, px. */
  scale?: number;
  /** Chromatic split, px: 0 (default) is one pass; above 0 adds a red pass. */
  aberration?: number;
  /**
   * Bend the backdrop with an SVG filter (Chromium). Off for a pane on a
   * gradient canvas (../gradient/Gradient.tsx), which draws the pane's
   * glass, rim included, itself.
   */
  refraction?: boolean;
};

export function LiquidGlass({
  children,
  className,
  contentClassName,
  bevel = 22,
  scale = 64,
  aberration = 0,
  refraction = true,
  style,
  ...rest
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [filter, setFilter] = useState<{ id: string; svg: string } | null>(null);

  // Refraction: Chromium only, near the screen, rebuilt when the size changes.
  useEffect(() => {
    const el = ref.current;
    if (!el || !refraction || !canRefract()) return;
    let url = "";
    let size = "";
    let timer = 0;
    let visible = false;
    let gen = 0;
    const build = async () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w < 40 || h < 40) return;
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      const key = `${w}x${h}r${radius}`;
      if (key === size) return;
      size = key;
      const mine = ++gen;
      const next = await mapUrl(w, h, radius, Math.min(bevel, Math.min(w, h) / 2));
      if (mine !== gen || !next) {
        if (next) URL.revokeObjectURL(next);
        return;
      }
      const prev = url;
      url = next;
      const id = `lg${uid}${(++serial).toString(36)}`;
      setFilter({ id, svg: filterSvg({ id, url, w, h, scale, aberration }) });
      if (prev) setTimeout(() => URL.revokeObjectURL(prev), 1000);
    };
    const schedule = () => {
      if (!visible) return;
      clearTimeout(timer);
      timer = window.setTimeout(build, 120);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = !!e?.isIntersecting;
        if (visible) schedule();
      },
      { rootMargin: "800px 0px" },
    );
    const ro = new ResizeObserver(schedule);
    io.observe(el);
    ro.observe(el);
    return () => {
      gen++;
      clearTimeout(timer);
      io.disconnect();
      ro.disconnect();
      if (url) URL.revokeObjectURL(url);
    };
  }, [uid, bevel, scale, aberration, refraction]);

  // The pointer's light.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const enter = (e: PointerEvent) => {
      move(e);
      el.style.setProperty("--mo", "1");
    };
    const leave = () => el.style.setProperty("--mo", "0");
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className={`${g.glass} ${className ?? ""}`} data-lg={filter ? "refract" : "frost"}
      style={{ "--lg-bevel": `${bevel}px`, ...style } as CSSProperties}
      {...rest}
    >
      {filter && (
        <span
          aria-hidden="true"
          className={g.rim}
          style={{ backdropFilter: `url(#${filter.id}) brightness(1.06)`, WebkitBackdropFilter: `url(#${filter.id}) brightness(1.06)` }}
        />
      )}
      <span aria-hidden="true" className={g.fill} />
      <span aria-hidden="true" className={g.glow} />
      <span aria-hidden="true" className={g.spot} />
      {filter && <span aria-hidden="true" className={g.defs} dangerouslySetInnerHTML={{ __html: filter.svg }} />}
      <div className={`${g.content} ${contentClassName ?? ""}`}>{children}</div>
      <span aria-hidden="true" className={g.edge} />
    </div>
  );
}

let serial = 0;

function canRefract() {
  if (typeof CSS === "undefined" || !CSS.supports) return false;
  if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return false;
  const ua = navigator.userAgent;
  // Only Chromium composites an SVG filter inside backdrop-filter.
  if (!/Chrome|Chromium|Edg\//.test(ua) || /Firefox/.test(ua)) return false;
  return CSS.supports("backdrop-filter", "url(#x)") || CSS.supports("-webkit-backdrop-filter", "url(#x)");
}

/* ---- The displacement map ----------------------------------------------
 * R and G: the horizontal and vertical bend (128 is none), from the slope of
 * a convex bevel `bevel` px wide, refracted by Snell's law (n = 1.5).
 * B is unused. Drawn at 1x: the map is smooth, and the filter scales it to
 * the pane.
 */
function bend(t: number) {
  // t: 0 at the rim, 1 where the bevel meets the flat. A squircle dome's slope.
  const u = 1 - Math.min(1, Math.max(0, t));
  const den = (1 - u ** 4) ** 0.75;
  if (den < 1e-6) return 1;
  const slope = Math.min(u ** 3 / den, 8);
  const ti = Math.atan(slope);
  const st = Math.sin(ti) / 1.5;
  return Math.min(1, Math.sin(ti - Math.asin(st)) * 1.6);
}

async function mapUrl(w: number, h: number, radius: number, bevel: number): Promise<string | null> {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const hw = w / 2;
  const hh = h / 2;
  const r = Math.min(radius, hw, hh);
  const steps = 64;
  const lut = new Float32Array(steps + 1);
  for (let i = 0; i <= steps; i++) lut[i] = bend(i / steps);
  for (let y = 0; y < h; y++) {
    const py = y - hh + 0.5;
    const ay = Math.abs(py);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) << 2;
      const px = x - hw + 0.5;
      const ax = Math.abs(px);
      const qx = ax - hw + r;
      const qy = ay - hh + r;
      const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const sd = Math.min(Math.max(qx, qy), 0) + out - r;
      const depth = -sd;
      d[i + 3] = 255;
      if (depth >= bevel || sd > 0) {
        d[i] = d[i + 1] = 128;
        d[i + 2] = 0;
        continue;
      }
      // The outward normal of the rounded box.
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        nx = qx / out;
        ny = qy / out;
      } else if (qx > qy) nx = 1;
      else ny = 1;
      if (px < 0) nx = -nx;
      if (py < 0) ny = -ny;
      const t = Math.max(0, depth) / bevel;
      const m = lut[Math.round(t * steps)];
      // Sample from further in: the rim gathers light from inside the pane.
      d[i] = 128 - nx * m * 127;
      d[i + 1] = 128 - ny * m * 127;
      d[i + 2] = 0;
    }
  }
  ctx.putImageData(img, 0, 0);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  return blob ? URL.createObjectURL(blob) : null;
}

/* ---- The filter -----------------------------------------------------------
 * The rim layer's backdrop, displaced by the map: one pass by default. With
 * `aberration` set, a second pass displaces red a little further so bent
 * edges split into colour; side by side it barely shows (the hairline edge
 * already carries the tint) and it costs a second full pass, so it is off.
 * Nothing else runs here: the frosted body above is plain CSS blur (masked
 * off across the bevel), which browsers draw far faster than an SVG blur.
 */
function filterSvg(o: { id: string; url: string; w: number; h: number; scale: number; aberration: number }) {
  const disp = (sc: number, res: string) =>
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="${res}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" focusable="false"><filter id="${o.id}" x="0" y="0" width="${o.w}" height="${o.h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feImage href="${o.url}" x="0" y="0" width="${o.w}" height="${o.h}" preserveAspectRatio="none" result="map"/>
${o.aberration <= 0 ? disp(o.scale, "out") : `${disp(o.scale, "gb0")}<feColorMatrix in="gb0" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb"/>
${disp(o.scale + o.aberration, "r0")}<feColorMatrix in="r0" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
<feBlend in="r" in2="gb" mode="screen"/>`}
</filter></svg>`;
}

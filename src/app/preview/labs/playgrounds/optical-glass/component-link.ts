/* MIT licence · Copyright (c) 2026 Ascervon
   Playground → component hand-off. Maps the playground's glass onto the URL
   keys of the optical glass component page (/preview/labs/ui/optical-glass,
   read from its Demo: profile, bezel, thick, n, disp, blur, radius, light,
   plate) so "Open as a component" shows the same optics there. The
   component page's controls have narrower ranges (it styles interface
   panels, not a 300 px loupe), so values are clamped to them and the
   clamped ones are listed for the visitor. */

export type GlassSettings = { tone: string; profile: string; bezel: number; n: number; thick: number; disp: number; frost: number; light: number };

const LIMITS = { bezel: [2, 48], thick: [0, 64], n: [1, 2.4], disp: [0, 1], blur: [0, 16], radius: [0, 40] } as const;
const clampTo = (v: number, [a, b]: readonly [number, number]) => Math.min(b, Math.max(a, v));
const r = (v: number, d = 2) => +v.toFixed(d);

export function componentLink(v: GlassSettings, radiusPx: number, bezelPx: number): { href: string; clamped: string[] } {
  const want = {
    bezel: Math.round(bezelPx),
    thick: Math.round(v.thick),
    n: r(v.n),
    disp: r(Math.min(1, v.disp / 0.2)),
    blur: r(v.frost, 1),
    radius: Math.round(radiusPx),
  };
  const clamped: string[] = [];
  const got = { ...want };
  for (const k of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    got[k] = r(clampTo(want[k], LIMITS[k]), 2);
    if (got[k] !== want[k]) clamped.push(`${k === "thick" ? "thickness" : k === "n" ? "index" : k} ${want[k]} → ${got[k]}`);
  }
  const q = new URLSearchParams({
    profile: v.profile,
    bezel: String(got.bezel),
    thick: String(got.thick),
    n: String(got.n),
    disp: String(got.disp),
    blur: String(got.blur),
    radius: String(got.radius),
    light: String(Math.round(v.light)),
    plate: v.tone === "obsidian" ? "obsidian" : "paper",
  });
  return { href: `/preview/labs/ui/optical-glass?${q.toString()}`, clamped };
}

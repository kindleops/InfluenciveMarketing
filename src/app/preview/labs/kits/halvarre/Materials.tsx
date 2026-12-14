import type { ReactNode } from "react";
import { disp, type Ctx } from "@/labs/kits/halvarre/art";
import { mix } from "@/labs/kits/halvarre/color";
import { markGroup, wordmarkGroup, WORDMARK_W } from "@/labs/kits/halvarre/marks";
import s from "./kit.module.css";

/* Halvarre materials, close up: the four surfaces the pack is made of.
   Board fibre, glass grain and wood figure are procedural noise; the blind
   deboss and the letterpress count are height maps lit from the upper left
   (the north window). Drawn, not photographed. */

const W = 480;
const H = 340;

/** A height map from the artwork's alpha, with fibre in it, lit and multiplied onto the stock. */
function press(id: string, stock: string, ink: string | null, art: string, o: { depth?: number; noise?: number; freq?: string } = {}): string {
  const { depth = 1, noise = 0.08, freq = "0.8" } = o;
  return (
    `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="5" result="fibre"/>` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="blur"/>` +
    `<feComposite in="blur" in2="fibre" operator="arithmetic" k2="${-0.5 * depth}" k3="${noise}" k4="${1 - noise}" result="height"/>` +
    `<feDiffuseLighting in="height" surfaceScale="3.5" diffuseConstant="1.5" lighting-color="#ffffff" result="lit"><feDistantLight azimuth="225" elevation="42"/></feDiffuseLighting>` +
    `<feFlood flood-color="${stock}" result="stock"/><feBlend in="lit" in2="stock" mode="multiply" result="paper"/>` +
    (ink ? `<feFlood flood-color="${ink}" result="ink"/><feComposite in="ink" in2="SourceAlpha" operator="in" result="inked"/><feMerge><feMergeNode in="paper"/><feMergeNode in="inked"/></feMerge>` : "") +
    `</filter><g filter="url(#${id})">${art}</g>`
  );
}

function Tile({ title, spec, label, svg }: { title: string; spec: string; label: string; svg: string }): ReactNode {
  return (
    <figure className={s.material}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption>
        <b>{title}.</b> {spec}
      </figcaption>
    </figure>
  );
}

export function Materials({ c }: { c: Ctx }) {
  const { pal, prod } = c;
  const wood = mix(pal.board, "#a4865c", 0.32);
  const rings = Array.from({ length: 16 }, (_, i) => `<ellipse cx="240" cy="470" rx="${120 + i * 26 + (i % 3) * 5}" ry="${80 + i * 21}" fill="none" stroke="${mix(wood, pal.ink, 0.35)}" stroke-opacity="${0.18 + (i % 4) * 0.06}" stroke-width="${1 + (i % 3)}"/>`).join("");
  return (
    <div className={s.materials}>
      <Tile
        title="Uncoated birch board, blind deboss"
        spec="350 gsm unbleached board. The mark pressed with no ink on the carton top; the board's own fibre shows through the one ink."
        label="Close-up of the carton top: the Halvarre mark pressed into unbleached board with no ink, lit from the upper left"
        svg={press("hm-board", pal.board, null, markGroup(150, 80, 180, "#000"), { depth: 1.1, noise: 0.12, freq: "0.55" })}
      />
      <Tile
        title="Acid-etched glass, screen-printed"
        spec="Flint glass, etched all over to a frost; the label printed onto paper and wrapped, the count in the one red."
        label="Close-up of frosted glass with the edge of a paper label on it, the ingredient count in red"
        svg={
          `<defs><linearGradient id="hm-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mix(pal.frost, pal.ink, 0.2)}"/><stop offset="0.4" stop-color="#ffffff"/><stop offset="1" stop-color="${mix(pal.frost, pal.ink, 0.12)}"/></linearGradient>` +
          `<filter id="hm-frost" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0.9 0 0 0 -0.35"/><feComposite in2="SourceGraphic" operator="in"/></filter>` +
          `<filter id="hm-sh" x="-10%" y="-10%" width="130%" height="130%"><feGaussianBlur stdDeviation="4"/></filter></defs>` +
          `<rect width="${W}" height="${H}" fill="url(#hm-g)"/><rect width="${W}" height="${H}" fill="#fff" filter="url(#hm-frost)" opacity="0.6"/>` +
          `<rect x="186" y="34" width="290" height="320" fill="${pal.ink}" opacity="0.18" filter="url(#hm-sh)"/>` +
          `<rect x="180" y="28" width="300" height="320" fill="${pal.paper}"/>` +
          wordmarkGroup(206, 52, (250 * 100) / WORDMARK_W, pal.ink) +
          disp(c, 206, 250, String(prod.ingredients.length), 170, pal.accent) +
          `<path d="M206 100H460" stroke="${pal.ink}" stroke-width="1"/><rect x="180" y="28" width="300" height="320" fill="url(#hm-g)" opacity="0.22"/>` +
          `<rect x="120" width="18" height="${H}" fill="#ffffff" opacity="0.55"/>`
        }
      />
      <Tile
        title="Turned birch, oiled"
        spec="Solid birch, turned and oiled; the end grain faces up on every cap and lid, so no two are alike."
        label="Close-up of the top of a birch cap: end grain rings and the turned edge"
        svg={
          `<defs><filter id="hm-wood" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.25" numOctaves="3" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.3 0 0 0 0 0.2 0 0 0 0 0.1 0 0.7 0 0 -0.2"/><feComposite in2="SourceGraphic" operator="in"/></filter>` +
          `<radialGradient id="hm-lit" cx="0.3" cy="0.2" r="0.9"><stop offset="0" stop-color="#ffffff" stop-opacity="0.35"/><stop offset="1" stop-color="#000000" stop-opacity="0.25"/></radialGradient></defs>` +
          `<rect width="${W}" height="${H}" fill="${wood}"/>${rings}<rect width="${W}" height="${H}" fill="#fff" filter="url(#hm-wood)"/>` +
          `<rect width="${W}" height="${H}" fill="url(#hm-lit)"/>` +
          `<path d="M0 300C140 286 340 286 ${W} 300V${H}H0Z" fill="${mix(wood, pal.ink, 0.3)}"/><path d="M0 300C140 286 340 286 ${W} 300" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2" fill="none"/>`
        }
      />
      <Tile
        title="Label stock, letterpress"
        spec="Textured uncoated label paper. The count in the one red, pressed deep enough to catch the light; the rest in the one ink."
        label="Close-up of the label: the ingredient count pressed into textured paper in red, lit from the upper left"
        svg={press("hm-label", pal.paper, pal.accent, disp(c, 120, 300, String(prod.ingredients.length), 300, "#000"), { depth: 1, noise: 0.07, freq: "0.9" }) + `<path d="M30 40H${W - 30}" stroke="${pal.ink}" stroke-width="1.2"/>` + wordmarkGroup(30, 56, 22, pal.ink)}
      />
    </div>
  );
}

import type { ProductKind } from "@/content/labs/products";
import { buildScale, type Seed } from "@/labs/tools/oklch-palette/palette";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import { labsFile } from "@/labs/static-path";
import s from "./plates.module.css";

/* The index's picture for each product: five compositions, one per
   category, each made from the free work the product is built from
   (gallery captures, the kits' posters, the site at three widths, the live
   width-axis headline, ramps computed by the palette tool's code). They are
   pictures: decorative to assistive technology, with the product's own
   words beside them. */

const P = (name: string) => labsFile(`previews/${name}.webp`);

function Img({ src, w, h, className }: { src: string; w: number; h: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized
  return <img className={className} src={src} width={w} height={h} alt="" loading="lazy" decoding="async" />;
}

function Components() {
  return (
    <div className={s.plate} data-plate="components">
      <Img className={s.c1} src={P("component-mega-menu")} w={1600} h={1000} />
      <Img className={s.c2} src={P("component-agent-run-log")} w={1600} h={1000} />
      <Img className={s.c3} src={P("component-trace-waterfall")} w={1600} h={1000} />
      <span className={s.count}>10 free components, composed</span>
    </div>
  );
}

function Kits() {
  return (
    <div className={s.plate} data-plate="kits">
      <div className={s.book}>
        <Img className={s.leafL} src={P("kit-fenholm")} w={1600} h={1000} />
        <Img className={s.leafR} src={P("kit-halvarre")} w={1600} h={1000} />
      </div>
      <span className={s.count}>Two fictional brands</span>
    </div>
  );
}

function Template() {
  return (
    <div className={s.plate} data-plate="template">
      <div className={s.widths}>
        {[
          ["site-fenholm", 1600, 1000, 1440],
          ["site-fenholm-tablet", 900, 1200, 768],
          ["site-fenholm-phone", 800, 1000, 390],
        ].map(([n, w, h, px]) => (
          <div key={n} className={s.w} style={{ ["--px" as string]: px }}>
            <span className={s.wDim}>{px}</span>
            <Img src={P(String(n))} w={Number(w)} h={Number(h)} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Motion() {
  return (
    <div className={s.plate} data-plate="motion">
      <WidthAxisHeadline text="Motion that can stop" as="span" trigger="wave" waveRepeat={1} className={s.wave} />
      <span className={s.count}>Width axis · weight axis · still state</span>
    </div>
  );
}

const SEEDS: Seed[] = [
  { name: "ultramarine", role: "p", l: 0.5302, c: 0.2378, h: 266.2 },
  { name: "titanium", role: "n", l: 0.6202, c: 0.0108, h: 75.4 },
  { name: "signal", role: "s", l: 0.6197, c: 0.1386, h: 158.6 },
  { name: "amber", role: "w", l: 0.7887, c: 0.1478, h: 74.8 },
  { name: "vermilion", role: "d", l: 0.6146, c: 0.1952, h: 35.2 },
];

function System() {
  const scales = SEEDS.map((x) => buildScale(x, { light: 0.975, dark: 0.27, endChroma: 0.3, hueShift: 0, pin: true }));
  return (
    <div className={s.plate} data-plate="system">
      <div className={s.ramps}>
        {scales.map((sc) => (
          <div key={sc.seed.name} className={s.ramp}>
            {sc.swatches.map((w) => (
              <span key={w.step} style={{ background: w.hex }} />
            ))}
          </div>
        ))}
      </div>
      <code className={s.token}>{`"$type": "color"`}</code>
    </div>
  );
}

export function Plate({ kind }: { kind: ProductKind }) {
  const C = { "component-collection": Components, "brand-identity-system": Kits, "website-template": Template, "motion-library": Motion, "design-system": System }[kind];
  return (
    <div aria-hidden="true" className={s.wrap}>
      <C />
    </div>
  );
}

import Link from "next/link";
import s from "./home.module.css";

/* Featured resources as wide spreads, one composition each (not a card grid).
   Images are captures of the resources themselves (original Labs work). */

const FEATURED = [
  {
    href: "/preview/labs/sites/fenwright",
    kicker: "Example website · fictional architecture practice",
    title: "Fenwright, drawn to be built",
    text: "A complete practice website built from its brand kit: drawn plates, project schedules, an essay, and the editable source to make it yours.",
    image: "/labs/previews/site-fenwright.webp",
  },
  {
    href: "/preview/labs/playgrounds/optical-glass",
    kicker: "Playground · light and glass",
    title: "Optical glass",
    text: "Bend real typography through a lens you can drag, tune the refraction and dispersion, then export the image or the component settings.",
    image: "/labs/previews/playground-optical-glass.webp",
  },
  {
    href: "/preview/labs/tools/oklch-palette",
    kicker: "Tool · colour",
    title: "OKLCH palette",
    text: "Perceptually even colour scales with a full contrast matrix, exported as CSS, Tailwind or design tokens. Nothing uploaded.",
    image: "/labs/previews/tool-oklch-palette.webp",
  },
];

export function Featured() {
  return (
    <section className={s.featured} aria-labelledby="featured-title">
      <h2 id="featured-title" className={s.srOnly}>
        Featured
      </h2>
      {FEATURED.map((f, i) => (
        <Link key={f.href} href={f.href} className={s.spread} data-flip={i % 2 === 1 ? "" : undefined}>
          <span className={s.spreadImage} style={{ backgroundImage: `url(${f.image})` }} role="img" aria-label={`Preview of ${f.title}`} />
          <span className={s.spreadText}>
            <span className={s.spreadKicker}>{f.kicker}</span>
            <span className={s.spreadTitle}>{f.title}</span>
            <span className={s.spreadBody}>{f.text}</span>
            <span className={s.spreadGo}>Open</span>
          </span>
        </Link>
      ))}
    </section>
  );
}

import Link from "next/link";
import { byHref, liveCollections, previewOf } from "../discovery/catalog";
import s from "../home.module.css";

/* The homepage's own job (review N2): not the gallery hung again, but a
   short route through this release that ends at the exhibition's door.
   Four stops, each with its own composition, chosen for this release and
   meant to change with the next one. Pictures are the gallery's posters
   (read-only); every title is an ordinary link. */

type Stop = { href: string; title: string; note: string; act: string; crop?: string; fictional?: boolean };

const STOPS: Stop[] = [
  {
    href: "/preview/labs/playgrounds/optical-glass",
    title: "Optical glass playground",
    note: "The physics of the room above, put in your hands. Drag a lens over type and set the index yourself: water, crown glass, flint, diamond. Export the image or the settings.",
    act: "Bend the light",
    crop: "center 40%",
  },
  {
    href: "/preview/labs/kits/halvarre",
    title: "Halvarre",
    note: "Skincare from the north, drawn from one ink, one paper and one red. A winter morning in five frames, an identity book and the labels.",
    act: "Open the kit",
    crop: "left top",
    fictional: true,
  },
  {
    href: "/preview/labs/ui/approval-gate",
    title: "Approval gate",
    note: "The moment before software acts for someone: the consequence first, then a deliberate confirmation, then a window to undo.",
    act: "Try the gate",
    crop: "center top",
  },
  {
    href: "/preview/labs/sites/fenholm",
    title: "Fenholm",
    note: "An architecture practice with a complete website, its elevations and plans drawn in code. Take the source and make it yours.",
    act: "Visit the site",
    crop: "center 30%",
    fictional: true,
  },
];

const NUMERALS = ["I", "II", "III", "IV"];

export function Sequence() {
  const stops = STOPS.flatMap((x) => {
    const entry = byHref(x.href);
    return entry ? [{ ...x, entry }] : [];
  });
  const collections = liveCollections();

  return (
    <section className={s.sequence} aria-labelledby="route-title">
      <header className={s.seqHead}>
        <h2 id="route-title" className={s.seqTitle}>
          Where the light goes next
        </h2>
        <p className={s.seqLede}>A short route through this release, in the order we would walk it. The exhibition holds the rest.</p>
      </header>

      <ol className={s.stops}>
        {stops.map((x, i) => (
          <li key={x.href} className={s.stop} data-stop={i + 1}>
            <Link href={x.href} className={s.stopFrame} tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local poster, already sized */}
              <img src={previewOf(x.entry)} alt="" width={960} height={600} loading="lazy" decoding="async" style={{ objectPosition: x.crop }} />
            </Link>
            <div className={s.stopText}>
              <span className={s.stopNo} aria-hidden="true">
                {NUMERALS[i]}
              </span>
              <h3 className={s.stopTitle}>
                <Link href={x.href}>{x.title}</Link>
                {x.fictional ? <span className={s.flag}>Fictional</span> : null}
              </h3>
              <p className={s.stopNote}>{x.note}</p>
              <Link href={x.href} className={s.stopAct} aria-label={`${x.act}: ${x.title}`}>
                {x.act}
              </Link>
            </div>
          </li>
        ))}
      </ol>

      <div className={s.door}>
        <Link href="/preview/labs/explore" className={s.doorLink}>
          <span className={s.doorWord}>Enter the exhibition</span>
          <span className={s.doorLine}>Every component, tool, playground and kit, live where it can be.</span>
        </Link>
        <nav className={s.doorSide} aria-labelledby="door-collections">
          <h3 id="door-collections" className={s.doorHead}>
            Or read a collection in order
          </h3>
          <ul>
            {collections.map((c) => (
              <li key={c.slug}>
                <Link href={`/preview/labs/collections/${c.slug}`}>{c.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className={s.academy} id="tutorials">
          Every component page ends with a tutorial: the decisions behind it, and how to use it in your own project. Start with{" "}
          <Link href="/preview/labs/ui/optical-glass#tutorial">how the glass bends light</Link> or{" "}
          <Link href="/preview/labs/ui/approval-gate#tutorial">why the consequence comes before the button</Link>.
        </p>
        <p className={s.proLine}>
          Larger work built from these pieces, for production use, is in development: <Link href="/preview/labs/pro">Labs Pro</Link>. Everything above stays free.
        </p>
      </div>
    </section>
  );
}

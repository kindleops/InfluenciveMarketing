import Link from "next/link";
import { LightRoom } from "./home/LightRoom";
import posterWide from "./home/poster-wide.webp";
import posterTall from "./home/poster-tall.webp";
import s from "./home.module.css";

/* The Labs front door (F-15D §2): an installation first, a name and a few
   ways in, nothing else. The room is drawn live by WebGL; until its first
   frame, and for good without WebGL, a render of the same room holds the
   space (the tall render for portrait screens). Text sits in the room's own
   dark: the wall above the window and the floor in front of it. */

const ROUTES = [
  { href: "/preview/labs/explore", label: "Explore", line: "The exhibition" },
  { href: "/preview/labs/explore?view=index", label: "Index", line: "Everything, searchable" },
  { href: "/preview/labs/collections", label: "Collections", line: "Read in order" },
];

const PIECES = [
  { href: "/preview/labs/playgrounds/optical-glass", label: "Optical glass playground" },
  { href: "/preview/labs/kits/halvarre", label: "Halvarre", note: "fictional brand" },
  { href: "/preview/labs/kits/fenwright", label: "Fenwright", note: "fictional brand" },
];

export function HomeHero() {
  const poster = (
    <picture>
      <source media="(max-aspect-ratio: 4/5)" srcSet={posterTall.src} width={posterTall.width} height={posterTall.height} />
      <img className={s.poster} src={posterWide.src} width={posterWide.width} height={posterWide.height} alt="" fetchPriority="high" decoding="async" />
    </picture>
  );

  return (
    <section className={s.hero} aria-labelledby="labs-title">
      <LightRoom poster={poster}>
        <div className={s.heading}>
          <h1 id="labs-title" className={s.title}>
            Ascervon Labs
          </h1>
          <p className={s.lede}>Original components, brand systems and tools, free with the source.</p>
        </div>
        <nav className={s.routes} aria-label="Ways in">
          <ul className={s.routeMain}>
            {ROUTES.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className={s.route}>
                  <span className={s.routeLabel}>{r.label}</span>
                  <span className={s.routeLine}>{r.line}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className={s.piecesLead} id="pieces-lead">
            Or start with
          </p>
          <ul className={s.pieces} aria-labelledby="pieces-lead">
            {PIECES.map((p) => (
              <li key={p.href}>
                <Link href={p.href}>
                  {p.label}
                  {p.note ? <span className={s.srOnly}>, {p.note}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </LightRoom>
    </section>
  );
}

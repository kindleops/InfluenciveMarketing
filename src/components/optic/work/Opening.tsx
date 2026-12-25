import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Crumbs } from "../Optic";
import o from "../optic.module.css";
import s from "./opening.module.css";
import { BUTTON } from "./ring";

/*
 * The opening is a photograph: a phone on a printed agreement, at dusk. The
 * light of the phone's screen is its own pass, laid over the dark picture by
 * plain addition, so the screen wakes once when the page opens. The button in
 * the picture is a real link: it goes to the working step further down.
 */

const DIR = "/optic/signpro";
const Photo = ({ name, className, eager }: { name: string; className?: string; eager?: boolean }) => (
  <picture>
    <source media="(max-width: 53.6875em)" type="image/avif" srcSet={`${DIR}/desk-tall${name}.avif`} />
    <source media="(max-width: 53.6875em)" type="image/webp" srcSet={`${DIR}/desk-tall${name}.webp`} />
    <source type="image/avif" srcSet={`${DIR}/desk-wide${name}.avif`} />
    {/* A plain img: the two passes lie over each other pixel for pixel, and a resized one would not line up. */}
    <img src={`${DIR}/desk-wide${name}.webp`} alt="" className={className} decoding="async" fetchPriority={eager ? "high" : "auto"} draggable={false} />
  </picture>
);

export function Opening({ title, lead, note, trail, start }: { title: string; lead: string; note: string; trail: { name: string; path: string }[]; start: string }) {
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <div className={`${o.wrap} ${s.copy}`}>
        <Crumbs trail={trail} />
        <h1 id="page-title" className={o.monument}>
          {title}
        </h1>
        <p className={o.lede}>{lead}</p>
        <div className={o.actions}>
          <Button href={start} size="lg" arrow>
            Start a project
          </Button>
          <Link href="/work" className={o.link}>
            All work
          </Link>
        </div>
        <p className={`${o.fine} ${s.note}`}>{note}</p>
      </div>
      <div className={s.picture} style={{ "--wide": BUTTON.wideClip, "--tall": BUTTON.tallClip } as CSSProperties}>
        <div className={s.frame}>
          <Photo name="" eager />
          <Photo name="-screen" className={s.screen} />
          <a href="#confirm" className={s.sign} aria-label="Review and sign: try the step yourself" />
          <svg className={s.ring} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polygon className={s.wideOnly} points={BUTTON.wide} />
            <polygon className={s.tallOnly} points={BUTTON.tall} />
          </svg>
        </div>
      </div>
    </section>
  );
}

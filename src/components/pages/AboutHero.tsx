import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { HEAD_FACE } from "@/components/ui/Typography";
import { SERIFS } from "./fonts";
import s from "./AboutHero.module.css";

type Link2 = { label: string; href: string };

/**
 * About: the company stated, not illustrated. The headline is the object;
 * one line is drawn under it, and a colophon says what the company is.
 */
export function AboutHero({
  name,
  title,
  lead,
  words,
  primary,
  secondary,
}: {
  name: string;
  title: [string, string];
  lead: string;
  words: { word: string; line: string }[];
  primary: Link2;
  secondary?: Link2;
}) {
  return (
    <section aria-labelledby="page-title" className={s.hero} style={SERIFS}>
      <div className={`container ${s.frame}`}>
        <div className={s.top}>
          <HeroCrumbs crumbs={[{ name: "About", path: "/about" }]} className={s.crumbs} />
          <span className={s.mark} aria-hidden="true">
            {name} · Colophon
          </span>
        </div>
        <h1 id="page-title" className={`${s.title} ${HEAD_FACE}`}>
          <span>{title[0]}</span> <span>{title[1]}</span>
        </h1>
        <div className={s.line} aria-hidden="true" />
        <div className={s.colophon}>
          <p className={s.lead}>{lead}</p>
          <div className={s.what}>
            <p id="about-what">What we are</p>
            <ul aria-labelledby="about-what">
              {words.map((w) => (
                <li key={w.word}>
                  <b>{w.word}</b>
                  <span>{w.line}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.ctas}>
            <Button href={primary.href} arrow>
              {primary.label}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="secondary" className={s.ghost}>
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

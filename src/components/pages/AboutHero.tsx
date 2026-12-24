import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { HEAD_FACE } from "@/components/ui/Typography";
import s from "./AboutHero.module.css";

type Link2 = { label: string; href: string };

/** About: the company stated in one line, and one paragraph under a rule that says what it does. */
export function AboutHero({ title, lead, primary, secondary }: { title: [string, string]; lead: string; primary: Link2; secondary?: Link2 }) {
  return (
    <section aria-labelledby="page-title" className={s.hero}>
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={[{ name: "About", path: "/about" }]} className={s.crumbs} />
        <h1 id="page-title" className={`${s.title} ${HEAD_FACE}`}>
          <span>{title[0]}</span> <span>{title[1]}</span>
        </h1>
        <div className={s.line} aria-hidden="true" />
        <div className={s.foot}>
          <p className={s.lead}>{lead}</p>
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

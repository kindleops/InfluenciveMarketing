import { Room, Sky } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Button } from "@/components/ui/Button";
import s from "./close.module.css";

/*
 * The page's one close, spoken quietly: the page has just checked the
 * visitor's own site, so the last word is a line beside its button, under the
 * signature sky. The site footer's statement steps aside on a page with a
 * close (data-page-close).
 */

export function SeoClose({ href }: { href: string }) {
  return (
    <Room ground="sky" className={s.close} aria-labelledby="close-title" data-page-close="">
      <Sky sun={74} />
      <div className={`${o.wrap} ${s.grid}`}>
        <div>
          <h2 id="close-title" className={`${o.title} ${s.title}`} aria-label="Find out what is holding your site back.">
            Find out what is holding your site back
          </h2>
          <p className={`${o.lede} ${s.lead}`}>Tell us about the site. We reply with where we would start.</p>
        </div>
        <Button href={href} size="lg" arrow>
          Start a project
        </Button>
      </div>
    </Room>
  );
}

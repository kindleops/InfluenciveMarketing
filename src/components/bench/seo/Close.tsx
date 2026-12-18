import { CloseLight } from "@/components/kit/Kit";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import s from "./lower.module.css";

/*
 * The page's one close: the question it has been asking and the way in. The
 * site footer's statement steps aside on a page with a close
 * (data-page-close).
 */

export function SeoClose({ href }: { href: string }) {
  return (
    <section className={s.close} aria-labelledby="close-title" data-page-close="" data-light="matte">
      <CloseLight />
      <div className={`${s.wrap} ${s.closeGrid}`}>
        <div>
          <h2 id="close-title" className={`${s.closeTitle} ${pm.ink}`}>
            Find out what is holding your site back.
          </h2>
          <p className={s.closeLead}>Tell us about the site. We reply with where we would start.</p>
        </div>
        <Button href={href} size="lg" arrow>
          Start a project
        </Button>
      </div>
    </section>
  );
}

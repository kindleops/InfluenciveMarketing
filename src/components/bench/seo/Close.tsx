import { brand } from "@/config/brand";
import { Button } from "@/components/ui/Button";
import { RankTrack } from "./Lower";
import { CLIENT, QUERY } from "./model";
import s from "./lower.module.css";

/*
 * The page's one close, set as the result it is asking for: the site and
 * its address, the title, the snippet, and the way in. The ink edge is the
 * one that marked the firm's own result in the demonstration. Beside it,
 * that firm's year for the same query, drawn as a rank track. The site
 * footer's statement steps aside on a page with a close (data-page-close).
 */
export function SeoClose({ href }: { href: string }) {
  return (
    <section className={s.close} aria-labelledby="close-title" data-page-close="" data-light="silver" data-light-at="left">
      <div className={`${s.wrap} ${s.closeGrid}`}>
        <div className={s.result}>
          <p className={s.resultSite}>
            <span className={s.resultName}>{brand.name}</span>
            <span className={s.resultPath}>› start</span>
          </p>
          <h2 id="close-title" className={s.resultTitle}>
            Find out what is holding your site back.
          </h2>
          <p className={s.resultSnippet}>Tell us about the site. We reply with where we would start.</p>
          <div className={s.resultActions}>
            <Button href={href} size="lg" arrow>
              Start a Project
            </Button>
          </div>
        </div>
        <RankTrack client={CLIENT} query={QUERY} />
      </div>
    </section>
  );
}

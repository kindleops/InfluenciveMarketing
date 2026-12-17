import { Button } from "@/components/ui/Button";
import { RankTrack } from "./Lower";
import { CLIENT, QUERY } from "./model";
import s from "./lower.module.css";

/*
 * The page's one close: the question it has been asking, and the way in,
 * set against the fictional firm's year for the demonstration's query,
 * drawn as a rank track in the demonstration's own graphite. The track
 * answers the pointer month by month. The site footer's statement steps
 * aside on a page with a close (data-page-close).
 */
export function SeoClose({ href }: { href: string }) {
  return (
    <section className={s.close} aria-labelledby="close-title" data-page-close="" data-light="silver" data-light-at="right">
      <div className={`${s.wrap} ${s.closeGrid}`}>
        <div className={s.result}>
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

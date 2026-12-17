import { archivo } from "@/components/stage3/fonts";
import { Button } from "@/components/ui/Button";
import { FeedTrio } from "./artwork";
import l from "./lower.module.css";

/*
 * The page's close, staged back on the studio table the hero opened on: the
 * line and the way in, beside Hesper's feed post as a signed-off proof under
 * the same warm lamp. It carries data-page-close, as the kit's Close does, so
 * the site footer's own statement steps aside.
 */
export function CloseProof({ title, body, href }: { title: string; body: string; href: string }) {
  return (
    <section className={l.close} aria-labelledby="close-title" data-page-close="">
      <div className={l.closeWrap}>
        <div className={l.closeText}>
          <h2 id="close-title" className={l.closeTitle}>
            {title}
          </h2>
          <p className={l.closeBody}>{body}</p>
          <div className={l.closeActions}>
            <Button href={href} size="lg" arrow>
              Start a project
            </Button>
          </div>
        </div>
        <div className={`${l.proof} ${archivo.variable}`} aria-hidden="true">
          <div className={l.proofPrint}>
            <FeedTrio uid="close-feed" />
            <p className={l.proofSlug}>
              <span>Hesper, feed, 4:5</span>
              <span>Approved</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

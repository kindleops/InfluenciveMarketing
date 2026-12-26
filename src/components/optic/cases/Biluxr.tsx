import type { WorkItem } from "@/content/work";
import { Close, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { quietSerif } from "./fonts";
import { Looking, LookAll } from "./Looking";
import { Reading } from "./Reading";
import { Built, Capture, Does, Next, Stands, Words, cutsOf, cx, inOrder, plan } from "./parts";
import s from "./biluxr.module.css";

/*
 * /work/biluxr. Black, one quiet serif and the product's own photographs. The
 * ground is the product's, so its screens have no edge: one request is
 * followed from the member's phone to the desk and back.
 */

export function Biluxr({ item }: { item: WorkItem }) {
  const cut = cutsOf(item);
  const shots = inOrder(item, ["biluxr-member-journey-mobile", "biluxr-member-home-mobile", "biluxr-membership-desktop", "biluxr-command-queue-desktop", "biluxr-member-request-mobile", "biluxr-command-request-ai-desktop"]);
  return (
    <Optic className={`${quietSerif.variable} ${s.page}`}>
      <Looking shots={shots}>
        <Room as="header" bleed className={s.open} aria-labelledby="page-title">
          <div className={cx(o.wrap, s.openGrid)}>
            <Words
              item={item}
              className={s.words}
              lead="Our own concierge platform for a private membership: the brand site, the application, the member’s app and the desk its staff work from."
              note="Own product, in development, pre-launch. Every person and booking on these screens is fictional."
            />
          </div>
          <Capture first className={s.journey} wide={cut("biluxr-member-journey-mobile", [0, 90, 1170, 1580])} hand={cut("biluxr-member-journey-mobile", [0, 460, 1170, 1210])} />
          <Capture className={s.home} wide={cut("biluxr-member-home-mobile", [0, 90, 1170, 1580])} />
        </Room>

        <Room bleed className={s.brand} aria-labelledby="brand-title">
          <Capture className={s.film} wide={cut("biluxr-membership-desktop", [0, 32, 1600, 880])} hand={cut("biluxr-membership-mobile", [0, 90, 1170, 1560])} />
          <div className={cx(o.wrap, s.brandWords)}>
            <h2 id="brand-title" className={o.title}>
              The brand site
            </h2>
            <p className={o.lede}>It sets out membership, concierge, travel and experiences. Membership is by application, and staff read every one.</p>
          </div>
        </Room>

        <Room tight className={s.request} aria-labelledby="request-title">
          <div className={cx(o.wrap, s.requestHead)}>
            <h2 id="request-title" className={o.headline}>
              One request, on two sides of the desk
            </h2>
          </div>
          <div className={cx(o.wrap, s.sides)}>
            <figure className={s.ask}>
              <Capture wide={cut("biluxr-member-home-mobile", [0, 330, 1170, 1360])} />
              <figcaption>
                <b>The member asks</b> in their own words, on the first screen of the app.
              </figcaption>
            </figure>
            <figure className={s.queue}>
              <Capture wide={cut("biluxr-command-queue-desktop", [283, 60, 927, 640])} hand={cut("biluxr-command-queue-desktop", [283, 250, 520, 420])} />
              <figcaption>
                <b>The desk sees it</b> in a queue, with the status and the time left to a first response.
              </figcaption>
            </figure>
          </div>
        </Room>

        <Room ground="porcelain" tight aria-labelledby="reading-title">
          <Reading />
        </Room>

        <Room bleed className={s.answer} aria-labelledby="answer-title">
          <div className={cx(o.wrap, s.answerGrid)}>
            <div className={s.answerWords}>
              <h2 id="answer-title" className={o.display}>
                The member decides
              </h2>
              <p className={o.lede}>The concierge sends options back, each held until an hour the member can see. They accept one or decline it.</p>
            </div>
            <Capture className={s.options} wide={cut("biluxr-member-request-mobile", [0, 450, 1170, 1250])} />
          </div>
        </Room>

        <Does item={item} lead="A concierge depends on remembering what a member has said, and on a person standing behind every arrangement. Every line says how it was checked.">
          <LookAll first="/work/biluxr/biluxr-member-journey-mobile.webp">See all twelve screens</LookAll>
        </Does>
        {item.architecture && <Built arch={item.architecture} lit="Concierge review" />}
        <Stands item={item} />
        <Next item={item} className={s.next} line="A rentals marketplace that draws each home from its recorded dimensions, and a workspace for the people who own them.">
          <Capture className={s.nextShot} wide={{ src: "/work/reivesti/reivesti-rentals-listing-mobile.webp", w: 1170, h: 1992, at: [0, 441, 1170, 780], alt: "A Reivesti listing: the front of a three-story building, drawn from its recorded dimensions" }} />
        </Next>
        <Close title="Tell us about the service your clients expect" lead="How they ask for it now, who answers, and what must never be forgotten." href="/start?from=work" sun={70}>
          {plan}
        </Close>
      </Looking>
    </Optic>
  );
}

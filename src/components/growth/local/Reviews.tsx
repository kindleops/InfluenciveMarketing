"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { LISTINGS, REVIEWS } from "./model";
import s from "./reviews.module.css";

/*
 * Act three: reviews and listings. The three-star review gets an owner's
 * answer, a new five-star review arrives, and the directories that disagree
 * with the Business Profile (an old phone number, a short name, missing
 * hours, a former suite) are corrected, two at a time. Once the answer
 * is posted, Google Maps opens in front of the two, showing the profile as
 * a searcher on a phone now sees it, with the owner's response under the
 * review.
 */

export const REVIEW_BEATS = [900, 900, 900, 900];
export const REVIEW_CUES = [null, "rv-reply", null, "ls-fix-1", "ls-fix-2"];

function Stars({ n }: { n: number }) {
  return (
    <span className={s.stars} role="img" aria-label={`${n} stars`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="13" height="13" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M6 .8l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 9 2.7 10.8l.8-3.7L.7 4.6l3.7-.4z" fill={i < n ? "#fbbc04" : "#dadce0"} />
        </svg>
      ))}
    </span>
  );
}

function SiteMark({ mark }: { mark: (typeof LISTINGS)[number]["mark"] }) {
  if (mark === "bing")
    return (
      <span className={s.letter} aria-hidden="true">
        b
      </span>
    );
  return <Mark name={mark} size={16} />;
}

export function ReviewsAct({ beat }: Stage) {
  const shown = REVIEWS.filter((r) => !r.fresh || beat >= 2);
  const fixed = (f?: 1 | 2) => (f ? beat >= 2 + f : true);
  const agree = LISTINGS.filter((l) => fixed(l.fix)).length;
  return (
    <div className={s.app}>
      <section className={s.inbox} aria-label="Reviews">
        <header className={s.head}>
          <Mark name="google" size={18} />
          <b>Reviews</b>
          <span className={s.summary}>
            4.8 <Stars n={5} /> <span>{beat >= 2 ? 298 : 297}</span>
          </span>
        </header>
        <ul className={s.reviews} role="list">
          {shown.map((r) => {
            const answered = r.replied || (r.reply && beat >= 1);
            return (
              <li key={r.name} className={s.review} data-fresh={r.fresh ? "" : undefined}>
                <p className={s.who}>
                  <span className={s.avatar} aria-hidden="true">
                    {r.name[0]}
                  </span>
                  <b>{r.name}</b>
                  <Stars n={r.stars} />
                  <span className={s.when}>{r.when}</span>
                  {r.fresh && <span className={s.new}>New</span>}
                </p>
                <p className={s.text}>{r.text}</p>
                {r.reply && (
                  <div className={s.reply} data-on={answered ? "" : undefined}>
                    {answered ? (
                      <>
                        <span className={s.replyHead}>Response from the owner · Just now</span>
                        <span>{r.reply}</span>
                      </>
                    ) : (
                      <span className={s.replyButton} data-cue="rv-reply">
                        Reply
                      </span>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.listings} aria-label="Listings">
        <header className={s.head}>
          <b>Listings</b>
          <span className={s.agree} data-all={agree === LISTINGS.length ? "" : undefined}>
            {agree} of {LISTINGS.length} match the profile
          </span>
        </header>
        <ul className={s.sites} role="list">
          {LISTINGS.map((l) => {
            const ok = fixed(l.fix);
            return (
              <li key={l.site} className={s.site} data-ok={ok ? "" : undefined} data-cue={l.fix ? `ls-fix-${l.fix}` : undefined}>
                <span className={s.siteMark}>
                  <SiteMark mark={l.mark} />
                </span>
                <span className={s.siteText}>
                  <b>{l.site}</b>
                  {l.field ? (
                    <span className={s.diff}>
                      {l.field}: {ok ? <span className={s.now}>{l.now}</span> : <span className={s.was}>{l.was}</span>}
                    </span>
                  ) : (
                    <span className={s.diff}>Name, address, phone and hours</span>
                  )}
                </span>
                <span className={s.state}>{ok ? (l.field ? "Updated" : "Matches") : "Differs"}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {beat >= 1 && (
        <section className={s.maps} aria-label="Google Maps, as a searcher sees the profile">
          <p className={s.mapsHead}>
            <Mark name="pin" size={16} />
            <span>water heater repair</span>
          </p>
          <p className={s.mapsName}>
            <b>Tervale Plumbing &amp; Air</b>
            <span>
              4.8 <Stars n={5} /> ({beat >= 2 ? 298 : 297}) · Plumber · <em>Open 24 hours</em>
            </span>
          </p>
          <p className={s.mapsReply}>
            <small>Greg A. · Response from the owner</small>
            We have added a second dispatcher in the mornings.
          </p>
        </section>
      )}
    </div>
  );
}

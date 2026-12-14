import Image from "next/image";
import s from "./guest.module.css";

/* Product 1 of the system: the hotel group's own guest app. Warm ivory,
   an editorial serif, and a photograph of the private dining room (rendered
   offline with three.js: PBR materials, dusk through the windows, candles).
   States come from the stage's data-step (CSS only, no client code). */

export function GuestApp() {
  return (
    <div className={s.phone}>
      <div className={s.screen}>
        <div className={s.status} aria-hidden="true">
          <span data-t="s">9:41</span>
          <span className={s.island} />
          <span className={s.sys}>
            <svg viewBox="0 0 34 12" width="34" height="12">
              <path d="M1 9h2v2H1zM5 7h2v4H5zM9 5h2v6H9zM13 3h2v8h-2z" fill="currentColor" />
              <rect x="19.5" y="1.5" width="12" height="9" rx="2.5" fill="none" stroke="currentColor" />
              <rect x="21" y="3" width="8" height="6" rx="1.2" fill="currentColor" />
            </svg>
          </span>
        </div>
        <div className={s.bar}>
          <svg viewBox="0 0 18 12" width="18" height="12" aria-hidden="true">
            <path d="M0 1h18M0 6h12M0 11h18" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span className={s.mark} data-t="s">
            Saltmarsh
          </span>
          <span />
        </div>
        <div className={s.hero}>
          <Image className={s.photo} src="/stage3/concepts/b/long-room.webp" alt="" width={840} height={636} sizes="(max-width: 699px) 342px, 560px" loading="eager" />
          <span className={s.photoTag} data-t="s">
            The Long Room, at seven
          </span>
        </div>
        <div className={s.body}>
          <p className={s.eyebrow} data-t="s">Private dining · The Harbour House</p>
          <p className={s.title}>The Long Room</p>
          <p className={s.sub} data-t="s">One table for up to forty, under three windows on the harbour.</p>
          <dl className={s.form}>
            <div>
              <dt data-t="s">Date</dt>
              <dd data-t="s">Saturday 14 March</dd>
            </div>
            <div>
              <dt data-t="s">Guests</dt>
              <dd data-t="s">40</dd>
            </div>
            <div>
              <dt data-t="s">Occasion</dt>
              <dd data-t="s">Anniversary dinner</dd>
            </div>
          </dl>
          <div className={s.cta}>
            <span className={s.send} data-t="m">
              Send an enquiry
            </span>
            <span className={s.sent} data-t="m">
              <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
                <path d="M2.5 7.5 5.5 10.5 11.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              With the events team
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

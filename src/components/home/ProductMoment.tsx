import Image from "next/image";
import type { CSSProperties } from "react";
import s from "./product.module.css";
import { brand } from "@/config/brand";

/*
 * Signature moment four: product transformation. Work that lives in inbox
 * threads, spreadsheets and status meetings becomes one system people log
 * into. The "after" is real: the client portal built in this codebase,
 * captured from the running app on its demo data set (not a mock-up, and
 * not a client's account). The full command view is kept in
 * public/images/portal-command.webp; these are readable crops of it (wide)
 * and of the portal's phone layout (narrow).
 */

const BEFORE = [
  { k: "Email", t: "Re: re: re: launch dates?", d: "14 replies · 5 people" },
  { k: "Sheet", t: "Q4 tracker (FINAL v3)", d: "Last edited by someone" },
  { k: "Chat", t: "can someone approve the ads", d: "Unanswered · 2 days" },
  { k: "Drive", t: "Creative_round2_new.zip", d: "Which one is current?" },
  { k: "Meeting", t: "Weekly status", d: "60 minutes to learn what changed" },
];

const AFTER = [
  ["One timeline", "Every milestone and decision for the next fortnight."],
  ["Approvals with context", "Each request says why it matters and what it unblocks."],
  ["Live workstreams", "Progress comes from the work itself, not a status meeting."],
];

export function ProductMoment() {
  return (
    <div className={s.moment}>
      <div className={s.before} aria-label="Before: work scattered across tools (typical example)">
        <p className={s.tag}>Before</p>
        <ul role="list">
          {BEFORE.map((b, i) => (
            <li key={b.t} style={{ "--i": i } as CSSProperties}>
              <span className={s.k}>{b.k}</span>
              <b>{b.t}</b>
              <span className={s.d}>{b.d}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.arrow} aria-hidden="true">
        <svg viewBox="0 0 120 24">
          <path d="M0 12 H110 M102 5 L112 12 L102 19" />
        </svg>
      </div>

      <figure className={s.after}>
        <p className={s.tag}>After</p>
        {/* Shown at about its true size so it can be read: on a wide screen the
            timeline and the decision waiting for the client; on a phone the
            portal's own phone timeline. (The full command view was 7px text.) */}
        <div className={`mat-optical ${s.shot}`}>
          <Image
            src="/images/portal-horizon.webp"
            alt="The client portal: a fourteen-day timeline of milestones, the decisions waiting for the client, and the first approval with its context and a Review button."
            width={1264}
            height={1064}
            sizes="(max-width: 900px) 92vw, 640px"
            className={`${s.img} ${s.wide}`}
          />
          <Image
            src="/images/portal-horizon-phone.webp"
            alt="The client portal on a phone: a fourteen-day timeline of milestones and the decisions waiting for the client."
            width={736}
            height={812}
            sizes="92vw"
            className={`${s.img} ${s.narrow}`}
          />
        </div>
        <figcaption className={s.caption}>
          The {brand.name} client portal, built in this codebase and shown on its demo data.
        </figcaption>
        <ul className={s.points} role="list">
          {AFTER.map(([t, d]) => (
            <li key={t}>
              <b>{t}</b>
              {d}
            </li>
          ))}
        </ul>
      </figure>
    </div>
  );
}

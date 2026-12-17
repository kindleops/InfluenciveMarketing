"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { ACCOUNT, AREAS, CATEGORIES, CHECKS, PHONE, PHOTOS_ADDED, PHOTOS_BEFORE, POST } from "./model";
import { Photo } from "./Photo";
import s from "./profile.module.css";

/*
 * Act one: the Business Profile, managed from Google Search. On the left,
 * the profile as a searcher sees it; on the right, the owner's editor.
 * Each beat is an edit on the right that lands on the left: the categories
 * customers search by, the cities served, photos from the field, an update.
 * Profile strength fills as the fields are done.
 */

export const PROFILE_BEATS = [800, 800, 800, 900];
export const PROFILE_CUES = [null, "gbp-category", "gbp-area", "gbp-photos", "gbp-post"];

function Stars({ n }: { n: number }) {
  return (
    <span className={s.stars} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="12" height="12" viewBox="0 0 12 12">
          <path d="M6 .8l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 9 2.7 10.8l.8-3.7L.7 4.6l3.7-.4z" fill={i < Math.round(n) ? "#fbbc04" : "#dadce0"} />
        </svg>
      ))}
    </span>
  );
}

export function ProfileAct({ beat }: Stage) {
  const cats = beat >= 1 ? CATEGORIES : [];
  const areas = beat >= 2 ? AREAS : [];
  const photos = beat >= 3 ? [...PHOTOS_ADDED, ...PHOTOS_BEFORE] : PHOTOS_BEFORE;
  const done = CHECKS.filter((c) => beat >= c.from).length;
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="google" size={22} />
        <span className={s.query}>
          tervale plumbing &amp; air
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="#4285f4" strokeWidth="2" />
            <path d="M15 15l5 5" stroke="#4285f4" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      </header>
      <div className={s.body}>
        <section className={s.public} aria-label="The profile in Search">
          <div className={s.merchant}>
            <span>Your business on Google</span>
            <span className={s.chips} aria-hidden="true">
              <span>Edit profile</span>
              <span>Read reviews</span>
              <span>Performance</span>
              <span data-cue="gbp-post">Add update</span>
            </span>
          </div>
          <div className={s.photos} data-count={photos.length}>
            {photos.map((p, i) => (
              <span key={p} className={s.photo} data-new={beat >= 3 && i < PHOTOS_ADDED.length ? "" : undefined}>
                <Photo kind={p} />
              </span>
            ))}
          </div>
          <h3 className={s.name}>{ACCOUNT.name}</h3>
          <p className={s.rating}>
            <b>4.8</b> <Stars n={4.8} /> <span>297 Google reviews</span>
          </p>
          <p className={s.category}>
            Plumber
            {cats.map((c) => (
              <span key={c} className={s.added}>
                {" "}
                · {c.replace(" service", "")}
              </span>
            ))}
          </p>
          <dl className={s.info}>
            <div>
              <dt>Service area</dt>
              <dd>
                Phoenix
                {areas.length > 0 && <span className={s.added}>, {areas.join(", ")}</span>}
              </dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>
                <b className={s.open}>Open 24 hours</b>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{PHONE}</dd>
            </div>
          </dl>
          <div className={s.update} data-on={beat >= 4 ? "" : undefined}>
            <span className={s.updateWhen}>Update · Just now</span>
            <b>{POST.title}</b>
            <span>{POST.body}</span>
          </div>
        </section>

        <section className={s.editor} aria-label="Edit profile">
          <div className={s.editorHead}>
            <b>Edit profile</b>
            <span className={s.tabs} aria-hidden="true">
              <span data-on="">About</span>
              <span>Contact</span>
              <span>Location</span>
              <span>Hours</span>
            </span>
          </div>
          <div className={s.group}>
            <span className={s.label}>Business category</span>
            <span className={s.fieldRow}>
              <span className={s.primary}>Plumber</span>
              <span className={s.hint}>Primary</span>
            </span>
            <span className={s.chipRow}>
              {cats.map((c) => (
                <span key={c} className={s.chip} data-new="">
                  {c}
                </span>
              ))}
              <span className={s.addChip} data-cue="gbp-category">
                + Add another category
              </span>
            </span>
          </div>
          <div className={s.group}>
            <span className={s.label}>Service area</span>
            <span className={s.chipRow}>
              <span className={s.chip}>Phoenix, AZ</span>
              {areas.map((a) => (
                <span key={a} className={s.chip} data-new="">
                  {a}, AZ
                </span>
              ))}
              <span className={s.addChip} data-cue="gbp-area">
                + Add area
              </span>
            </span>
          </div>
          <div className={s.group}>
            <span className={s.label}>Photos</span>
            <span className={s.fieldRow}>
              <span>{photos.length} photos</span>
              <span className={s.addChip} data-cue="gbp-photos">
                + Add photos
              </span>
            </span>
          </div>
          <div className={s.strength}>
            <span className={s.strengthHead}>
              <b>Profile strength</b>
              <span>{done === CHECKS.length ? "Complete" : `${done} of ${CHECKS.length} done`}</span>
            </span>
            <span className={s.meter}>
              <span style={{ transform: `scaleX(${done / CHECKS.length})` }} />
            </span>
            <ul className={s.checks} role="list">
              {CHECKS.map((c) => (
                <li key={c.label} data-done={beat >= c.from ? "" : undefined}>
                  <span aria-hidden="true">{beat >= c.from ? "✓" : ""}</span>
                  {c.label}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}

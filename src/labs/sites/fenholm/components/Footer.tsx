/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The footer is a drawing title block: practice, contact, sections, sheet
 * and revision, and the fictional notice in its own cell. */

import Link from "next/link";
import { PRACTICE } from "../content";
import { to } from "../paths";
import { NAV } from "../nav";
import { Mark, Wordmark } from "./Wordmark";
import s from "../site.module.css";

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.titleBlock}>
        <div className={`${s.tbCell} ${s.tbBrand}`}>
          <Mark size={40} />
          <div>
            <Wordmark height={13} />
            <p className={s.tbSmall}>{PRACTICE.descriptor}</p>
          </div>
        </div>
        <div className={s.tbCell}>
          <p className={s.tbLabel}>Drawn to be built</p>
          <p>Houses, rooms for learning and the careful reuse of old buildings.</p>
        </div>
        <div className={s.tbCell}>
          <p className={s.tbLabel}>Sections</p>
          <ul className={s.tbList}>
            <li>
              <Link href={to("/")}>Home</Link>
            </li>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={to(n.href)}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.tbCell}>
          <p className={s.tbLabel}>Write to the studio</p>
          <p>
            <a href={`mailto:${PRACTICE.email}`}>{PRACTICE.email}</a>
          </p>
          <p className={s.tbSmall}>A reserved example address: it reaches no one.</p>
        </div>
        <div className={`${s.tbCell} ${s.tbNotice}`}>
          <p className={s.tbLabel}>Note 1</p>
          <p>{PRACTICE.noticeLong}</p>
        </div>
        <div className={`${s.tbCell} ${s.tbMeta}`}>
          <dl>
            <div>
              <dt>Sheet</dt>
              <dd>Website</dd>
            </div>
            <div>
              <dt>Rev</dt>
              <dd>A</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>Example</dd>
            </div>
          </dl>
        </div>
      </div>
    </footer>
  );
}

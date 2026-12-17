import type { CSSProperties, HTMLAttributes } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Logo } from "../../screen-kit/Logo";
import s from "./engage.module.css";

/*
 * Workflow & AI automation for a firm: the engagement board. When a signed
 * letter comes back, the card moves to Signed and the setup runs on its
 * own: a model reads the letter for the scope and the fee so nobody
 * retypes them, then a portal folder with the year's request list, the
 * first invoice and a kickoff on the partner's calendar. Clients are named
 * by their work, not by number. Wexcombe is fictional.
 */

type Card = { who: string; work: string; by: string };
const PROPOSED: Card[] = [
  { who: "Nonprofit · Madison", work: "Audit, fiscal 2026", by: "GB" },
  { who: "Dental group · Edina", work: "Tax planning", by: "SK" },
];
const SIGNED: Card[] = [{ who: "Family trust · Wayzata", work: "Trust returns", by: "SK" }];
const ACTIVE: Card[] = [
  { who: "Distributor · St. Cloud", work: "Fractional CFO", by: "TA" },
  { who: "Brewery · St. Paul", work: "Sales tax review", by: "TA" },
  { who: "Clinic group · Rochester", work: "Audit, fiscal 2026", by: "GB" },
];
const SHOP: Card = { who: "Machine shop · Anoka", work: "R&D credit study", by: "MC" };

function Tile({ c, className, style, ...rest }: { c: Card; className?: string; style?: CSSProperties } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`${s.card} ${className ?? ""}`} style={style} {...rest}>
      <b>{c.who}</b>
      <span className={s.cardFoot}>
        <span>{c.work}</span>
        <span className={s.by}>{c.by}</span>
      </span>
    </div>
  );
}

export function Engage() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>New engagements</span>
        <span className={k.soft}>Advisory and tax · March</span>
      </div>
      <div className={s.body}>
        <div className={s.board}>
          <div className={s.col}>
            <p className={s.colHead}>Proposal sent · 3</p>
            {PROPOSED.map((c) => (
              <Tile key={c.who} c={c} />
            ))}
            <Tile c={SHOP} className={`${s.moving} ${m.out}`} style={at(950, 200)} {...cue(700)} />
          </div>
          <div className={s.col}>
            <p className={s.colHead}>Signed</p>
            <Tile c={SHOP} className={`${s.landed} ${m.drop}`} style={at(1050, 420)} />
            {SIGNED.map((c) => (
              <Tile key={c.who} c={c} />
            ))}
          </div>
          <div className={s.col}>
            <p className={s.colHead}>In progress · 3</p>
            {ACTIVE.map((c) => (
              <Tile key={c.who} c={c} />
            ))}
          </div>
        </div>

        <div className={s.run}>
          <p className={s.runHead}>On signing · Machine shop, Anoka</p>
          <dl className={`${s.read} ${m.rise}`} style={at(1350)}>
            <div>
              <dt>Scope</dt>
              <dd>Federal and Minnesota research credit, 2024 to 2026</dd>
            </div>
            <div>
              <dt>Fee</dt>
              <dd>$14,500, billed in two parts</dd>
            </div>
            <div>
              <dt>Partner</dt>
              <dd>Mira Castell</dd>
            </div>
          </dl>
          <p className={`${s.step} ${m.rise}`} style={at(1650)}>
            <span className={s.dot} aria-hidden="true" />
            Portal folder and a 14-item request list created
          </p>
          <p className={`${s.step} ${m.rise}`} style={at(1850)}>
            <Logo slug="quickbooks" size={14} color="#2c7a3f" />
            First invoice drafted for review · $7,250
          </p>
          <p className={`${s.step} ${m.rise}`} style={at(2050)}>
            <Logo slug="googlecalendar" size={14} color="#2f62c8" />
            Kickoff held · Thu, Mar 18, 9:00 am
          </p>
        </div>
      </div>
    </div>
  );
}

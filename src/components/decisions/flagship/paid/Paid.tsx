import type { CSSProperties } from "react";
import env from "../../material/environments.module.css";
import { ACCOUNTS } from "./accounts";
import { FACES } from "./fonts";
import { Season } from "./Season";
import s from "./paid.module.css";

/*
 * Paid media's flagship: twelve weeks of one fictional account's money. Every
 * ad stands as wide as its share of the budget, and the season runs down
 * beneath it. The house ran the first eight weeks and says what it decided
 * each Monday; the last four are the visitor's, worked out by one honest
 * model (./model.ts) with the limits the trade really has.
 *
 * On /services/paid-media and each of its industry pages. Pages without an
 * account in ./accounts render nothing.
 */
type Props = {
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Paid({ industry, identity }: Props) {
  const a = ACCOUNTS[industry];
  if (!a) return null;
  const who = { mark: identity?.mark ?? a.mark, name: identity?.name ?? a.name, color: identity?.color ?? a.color };
  return (
    <section id="season" className={`${env.daybreak} ${s.root}`} style={{ ...FACES, "--brand": a.color } as CSSProperties} data-voice={a.voice} aria-labelledby="season-title">
      <Season
        a={a}
        who={who}
        intro={
          <header className={s.intro}>
            <h2 id="season-title" className={s.h2}>
              Run the season. <em>The last four weeks are yours.</em>
            </h2>
            <p className={s.lead}>{a.lead}</p>
          </header>
        }
      />
    </section>
  );
}

import type { CSSProperties } from "react";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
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
  // Under the film the words stand in daylight; on an industry page the ground around them is the night's.
  const day = industry === "service";
  return (
    <section id="season" className={s.root} style={{ ...FACES, "--brand": a.color } as CSSProperties} data-voice={a.voice} aria-labelledby="season-title">
      <Room as="header" ground={day ? "porcelain" : "void"} tight>
        <div className={`${o.wrap} ${s.intro}`}>
          <h2 id="season-title" className={o.headline}>
            Run the season
            <span className="sr-only">. The last four weeks are yours.</span>
          </h2>
          <p className={day ? o.lede : o.body}>{a.lead}</p>
        </div>
      </Room>
      <Season a={a} who={who} />
    </section>
  );
}

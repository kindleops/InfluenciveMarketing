import Link from "next/link";
import type { ReactNode } from "react";
import { getWork, workName, type WorkItem } from "@/content/work";
import { quietSerif } from "../cases/fonts";
import { Capture, cutsOf, cx } from "../cases/parts";
import { Room } from "../Optic";
import o from "../optic.module.css";
import s from "./products.module.css";

/*
 * The company's own products, each from both of its sides: what a person
 * sees, and what stands behind it. Every picture is a capture of the real
 * software at about the size it has on a screen; names, kinds and status
 * come from the entries of content/work.
 */

type Side = { line: string; className?: string; picture: (cut: ReturnType<typeof plain>) => ReactNode };

/** Captures of one entry. The scene is a link, so none of them opens on its own. */
const plain =
  (item: WorkItem) =>
  (...at: Parameters<ReturnType<typeof cutsOf>>) => ({ ...cutsOf(item)(...at), look: false });

const portal = (name: string, w: number, h: number, at: readonly [number, number, number, number]) => ({ src: `/work/this-website/${name}.webp`, alt: "", w, h, at });

const SIDES: Record<string, Side> = {
  signpro: {
    line: "The signer reads, types a name and signs. The record keeps who did what, and when.",
    picture: (cut) => (
      <div className={s.desk}>
        <Capture
          wide={cut("signpro-execution-room-desktop", [560, 110, 1040, 740])}
          hand={cut("signpro-execution-room-desktop", [1184, 584, 392, 266])}
          alt="The signing room of SignPro: the contract, and beside it the signature Alex Duarte, typed and ready for review."
        />
        <Capture wide={cut("signpro-audit-trail-desktop", [1150, 438, 450, 562])} hand={cut("signpro-audit-trail-desktop", [1158, 440, 428, 250])} alt="The activity of an executed agreement: created, uploaded, read and structured, prepared and signed, each with a name and a time." />
      </div>
    ),
  },
  reivesti: {
    line: "A renter sees the house. It is drawn from recorded dimensions, like the plan beside it.",
    picture: (cut) => (
      <>
        <Capture className={s.house} wide={cut("reivesti-rentals-listing-mobile", [0, 441, 1170, 780])} alt="The front of an apartment building in Reivesti, drawn from its recorded dimensions." />
        <Capture className={s.plan} wide={cut("reivesti-rentals-listing-desktop", [1096, 172, 484, 324])} alt="The schematic plan of the same home: living room, bedroom, kitchen and bath." />
      </>
    ),
  },
  biluxr: {
    className: quietSerif.variable,
    line: "A member asks on a phone. A person at a desk answers with two tables.",
    picture: (cut) => (
      <>
        <Capture
          className={s.office}
          wide={cut("biluxr-command-request-ai-desktop", [250, 104, 1096, 700])}
          hand={cut("biluxr-command-request-ai-desktop", [282, 432, 560, 272])}
          alt="The same request at the concierge’s desk: the brief, two options and who looks after it."
        />
        <Capture className={s.phone} wide={cut("biluxr-member-request-mobile", [0, 270, 1170, 1400])} hand={cut("biluxr-member-request-mobile", [0, 425, 1170, 880])} alt="A member’s request in Biluxr: dinner for six, guests from Zurich, with the options ready." />
      </>
    ),
  },
  agntei: {
    line: "Eight AI agents, each with a seat and a task, and a plan that waits where a person has to approve.",
    picture: (cut) => (
      <>
        <Capture
          className={s.floor}
          wide={cut("agntei-world-desktop", [92, 176, 1508, 640])}
          hand={cut("agntei-world-desktop", [620, 200, 520, 500])}
          alt="The workforce in AGNTEI: eight agents by name and role, with what each of them is doing."
        />
        <Capture className={s.mission} wide={cut("agntei-mission-cockpit-mobile", [0, 925, 1170, 870])} hand={cut("agntei-mission-cockpit-mobile", [30, 1100, 1110, 650])} alt="A mission in AGNTEI: its plan of tasks, and none of them approved yet." />
      </>
    ),
  },
  "this-website": {
    line: "You are looking at one side of it. This is the other: the portal where a client reads what is waiting and approves it.",
    picture: () => (
      <Capture
        className={s.portal}
        wide={portal("portal-approvals-desktop", 2880, 1800, [560, 130, 2320, 1420])}
        hand={portal("portal-approvals-mobile", 1170, 1992, [0, 196, 1170, 1400])}
        alt="The client portal on demo data: a list of decisions, and one of them open with the reason it matters and a button to approve it."
      />
    ),
  },
};

/** What the entry is and where it stands, as its own page says it. */
const STANDS: Record<string, string> = {
  signpro: "Own product, in development, before launch",
  reivesti: "Own product, in development",
  biluxr: "Own product, in development, before launch",
  agntei: "Own product, in development, used internally",
  "this-website": "Internal build, made for our own use",
};

export function Products() {
  const items = Object.keys(SIDES)
    .map(getWork)
    .filter((w): w is WorkItem => !!w);
  return (
    <section aria-labelledby="products-title">
      <Room as="div" className={s.head}>
        <div className={cx(o.wrap, s.headWords)}>
          <h2 id="products-title" className={o.headline}>
            Our own products, from both sides
          </h2>
          <p className={o.lede}>The side people see, and the side that keeps it working. Every screen was captured on synthetic data.</p>
        </div>
      </Room>
      {items.map((item) => {
        const side = SIDES[item.slug];
        const name = workName(item);
        return (
          <article key={item.slug} className={cx(o.room, s.scene, side.className)} data-ground="void" data-bleed="" data-work={item.slug} aria-labelledby={`own-${item.slug}`}>
            <div className={cx(o.wrap, s.words)}>
              <h3 id={`own-${item.slug}`} className={o.display}>
                {name}
              </h3>
              <div>
                <p className={o.lede}>{side.line}</p>
                <p className={cx(o.small, s.stands)}>{STANDS[item.slug]}</p>
                <Link href={`/work/${item.slug}`} className={cx(o.link, s.see)}>
                  {item.kind === "internal" ? "How this website is built" : `See ${name}`}
                </Link>
              </div>
            </div>
            <div className={s.picture}>{side.picture(plain(item))}</div>
          </article>
        );
      })}
    </section>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { getWork, workName, type WorkItem } from "@/content/work";
import { Capture, cutsOf, cx } from "../cases/parts";
import { Room } from "../Optic";
import o from "../optic.module.css";
import s from "./products.module.css";

/*
 * Two of the company's own products, each from both of its sides: what a
 * person sees, and what stands behind it. The others are named, and /work
 * shows them all. Every picture is a capture of the real software at about
 * the size it has on a screen; names come from the entries of content/work.
 */

type Side = { line: string; stands: string; picture: (cut: ReturnType<typeof plain>) => ReactNode };

/** Captures of one entry. The scene is a link, so none of them opens on its own. */
const plain =
  (item: WorkItem) =>
  (...at: Parameters<ReturnType<typeof cutsOf>>) => ({ ...cutsOf(item)(...at), look: false });

const SIDES: Record<string, Side> = {
  signpro: {
    line: "The signer reads, types a name and signs. The record keeps who did what, and when.",
    stands: "In development, before launch",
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
  agntei: {
    line: "Eight AI agents, each with a seat and a task, and a plan that waits where a person has to approve.",
    stands: "In development, used internally",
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
};

/** The rest of what we build for ourselves, named here and shown on /work. */
const OTHERS = ["reivesti", "biluxr", "this-website"];

export function Products() {
  const items = Object.keys(SIDES)
    .map(getWork)
    .filter((w): w is WorkItem => !!w);
  const others = OTHERS.map(getWork).filter((w): w is WorkItem => !!w);
  return (
    <section aria-labelledby="products-title">
      <Room as="div" className={s.head}>
        <div className={o.wrap}>
          <h2 id="products-title" className={o.headline}>
            Two of our own products, from both sides
          </h2>
          <p className={cx(o.lede, s.rest)}>
            We also build{" "}
            {others.map((w, i) => (
              <span key={w.slug}>
                {i > 0 && (i === others.length - 1 ? " and " : ", ")}
                <Link href={`/work/${w.slug}`} className={o.link}>
                  {w.kind === "internal" ? "the system behind this website" : workName(w)}
                </Link>
              </span>
            ))}
            . Every screen here was captured on synthetic data.
          </p>
        </div>
      </Room>
      {items.map((item) => {
        const side = SIDES[item.slug];
        const name = workName(item);
        return (
          <article key={item.slug} className={cx(o.room, s.scene)} data-ground="void" data-bleed="" data-work={item.slug} aria-labelledby={`own-${item.slug}`}>
            <div className={cx(o.wrap, s.words)}>
              <h3 id={`own-${item.slug}`} className={o.display}>
                {name}
              </h3>
              <div>
                <p className={o.lede}>{side.line}</p>
                <p className={cx(o.small, s.stands)}>{side.stands}</p>
                <Link href={`/work/${item.slug}`} className={cx(o.link, s.see)}>
                  See {name}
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

import Link from "next/link";
import type { ReactNode } from "react";
import { workName, type WorkItem } from "@/content/work";
import { quietSerif } from "@/components/optic/cases/fonts";
import { Capture, cutsOf, cx } from "@/components/optic/cases/parts";
import o from "@/components/optic/optic.module.css";
import s from "./rooms.module.css";

/*
 * The work page's scenes: one product across the whole width, each on its own
 * ground and set its own way. SignPro is a photograph, Reivesti its own
 * drawing, AGNTEI one large window, Biluxr two phones, and this website the
 * portal behind it. A concept is shown on the shelf (optic/cases/Shelf.tsx),
 * and any other entry without a scene is set as a line in a list.
 */

type Scene = { line: string; see?: string; ground: "void" | "porcelain"; className?: string; picture: (item: WorkItem) => ReactNode };

/** A capture as the scene's picture: the whole scene is a link, so nothing opens on top of it. */
const cut = (item: WorkItem, ...at: Parameters<ReturnType<typeof cutsOf>>) => ({ ...cutsOf(item)(...at), look: false });

/* In the order they are shown, so that dark and light alternate. */
const SCENES: Record<string, Scene> = {
  signpro: {
    ground: "void",
    line: "Reads a contract, takes it to signature and keeps the dates the contract creates.",
    picture: () => (
      <picture className={s.photo}>
        <source media="(max-width: 43.6875em)" type="image/avif" srcSet="/optic/signpro/dawn-tall.avif" width={1170} height={1150} />
        <source media="(max-width: 43.6875em)" srcSet="/optic/signpro/dawn-tall.webp" width={1170} height={1150} />
        <source type="image/avif" srcSet="/optic/signpro/dawn-wide.avif" />
        <img src="/optic/signpro/dawn-wide.webp" width={2000} height={820} alt="A phone resting on a printed contract at first light. SignPro shows the next date in it: notice of non-renewal, 12 January 2029." fetchPriority="high" decoding="async" />
      </picture>
    ),
  },
  reivesti: {
    ground: "porcelain",
    line: "A rentals marketplace that draws each home from its recorded dimensions, beside a workspace for the people who own them.",
    picture: (item) => (
      <Capture className={s.house} wide={cut(item, "reivesti-rentals-listing-mobile", [0, 441, 1170, 780])} alt="A Reivesti listing with no photographs: the front of the building, drawn from its recorded dimensions." />
    ),
  },
  agntei: {
    ground: "porcelain",
    line: "Puts AI agents in companies and teams, splits a mission into tasks, and stops where a person has to approve.",
    picture: (item) => (
      <Capture
        className={s.window}
        wide={cut(item, "agntei-mission-cockpit-desktop", [84, 62, 1516, 820])}
        hand={cut(item, "agntei-mission-cockpit-mobile", [0, 250, 1170, 1240])}
        alt="A mission in AGNTEI: its plan of three tasks, the agent on each one, and what has happened so far."
      />
    ),
  },
  biluxr: {
    ground: "void",
    className: quietSerif.variable,
    line: "A concierge platform for a private membership: the member asks on a phone, and a person answers from a desk.",
    picture: (item) => (
      <div className={s.phones}>
        <Capture
          wide={cut(item, "biluxr-member-journey-mobile", [0, 90, 1170, 1580])}
          hand={cut(item, "biluxr-member-journey-mobile", [0, 440, 1170, 1160])}
          alt="A member’s journey in Biluxr: the chalet, and the route from Miami to Aspen."
        />
        <Capture className={s.behind} wide={cut(item, "biluxr-member-home-mobile", [0, 90, 1170, 1620])} alt="The member’s home: a greeting, and a box asking what the concierge can arrange." />
      </div>
    ),
  },
  "this-website": {
    ground: "porcelain",
    line: "Behind these pages is the system we run on: every inquiry is saved before anyone is told, and a client reads and approves the work in one portal.",
    see: "How this website is built",
    picture: () => (
      <Capture
        className={s.portal}
        wide={{ src: "/work/this-website/portal-approvals-desktop.webp", alt: "", w: 2880, h: 1800, at: [560, 130, 2320, 1420] }}
        hand={{ src: "/work/this-website/portal-approvals-mobile.webp", alt: "", w: 1170, h: 1992, at: [0, 196, 1170, 1400] }}
        alt="The client portal on demo data: a list of decisions, and one of them open with the reason it matters and a button to approve it."
      />
    ),
  },
};

/** The entries with a scene, in the order the scenes are shown. */
export const staged = (items: WorkItem[]) =>
  Object.keys(SCENES)
    .map((slug) => items.find((w) => w.slug === slug))
    .filter((w): w is WorkItem => !!w);

export function WorkRoom({ item }: { item: WorkItem }) {
  const scene = SCENES[item.slug];
  const name = workName(item);
  return (
    <article className={cx(o.room, s.scene, scene.className)} data-ground={scene.ground} data-bleed="" data-work={item.slug} aria-labelledby={`work-${item.slug}`}>
      <div className={cx(o.wrap, s.words)}>
        <h3 id={`work-${item.slug}`} className={o.display}>
          {name}
        </h3>
        <p className={o.lede}>{scene.line}</p>
        <Link href={`/work/${item.slug}`} className={cx(o.link, s.see)}>
          {scene.see ?? `See ${name}`}
        </Link>
      </div>
      {scene.picture(item)}
    </article>
  );
}

/** Entries told in words: what each is for, and the way in. */
export function WorkLines({ items }: { items: WorkItem[] }) {
  return (
    <ul className={s.lines} role="list">
      {items.map((item) => (
        <li key={item.slug}>
          <h3 className={o.headline}>
            <Link href={`/work/${item.slug}`}>{workName(item)}</Link>
          </h3>
          <p>
            <b>{item.archetype}</b>
            {item.summary}
          </p>
        </li>
      ))}
    </ul>
  );
}

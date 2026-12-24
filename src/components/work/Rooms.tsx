import Link from "next/link";
import o from "@/components/optic/optic.module.css";
import { Arrow } from "@/components/ui/Button";
import { workName, type WorkItem, type WorkShot } from "@/content/work";
import { shotNamed } from "./Shot";
import s from "./rooms.module.css";

/*
 * The work page's rooms: one product to a room, each on its own ground and
 * staged its own way, with a real capture large enough to read and cut by the
 * room's edge. A phone gets the product's own phone screen, not a shrunk
 * desktop. An entry without a stage here is set as a line in a list instead.
 */

type Stage = {
  ground: "porcelain" | "void";
  line: string;
  /** One description that holds for the wide and the phone capture. */
  alt: string;
  /** File names of approved captures; a name that is not among the entry's shots is never shown. */
  wide: string;
  phone: string;
};

/* In the order they are shown, so that light and dark alternate. */
const STAGES: Record<string, Stage> = {
  signpro: {
    ground: "porcelain",
    line: "Reads a contract, has it signed, and keeps the executed record with its deadlines and every event along the way.",
    alt: "SignPro’s signing room: the agreement, a plain summary of what it says, and the button to review and sign it.",
    wide: "signpro-execution-room-desktop",
    phone: "signpro-execution-room-mobile",
  },
  agntei: {
    ground: "void",
    line: "Organizes AI agents into companies and teams, breaks a mission into tasks, and holds anything consequential for a person’s approval.",
    alt: "A mission in AGNTEI: its plan of three tasks, the agent on each one, and what has happened so far.",
    wide: "agntei-mission-cockpit-desktop",
    phone: "agntei-mission-cockpit-mobile",
  },
  reivesti: {
    ground: "porcelain",
    line: "A rentals marketplace that draws each home from its recorded dimensions, beside a workspace for deals, portfolios and rental operations.",
    alt: "A Reivesti listing with no photographs: the front of the building, drawn from its recorded dimensions.",
    wide: "reivesti-rentals-listing-desktop",
    phone: "reivesti-rentals-listing-mobile",
  },
  biluxr: {
    ground: "void",
    line: "A concierge platform for a private membership: the public site, the application, the member’s app and the desk its staff work from.",
    alt: "A member’s journey in Biluxr: the chalet, and the route from Miami to Aspen.",
    wide: "biluxr-member-journey-mobile",
    phone: "biluxr-member-journey-mobile",
  },
};

export const staged = (items: WorkItem[]) =>
  Object.keys(STAGES)
    .map((slug) => items.find((w) => w.slug === slug))
    .filter((w): w is WorkItem => !!w && !!shotNamed(w.shots, STAGES[w.slug].wide) && !!shotNamed(w.shots, STAGES[w.slug].phone));

const set = (x: WorkShot) => `${x.srcSm} ${x.form === "mobile" ? 480 : 800}w, ${x.src} ${x.form === "mobile" ? 1170 : 1600}w`;

function Capture({ item, first }: { item: WorkItem; first: boolean }) {
  const stage = STAGES[item.slug];
  const wide = shotNamed(item.shots, stage.wide)!;
  const phone = shotNamed(item.shots, stage.phone)!;
  const tall = wide.form === "mobile";
  return (
    <picture>
      {!tall && <source media="(max-width: 699px)" srcSet={set(phone)} sizes="88vw" />}
      <img
        src={wide.src}
        srcSet={set(wide)}
        sizes={tall ? "(max-width: 699px) 88vw, 24rem" : "100vw"}
        width={tall ? 1170 : 1600}
        height={tall ? 1992 : 1000}
        alt={stage.alt}
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}

export function WorkRoom({ item, first = false }: { item: WorkItem; first?: boolean }) {
  const stage = STAGES[item.slug];
  const name = workName(item);
  const home = item.slug === "biluxr" ? shotNamed(item.shots, "biluxr-member-home-mobile") : undefined;
  return (
    <article className={`${o.room} ${s.room}`} data-ground={stage.ground} data-work={item.slug} aria-labelledby={`work-${item.slug}`}>
      <div className={`${o.wrap} ${s.inner}`}>
        <div className={s.text}>
          <h3 id={`work-${item.slug}`} className={o.headline}>
            {name}
          </h3>
          <p className={o.lede}>{stage.line}</p>
          {item.duration && <p className={o.small}>{item.duration.replace(" · ", ", ")}</p>}
          <Link href={`/work/${item.slug}`} className={s.open}>
            See {name}
            <Arrow />
          </Link>
        </div>
        <div className={s.stage}>
          <div className={s.frame}>
            <Capture item={item} first={first} />
          </div>
          {home && (
            <div className={`${s.frame} ${s.second}`}>
              <img src={home.src} srcSet={set(home)} sizes="24rem" width={1170} height={1992} alt="The member’s home: a greeting, and a box asking what the concierge can arrange." loading="lazy" decoding="async" />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/** Entries told in words: what each is for, and the way in. */
export function WorkLines({ items }: { items: WorkItem[] }) {
  return (
    <ul className={s.lines} role="list">
      {items.map((item) => (
        <li key={item.slug}>
          <h3 className={o.title}>
            <Link href={`/work/${item.slug}`}>{workName(item)}</Link>
          </h3>
          <div>
            <p className={s.archetype}>{item.archetype}</p>
            <p className={o.body}>{item.summary}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { KIND_LABEL, published, type Entry } from "@/seo/registry";
import { ShowAll } from "./ShowAll";
import { curly, heading } from "./typeset";
import s from "./next.module.css";
import f from "./showall.module.css";

/*
 * What to read next: one piece as a large title with its first sentence (an
 * answer with its answer in a line), and
 * everything else the page points to as an index in two columns.
 */
type Item = Pick<Entry, "kind" | "path" | "title" | "summary"> & { label?: string };

const READS = ["guide", "playbook", "research", "insight", "answer"];
/** Links a phone shows of an index before the rest is asked for. */
const LINKS = 4;
export const firstSentence = (t: string) => t.split(/(?<=[.!?])\s/)[0];

const line = (e: Item) => (e.kind === "answer" && published.answers.find((a) => `/answers/${a.slug}` === e.path)?.inShort) || firstSentence(e.summary);

export function Next({ entries, title = "Read next", rest = "Related", id = "related" }: { entries: Item[]; title?: string; rest?: string; id?: string }) {
  const lead = entries.find((e) => READS.includes(e.kind)) ?? entries[0];
  if (!lead) return null;
  const others = entries.filter((e) => e !== lead);
  return (
    <Room ground="porcelain" id={id} aria-labelledby={`${id}-title`}>
      <div className={o.wrap}>
        <h2 id={`${id}-title`} className={s.label}>
          {title}
        </h2>
        <Link href={lead.path} className={s.lead}>
          <span className={o.display}>{heading(lead.title)}</span>
          <span className={s.first}>{curly(line(lead))}</span>
        </Link>
        {others.length > 0 && <Index title={rest} entries={others} />}
      </div>
    </Room>
  );
}

/** Links by title, in two columns, each with a word for what it is. */
export function Index({ title, entries, large }: { title: string; entries: Item[]; /** A room of its own: its title is the heading. */ large?: boolean }) {
  const long = entries.length > LINKS + 2;
  return (
    <nav className={long ? `${s.index} ${f.long}` : s.index} aria-label={title} data-large={large ? "" : undefined}>
      {large ? <h2 className={o.headline}>{title}</h2> : <h3 className={s.label}>{title}</h3>}
      <ul role="list">
        {entries.map((e, i) => (
          <li key={e.path} className={long && i >= LINKS ? f.rest : undefined}>
            <Link href={e.path}>
              <span>{heading(e.title)}</span>
              <small>{e.label ?? KIND_LABEL[e.kind]}</small>
            </Link>
          </li>
        ))}
      </ul>
      {long && <ShowAll label={`Show all ${entries.length}`} name={title} />}
    </nav>
  );
}

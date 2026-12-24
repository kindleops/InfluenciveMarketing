import Link from "next/link";
import type { ReactNode } from "react";
import { Onward, Questions as Asked, Room, type Ground, type LinkGroup } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqLd } from "@/seo/jsonld";
import { keepWhole } from "./Hero";
import s from "./lower.module.css";

/*
 * The decision pages under their film: plain rooms of words on the grounds
 * of the optical system. Everything is open and in the HTML; nothing is
 * behind a tab, and nothing waits for a scroll. Only the checklist
 * (./Checklist.tsx) and the paid search model need script.
 */

/**
 * A room: its heading, then what it says. `beside` keeps the heading in a
 * column of its own while the text goes by. A title in two parts belongs to
 * two lists (Lists): at a desk it is one sentence that runs over both, each
 * part standing on its own list.
 */
export function Block({ id, title, lead, ground, beside, children }: { id: string; title: ReactNode | [string, string]; lead?: string; ground: Ground; beside?: boolean; children: ReactNode }) {
  const over = isPair(title);
  return (
    <Room id={id} ground={ground} aria-labelledby={`${id}-title`}>
      <div className={`${o.wrap} ${s.block}`} data-beside={beside ? "" : undefined} data-over={over ? "" : undefined}>
        <header className={s.head}>
          <h2 id={`${id}-title`} className={o.headline}>
            {over ? (
              <>
                <span>{title[0]}</span> <span>{title[1]}</span>
              </>
            ) : (
              title
            )}
          </h2>
          {lead && <p className={o.lede}>{lead}</p>}
        </header>
        <div className={s.body}>{children}</div>
      </div>
    </Room>
  );
}

const isPair = (t: ReactNode | [string, string]): t is [string, string] => Array.isArray(t) && t.length === 2 && t.every((x) => typeof x === "string");

/** A heading from the content, without the full stop it was written with. */
export const unstopped = (t: string) => t.replace(/\.(?=['’]?$)/, "");

/** The first sentence of a passage. */
function firstSentence(t: string) {
  const m = t.match(/^.+?[.!?](?=\s|$)/);
  return (m ? m[0] : t).trim();
}

/** A passage: its first sentence set apart, then the reasoning. */
export function Passage({ text }: { text: string[] }) {
  const first = firstSentence(text[0]);
  const rest = [text[0].slice(first.length).trim(), ...text.slice(1)].filter(Boolean);
  return (
    <div className={s.passage}>
      <p className={first.length > 90 ? s.opens : o.title}>{first}</p>
      <div>
        {rest.map((p) => (
          <p key={p.slice(0, 40)} className={o.body}>
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}

export type List = { title: string; items: (string | { title: string; detail: string })[] };

/** Two lists that belong together, both open: side by side at a desk, one after the other in a hand. */
export function Lists({ lists }: { lists: [List, List] }) {
  return (
    <div className={s.lists}>
      {lists.map((l) => (
        <div key={l.title}>
          <h3 className={o.title}>{l.title}</h3>
          <Rows items={l.items} />
        </div>
      ))}
    </div>
  );
}

/** A list in rows: a line each, or a name and its explanation. */
export function Rows({ items }: { items: List["items"] }) {
  return (
    <ul className={s.rows} role="list">
      {items.map((it) =>
        typeof it === "string" ? (
          <li key={it}>{it}</li>
        ) : (
          <li key={it.title}>
            <h4 className={o.sub}>{it.title}</h4>
            <p className={o.body}>{it.detail}</p>
          </li>
        ),
      )}
    </ul>
  );
}

/** A plan in order: every step open, on one line down the page. */
export function Steps({ steps }: { steps: { title: string; detail: string }[] }) {
  return (
    <ol className={s.steps} role="list">
      {steps.map((st) => (
        <li key={st.title}>
          <h3 className={o.title}>{st.title}</h3>
          <p className={o.body}>{st.detail}</p>
        </li>
      ))}
    </ol>
  );
}

/**
 * A table of words: a row's name, then its two sides. In a hand the sides
 * stay beside each other under the row's name, or, where the text is long
 * (`stack`), follow each other with their column named.
 */
export function Table({ columns, rows, stack }: { columns: { name: string; text?: string }[]; rows: { name: string; cells: string[] }[]; stack?: boolean }) {
  return (
    <table className={s.table} data-stack={stack ? "" : undefined} role="table">
      <thead role="rowgroup">
        <tr role="row">
          <td role="cell" />
          {columns.map((c) => (
            <th key={c.name} scope="col" role="columnheader">
              {c.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {columns[0].text && (
          <tr role="row" data-summary="">
            <td role="cell" />
            {columns.map((c) => (
              <td key={c.name} role="cell">
                {c.text}
              </td>
            ))}
          </tr>
        )}
        {rows.map((r) => (
          <tr key={r.name} role="row">
            <th scope="row" role="rowheader">
              {r.name}
            </th>
            {r.cells.map((c, i) => (
              <td key={columns[i].name} role="cell">
                {stack && <span className={s.col}>{columns[i].name}</span>}
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Pages to choose from: a name and what it covers, the whole row a link. */
export function Index({ items }: { items: { href: string; title: string; text: string }[] }) {
  return (
    <ul className={s.index} role="list">
      {items.map((it) => (
        <li key={it.href}>
          <Link href={it.href}>
            <span className={o.title}>{keepWhole(it.title)}</span>
            <span className={o.body}>{it.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The page's questions, with their FAQPage markup, and every page it leads on to. */
export function Asks({ ground, faqs, groups }: { ground: Ground; faqs: { q: string; a: string }[]; groups: LinkGroup[] }) {
  // Each page is listed once: a group leaves out what an earlier one already has.
  const onward = groups.map((g, i) => {
    const earlier = new Set(groups.slice(0, i).flatMap((x) => x.links.map((l) => l.href)));
    return { ...g, links: g.links.filter((l) => !earlier.has(l.href)) };
  });
  return (
    <>
      <JsonLd data={faqLd(faqs)} />
      <Room id="faq" ground={ground} aria-labelledby="faq-title">
        <Asked faqs={faqs} />
      </Room>
      <Room id="more" ground={ground} tight className={s.more} aria-labelledby="more-title">
        <Onward groups={onward} />
      </Room>
    </>
  );
}

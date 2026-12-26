import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Onward, Questions as Asked, Room, type Ground, type LinkGroup } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqLd } from "@/seo/jsonld";
import s from "./lower.module.css";
import { Tuck } from "./Tuck";
import { keepWhole } from "./words";

/*
 * The decision pages under their film: plain rooms of words on the grounds
 * of the optical system. Everything is open and in the HTML; nothing is
 * behind a tab, and nothing waits for a scroll. Only the checklist
 * (./Checklist.tsx) and the paid search model need script.
 */

/** A room: its heading, then what it says. `beside` keeps the heading in a column of its own while the text goes by. */
export function Block({ id, title, lead, ground, beside, children }: { id: string; title: ReactNode; lead?: string; ground: Ground; beside?: boolean; children: ReactNode }) {
  return (
    <Room id={id} ground={ground} aria-labelledby={`${id}-title`}>
      <div className={`${o.wrap} ${s.block}`} data-beside={beside ? "" : undefined}>
        <header className={s.head}>
          <h2 id={`${id}-title`} className={o.headline}>
            {title}
          </h2>
          {lead && <p className={o.lede}>{keepWhole(lead)}</p>}
        </header>
        <div className={s.body}>{children}</div>
      </div>
    </Room>
  );
}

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
      <p className={first.length > 90 ? s.opens : o.title}>{first.length > 90 ? first : unstopped(first)}</p>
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

type Plain = { title: string; items: string[] };
export type List = { title: string; items: (string | { title: string; detail: string })[] };

/** Two lists that belong together, both open and each under its own name: side by side at a desk, one after the other in a hand. */
export function Lists({ lists }: { lists: [Plain, Plain] }) {
  return (
    <div className={s.lists}>
      {lists.map((l) => (
        <div key={l.title}>
          <h3 className={o.title}>{keepWhole(l.title)}</h3>
          <Rows items={l.items} />
        </div>
      ))}
    </div>
  );
}

/**
 * Two lists of unequal weight: the main one, its names in large type, and
 * beside it a smaller one. Each has a heading of its own, so the room needs
 * none over them. In a hand the smaller waits behind its heading, and so
 * does the main one where it only counts things off (`brief`). Two brief
 * lists are one ledger: their headings are of one size, and their rows
 * stand on the same lines across the page.
 */
export function Pair({ id, ground, main, side, turn, brief }: { id: string; ground: Ground; main: List; side: List; /** The smaller list stands to the left. */ turn?: boolean; brief?: boolean }) {
  const rows = <Rows items={main.items} large />;
  return (
    <Room id={id} ground={ground} aria-labelledby={`${id}-main-title`}>
      <div
        className={`${o.wrap} ${s.pair}`}
        data-turn={turn ? "" : undefined}
        data-ledger={brief ? "" : undefined}
        style={brief ? ({ "--rows": Math.max(main.items.length, side.items.length) } as CSSProperties) : undefined}
      >
        {brief ? (
          <Tuck id={`${id}-main`} title={main.title} level="h2" className={o.headline}>
            {rows}
          </Tuck>
        ) : (
          <div>
            <h2 id={`${id}-main-title`} className={o.headline}>
              {main.title}
            </h2>
            {rows}
          </div>
        )}
        <div className={s.second}>
          <Tuck id={`${id}-side`} title={side.title} level="h2" className={brief ? o.headline : o.title}>
            <Rows items={side.items} />
          </Tuck>
        </div>
      </div>
    </Room>
  );
}

/** A statement in the page's largest text, under the quiet line that asks for it, and the reasoning that follows. */
export function Statement({ id, ask, text, children }: { id: string; ask: string; text: string; children?: ReactNode }) {
  const first = firstSentence(text);
  const rest = text.slice(first.length).trim();
  return (
    <div className={s.statement}>
      <h2 id={`${id}-title`} className={o.lede}>
        {ask}
      </h2>
      <p className={o.headline} data-long={first.length > 110 ? "" : undefined}>
        {unstopped(first)}
      </p>
      <div>
        {rest && <p className={o.lede}>{keepWhole(rest)}</p>}
        {children}
      </div>
    </div>
  );
}

/** A list in rows: a line each, or a name and its explanation. */
export function Rows({ items, large }: { items: List["items"]; large?: boolean }) {
  return (
    <ul className={s.rows} data-large={large ? "" : undefined} role="list">
      {items.map((it) =>
        typeof it === "string" ? (
          <li key={it}>
            <span>{keepWhole(it)}</span>
          </li>
        ) : (
          <li key={it.title}>
            <h3 className={large ? o.title : o.sub}>{keepWhole(it.title)}</h3>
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
          <h3 className={o.title}>{keepWhole(st.title)}</h3>
          <p className={o.body}>{st.detail}</p>
        </li>
      ))}
    </ol>
  );
}

/**
 * A table of words: a row's name, then its two sides. In a hand the sides
 * stay beside each other under the row's name, or, where the text is long
 * (`stack`), follow each other. There every cell names its column, because
 * the names at the head are out of sight after a row or two.
 */
export function Table({ columns, rows, stack }: { columns: { name: string; /** The name in a hand, where it stands in every row. */ short?: string; text?: string }[]; rows: { name: string; cells: string[] }[]; stack?: boolean }) {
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
                <span className={s.col}>{c.short ?? c.name}</span>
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
                <span className={s.col}>{columns[i].short ?? columns[i].name}</span>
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

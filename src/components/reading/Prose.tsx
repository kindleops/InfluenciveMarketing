import c from "@/components/optic/controls.module.css";
import o from "@/components/optic/optic.module.css";
import type { ArticleBlock } from "@/content/library/types";
import { Figure } from "./Figures";
import { ShowAll } from "./ShowAll";
import { curly, heading } from "./typeset";
import s from "./reading.module.css";
import f from "./showall.module.css";

export { curly } from "./typeset";

/*
 * The text of a reading page, block by block. Every block is a child of one
 * grid (reading.module.css, .sheet): text keeps to the reading column, steps
 * and the pull sentence run on to the right edge, and tables and figures
 * take the whole page.
 */

export const headingId = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const fmtDate = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

/** Rows a phone shows of a table before the rest is asked for. */
const ROWS = 2;

/** Ruled across the page, the first column as each row's name. On a phone every row is a record of its own, and a long table shows its first two. */
export function Table({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  const long = rows.length > ROWS + 1;
  return (
    <div className={long ? `${s.tableRoom} ${f.long}` : s.tableRoom} data-wide="">
      <table className={s.table} data-columns={columns.length}>
        <caption>{curly(caption)}</caption>
        <thead>
          <tr>
            {columns.map((x) => (
              <th key={x} scope="col">
                {curly(x)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={long && i >= ROWS ? f.rest : undefined}>
              {r.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {curly(cell)}
                  </th>
                ) : (
                  <td key={j} data-label={curly(columns[j])}>
                    {curly(cell)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {long && <ShowAll label={`Show all ${rows.length}`} name={curly(caption)} />}
    </div>
  );
}

function Block({ b }: { b: ArticleBlock }) {
  switch (b.type) {
    case "p":
      return <p>{curly(b.text)}</p>;
    case "h2":
      return (
        <h2 id={headingId(b.text)} className={s.h2}>
          {heading(b.text)}
        </h2>
      );
    case "h3":
      return <h3 className={o.title}>{heading(b.text)}</h3>;
    case "list":
      return (
        <ul>
          {b.items.map((x) => (
            <li key={x}>{curly(x)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className={s.order}>
          {b.items.map((x) => (
            <li key={x}>{curly(x)}</li>
          ))}
        </ol>
      );
    case "quote":
    case "pullquote":
      return (
        <blockquote className={s.pull}>
          <p>{curly(b.text)}</p>
        </blockquote>
      );
    case "callout":
      return (
        <div className={s.callout} role="note">
          <strong>{curly(b.title)}</strong>
          <p>{curly(b.text)}</p>
        </div>
      );
    case "checklist":
      return (
        <ul className={`${c.choices} ${s.checks}`} role="list">
          {b.items.map((x) => (
            <li key={x}>
              <label className={c.choice}>
                <input type="checkbox" />
                <span>{curly(x)}</span>
              </label>
            </li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className={s.steps} role="list">
          {b.items.map((x) => (
            <li key={x.title}>
              <strong>{curly(x.title)}</strong>
              <span>{curly(x.detail)}</span>
            </li>
          ))}
        </ol>
      );
    case "table":
      return <Table caption={b.caption} columns={b.columns} rows={b.rows} />;
    case "figure":
      return <Figure title={b.title} caption={b.caption} figure={b.figure} />;
  }
}

export function Prose({ blocks }: { blocks: ArticleBlock[] }) {
  return blocks.map((b, i) => <Block key={i} b={b} />);
}

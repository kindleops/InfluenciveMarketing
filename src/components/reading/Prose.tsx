import type { ArticleBlock } from "@/content/library/types";
import { Figure } from "./Figures";
import s from "./reading.module.css";

/* The text of a reading page, block by block, on the paper sheet. */

export const headingId = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const fmtDate = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

/** Typographer's quotes in running text: ' and " become ‘ ’ and “ ”. */
export const curly = (t: string) =>
  t
    .replace(/(^|[\s(\[—–-])"/g, "$1\u201c")
    .replace(/"/g, "\u201d")
    .replace(/(^|[\s(\[—–-])'/g, "$1\u2018")
    .replace(/'/g, "\u2019");

/** Titles never break at a hyphen ("High-/Ticket"). */
export const keepHyphens = (t: string) => t.replace(/(\w)-(\w)/g, "$1\u2011$2");

const Tick = () => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M2.5 6.2 5 8.5l4.5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Table({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  return (
    <div className={s.tableWrap} tabIndex={0} role="region" aria-label={caption}>
      <table className={s.table}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={j} data-label={columns[j]}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Block({ b, fig }: { b: ArticleBlock; fig: number }) {
  switch (b.type) {
    case "p":
      return <p>{curly(b.text)}</p>;
    case "h2":
      return <h2 id={headingId(b.text)}>{curly(b.text)}</h2>;
    case "h3":
      return <h3>{curly(b.text)}</h3>;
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
        <ol>
          {b.items.map((x) => (
            <li key={x}>{curly(x)}</li>
          ))}
        </ol>
      );
    case "quote":
      return <blockquote>{curly(b.text)}</blockquote>;
    case "pullquote":
      return (
        <figure className={s.pull}>
          <blockquote>{curly(b.text)}</blockquote>
        </figure>
      );
    case "callout":
      return (
        <div className={s.callout} role="note">
          <strong>{curly(b.title)}</strong>
          {curly(b.text)}
        </div>
      );
    case "checklist":
      return (
        <ul className={s.check}>
          {b.items.map((x) => (
            <li key={x}>
              <span className={s.box}>
                <Tick />
              </span>
              {curly(x)}
            </li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className={s.steps}>
          {b.items.map((x) => (
            <li key={x.title}>
              <span>
                <strong>{curly(x.title)}</strong>
                {curly(x.detail)}
              </span>
            </li>
          ))}
        </ol>
      );
    case "table":
      return <Table caption={b.caption} columns={b.columns} rows={b.rows} />;
    case "figure":
      return <Figure n={fig} title={b.title} caption={b.caption} figure={b.figure} />;
  }
}

export function Prose({ blocks }: { blocks: ArticleBlock[] }) {
  let fig = 0;
  return (
    <div className={s.prose}>
      {blocks.map((b, i) => {
        if (b.type === "figure") fig++;
        return <Block key={i} b={b} fig={fig} />;
      })}
    </div>
  );
}

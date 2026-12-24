import type { ReactNode } from "react";
import type { ArticleBlock } from "@/content/library/types";
import { Figure } from "./Figures";
import { curly, heading } from "./typeset";
import s from "./reading.module.css";

export { curly } from "./typeset";

/* The text of a reading page, block by block, on the paper sheet. */

export const headingId = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const fmtDate = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

export function Table({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  return (
    <div className={s.tableWrap} tabIndex={0} role="region" aria-label={curly(caption)}>
      <table className={s.table}>
        <caption className="sr-only">{curly(caption)}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {curly(c)}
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
    </div>
  );
}

function Block({ b, fig }: { b: ArticleBlock; fig: number }) {
  switch (b.type) {
    case "p":
      return <p>{curly(b.text)}</p>;
    case "h2":
      return <h2 id={headingId(b.text)}>{heading(b.text)}</h2>;
    case "h3":
      return <h3>{heading(b.text)}</h3>;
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
              <label>
                <input type="checkbox" className={s.box} />
                {curly(x)}
              </label>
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

/* What a margin note can hang from: text, a list, a table or a figure. */
const holds = (b: ArticleBlock) => b.type !== "h2" && b.type !== "h3" && b.type !== "callout";

export function Prose({ blocks }: { blocks: ArticleBlock[] }) {
  let fig = 0;
  const out: ReactNode[] = [];
  blocks.forEach((b, i) => {
    if (b.type === "figure") fig++;
    const prev = blocks[i - 1];
    const next = blocks[i + 1];
    // Already set, with the block it follows.
    if (b.type === "callout" && prev && holds(prev)) return;
    const block = <Block key={i} b={b} fig={fig} />;
    // A note and the block it follows are one unit, so the note never
    // stands beside the section after it.
    out.push(
      next?.type === "callout" && holds(b) ? (
        <div key={i} className={s.noted}>
          {block}
          <Block b={next} fig={fig} />
        </div>
      ) : (
        block
      ),
    );
  });
  return <div className={s.prose}>{out}</div>;
}

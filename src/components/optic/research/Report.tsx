import Link from "next/link";
import type { ReactNode } from "react";
import type { ArticleBlock, Research } from "@/content/library/types";
import { curly, fmtDate, headingId } from "@/components/reading/Prose";
import { textOf, wordCount } from "@/seo/quality";
import o from "../optic.module.css";
import { CheapLeads } from "./CheapLeads";
import { CloseRate } from "./CloseRate";
import { Contents, Margin, Reading, Shelf } from "./Margin";
import { whole } from "./words";
import s from "./report.module.css";

/*
 * The report itself, set as a feature: one reading column, a margin that
 * keeps the five figures beside the text, and four places where the page
 * opens to its full width: the formula, the close rate, the two stacks, and
 * the plan it ends on. Whatever is set across the page says so (`data-wide`),
 * and the margin steps aside for it.
 *
 * Every word comes from the registry entry. Blocks are drawn by type, in
 * order, so a paragraph added to the source appears here without a change.
 */

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
type Part = { id: string; title: string; blocks: ArticleBlock[] };
type Of<T extends ArticleBlock["type"]> = Extract<ArticleBlock, { type: T }>;
type Figure = Of<"figure">;

/** The body, cut at its headings. */
export function parts(body: ArticleBlock[]): Part[] {
  const out: Part[] = [];
  for (const b of body) {
    if (b.type === "h2") out.push({ id: headingId(b.text), title: curly(b.text), blocks: [] });
    else out[out.length - 1]?.blocks.push(b);
  }
  return out;
}

/** The reading column; whatever is wider than text steps out of it by itself. */
export const Text = ({ children, after }: { children: ReactNode; after?: boolean }) => (
  <div className={cx(o.wrap, s.flow, s.prose, after && s.after)}>{children}</div>
);

/* ---- Running text ---------------------------------------------------------- */
const set = (text: string) => whole(curly(text));

/* Where the text names something this site, or Google, explains in full. */
const NAMED: { words: string; after?: string; href: string }[] = [
  { words: "landing page", after: "one in twenty visitors to the ", href: "/guides/landing-page-optimization" },
  { words: "speed of follow-up", after: "Sales capacity and ", href: "/playbooks/speed-to-lead" },
  { words: "offline conversion import", after: "describes this as ", href: "https://support.google.com/google-ads/answer/2998031" },
];

function linked(text: string): ReactNode {
  let rest = text;
  const out: ReactNode[] = [];
  for (;;) {
    const hit = NAMED.map(({ words, after = "", href }) => ({ words, href, from: rest.indexOf(after + words), skip: after.length }))
      .filter((h) => h.from >= 0)
      .sort((a, b) => a.from - b.from)[0];
    if (!hit) break;
    const at = hit.from + hit.skip;
    out.push(
      whole(rest.slice(0, at)),
      hit.href.startsWith("/") ? (
        <Link key={hit.href} href={hit.href}>
          {hit.words}
        </Link>
      ) : (
        <a key={hit.href} href={hit.href} rel="noopener">
          {hit.words}
        </a>
      ),
    );
    rest = rest.slice(at + hit.words.length);
  }
  return out.length ? [...out, whole(rest)] : whole(rest);
}

/* The first words of each item in the two lists: what to look at, what to do. Set in bold, they are the list. */
const LEADS = [
  "Cost per qualified lead",
  "Lead-to-qualified rate",
  "Median time to first response",
  "The search terms report:",
  "Qualified and won events",
  "Pipeline value",
  "Pull twelve months of CRM data",
  "Agree on an acquisition allowance",
  "Compare those numbers",
  "Set up offline conversion import",
  "Measure speed to lead",
  "Start the weekly review",
];
/** An item cut after its first words; one that starts with none of them stays whole. */
const cut = (text: string): [lead: string, rest: string] => {
  const lead = LEADS.find((x) => text.startsWith(x)) ?? "";
  return [lead, text.slice(lead.length)];
};

/* Which of the five figures a block talks about: the margin marks those. */
const ABOUT: [i: number, says: RegExp][] = [
  [0, /\$30,000|engagement is worth|worth tens of thousands|deal value/i],
  [1, /\$18,000|gross profit|gross margin/i],
  [2, /\$5,400|acquisition cost|allowance|to win (a|the) customer/i],
  [3, /\$540|\bleads?\b|per-lead/i],
  [4, /\$27\b|\b(per|a|each) click\b/i],
];
const about = (text: string) =>
  ABOUT.filter(([, says]) => says.test(text))
    .map(([i]) => i)
    .join(" ") || undefined;

function Block({ b }: { b: ArticleBlock }) {
  const mark = about(textOf([b]));
  switch (b.type) {
    case "p":
      return <p data-about={mark}>{linked(curly(b.text))}</p>;
    case "h3":
      return <h3 className={o.sub}>{curly(b.text)}</h3>;
    case "list":
      return (
        <ul data-about={mark}>
          {b.items.map((x) => (
            <li key={x}>{set(x)}</li>
          ))}
        </ul>
      );
    case "ol":
    case "checklist":
      return (
        <ol className={s.order} role="list" data-about={mark}>
          {b.items.map((x) => {
            const [lead, rest] = cut(curly(x));
            return (
              <li key={x}>
                <span>
                  {lead && <strong>{lead}</strong>}
                  {linked(rest)}
                </span>
              </li>
            );
          })}
        </ol>
      );
    case "quote":
      return <blockquote>{set(b.text)}</blockquote>;
    case "callout":
      return (
        <div className={s.aside} role="note" data-about={mark}>
          <strong className={o.sub}>{curly(b.title)}</strong>
          <p>{set(b.text)}</p>
        </div>
      );
    case "pullquote":
      return (
        <figure className={s.pull} data-wide="">
          <blockquote>{curly(b.text)}</blockquote>
        </figure>
      );
    case "steps":
      return (
        <ol className={cx(s.steps, s.out)} role="list" data-about={mark} data-wide="">
          {b.items.map((x) => (
            <li key={x.title}>
              <h3 className={o.title}>{curly(x.title)}</h3>
              <p>{set(x.detail)}</p>
            </li>
          ))}
        </ol>
      );
    case "table":
      return <Tiers {...b} />;
    case "figure":
      if (b.figure.kind === "formula") return <Formula {...b} />;
      /* The calculator is the opening itself; its place in the text leads back up to it. */
      if (b.figure.kind === "calculator")
        return (
          <p>
            <a href="#chain" className={s.alone}>
              {curly(b.title)}
            </a>
          </p>
        );
      return null;
  }
}
const Blocks = ({ blocks }: { blocks: ArticleBlock[] }) => blocks.map((b, i) => <Block key={i} b={b} />);

/* ---- The formula: five lines, each using the one above ---------------------- */
function Formula({ title, caption, figure }: Figure) {
  if (figure.kind !== "formula") return null;
  return (
    <figure className={s.formula} aria-labelledby="formula-title">
      <dl>
        {figure.lines.map((l) => (
          <div key={l.label}>
            <dt>{whole(l.label)}</dt>
            {/* A line too long for a phone breaks before its sign, so "=" and "×" stand under each other. */}
            <dd className={s.expr}>
              {l.expr.split(/(?=× )/).map((term) => (
                <span key={term}>{term}</span>
              ))}
            </dd>
            <dd className={s.means}>{set(l.means)}</dd>
          </div>
        ))}
      </dl>
      <figcaption>
        <strong id="formula-title">{title}</strong> {set(caption)}
      </figcaption>
    </figure>
  );
}

/* ---- The table of tiers ------------------------------------------------------ */
/* Its rows are laid out as a grid, or as records on a phone; the roles keep it a table to everyone. */
function Tiers({ caption, columns, rows }: Of<"table">) {
  return (
    <div className={cx(s.tiers, s.out)} data-wide="">
      <table role="table">
        <caption className={o.sub}>{caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((c) => (
              <th key={c} role="columnheader" scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(([tier, ...cells]) => (
            <tr key={tier} role="row">
              <th role="rowheader" scope="row">
                {tier}
              </th>
              {cells.map((cell, j) => (
                <td key={columns[j + 1]} role="cell" data-label={columns[j + 1]}>
                  {set(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---- The plan: a list that is its own section, each step a line of its own --- */
function Plan({ items }: { items: string[] }) {
  return (
    <ol className={s.plan} role="list">
      {items.map((x) => {
        const [lead, rest] = cut(curly(x));
        return (
          <li key={x}>
            {lead && <strong>{lead}</strong>}
            <span>{whole(rest)}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** A section set in the reading column, or opened to the page by what it holds. */
function Section({ id, title, blocks }: Part) {
  const heading = (
    <h2 id={id} className={o.headline}>
      {title}
    </h2>
  );
  const at = blocks.findIndex((b) => b.type === "figure" && b.figure.kind !== "calculator");
  const figure = at < 0 ? null : (blocks[at] as Figure);
  const before = <Blocks blocks={blocks.slice(0, Math.max(at, 0))} />;
  const rest = <Blocks blocks={blocks.slice(at + 1)} />;
  const [first, ...others] = blocks;
  let inside: ReactNode;

  if (figure?.figure.kind === "formula")
    /* The formula opens its section at the page's width. */
    inside = (
      <>
        <div className={s.wide} data-wide="">
          <div className={o.wrap}>{heading}</div>
          <Text>{before}</Text>
          <div className={o.wrap}>
            <Formula {...figure} />
          </div>
        </div>
        <Text>{rest}</Text>
      </>
    );
  else if (figure?.figure.kind === "bars")
    /* The close rate: a dark spread, and the rate itself to move. */
    inside = (
      <>
        <CloseRate figure={figure}>
          {heading}
          <div className={s.prose}>{before}</div>
        </CloseRate>
        <Text after>{rest}</Text>
      </>
    );
  else if (blocks.some((b) => b.type === "table"))
    /* Two stacks of leads, and the line one of them crosses. */
    inside = (
      <>
        <CheapLeads>{heading}</CheapLeads>
        <Text after>{rest}</Text>
      </>
    );
  else if (first?.type === "ol")
    /* The plan for the quarter, on the lines the formula hangs on. */
    inside = (
      <>
        <div className={cx(o.wrap, s.wide, s.quarter)} data-wide="">
          {heading}
          <Plan items={first.items} />
        </div>
        <Text after>
          <Blocks blocks={others} />
        </Text>
      </>
    );
  else
    inside = (
      <Text>
        {heading}
        {rest}
      </Text>
    );
  return (
    <section className={s.section} aria-labelledby={id}>
      {inside}
    </section>
  );
}

export function Report({ report, questions }: { report: Research; questions: ReactNode }) {
  const all = parts(report.body);
  const minutes = Math.max(1, Math.round(wordCount(textOf(report.body)) / 230));
  const items = [...all.map((p) => ({ id: p.id, label: p.title })), { id: "faq-title", label: "Questions" }];
  return (
    <div className={s.report}>
      <header className={cx(o.wrap, s.head)}>
        <p className={s.dek}>{set(report.dek)}</p>
        <div className={s.facts}>
          <p>
            <time dateTime={report.published}>Published {fmtDate(report.published)}</time>
          </p>
          <p>{minutes} min read</p>
          <p>Written by the people who do this work</p>
          <p>
            <Link href="/research#standards" className={o.link}>
              How we publish
            </Link>
          </p>
        </div>
        <div className={s.basis}>
          <h2 className={o.sub}>What this rests on</h2>
          <p>{set(report.basis)}</p>
        </div>
        <div className={s.short}>
          <h2 className={o.sub}>The short version</h2>
          <ul role="list">
            {report.keyPoints.map((k) => (
              <li key={k}>{set(k)}</li>
            ))}
          </ul>
        </div>
      </header>

      <div className={s.body}>
        <Reading items={items}>
          <div className={cx(o.wrap, s.margins)}>
            <Contents />
            <Margin />
          </div>
          {all.map((p) => (
            <Section key={p.id} {...p} />
          ))}
          {questions}
          <Shelf />
        </Reading>
      </div>
    </div>
  );
}

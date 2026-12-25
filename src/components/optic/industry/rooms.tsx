import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Fold } from "../Fold";
import { Room, type Ground } from "../Optic";
import { Plus } from "../Plus";
import c from "../controls.module.css";
import o from "../optic.module.css";
import s from "./industry.module.css";
import { begin, weeksOf, type Industry } from "./read";

/*
 * The rooms an industry page can be made of. Each reads its words from the
 * registry entry and takes its ground from the page; `set` changes how it is
 * composed, so that two industries in a row are not one template. None of
 * them is owed: a page may leave one out, put its own in between, or change
 * the order, as long as its words stay on it.
 */
const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");
type Common = { of: Industry; ground: Ground; className?: string };

/**
 * The market, as editorial. The first sentences are read across the room, the
 * rest in two columns. "across": the heading over everything. "beside": the
 * heading in a column of its own.
 */
export function Market({ of: { p }, ground, set = "across", open = 1, lede, className, children }: Common & { set?: "across" | "beside"; /** How many sentences of the first paragraph are read large. */ open?: number; /** Words that go before them. */ lede?: string; children?: ReactNode }) {
  const [one, ...more] = p.context.body;
  const { first, rest } = begin(one, open);
  return (
    <Room id="market" tight ground={ground} className={className} aria-labelledby="market-title">
      <div className={cx(o.wrap, s.market)} data-set={set}>
        <h2 id="market-title" className={cx(o.headline, s.marketHead)}>
          {p.context.heading}
        </h2>
        <p className={s.large}>{[lede, first].filter(Boolean).join(" ")}</p>
        <div className={s.columns}>
          {[rest, ...more].filter(Boolean).map((t) => (
            <p key={t.slice(0, 40)}>{t}</p>
          ))}
        </div>
        {children}
      </div>
    </Room>
  );
}

/**
 * What goes wrong, in four lines of large type, and what the work is judged
 * by, in one ruled table (on a phone its two parts wait behind their
 * headings). "lines": a problem runs across the room, its
 * sentence to the right. "facing": the problems stand two and two.
 */
export function Work({ of: { p }, ground, title = "The problems worth solving first", set = "lines", className, children }: Common & { title?: string; set?: "lines" | "facing"; children?: ReactNode }) {
  const table = (id: string, title: string, head: [string, string], rows: { name: string; text: string }[]) => (
    <Fold id={id} title={title} className={o.title} section={s.part}>
      <table className={cx(c.table, s.table)}>
        <thead className="sr-only">
          <tr>
            <th scope="col">{head[0]}</th>
            <th scope="col">{head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <th scope="row">{r.name}</th>
              <td>{r.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Fold>
  );
  return (
    <Room id="challenges" tight ground={ground} className={className} aria-labelledby="challenges-title">
      <div className={cx(o.wrap, s.problems)} data-set={set}>
        <h2 id="challenges-title" className={o.headline}>
          {title}
        </h2>
        <ul role="list">
          {p.challenges.map((x) => (
            <li key={x.title}>
              <h3>{x.title}</h3>
              <p className={o.body}>{x.detail}</p>
            </li>
          ))}
        </ul>
      </div>
      {children}
      <div className={cx(o.wrap, s.roles)}>
        {table("channels", "What each channel is for", ["Channel", "What it is for"], p.channels.map((x) => ({ name: x.channel, text: x.role })))}
        {table("measures", "What we report on, and why", ["Measure", "What it shows"], p.metrics.map((x) => ({ name: x.title, text: x.detail })))}
      </div>
    </Room>
  );
}

/** The first ninety days on a sheet of paper: thirteen weeks along its upper edge, and each piece of work under the weeks it takes. */
export function Plan({ of: { p }, ground, className }: Common) {
  const work = p.firstNinetyDays.map((x) => ({ ...weeksOf(x.title), detail: x.detail }));
  const weeks = Math.max(13, ...work.map((w) => w.to));
  return (
    <Room id="plan" tight ground={ground} className={className} aria-labelledby="plan-title">
      <div className={o.wrap}>
        <div className={cx(o.room, s.sheet)} data-ground="porcelain" style={{ "--weeks": weeks } as CSSProperties}>
          <h2 id="plan-title" className={o.headline}>
            The first ninety days
          </h2>
          <div className={s.calendar}>
            <div className={s.weeks} aria-hidden="true">
              <span>Week</span>
              {Array.from({ length: weeks }, (_, i) => (
                <i key={i}>{i + 1}</i>
              ))}
            </div>
            <ol role="list" className={s.pieces}>
              {work.map((w) => (
                <li key={w.name} style={{ "--from": w.from, "--to": w.to } as CSSProperties}>
                  <span className={s.stroke} aria-hidden="true" />
                  <h3>{w.name}</h3>
                  <p className={s.when}>
                    Weeks {w.from} to {w.to}
                  </p>
                  <p className={s.done}>{w.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Room>
  );
}

/** Both kinds of questions in one room: the page's own, answered here, and the ones that have a page of their own. */
export function Asks({ of: { p, answers }, ground, className }: Common) {
  return (
    <Room id="faq" tight ground={ground} className={className} aria-labelledby="faq-title">
      <div className={cx(o.wrap, s.asks)}>
        <h2 id="faq-title" className={o.headline}>
          What people ask before they start
        </h2>
        <div className={s.answered}>
          {p.faqs.map((f, i) => (
            <details key={f.q} className={o.ask} open={i === 0}>
              <summary>
                {f.q}
                <Plus />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        {answers.length > 0 && (
          <nav id="questions" className={s.elsewhere} aria-labelledby="questions-title">
            <h3 id="questions-title" className={o.sub}>
              Questions buyers ask first
            </h3>
            <ul role="list">
              {answers.map((a) => (
                <li key={a.slug}>
                  <Link href={`/answers/${a.slug}`}>{a.question}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </Room>
  );
}

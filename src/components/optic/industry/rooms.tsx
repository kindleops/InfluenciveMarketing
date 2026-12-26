import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Room, type Ground } from "../Optic";
import { Plus } from "../Plus";
import { keepWhole } from "@/components/decisions/page/words";
import o from "../optic.module.css";
import s from "./industry.module.css";
import { DETAILS } from "./details";
import { begin, weeksOf, type Industry } from "./read";
import { Rest } from "./Rest";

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
 * heading in a column of its own. On a phone the columns wait behind one line.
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
        <p className={s.large}>{keepWhole([lede, first].filter(Boolean).join(" "))}</p>
        <Rest className={s.columns}>
          {[rest, ...more].filter(Boolean).map((t) => (
            <p key={t.slice(0, 40)}>{t}</p>
          ))}
        </Rest>
        {children}
      </div>
    </Room>
  );
}

/**
 * What goes wrong, in lines of large type. "lines": a problem runs across the
 * room, its sentence to the right. "facing": the problems stand two and two.
 * "picture": they are read beside a detail of the page's own photograph,
 * which runs off the edge of the screen (./details.ts).
 */
export function Work({ of: { p }, ground, title, set = "lines", className, children }: Common & { title: string; set?: "lines" | "facing" | "picture"; children?: ReactNode }) {
  const detail = set === "picture" ? DETAILS[p.slug] : undefined;
  return (
    <Room id="challenges" tight bleed={!!detail} ground={ground} className={className} aria-labelledby="challenges-title">
      <div className={cx(!detail && o.wrap, s.problems)} data-set={set}>
        {detail && (
          <picture className={s.detail} style={{ "--at": detail.at } as CSSProperties}>
            <source type="image/avif" srcSet={`/optic/details/${p.slug}.avif`} />
            <img src={`/optic/details/${p.slug}.webp`} alt={detail.alt} width={960} height={1200} loading="lazy" decoding="async" />
          </picture>
        )}
        <h2 id="challenges-title" className={o.headline}>
          {title}
        </h2>
        <ul role="list">
          {p.challenges.map((x) => (
            <li key={x.title}>
              <h3>{x.title}</h3>
              <p className={o.body}>{keepWhole(x.detail)}</p>
            </li>
          ))}
        </ul>
      </div>
      {children}
    </Room>
  );
}

type Row = { name: string; when?: string; text: string };

/** Lists a buyer looks up rather than reads: each waits behind one ruled line, and its words are in the HTML. */
function Folds({ lists }: { lists: { id: string; title: string; rows: Row[] }[] }) {
  return (
    <div className={s.folds}>
      {lists.map((l) => (
        <details key={l.id} id={l.id}>
          <summary>
            <h3 className={o.title}>{l.title}</h3>
            <Plus />
          </summary>
          <dl>
            {l.rows.map((r) => (
              <div key={r.name}>
                <dt>
                  {r.name}
                  {r.when && <span>{r.when}</span>}
                </dt>
                <dd>{r.text}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </div>
  );
}

const channelsOf = ({ p, who }: Industry) => [
  { id: "channels", title: `Channels we use for ${who}`, rows: p.channels.map((x) => ({ name: x.channel, text: x.role })) },
  { id: "measures", title: `What we report to ${who}`, rows: p.metrics.map((x) => ({ name: x.title, text: x.detail })) },
];

/** Where the work begins: one step in large type, and the weeks after it, the channels and the measures behind a line each. */
export function Start({ of, title, ground, className }: Common & { /** The first step, as a sentence. */ title: string }) {
  const [one, ...later] = of.p.firstNinetyDays.map((x) => ({ ...weeksOf(x.title), text: x.detail }));
  return (
    <Room id="plan" tight ground={ground} className={className} aria-labelledby="plan-title">
      <div className={cx(o.wrap, s.start)}>
        <h2 id="plan-title" className={o.headline}>
          {title}
        </h2>
        <p className={s.large}>
          {keepWhole(one.text)} That is the work of {`weeks ${one.from} to ${one.to}`.replaceAll(" ", "\u00a0")}.
        </p>
        <Folds lists={[{ id: "weeks", title: "The rest of the first ninety days", rows: later.map((w) => ({ name: w.name, when: `Weeks ${w.from} to ${w.to}`, text: w.text })) }, ...channelsOf(of)]} />
      </div>
    </Room>
  );
}

/** The first ninety days on a sheet of paper: thirteen weeks along its upper edge, and each piece of work under the weeks it takes. */
export function Plan({ of, ground, className }: Common) {
  const { p } = of;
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
        <Folds lists={channelsOf(of)} />
      </div>
    </Room>
  );
}

/** Both kinds of questions in one room: the page's own, answered here, and the ones that have a page of their own. */
export function Asks({ of: { p, who, answers }, ground, className }: Common) {
  return (
    <Room id="faq" tight ground={ground} className={className} aria-labelledby="faq-title">
      <div className={cx(o.wrap, s.asks)}>
        <h2 id="faq-title" className={o.headline}>
          What {who} ask first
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
              Answered at length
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

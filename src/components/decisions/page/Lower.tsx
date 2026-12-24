import type { CSSProperties, ReactNode } from "react";
import { Faq, OnwardGroups } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqLd } from "@/seo/jsonld";
import { Reveal } from "./Reveal";
import s from "./lower.module.css";

/*
 * The decision pages' lower sections. Each is composed around one artefact
 * (a sheet, a scorecard, a plan, a table) with its own entry motion; the
 * interactive ones are in ./Interactive.tsx.
 */

/** A section: a heading (and at most one line) beside or above its artefact. */
export function Block({
  id,
  title,
  lead,
  paper,
  layout = "stack",
  children,
}: {
  id: string;
  title: ReactNode;
  lead?: string;
  paper?: boolean;
  /** "split": heading column left, artefact right. "stack": heading above. */
  layout?: "split" | "stack";
  children: ReactNode;
}) {
  return (
    <section id={id} className={s.block} data-paper={paper ? "" : undefined} data-layout={layout} aria-labelledby={`${id}-title`}>
      <div className={s.wrap}>
        <header className={s.head}>
          <h2 id={`${id}-title`} className={s.h2}>
            {title}
          </h2>
          {lead && <p className={s.lead}>{lead}</p>}
        </header>
        <Reveal className={s.body}>{children}</Reveal>
      </div>
    </section>
  );
}

/** The editorial case: one line set large in the serif, the reasoning under it. */
export function Editorial({ line, body }: { line: string; body: string[] }) {
  // A long first sentence reads as the paragraph's opening, not a serif pull quote.
  const long = line.length > 110;
  return (
    <div className={s.editorial}>
      <p className={long ? s.lede : s.pull}>{line}</p>
      <div className={s.prose}>
        {body.map((p) => (
          <p key={p.slice(0, 40)}>{p}</p>
        ))}
      </div>
    </div>
  );
}

/** Reasons as the cards of a team's retro board: each one a sticky card, dealt in on entry. */
export function Retro({ title, items }: { title: string; items: string[] }) {
  return (
    <div className={s.retro}>
      <p className={s.retroHead}>
        <span className={s.retroApp}>Retro board</span>
        {title}
        <span className={s.retroCount}>{items.length} cards</span>
      </p>
      <ul role="list">
        {items.map((it, i) => (
          <li key={it} style={{ "--i": i } as CSSProperties} data-c={i % 3}>
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Two lists side by side, each under its own short heading. */
export function Pair({ a, b }: { a: { title: string; items: string[] }; b: { title: string; items: string[] } }) {
  return (
    <div className={s.pair}>
      {[a, b].map((col, c) => (
        <div key={col.title} className={s.pairCol}>
          <h3>{col.title}</h3>
          <ul role="list">
            {col.items.map((it, i) => (
              <li key={it} style={{ "--i": i + c * 2 } as CSSProperties}>
                {it}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Questions, and the onward index beside them. Carries the FAQPage markup. */
export function Questions({ faqs, groups }: { faqs: { q: string; a: string }[]; groups: { label: string; links: { label: string; href: string }[] }[] }) {
  // Each page is listed once: a group leaves out what an earlier one already has.
  const onward = groups.map((g, i) => {
    const earlier = new Set(groups.slice(0, i).flatMap((x) => x.links.map((l) => l.href)));
    return { ...g, links: g.links.filter((l) => !earlier.has(l.href)) };
  });
  return (
    <section id="faq" className={s.questions} aria-labelledby="faq-title">
      <JsonLd data={faqLd(faqs)} />
      <div className={`${s.wrap} ${s.qGrid}`}>
        <h2 id="faq-title" className={s.h2}>
          Questions
        </h2>
        <div className={s.qList}>
          <Faq faqs={faqs} />
        </div>
      </div>
      <div className={`${s.wrap} ${s.related}`}>
        <h2 className={s.rTitle}>Keep reading</h2>
        <OnwardGroups groups={onward} />
      </div>
    </section>
  );
}

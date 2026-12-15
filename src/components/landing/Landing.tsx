import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Faq, Item } from "@/content/commercial/types";
import { faqLd } from "@/seo/jsonld";
import { KIND_LABEL, type Entry } from "@/seo/registry";
import { SplitText, VOICE_CLASS, joinLines, type Voice } from "@/components/ui/Typography";
import { Button, Arrow } from "@/components/ui/Button";
import { LightField } from "@/components/ui/LightField";
import { JsonLd } from "@/components/seo/blocks";
import { Figure } from "@/components/editorial/Figure";
import s from "./landing.module.css";

/*
 * The landing kit: the parts every commercial search page is built from.
 *
 * A search page has one job — show a visitor who arrived with a specific
 * question that they're in the right place, answer it, and make the next
 * step obvious — and it has to do that as well as the homepage does. So
 * the prose is broken into modules a visitor can read at a glance (and
 * crawlers can still read in full), every module sits on liquid glass over
 * moving light, and a conversion path is never more than a screen away.
 * Server components; the only client code is the section dock.
 */

type Tone = "blue" | "gold" | "violet" | "teal";
type Link2 = { label: string; href: string };

/* ---- Hero --------------------------------------------------------------- */

export function LandingHero({
  crumbs,
  eyebrow,
  title,
  lead,
  tone = "blue",
  primary,
  secondary,
  facts,
  visual,
  visualInteractive,
  backdrop,
}: {
  crumbs: { name: string; path: string }[];
  eyebrow: string;
  title: [ReactNode, ReactNode];
  lead: ReactNode;
  tone?: Tone;
  primary: Link2;
  secondary?: Link2;
  facts?: { label: string; value: ReactNode }[];
  visual?: ReactNode;
  /** The visual holds real controls, so it stays in the accessibility tree. */
  visualInteractive?: boolean;
  /** A scene behind the whole hero (e.g. a market's map), under the copy. */
  backdrop?: ReactNode;
}) {
  return (
    <section className={s.hero} data-tone={tone} data-backdrop={backdrop ? "" : undefined} aria-labelledby="page-title">
      <span className="scroll-progress" aria-hidden="true" />
      <LightField tone={tone} />
      {backdrop && (
        <div className={s.heroBackdrop} aria-hidden="true">
          {backdrop}
        </div>
      )}
      <span className={s.heroFloor} aria-hidden="true" />
      <div className={`container ${s.heroFrame}`}>
        <nav aria-label="Breadcrumb" className={s.crumbsNav}>
          <ol className={s.crumbs}>
            <li>
              <Link href="/">Home</Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={c.path}>{i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}</li>
            ))}
          </ol>
        </nav>

        <div className={s.heroLayout} data-visual={visual ? "" : undefined} data-above="">
          <div className={s.heroCopy}>
            <p className={`glass ${s.chip}`} data-level="1" data-liquid="" data-reveal="fade">
              <i aria-hidden="true" />
              {eyebrow}
            </p>
            <SplitText as="h1" id="page-title" className={`t-display-2 t-lit ${s.heroTitle}`} lines={[title[0], <em key="a" className="t-accent">{title[1]}</em>]} delay={60} />
            <p className={s.heroLead} data-reveal="up" style={{ "--reveal-delay": "320ms" } as CSSProperties}>
              {lead}
            </p>
            <div className={s.ctas} data-reveal="up" style={{ "--reveal-delay": "420ms" } as CSSProperties}>
              <Button href={primary.href} arrow magnetic size="lg">
                {primary.label}
              </Button>
              {secondary && (
                <Button href={secondary.href} variant="secondary" size="lg">
                  {secondary.label}
                </Button>
              )}
            </div>
            {facts && (
              <dl className={s.heroFacts} data-stagger="" style={{ "--reveal-delay": "520ms" } as CSSProperties}>
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {visual && (
            <div className={s.heroVisual} aria-hidden={visualInteractive ? undefined : "true"} data-reveal="scale" style={{ "--reveal-delay": "200ms" } as CSSProperties}>
              {visual}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * The breadcrumb trail every hero carries, whatever its composition. Shared so
 * route-specific heroes keep one accessible pattern (and the BreadcrumbList
 * structured data stays matched to what a visitor sees).
 */
export { HeroCrumbs } from "./HeroCrumbs";

/**
 * What this work is judged on, as a ruled list. (The live-trace instrument
 * with empty bars that stood here is retired; the measures are the content.)
 */
export function SignalPanel({ label, aside, items, chip }: { label: string; aside?: string; items: string[]; chip?: [string, string] }) {
  return (
    <div className={s.measures}>
      <p className={s.measuresHead}>
        <span>{label}</span>
        {aside && <span>{aside}</span>}
      </p>
      <ol className={s.measuresList} role="list">
        {items.map((it, i) => (
          <li key={it}>
            <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            {it}
          </li>
        ))}
      </ol>
      {chip && (
        <p className={s.measuresNote}>
          {chip[0]}: {chip[1].charAt(0).toLowerCase() + chip[1].slice(1)}.
        </p>
      )}
    </div>
  );
}

/**
 * A kinetic band of the page's own vocabulary — the work, the places, the
 * channels — in large outlined type, drifting. Decorative: everything in it
 * is on the page in readable form.
 */
export function Marquee({ items, tone = "blue" }: { items: string[]; tone?: Tone }) {
  if (items.length < 3) return null;
  const row = [...items, ...items];
  return (
    <div className={s.marquee} data-tone={tone} data-pause-offscreen="" aria-hidden="true">
      <div className={s.marqueeTrack} style={{ "--n": items.length } as CSSProperties}>
        {[0, 1].map((k) => (
          <span key={k} className={s.marqueeRow}>
            {row.map((t, i) => (
              <span key={`${k}-${i}`} className={s.marqueeItem} data-alt={i % 2 ? "" : undefined}>
                {t}
                <i />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The paid search model, for pages where buyers are weighing ad spend. */
export function ModelChapter({ tone = "blue" }: { tone?: Tone }) {
  return (
    <Chapter
      id="model"
      eyebrow="Run the numbers"
      title={["What can you afford", "to pay for a click?"]}
      lead="Work backwards from what a customer is worth. Your numbers stay in your browser."
      light
      tone={tone}
    >
      <div className={s.model}>
        <Figure n={1} label="Interactive model" title="Allowable cost per lead and per click" caption="Change any input; every output follows. The defaults are an example, not a benchmark — the full reasoning is in our report on the economics of paid search." figure={{ kind: "calculator", model: "paid-search-economics" }} />
        <Link href="/research/paid-search-economics-high-ticket-services" className={s.modelLink}>
          Read the report behind the model →
        </Link>
      </div>
    </Chapter>
  );
}

/** Questions people ask about this page's subject, each answered on its own page. */
export function QuestionsChapter({ items, title = ["Questions buyers", "ask first."] }: { items: { question: string; slug: string; shortAnswer: string }[]; title?: [string, string] }) {
  if (!items.length) return null;
  return (
    <Chapter id="questions" eyebrow="Answers" title={title} light tone="teal">
      <ul className={s.qGrid} role="list">
        {items.slice(0, 6).map((q, i) => (
          <li key={q.slug} data-reveal="up" style={{ "--reveal-delay": `${(i % 3) * 70}ms` } as CSSProperties}>
            <Link href={`/answers/${q.slug}`} className={`glass ${s.qCard}`} data-level="2" data-liquid="" data-interactive="true" data-pointer-light="" data-tilt="5">
              <span className={s.qMark} aria-hidden="true">
                Q
              </span>
              <span className={s.qTitle}>{q.question}</span>
              <span className={s.qText}>{q.shortAnswer.split(/(?<=[.!?])\s/)[0]}</span>
              <span className={s.relGo}>
                Read the answer <Arrow />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Chapter>
  );
}

/* ---- Chapters ------------------------------------------------------------ */

export function Chapter({
  id,
  eyebrow,
  title,
  lead,
  tone,
  light = false,
  raised = false,
  flush = false,
  voice = "section",
  children,
}: {
  id: string;
  eyebrow: string;
  /** Written as two parts for the old two-tone line; read as one sentence. */
  title: [ReactNode, ReactNode];
  lead?: ReactNode;
  tone?: Tone;
  /** A quiet light field behind the chapter, for glass to show. */
  light?: boolean;
  raised?: boolean;
  /** Sits straight under a compact tool hero: less space above. */
  flush?: boolean;
  /** Section voice by default; "editorial" for the editorial families. */
  voice?: Exclude<Voice, "statement">;
  children: ReactNode;
}) {
  return (
    <section id={id} className={s.chapter} data-raised={raised || undefined} data-flush={flush || undefined} aria-labelledby={`${id}-title`}>
      {light && <LightField tone={tone} intensity="low" />}
      <div className={`container ${s.chapterFrame}`}>
        <header className={s.chapterHead}>
          <p className={s.label} data-reveal="fade">
            {eyebrow}
          </p>
          <SplitText as="h2" id={`${id}-title`} mode="lines" className={`t-display-3 ${VOICE_CLASS[voice]} ${s.h2}`} lines={joinLines([title[0], title[1]])} />
          {lead && (
            <p className={s.chapterLead} data-reveal="up" style={{ "--reveal-delay": "80ms" } as CSSProperties}>
              {lead}
            </p>
          )}
        </header>
        {children}
      </div>
    </section>
  );
}

/** The argument in one breath: the first paragraph large, the rest beside it. */
export function Statement({ body }: { body: string[] }) {
  const [first, ...rest] = body;
  return (
    <div className={s.statement}>
      <p className={s.statementLead} data-reveal="up">
        {first}
      </p>
      {rest.length > 0 && (
        <div className={s.statementRest} data-stagger="">
          {rest.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Everything included, as a ruled, numbered list: one row per item, read
 * top to bottom on every screen (the glass icon-card grid, whose dense
 * packing read 01, 03 / 02, 04, is retired).
 */
export function Bento({ items }: { items: Item[] }) {
  return (
    <ol className={s.index} role="list">
      {items.map((it, i) => (
        <li key={it.title} className={s.indexRow}>
          <span className={s.indexNo} aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className={s.indexTitle}>{it.title}</h3>
          <p className={s.indexText}>{it.detail}</p>
        </li>
      ))}
    </ol>
  );
}

/**
 * A sequence as a plain schedule table: step, stage, what happens. When
 * every stage is written "When: what" (e.g. "Weeks 1–3: Measurement"), the
 * timing gets its own column. On phones each row stacks.
 */
export function Process({ items }: { items: Item[] }) {
  const rows = items.map((it) => {
    const m = it.title.match(/^([^:]{1,32}):\s+(.+)$/);
    return { title: it.title, when: m?.[1], stage: m ? m[2] : it.title, detail: it.detail };
  });
  const timed = rows.every((r) => r.when);
  return (
    <div className={s.seqWrap}>
      <table className={s.seq}>
        <caption className="sr-only">The sequence, step by step</caption>
        <thead>
          <tr>
            <th scope="col">Step</th>
            {timed && <th scope="col">When</th>}
            <th scope="col">Stage</th>
            <th scope="col">What happens</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.title}>
              <td className={s.seqNo}>{String(i + 1).padStart(2, "0")}</td>
              {timed && <td className={s.seqWhen}>{r.when}</td>}
              <th scope="row" className={s.seqStage}>
                {r.stage}
              </th>
              <td className={s.seqText}>{r.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Tick({ no }: { no?: boolean }) {
  return (
    <span className={s.tick} data-no={no || undefined} aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        {no ? (
          <path d="M3.2 3.2l5.6 5.6M8.8 3.2 3.2 8.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        ) : (
          <path d="M2.5 6.2 5 8.5l4.5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </span>
  );
}

/** Two lists side by side: who it's for, who it isn't — or any honest pair. */
export function Duo({ a, b }: { a: { title: string; items: string[] }; b: { title: string; items: string[]; negative?: boolean } }) {
  return (
    <div className={s.duo}>
      {[a, b].map((col, i) => {
        const no = i === 1 && b.negative;
        return (
          <div key={col.title} className={s.duoCol} data-quiet={no || undefined}>
            <h3 className={s.duoTitle}>{col.title}</h3>
            <ul role="list" className={s.duoList}>
              {col.items.map((x) => (
                <li key={x}>
                  <Tick no={no} />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** A checklist, ruled: two columns on wide screens, one on phones. */
export function Checks({ items }: { items: string[] }) {
  return (
    <ul className={s.checks} role="list">
      {items.map((x) => (
        <li key={x}>
          <Tick />
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}

/** Terms of the engagement as a ruled line, with the next step as a link
    (the page's one close is at the foot of the page). */
export function Spec({ items, cta }: { items: { label: string; value: ReactNode }[]; cta: Link2 }) {
  return (
    <div className={s.spec}>
      <dl className={s.specList}>
        {items.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <Link href={cta.href} className={s.specLink}>
        {cta.label} <Arrow />
      </Link>
    </div>
  );
}

/** Channel → role, as a map rather than a list. Names can link onward. */
export function RoleMap({ items }: { items: { name: string; role: string; href?: string }[] }) {
  return (
    <ul className={s.roles} role="list">
      {items.map((c, i) => (
        <li key={c.name}>
          <span className={s.roleIdx}>{String(i + 1).padStart(2, "0")}</span>
          <h3 className={s.roleName}>{c.href ? <Link href={c.href}>{c.name} →</Link> : c.name}</h3>
          <p className={s.roleText}>{c.role}</p>
        </li>
      ))}
    </ul>
  );
}

/** Options as a ruled list: what each is best for and what it costs you. */
export function Options({ items }: { items: { name: string; bestFor: string; tradeoffs: string }[] }) {
  return (
    <ul className={s.options} role="list">
      {items.map((o, i) => (
        <li key={o.name} className={s.option}>
          <span className={s.optionNo} aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className={s.optionName}>{o.name}</h3>
          <dl>
            <dt>Best for</dt>
            <dd>{o.bestFor}</dd>
            <dt>Trade-offs</dt>
            <dd>{o.tradeoffs}</dd>
          </dl>
        </li>
      ))}
    </ul>
  );
}

/** Head-to-head: two options, criterion by criterion. */
export function Versus({
  a,
  b,
  criteria,
}: {
  a: { name: string; summary: string };
  b: { name: string; summary: string };
  criteria: { criterion: string; a: string; b: string }[];
}) {
  return (
    <div className={s.versus}>
      <fieldset className={s.vsFocus}>
        <legend className="sr-only">Focus the comparison</legend>
        {[
          ["both", "Both"],
          ["a", a.name],
          ["b", b.name],
        ].map(([v, l]) => (
          <label key={v}>
            <input type="radio" name="vs-focus" value={v} defaultChecked={v === "both"} />
            <span>{l}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.vsHead}>
        {[a, b].map((o, i) => (
          <div key={o.name} className={s.vsOption} data-side={i ? "b" : "a"}>
            <span className={s.vsTag}>Option {i ? "B" : "A"}</span>
            <h3 className={s.vsName}>{o.name}</h3>
            <p className={s.vsSummary}>{o.summary}</p>
          </div>
        ))}
      </div>
      <div className={s.vsTableWrap} role="region" aria-label={`${a.name} and ${b.name}, criterion by criterion`} tabIndex={0}>
        <table className={s.vsTable}>
          <caption className="sr-only">
            {a.name} compared with {b.name}
          </caption>
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">{a.name}</th>
              <th scope="col">{b.name}</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c) => (
              <tr key={c.criterion}>
                <th scope="row">{c.criterion}</th>
                <td data-label={a.name}>{c.a}</td>
                <td data-label={b.name}>{c.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** The honest answer, set large in the editorial voice under a rule. */
export function Verdict({ label, text }: { label: string; text: string }) {
  return (
    <div className={s.verdict}>
      <p className={s.eyebrow}>{label}</p>
      <p className={s.verdictText}>{text}</p>
    </div>
  );
}

/** A mid-page conversion path: what happens next, and the door to it. */
export function Convert({ title, text, primary, secondary, tone = "blue" }: { title: [string, string]; text: string; primary: Link2; secondary?: Link2; tone?: Tone }) {
  return (
    <section className={s.convert} aria-labelledby="convert-title">
      <div className="container">
        <div className={`glass ${s.convertCard}`} data-level="3" data-liquid="" data-reveal="scale">
          <LightField tone={tone} />
          <div className={s.convertCopy}>
            <h2 id="convert-title" className={`t-head ${s.convertTitle}`}>
              {title[0]} {title[1]}
            </h2>
            <p className={s.convertText}>{text}</p>
          </div>
          <ol className={s.next} role="list" aria-label="What happens next">
            <li>
              <b>01</b>Tell us about the business — about three minutes.
            </li>
            <li>
              <b>02</b>A senior person reads it and replies with a first view.
            </li>
            <li>
              <b>03</b>If it’s a fit, a scoped proposal with fixed terms.
            </li>
          </ol>
          <div className={s.convertCtas}>
            <Button href={primary.href} arrow magnetic>
              {primary.label}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="ghost">
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Questions buyers ask, answered in place — and marked up as an FAQ. */
export function FaqList({ faqs, title = ["What people ask", "before they start."], schema = true }: { faqs: Faq[]; title?: [string, string]; schema?: boolean }) {
  return (
    <Chapter id="faq" eyebrow="Questions" title={title}>
      {schema && <JsonLd data={faqLd(faqs)} />}
      <ul className={s.faqs} role="list">
        {faqs.map((f, i) => (
          <li key={f.q} data-reveal="up" style={{ "--reveal-delay": `${i * 50}ms` } as CSSProperties}>
            <details className={`glass ${s.faq}`} data-level="2" data-liquid="">
              <summary>
                <span>{f.q}</span>
                <i aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          </li>
        ))}
      </ul>
    </Chapter>
  );
}

/** Where to go next: the rest of the system, one card per page. */
export function RelatedRail({ entries, title = ["Explore", "the system."] }: { entries: Entry[]; title?: [string, string] }) {
  if (!entries.length) return null;
  return (
    <Chapter id="related" eyebrow="Related" title={title} light tone="violet" raised>
      <ul className={s.rail2} role="list" aria-label="Related pages">
        {entries.map((e, i) => (
          <li key={e.path} data-reveal="up" style={{ "--reveal-delay": `${(i % 4) * 60}ms` } as CSSProperties}>
            <Link href={e.path} className={`glass ${s.relCard}`} data-level="2" data-liquid="" data-interactive="true" data-pointer-light="" data-tilt="6">
              <span className={s.relKind}>{KIND_LABEL[e.kind]}</span>
              <span className={s.relTitle}>{e.title}</span>
              <span className={s.relText}>{e.summary}</span>
              <span className={s.relGo}>
                Open <Arrow />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Chapter>
  );
}

export function PillLinks({ label, items }: { label: string; items: Link2[] }) {
  if (!items.length) return null;
  return (
    <div className={s.pillBlock}>
      <p className={s.eyebrow}>{label}</p>
      <ul className={s.pills} role="list">
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href} className={`glass ${s.pill}`} data-level="1" data-liquid="" data-interactive="true">
              {it.label}
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const landingStyles = s;

import Link from "next/link";
import { Children, cache, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";
import type { Faq, Item } from "@/content/commercial/types";
import { faqLd } from "@/seo/jsonld";
import { KIND_LABEL, type Entry } from "@/seo/registry";
import { HEAD_FACE, SplitText, VOICE_CLASS, joinLines, type Voice } from "@/components/ui/Typography";
import { Button, Arrow } from "@/components/ui/Button";
import { LightField } from "@/components/ui/LightField";
import { JsonLd } from "@/components/seo/blocks";
import { Figure } from "@/components/editorial/Figure";
import { needs as NEEDS, type NeedId } from "@/content/intake";
import { CloseWays } from "./Close";
import s from "./landing.module.css";
import c from "./close.module.css";

const NEED_IDS = NEEDS.map((n) => n.id);
/** The routes the close always offers (see Close.tsx). */
const CLOSE_ROUTES = ["/start", "/architect", "/intelligence"];

/*
 * The landing kit: the parts every commercial search page is built from.
 *
 * A search page has one job — show a visitor who arrived with a specific
 * question that they're in the right place, answer it, and make the next
 * step obvious — and it has to do that as well as the homepage does. So
 * the prose is broken into modules a visitor can read at a glance (and
 * crawlers can still read in full), and a conversion path is never more
 * than a screen away.
 *
 * The lower page is an editorial system, not one table repeated: each kind
 * of section is set in a form taken from what its content is (a register of
 * problems, a spec sheet of what's included, a schedule for a sequence, an
 * index of channels, a reporting sheet, a terms sheet), so no two adjacent
 * sections share a layout. A Chapter knows its kind from its id and hands
 * the form to the block inside it, so pages keep writing <Bento> and
 * <Process> and get the right form. Server components; the only client code
 * is the section dock and the interactive checks.
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** A detail split into sentences. A full stop only ends one after a
    lowercase letter, digit or closing quote, so "U.S." stays whole. */
function sentences(text: string) {
  return text.split(/(?<=[a-z0-9)”"’][.!?])\s+(?=[A-Z“"‘])/);
}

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
    <section className={s.hero} data-tone={tone} data-lp-tone={tone} data-backdrop={backdrop ? "" : undefined} aria-labelledby="page-title">
      <span className="scroll-progress" aria-hidden="true" />
      <LightField tone={tone} />
      {backdrop && (
        <div className={s.heroBackdrop} aria-hidden="true">
          {backdrop}
        </div>
      )}
      <span className={s.heroFloor} aria-hidden="true" />
      <div className={`container ${s.heroFrame}`}>
        <nav aria-label="Breadcrumb" className={s.crumbsNav} data-hero-path={crumbs.at(-1)?.path}>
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
 * What this work is judged on, as a reporting sheet: a double rule, a head
 * line, one numbered line per measure. Figures are never shown; the
 * measures are the content. (The live-trace instrument with empty bars that
 * stood here is retired.)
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
            <span aria-hidden="true">L{pad(i + 1)}</span>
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
 * The marquee (a drifting band of the page's own words in outlined type) is
 * retired. Kept as a no-op so pages that still place it render nothing;
 * everything it repeated is on the page in readable form.
 */
export function Marquee(props: { items: string[]; tone?: Tone }) {
  void props;
  return null;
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

/**
 * Questions people ask about this page's subject, each answered on its own
 * page: a ruled two-column list of links (the approved homepage's answers
 * list), not a wall of glass cards.
 */
export function QuestionsChapter({ items, title = ["Questions buyers", "ask first."] }: { items: { question: string; slug: string; shortAnswer: string }[]; title?: [string, string] }) {
  if (!items.length) return null;
  return (
    <Chapter id="questions" eyebrow="Answers" title={title}>
      <ul className={s.links} role="list">
        {items.slice(0, 6).map((q) => (
          <li key={q.slug}>
            <Link href={`/answers/${q.slug}`} className={s.linkRow}>
              <span className={s.linkMain}>
                <span className={s.linkTitle}>{q.question}</span>
                <span className={s.linkText}>{q.shortAnswer.split(/(?<=[.!?])\s/)[0]}</span>
              </span>
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
      <p className={s.linksMore}>
        <Link href="/answers">
          All answers <Arrow />
        </Link>
      </p>
    </Chapter>
  );
}

/* ---- Chapters ------------------------------------------------------------ */

/**
 * What each kind of chapter is, by its id: the form its <Bento> takes, the
 * reference letter a register uses and the line over a spec sheet. A kind
 * not listed here gets a spec sheet.
 */
type BentoForm = "register" | "spec" | "notes" | "ledger";
const KIND: Record<string, { form: BentoForm; ref?: string; caption?: string }> = {
  challenges: { form: "register", ref: "P" },
  risks: { form: "register", ref: "R" },
  pitfalls: { form: "register", ref: "M" },
  included: { form: "spec", caption: "Scope of work" },
  what: { form: "spec", caption: "Capabilities" },
  priorities: { form: "spec", caption: "In priority order" },
  landscape: { form: "notes" },
  measures: { form: "ledger" },
};
/** Chapters whose head sits beside the content on wide screens. */
const ASIDE_HEAD = new Set(["measures"]);
/** Reader-service chapters (answers, questions, onward links): a step down
    in scale, so the page's own sections lead. */
const MINOR_HEAD = new Set(["questions", "faq", "further"]);

export function Chapter({
  id,
  eyebrow,
  title,
  lead,
  tone,
  light = false,
  raised = false,
  flush = false,
  voice,
  children,
}: {
  id: string;
  eyebrow: string;
  /** Written as two parts for the old two-tone line; read as one sentence. */
  title: [ReactNode, ReactNode];
  lead?: ReactNode;
  /** The chapter's light. The first toned chapter (or hero) names the page's accent. */
  tone?: Tone;
  /** A quiet band of the page's accent at the chapter's head. */
  light?: boolean;
  raised?: boolean;
  /** Sits straight under a compact tool hero: less space above. */
  flush?: boolean;
  /** Section voice by default; editorial where the chapter is the page's
      argument (a <Statement> or a <Verdict>). */
  voice?: Exclude<Voice, "statement">;
  children: ReactNode;
}) {
  const kind = KIND[id];
  const argument = Children.toArray(children).some((child) => isValidElement(child) && (child.type === Statement || child.type === Verdict));
  // Hand the kind's form to the blocks that have one.
  const body = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    if (child.type === Bento) {
      const el = child as ReactElement<BentoProps>;
      return el.props.form ? el : cloneElement(el, { form: kind?.form ?? "spec", refLetter: kind?.ref, caption: kind?.caption });
    }
    return child;
  });
  const v = voice ?? (argument ? "editorial" : "section");
  const head = ASIDE_HEAD.has(id) ? "aside" : MINOR_HEAD.has(id) ? "minor" : undefined;
  return (
    <section
      id={id}
      className={`${s.chapter} ${HEAD_FACE}`}
      data-kind={kind?.form ?? (argument ? "argument" : undefined)}
      data-head={head}
      data-voice={v}
      data-lp-tone={tone}
      data-band={light || undefined}
      data-raised={raised || undefined}
      data-flush={flush || undefined}
      aria-labelledby={`${id}-title`}
    >
      <div className={`container ${s.chapterFrame}`}>
        <header className={s.chapterHead}>
          <p className={s.label} data-reveal="fade">
            {eyebrow}
          </p>
          <SplitText as="h2" id={`${id}-title`} mode="lines" className={`${VOICE_CLASS[v]} ${s.h2}`} lines={joinLines([title[0], title[1]])} />
          {lead && (
            <p className={s.chapterLead} data-reveal="up" style={{ "--reveal-delay": "80ms" } as CSSProperties}>
              {lead}
            </p>
          )}
        </header>
        <div className={s.chapterBody}>{body}</div>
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

type BentoProps = {
  items: Item[];
  /** Set by the Chapter from its kind; a page may also name it. */
  form?: BentoForm;
  /** A register's reference letter ("P" gives P-01, P-02 …). */
  refLetter?: string;
  /** The line over a spec sheet. */
  caption?: string;
};

/**
 * A set of titled items, in the form its chapter's kind calls for (the
 * glass icon-card grid that stood here is retired):
 * - register: problems, risks and mistakes, each with a reference, its
 *   title and first sentence, and the rest of the detail as a note beside;
 * - spec: what's included, as a ruled sheet of numbered parts;
 * - notes: field notes in two columns, the title run into the text;
 * - ledger: what is reported, line by line with what each line shows.
 */
export function Bento({ items, form = "spec", refLetter = "N", caption }: BentoProps) {
  if (form === "register") return <Register items={items} refLetter={refLetter} />;
  if (form === "notes") return <Notes items={items} />;
  if (form === "ledger") return <Ledger items={items} />;
  return <SpecSheet items={items} caption={caption} />;
}

function Register({ items, refLetter }: { items: Item[]; refLetter: string }) {
  return (
    <ol className={s.register} role="list">
      {items.map((it, i) => {
        const [first, ...rest] = sentences(it.detail);
        return (
          <li key={it.title} className={s.regRow}>
            <span className={s.regRef} aria-hidden="true">
              {refLetter}-{pad(i + 1)}
            </span>
            <div className={s.regMain}>
              <h3 className={s.regTitle}>{it.title}</h3>
              <p className={s.regLead}>{first}</p>
            </div>
            {rest.length > 0 && <p className={s.regNote}>{rest.join(" ")}</p>}
          </li>
        );
      })}
    </ol>
  );
}

function SpecSheet({ items, caption = "Scope of work" }: { items: Item[]; caption?: string }) {
  return (
    <div className={s.sheet}>
      <p className={s.sheetHead} aria-hidden="true">
        <span>{caption}</span>
        <span>
          {pad(items.length)} {items.length === 1 ? "part" : "parts"}
        </span>
      </p>
      <ol className={s.sheetGrid} role="list" data-count={items.length}>
        {items.map((it, i) => (
          <li key={it.title} className={s.sheetCell}>
            <span className={s.sheetNo} aria-hidden="true">
              {pad(i + 1)}
            </span>
            <h3 className={s.sheetTitle}>{it.title}</h3>
            <p className={s.sheetText}>{it.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Notes({ items }: { items: Item[] }) {
  return (
    <ol className={s.notes} role="list">
      {items.map((it, i) => (
        <li key={it.title} className={s.note}>
          <span className={s.noteNo} aria-hidden="true">
            {pad(i + 1)}
          </span>
          <h3 className={s.noteTitle}>{/[.!?]$/.test(it.title) ? it.title : `${it.title}.`}</h3> <p className={s.noteText}>{it.detail}</p>
        </li>
      ))}
    </ol>
  );
}

function Ledger({ items }: { items: Item[] }) {
  return (
    <div className={s.ledger}>
      <table className={s.ledgerTable}>
        <caption className="sr-only">What each reported line shows</caption>
        <thead>
          <tr>
            <th scope="col">Line</th>
            <th scope="col">Measure</th>
            <th scope="col">What it shows</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            <tr key={it.title}>
              <td className={s.ledgerNo}>L{pad(i + 1)}</td>
              <th scope="row" className={s.ledgerName}>
                {it.title}
              </th>
              <td className={s.ledgerText}>{it.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A sequence, in one of two forms. When every stage is dated ("Weeks 1–3:
 * Measurement …"), a schedule: each stage beside a bar on a week axis, so
 * overlaps read at a glance. Otherwise an ordered run of stages left to
 * right under one rule that ends in an arrowhead (top to bottom on
 * phones). (The glowing stepper that stood here is retired.)
 */
export function Process({ items }: { items: Item[] }) {
  const rows = items.map((it) => {
    const m = it.title.match(/^([^:]{1,32}):\s+(.+)$/);
    const range = m?.[1].match(/^Weeks?\s+(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?$/);
    const from = range ? Number(range[1]) : NaN;
    const to = range ? Number(range[2] ?? range[1]) : NaN;
    return { key: it.title, when: m?.[1], stage: m ? m[2] : it.title, detail: it.detail, from, to };
  });
  const dated = rows.length > 1 && rows.every((r) => r.from >= 1 && r.to >= r.from);
  if (dated) {
    const weeks = Math.max(...rows.map((r) => r.to));
    return (
      <div className={s.gantt} style={{ "--weeks": weeks } as CSSProperties}>
        <div className={s.ganttAxis} aria-hidden="true">
          <span className={s.ganttAxisLabel}>Week</span>
          <span className={s.ganttScale}>
            {Array.from({ length: weeks }, (_, w) => (
              <span key={w}>{w + 1}</span>
            ))}
          </span>
        </div>
        <ol className={s.ganttRows} role="list">
          {rows.map((r, i) => (
            <li key={r.key} className={s.ganttRow} style={{ "--from": r.from, "--to": r.to } as CSSProperties}>
              <div className={s.ganttCopy}>
                <p className={s.ganttWhen}>
                  <span aria-hidden="true">{pad(i + 1)}</span>
                  {r.when}
                </p>
                <h3 className={s.ganttStage}>{r.stage}</h3>
                <p className={s.ganttText}>{r.detail}</p>
              </div>
              <div className={s.ganttTrack} aria-hidden="true">
                <span className={s.ganttBar} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }
  return (
    <ol className={s.sequence} role="list" style={{ "--steps": Math.min(rows.length, 5) } as CSSProperties}>
      {rows.map((r, i) => (
        <li key={r.key} className={s.sequenceStep}>
          <span className={s.sequenceNo} aria-hidden="true">
            {pad(i + 1)}
          </span>
          <h3 className={s.sequenceName}>
            {r.when && <span className={s.sequenceWhen}>{r.when}</span>}
            {r.stage}
          </h3>
          <p className={s.sequenceText}>{r.detail}</p>
        </li>
      ))}
    </ol>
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

/** The engagement's terms as a terms sheet: numbered clauses, each a label
    over its value, then the next step as a link (the page's one close is
    at its foot). */
export function Spec({ items, cta }: { items: { label: string; value: ReactNode }[]; cta: Link2 }) {
  return (
    <div className={s.terms}>
      <p className={s.termsHead} aria-hidden="true">
        Terms
      </p>
      <dl className={s.termsList}>
        {items.map((f, i) => (
          <div key={f.label}>
            <dt>
              <span aria-hidden="true">§{i + 1}</span>
              {f.label}
            </dt>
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

/** Channels and the role each plays, as a compact lettered index read
    across the page. Names can link onward. */
export function RoleMap({ items }: { items: { name: string; role: string; href?: string }[] }) {
  return (
    <ul className={s.roles} role="list">
      {items.map((c, i) => (
        <li key={c.name}>
          <span className={s.roleIdx} aria-hidden="true">
            {String.fromCharCode(65 + (i % 26))}
          </span>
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

/**
 * The page's one close, in the homepage's "ways in" voice: a statement, the
 * first intake question as chips (the choice is carried into /start), and
 * three routes in. ProjectCTA renders it with the shared line; Convert
 * renders it with the page's own line. One tone: the page's two-tone
 * statement, if it has one, is its hero.
 */
export function CloseSection({ id, title, text, kind, need }: { id: string; title: [ReactNode, ReactNode]; text?: ReactNode; kind: "project" | "convert"; need?: NeedId }) {
  return (
    <section className={`${c.close} ${HEAD_FACE}`} data-close={kind} aria-labelledby={id} data-chapter={kind === "project" ? "10|Start a project" : undefined}>
      <div className="container">
        <h2 id={id} className={`t-statement ${c.title}`}>
          {title[0]} {title[1]}
        </h2>
        {text && <p className={c.text}>{text}</p>}
        <div className={c.body}>
          <CloseWays need={need} />
        </div>
      </div>
    </section>
  );
}

/** Per request: whether the page ends with the shared close (ProjectCTA). */
const sharedClose = cache(() => ({ present: false }));

/** Called by ProjectCTA as it renders, so a page's own Convert steps aside. */
export function markSharedClose() {
  sharedClose().present = true;
}

/**
 * A page's own closing line. When the page also ends with the shared close
 * (ProjectCTA) it is not rendered at all, so a page never ships two; on the
 * pages that have no other close it is the close.
 *
 * ProjectCTA always sits later in a page than Convert. So Convert takes the
 * request's flag while it renders, then waits one turn of the event loop:
 * by then the rest of the page has rendered and ProjectCTA, if the page has
 * one, has set it.
 */
export async function Convert({ title, text, primary, secondary }: { title: [string, string]; text: string; primary: Link2; secondary?: Link2; tone?: Tone }) {
  const close = sharedClose();
  await new Promise((done) => setTimeout(done, 0));
  const need = new URL(primary.href, "https://x.invalid").searchParams.get("need");
  // A secondary that is a page of its own (not an anchor, not one of the
  // close's routes) stays as a plain link, so no link is lost when this
  // close steps aside.
  const keep = secondary && secondary.href.startsWith("/") && !CLOSE_ROUTES.includes(secondary.href) ? secondary : null;
  const link = keep && (
    <p className={`container ${s.aside}`}>
      <Link href={keep.href}>
        {keep.label} <Arrow />
      </Link>
    </p>
  );
  if (close.present) return link || null;
  return (
    <>
      {link}
      <CloseSection id="convert-title" kind="convert" title={title} text={text} need={(NEED_IDS as readonly string[]).includes(need ?? "") ? (need as NeedId) : undefined} />
    </>
  );
}

/** Questions buyers ask, answered in place, as one flat list, and marked up
    as an FAQ. */
export function FaqList({ faqs, title = ["What people ask", "before they start."], schema = true }: { faqs: Faq[]; title?: [string, string]; schema?: boolean }) {
  return (
    <Chapter id="faq" eyebrow="Questions" title={title}>
      {schema && <JsonLd data={faqLd(faqs)} />}
      <ul className={s.faqs} role="list">
        {faqs.map((f) => (
          <li key={f.q}>
            <details className={s.faq}>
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

/**
 * Where to go next: a compact "Keep reading" list, one ruled line per page
 * (the /insights model), in place of the related-card wall. Every link the
 * wall carried is here. The heading is always "Keep reading"; `title` is
 * accepted for older callers and not shown.
 */
export function RelatedRail({ entries }: { entries: Entry[]; title?: [string, string] }) {
  if (!entries.length) return null;
  return (
    <section id="related" className={`${s.keep} ${HEAD_FACE}`} aria-labelledby="related-title">
      <div className="container">
        <h2 id="related-title" className={`t-head ${s.keepTitle}`}>
          Keep reading
        </h2>
        <ul className={s.links} role="list" aria-label="Related pages">
          {entries.map((e) => (
            <li key={e.path}>
              <Link href={e.path} className={s.linkRow}>
                <span className={s.linkKind}>{KIND_LABEL[e.kind]}</span>
                <span className={s.linkMain}>
                  <span className={s.linkTitle}>{e.title}</span>
                  <span className={s.linkText}>{e.summary}</span>
                </span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A short run of related links under a plain label (was glass pills). */
export function PillLinks({ label, items }: { label: string; items: Link2[] }) {
  if (!items.length) return null;
  return (
    <div className={s.pillBlock}>
      <p className={s.eyebrow}>{label}</p>
      <ul className={s.pills} role="list">
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href} className={s.pill}>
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

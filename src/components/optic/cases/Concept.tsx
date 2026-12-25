import type { ReactNode } from "react";
import { keepWhole } from "@/components/decisions/page/words";
import { WORK_KIND, type WorkItem } from "@/content/work";
import { Close, Optic, Room, type Ground } from "../Optic";
import o from "../optic.module.css";
import { Buttons } from "./Buttons";
import { Claims } from "./Claims";
import { Plus } from "../Plus";
import { Next, Words, cx, plan } from "./parts";
import { Sentence } from "./Sentence";
import { Threshold } from "./Threshold";
import s from "./concept.module.css";

/*
 * A concept: how we would build for a kind of company, with one working
 * example on the first screen. No client, no result, and the page says so.
 */

type Scene = {
  ground: Ground;
  /** The example, and the one line that says what to do with it. */
  scene: ReactNode;
  title: string;
  says: string;
  /** The example is the title: the name and the reason stand in the corner above it. */
  corner?: boolean;
  lead: string;
  /** How the approach is set: along one line, or as rows. */
  steps: "line" | "rows";
  next: string;
  close: { title: string; lead: string; sun: number };
};

const SCENES: Record<string, Scene> = {
  "the-relaunch": {
    ground: "porcelain",
    title: "Rewrite the sentence. The website, the sales deck and the ad take it from the same place.",
    says: "",
    corner: true,
    lead: "For companies whose product has outgrown its brand. We rebuild positioning, identity and the marketing site as one system, so the story sales tells is the story the market sees.",
    scene: null,
    steps: "line",
    next: "A concept for companies that spend more to grow less. Measurement comes first, because the numbers disagree.",
    close: { title: "Tell us what your product has become", lead: "What it does now, who buys it, and what the old site still says about it.", sun: 28 },
  },
  "the-growth-engine": {
    ground: "void",
    title: "Three platforms, and the same order counted twice",
    says: "Each mark is an order. Choose the rule that decides who gets the credit.",
    lead: "For companies spending more to grow less. We rebuild measurement first, then connect acquisition, landing experience and lifecycle into one system that keeps learning.",
    scene: <Claims />,
    steps: "rows",
    next: "A concept for firms that grow only as fast as their manual work allows.",
    close: { title: "Tell us which number nobody trusts", lead: "Where you spend, what each platform reports, and what the bank says.", sun: 76 },
  },
  "the-operating-layer": {
    ground: "porcelain",
    title: "You decide how sure is sure enough",
    says: "An agent reads each request and says how sure it is of the owner. Below your line, a person reads it first.",
    lead: "For companies whose growth is capped by manual work. We design the workflows, AI systems and dashboards that take the routine steps off the team.",
    scene: <Threshold />,
    steps: "line",
    next: "A concept for software that has grown feature by feature, until every screen has its own idea of a button.",
    close: { title: "Tell us what your team still does by hand", lead: "Where a request arrives, who passes it on, and which spreadsheet gets built on Friday.", sun: 40 },
  },
  "the-product-surface": {
    ground: "void",
    title: "Fourteen buttons that all mean save",
    says: "This is what years of shipping leave behind, and what a design system puts in its place.",
    lead: "For software that has grown feature by feature. We re-architect the experience, build the design system and ship the front end, so the product feels as considered as the company behind it.",
    scene: <Buttons />,
    steps: "rows",
    next: "Our own agreement platform. It reads a contract, takes it to signature and keeps the dates the contract creates.",
    close: { title: "Tell us which screen your customers struggle with", lead: "What they came to do there, where they stop, and what support explains every week.", sun: 60 },
  },
};

export function Concept({ item }: { item: WorkItem }) {
  const c = SCENES[item.slug];
  if (!c) throw new Error(`No scene is written for the concept ${item.slug}.`);
  const other: Ground = c.ground === "void" ? "porcelain" : "void";
  const proof = item.evidence[0];
  return (
    <Optic>
      <Room as="header" ground={c.ground} bleed className={s.open} data-daylight={c.ground === "porcelain" ? "" : undefined} data-concept={item.slug} aria-labelledby="page-title">
        <Words item={item} className={cx(o.wrap, c.corner ? s.corner : s.words)} size={c.corner ? o.title : o.display} lead={c.lead} note={`${WORK_KIND.concept.label}. No client is named and no result is claimed. The example below is made up.`} />
        <section className={s.scene} aria-labelledby="scene-title">
          {c.corner ? (
            <Sentence title={c.title} />
          ) : (
            <>
              <div className={cx(o.wrap, s.says)}>
                <h2 id="scene-title" className={o.title}>
                  {c.title}
                </h2>
                <p className={o.body}>{c.says}</p>
              </div>
              {c.scene}
            </>
          )}
        </section>
      </Room>

      <Room ground={other} aria-labelledby="challenge-title">
        <div className={o.wrap}>
          <h2 id="challenge-title" className={o.headline}>
            The challenge
          </h2>
          <div className={s.what}>
            <p className={cx(o.title, s.challenge)}>{keepWhole(item.challenge)}</p>
            <dl>
              <div>
                <dt>Who it is for</dt>
                <dd>{item.archetype}</dd>
              </div>
              <div>
                <dt>What it takes</dt>
                <dd>{item.disciplines.join(", ")}</dd>
              </div>
            </dl>
          </div>
          <h2 className={cx(o.title, s.second)}>The approach we would take</h2>
          <ol className={s.steps} data-set={c.steps} role="list">
            {item.approach.map((a) => (
              <li key={a.step}>
                <h3 className={o.sub}>{a.step}</h3>
                <p>{a.detail}</p>
              </li>
            ))}
          </ol>
          <div className={s.more}>
            <details className={o.ask}>
              <summary>
                The system we would build
                <Plus />
              </summary>
              <dl>
                {item.system.map((a) => (
                  <div key={a.name}>
                    <dt>{a.name}</dt>
                    <dd>{a.detail}</dd>
                  </div>
                ))}
              </dl>
            </details>
            <details className={o.ask}>
              <summary>
                How it would be measured
                <Plus />
              </summary>
              <p>
                {item.signals.map((x, i) => (i ? x.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase()) : x)).join(", ")}. Each one would be baselined before work begins and reported against throughout, so the system is judged on what it changes.
              </p>
            </details>
            <details className={o.ask}>
              <summary>
                What supports this
                <Plus />
              </summary>
              <p>
                {proof?.claim}: {proof?.support.replace(/^An/, "an")}
              </p>
            </details>
          </div>
        </div>
      </Room>

      <Next item={item} ground={c.ground} line={c.next} />
      <Close title={c.close.title} lead={c.close.lead} href="/start?from=work" sun={c.close.sun}>
        {plan}
      </Close>
    </Optic>
  );
}

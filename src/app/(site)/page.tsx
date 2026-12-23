import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { IntelligenceEngine } from "@/components/home/IntelligenceEngine";
import { PillarsMoment } from "@/components/home/PillarsMoment";
import { ProductMoment } from "@/components/home/ProductMoment";
import { WorkflowCanvas } from "@/components/home/WorkflowCanvas";
import { BackEndPanel, FrontEndPanel, Pipeline } from "@/components/home/Engineering";
import { Production } from "@/components/home/Production";
import { EngSwitch } from "@/components/home/EngSwitch";
import { TeamAgents } from "@/components/home/TeamAgents";
import { Integrations } from "@/components/home/Integrations";
import { FlowTheater } from "@/components/flows/FlowTheater";
import { FLOWS, HOME_FLOWS } from "@/content/flows";
import { StreamFaqs } from "@/components/answers/Chat";
import { JsonLd } from "@/components/seo/blocks";
import { faqLd } from "@/seo/jsonld";
import { HomeClose } from "@/components/home/HomeClose";
import { rise } from "@/components/kit/Kit";
import kit from "@/components/kit/kit.module.css";
import { Backdrop, GlowFrame, PointerLight } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { Button, Arrow } from "@/components/ui/Button";
import { published } from "@/seo/registry";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { LogoSlug } from "@/content/logos";
import s from "@/components/home/home.module.css";
import { brand } from "@/config/brand";

/* Title, description and picture come from the layout; the address is said here, so no other page inherits it. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * The home page, in the order a buyer's questions arrive:
 *   Hero         What do you do?            the intelligence engine, objective → outcome
 *   Pillars      What exactly do you do?    Build · Automate · Grow
 *   Teams        Where would it help us?    agents by department
 *   Automation   What does that look like?  a workflow with a human fork
 *   Integrations Will it work with our stack? the systems it connects
 *   Flows        Show me it working.        real tools, played end to end
 *   Engineering  Can you build the software? front end, back end, pipeline
 *   Product      What does it become?       scattered work → one system (real portal)
 *   Production   Will it hold up?           evals, guardrails, people, cost
 *   Cadence      How do you work?           five steps, one owner
 *   Questions    What should I know?        straight answers
 *   FAQ          The last objections        answered, streamed, in schema
 */

/** What we build with. A mark where the owner permits redistribution; the name alone otherwise. */
const STACK: [string, LogoSlug | null][] = [
  ["TypeScript", "typescript"],
  ["React", "react"],
  ["Next.js", "nextdotjs"],
  ["Node.js", "nodedotjs"],
  ["Python", "python"],
  ["PostgreSQL", "postgresql"],
  ["Redis", "redis"],
  ["OpenAI", null],
  ["Anthropic", "anthropic"],
  ["LangGraph", "langgraph"],
  ["n8n", "n8n"],
  ["Supabase", "supabase"],
  ["AWS", null],
  ["Vercel", "vercel"],
];

const STEPS = [
  ["Map", "We sit with the people doing the work and write down the process as it really runs, with its exceptions and costs."],
  ["Prototype", "A working version on your real data, in front of the people who'll use it, before anything is hardened."],
  ["Evaluate", "A test set from your own cases, scored. We tune until it clears the bar you set, or tell you it won't."],
  ["Launch", "Shipped behind approvals and limits, with logs, alerts and a rollback, to a small group first."],
  ["Operate", "Monitored, measured against the baseline and improved, or handed over with the docs to run it."],
];

const FAQS = [
  {
    q: `What does ${brand.name} build?`,
    a: "AI agents that work inside your tools, workflow automation between your systems, and the web apps, portals and internal tools around them, front end to back end. We also run the growth work (search, paid media, conversion) that brings demand into those systems.",
  },
  {
    q: "Will it work with the software we already use?",
    a: "Usually, yes. Most business systems have an API or webhooks, and that's what we build on: CRMs, help desks, accounting, email, chat, databases. Where a system has no usable API, we say so early and find the next-best route rather than promising one.",
  },
  {
    q: "How do you stop an AI agent from making costly mistakes?",
    a: "Four ways. We test it against a set of your real cases before launch. We constrain what it can read, write and say. We put a person in front of anything costly, public or irreversible. And we log every step so a wrong answer can be traced and fixed. Some tasks shouldn't be given to a model at all, and we'll tell you which.",
  },
  {
    q: "Where does our data go?",
    a: "Only where it needs to. We review each model provider's retention and training terms with you, redact personal data before it reaches a model where we can, and can run on your own cloud account. Access is scoped per agent and logged.",
  },
  {
    q: "Who owns the code and the workflows?",
    a: "You do. Code lives in your repository, workflows in your accounts, with documentation your team can run from. We can keep operating and improving the system, or hand it over.",
  },
  {
    q: "How does an engagement start?",
    a: "With the work itself. We map one process with the people who run it, estimate what automating it is worth, and build a working prototype on your real data before anything is hardened or launched widely.",
  },
];

const QUESTIONS = [
  "what-is-an-ai-agent",
  "how-much-does-it-cost-to-build-an-ai-agent",
  "ai-agent-vs-chatbot",
  "n8n-vs-zapier-vs-make",
  "how-much-does-it-cost-to-build-a-web-app",
  "front-end-vs-back-end-development",
  "what-is-rag-in-ai",
  "how-to-rank-in-ai-overviews",
];

function Head({ id, label, title, lead }: { id: string; label: string; title: [string, string]; lead: string }) {
  return (
    <header className={s.head}>
      <p className={s.label} data-reveal="fade">
        <i aria-hidden="true" />
        {label}
      </p>
      <h2 id={id} className={s.h2} data-reveal="up">
        {title[0]} <span>{title[1]}</span>
      </h2>
      <p className={s.lead} data-reveal="up" style={{ "--reveal-delay": "80ms" } as CSSProperties}>
        {lead}
      </p>
    </header>
  );
}

export default function Home() {
  const questions = QUESTIONS.map((slug) => published.answers.find((a) => a.slug === slug)).filter((a) => a !== undefined);

  return (
    <>
      {/* ---- Hero ---------------------------------------------------- */}
      <section className={s.hero} aria-labelledby="hero-title" data-above="" data-light="silver" data-grain="live">
        <Backdrop />
        <div className={s.heroBeam} aria-hidden="true" />
        <div className={`container ${s.heroInner}`}>
          <Link href="/answers/what-is-an-ai-agent" className={`${s.pill} ${pm.rise}`} style={rise(0)}>
            <span className={s.pillTag}>AI agents</span>
            What makes one production-ready
            <Arrow />
          </Link>
          <h1 id="hero-title" className={s.h1}>
            <span className={`${pm.rise} ${pm.ink}`} style={rise(1)}>AI that does the work.</span>
            <span className={`${pm.rise} ${kit.tone}`} style={rise(2)}>Software that holds it together.</span>
          </h1>
          <p className={`${s.heroLead} ${pm.rise}`} style={rise(3)}>
            {brand.name} designs and engineers AI agents, workflow automation and the web apps around them, front end to back end, with the evaluation, guardrails and monitoring that production needs.
          </p>
          <div className={`${s.ctas} ${pm.rise}`} style={rise(4)}>
            <Button href="/start" size="lg" arrow magnetic>
              Start a project
            </Button>
            <Button href="#build" size="lg" variant="secondary">
              See what we build
            </Button>
          </div>
        </div>

        <figure className={`container ${s.stage}`}>
          <div className={s.frame}>
            <GlowFrame>
              <IntelligenceEngine />
            </GlowFrame>
          </div>
          <figcaption className="sr-only">
            <span className="sr-only">
              An example run: a demo request is read, checked against the playbook and planned; the reply waits for a sales lead&apos;s approval, then the call is booked and the deal opened.
            </span>
          </figcaption>
        </figure>

        <div className={s.stack}>
          <p className={s.stackLabel}>Built with</p>
          <div className={s.marquee}>
            {[0, 1].map((k) => (
              <ul key={k} role="list" aria-label={k ? undefined : "Technologies we build with"} aria-hidden={k ? true : undefined}>
                {STACK.map(([name, slug]) => (
                  <li key={name}>
                    {slug && <BrandLogo slug={slug} size={22} className={s.logo} />}
                    {name}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Pillars ------------------------------------------------ */}
      <section id="build" className={s.section} aria-labelledby="build-title">
        <div className="container">
          <Head id="build-title" label="What we do" title={["Build. Automate. Grow.", "Three pillars, one system."]} lead="Software gives the work somewhere solid to live, automation and agents do the work, and growth brings in the demand the system was built to handle. Engage one pillar or all three." />
          <PillarsMoment />
        </div>
      </section>

      {/* ---- Teams -------------------------------------------------- */}
      <section className={s.section} aria-labelledby="teams-title" data-light="matte">
        <div className="container">
          <Head id="teams-title" label="Where it helps" title={["Every team has work", "a system should do."]} lead="The best first agent is rarely the flashiest. It's the repetitive, rules-heavy work that eats hours every week, with a clear place for a person to stay in charge." />
          <TeamAgents />
        </div>
      </section>

      {/* ---- Automation --------------------------------------------- */}
      <section className={s.section} aria-labelledby="flow-title" data-light="matte">
        <div className="container">
          <Head id="flow-title" label="Automation" title={["The model decides the route.", "A person owns the fork."]} lead="Most automations fail quietly at the edges. Ours log every run, with the model's reasoning, and send what a retry can't fix to a named owner." />
          <figure className={s.wide} data-reveal="up">
            <GlowFrame>
              <WorkflowCanvas />
            </GlowFrame>
          </figure>
        </div>
      </section>

      {/* ---- Integrations ------------------------------------------- */}
      <section className={s.section} aria-labelledby="int-title" data-light="silver">
        <div className="container">
          <Head id="int-title" label="Integrations" title={["It works inside your stack,", "not next to it."]} lead="Agents are only useful if they can read and act where the work already lives. We connect to the systems you run, through typed, monitored integrations your team can see." />
          <div data-reveal="up">
            <Integrations />
          </div>
          <p className={s.caption}>And anything else with an API or webhooks. Logos and names belong to their owners and show common integration targets, not partnerships or endorsements.</p>
        </div>
      </section>

      {/* ---- Flows ------------------------------------------------- */}
      <section className={s.section} aria-labelledby="flows-title" data-light="matte">
        <div className="container">
          <Head id="flows-title" label="Flows in motion" title={["Watch the work move", "between your tools."]} lead="The systems you already use, played end to end: what triggers the flow, where the model decides, where a person signs off and what lands in each tool." />
          <div data-reveal="up">
            <FlowTheater featured flows={HOME_FLOWS.map((id) => FLOWS.find((f) => f.id === id)!)} />
          </div>
          <p className={s.more}>
            <Link href="/automations">
              See every example <Arrow />
            </Link>
          </p>
        </div>
      </section>

      {/* ---- Engineering -------------------------------------------- */}
      <section className={s.section} aria-labelledby="eng-title" data-light="silver" data-light-at="left">
        <div className="container">
          <Head id="eng-title" label="Engineering" title={["Front end to back end.", "One team, one codebase."]} lead="The agent is only as good as the software around it. We build both sides, typed end to end and tested on every change." />
          <PointerLight>
          <EngSwitch
            front={
              <article className={s.engCard} data-spot="" data-reveal="up">
                <div className={s.engText}>
                  <p className={s.pillarLabel}>Front end</p>
                  <h3>Fast, accessible interfaces your team can extend.</h3>
                  <p>React and Next.js on a design system, with performance and accessibility budgets agreed before the first screen ships.</p>
                </div>
                <FrontEndPanel />
              </article>
            }
            back={
              <article className={s.engCard} data-spot="" data-reveal="up" style={{ "--reveal-delay": "100ms" } as CSSProperties}>
                <div className={s.engText}>
                  <p className={s.pillarLabel}>Back end</p>
                  <h3>APIs, data and jobs that stay up when things go wrong.</h3>
                  <p>Typed APIs, Postgres, queues and background workers, with retries, idempotency and tracing built in from the first endpoint.</p>
                </div>
                <BackEndPanel />
              </article>
            }
          />
          </PointerLight>
          <div className={s.pipeRow}>
            <p className={s.pipeLabel}>Every change</p>
            <Pipeline />
          </div>
        </div>
      </section>

      {/* ---- Product ------------------------------------------------ */}
      <section className={s.section} aria-labelledby="product-title" data-light="matte" data-light-at="right">
        <div className="container">
          <Head id="product-title" label="Product transformation" title={["From scattered threads", "to one system people log into."]} lead="Most operations live in inbox threads, spreadsheets and status meetings. The software we build gives that work one home." />
          <ProductMoment />
        </div>
      </section>

      {/* ---- Production --------------------------------------------- */}
      <section className={s.section} aria-labelledby="prod-title" data-light="matte">
        <div className="container">
          <Head id="prod-title" label="Production, not demos" title={["Impressive in a meeting is easy.", "Reliable on a Tuesday is the work."]} lead="Six things every agent we ship has from day one, because a confident wrong answer at scale costs more than the work it saved." />
          <PointerLight>
            <Production />
          </PointerLight>
        </div>
      </section>

      {/* ---- Cadence ------------------------------------------------- */}
      <section className={s.section} aria-labelledby="ship-title" data-light="matte">
        <div className="container">
          <Head id="ship-title" label="How we work" title={["Small team, senior people,", "working software early."]} lead="One accountable lead, the engineers and designers doing the work, and a working version in your hands long before a big launch." />
          <ol className={s.steps} role="list" data-stagger="">
            {STEPS.map(([t, d], i) => (
              <li key={t} style={{ "--i": i } as CSSProperties}>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---- Questions ---------------------------------------------- */}
      {questions.length > 0 && (
        <section className={s.section} aria-labelledby="q-title" data-light="silver" data-light-at="left">
          <div className="container">
            <Head id="q-title" label="Answers" title={["Straight answers", "to what buyers ask first."]} lead="What agents are, what they cost, which tools fit and how the software around them gets built, answered in the first paragraph." />
            <ul className={s.questions} role="list" data-stagger="">
              {questions.map((a) => (
                <li key={a.slug}>
                  <Link href={`/answers/${a.slug}`}>
                    <span className={s.qTopic}>{a.topic}</span>
                    <span className={s.qText}>{a.question}</span>
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
            <p className={s.more}>
              <Link href="/answers">
                All answers <Arrow />
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* ---- FAQ ----------------------------------------------------- */}
      <section className={s.section} aria-labelledby="faq-title" data-light="matte">
        <JsonLd data={faqLd(FAQS)} />
        <div className="container">
          <Head id="faq-title" label="Questions" title={["Before you ask,", "here's the answer."]} lead="Open one and it answers itself." />
          <StreamFaqs faqs={FAQS} quiet />
        </div>
      </section>

      <HomeClose />
    </>
  );
}


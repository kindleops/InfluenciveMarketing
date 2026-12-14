import Link from "next/link";
import { brand } from "@/config/brand";
import { published } from "@/seo/registry";
import { JsonLd } from "@/components/seo/blocks";
import { faqLd } from "@/seo/jsonld";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { LogoSlug } from "@/content/logos";
import { Stage3Nav } from "@/components/stage3/nav";
import { Stage3Footer } from "@/components/stage3/footer";
import { HeroA } from "./hero/HeroA";
import { HeroB } from "./hero/HeroB";
import { HeroC } from "./hero/HeroC";
import { IllustrativeRuns } from "./runs/IllustrativeRuns";
import { Pillars } from "./tiles/Pillars";
import { Teams } from "./tiles/Teams";
import { Integrations } from "./tiles/Integrations";
import { RouteFork } from "./flows/RouteFork";
import { FlowsInMotion } from "./flows/FlowsInMotion";
import { FrontEndBuild } from "./eng/FrontEndBuild";
import { BackEndTrace } from "./eng/BackEndTrace";
import { Pipeline } from "./eng/Pipeline";
import { Transformation } from "./transform/Transformation";
import { Tuesday } from "./reliability/Tuesday";
import { Safeguards } from "./safeguards/Safeguards";
import { Cadence } from "./Cadence";
import { Faq } from "./Faq";
import { HeroSwitch } from "./HeroSwitch";
import { Marquee } from "./live/Marquee";
import s from "./home.module.css";

/*
 * The homepage, revised (founder directive F-14D-HOME). The pre-Stage-3
 * homepage is the foundation: the same sections, in the order a buyer's
 * questions arrive, each rebuilt so the technology is visibly working.
 *
 *   Hero          What do you do?            one of three alternatives (a, b, c)
 *   Runs          Show me.                   illustrative runs, objective → outcome
 *   Pillars       What exactly do you do?    Build · Automate · Grow, each alive
 *   Teams         Where would it help us?    agents by department, each alive
 *   Automation    What does that look like?  the model decides, a person owns the fork
 *   Integrations  Will it work with our stack? live data exchange
 *   Flows         Show me it working.        real tools, played end to end
 *   Engineering   Can you build the software? front end assembling, back end tracing
 *   Product       What does it become?       the transformation, witnessed
 *   Production    Will it hold up?           a Tuesday under load, then six safeguards
 *   Cadence       How do you work?           five steps, one owner
 *   Answers       What should I know?        straight answers
 *   FAQ           The last objections        answered
 *   Ways in       Where do we start?         one consistent set of three
 */

export type HeroVariant = "a" | "b" | "c";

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
    q: "Who does the work?",
    a: "A small senior team: one accountable lead, with the engineers and designers who build the system. Agents and automation do parts of the work inside our own delivery too, always with a named person reviewing what ships.",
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

const WAYS = [
  { href: "/start", k: "Brief", title: "Start a project", text: "Tell us what you need built, automated or grown. A person reads every brief and replies with next steps." },
  { href: "/architect", k: "Plan", title: "Plan it with Project Architect", text: "Describe the project and get a structured scope, phases and the questions to settle first, before any call." },
  { href: "/intelligence", k: "Ask", title: `Ask ${brand.name} Intelligence`, text: "Ask how something would work, what it involves or whether it fits. Answers cite the pages they come from." },
];

function Head({ id, label, title, lead }: { id: string; label: string; title: [string, string]; lead: string }) {
  return (
    <header className={s.head}>
      <p className={s.label}>{label}</p>
      <h2 id={id} className={s.h2}>
        {title[0]} <span>{title[1]}</span>
      </h2>
      <p className={s.lead}>{lead}</p>
    </header>
  );
}

export function HomeView({ hero }: { hero: HeroVariant }) {
  const questions = QUESTIONS.map((slug) => published.answers.find((a) => a.slug === slug)).filter((a) => a !== undefined);
  const Hero = hero === "b" ? HeroB : hero === "c" ? HeroC : HeroA;

  return (
    <div className={s.page}>
      <Stage3Nav tone="dark" current="home" />
      <main id="main">
        <Hero />

        <div className={s.stack}>
          <p className={s.stackLabel}>Built with</p>
          <Marquee className={s.marquee} buttonClassName={s.marqueeBtn}>
            {[0, 1].map((k) => (
              <ul key={k} role="list" aria-label={k ? undefined : "Technologies we build with"} aria-hidden={k ? true : undefined}>
                {STACK.map(([name, slug]) => (
                  <li key={name}>
                    {slug && <BrandLogo slug={slug} size={20} className={s.logo} />}
                    {name}
                  </li>
                ))}
              </ul>
            ))}
          </Marquee>
        </div>

        <section id="runs" className={s.section} aria-labelledby="runs-title">
          <div className={s.wrap}>
            <Head id="runs-title" label="Illustrative runs" title={["Give it an objective.", "Watch the work get done."]} lead="A business objective goes in. The system reads it, researches, decides, calls the tools, coordinates the agents, updates the records, drafts what needs drafting, waits for a person where it should and verifies the result before calling it done." />
            <IllustrativeRuns />
          </div>
        </section>

        <section id="build" className={s.section} aria-labelledby="build-title">
          <div className={s.wrap}>
            <Head id="build-title" label="What we do" title={["Build. Automate. Grow.", "Three pillars, one system."]} lead="Software gives the work somewhere solid to live, automation and agents do the work, and growth brings in the demand the system was built to handle. Engage one pillar or all three." />
            <Pillars />
          </div>
        </section>

        <section className={s.section} aria-labelledby="teams-title">
          <div className={s.wrap}>
            <Head id="teams-title" label="Where it helps" title={["Every team has work", "a system should do."]} lead="The best first agent is rarely the flashiest. It's the repetitive, rules-heavy work that eats hours every week, with a clear place for a person to stay in charge." />
            <Teams />
          </div>
        </section>

        <section className={s.section} aria-labelledby="flow-title">
          <div className={s.wrap}>
            <Head id="flow-title" label="Automation" title={["The model decides the route.", "A person owns the fork."]} lead="Most automations fail quietly at the edges. Ours log every run, retry what can be retried and send the rest to a named owner, with the model's reasoning attached." />
            <RouteFork />
          </div>
        </section>

        <section className={s.section} aria-labelledby="int-title">
          <div className={s.wrap}>
            <Head id="int-title" label="Integrations" title={["It works inside your stack,", "not next to it."]} lead="Agents are only useful if they can read and act where the work already lives. We connect to the systems you run, through typed, monitored integrations your team can see." />
            <Integrations />
            <p className={s.note}>And anything else with an API or webhooks. Logos and names belong to their owners and show common integration targets, not partnerships or endorsements.</p>
          </div>
        </section>

        <section id="flows" className={s.section} aria-labelledby="flows-title" data-band="cobalt">
          <div className={s.wrap}>
            <Head id="flows-title" label="Flows in motion" title={["Watch the work move", "between your tools."]} lead="Common tools, illustrative events, played end to end: what triggers the flow, where the model decides, where a person signs off and what lands in each tool." />
            <FlowsInMotion />
            <p className={s.more}>
              <Link href="/automations">See every example</Link>
            </p>
          </div>
        </section>

        <section className={s.section} aria-labelledby="eng-title">
          <div className={s.wrap}>
            <Head id="eng-title" label="Engineering" title={["Front end to back end.", "One team, one codebase."]} lead="The agent is only as good as the software around it. We build the interfaces people use and the services behind them, typed end to end and tested on every change." />
            <div className={s.eng}>
              <article className={s.engItem}>
                <div className={s.engText}>
                  <p className={s.kicker}>Front end</p>
                  <h3>Fast, accessible interfaces your team can extend.</h3>
                  <p>React and Next.js on a design system, with performance and accessibility budgets agreed before the first screen ships.</p>
                </div>
                <FrontEndBuild />
              </article>
              <article className={s.engItem}>
                <div className={s.engText}>
                  <p className={s.kicker}>Back end</p>
                  <h3>APIs, data and jobs that stay up when things go wrong.</h3>
                  <p>Typed APIs, Postgres, queues and background workers, with retries, idempotency and tracing built in from the first endpoint.</p>
                </div>
                <BackEndTrace />
              </article>
            </div>
            <div className={s.pipe}>
              <p className={s.kicker}>Every change</p>
              <Pipeline />
            </div>
          </div>
        </section>

        <section className={s.section} aria-labelledby="product-title">
          <div className={s.wrap}>
            <Head id="product-title" label="Product transformation" title={["From scattered threads", "to one system people log into."]} lead="Most operations live in inbox threads, spreadsheets and status meetings. The software we build gives that work one home, with the decisions, approvals and progress in plain view." />
            <Transformation />
          </div>
        </section>

        <section className={s.section} aria-labelledby="prod-title">
          <div className={s.wrap}>
            <Head id="prod-title" label="Production, not demos" title={["Impressive in a meeting is easy.", "Reliable on a Tuesday is what works."]} lead="A Tuesday afternoon: a provider times out, a request arrives malformed, a refund needs a person. Here is the system handling it, then the six things every agent we ship has from day one." />
            <Tuesday />
          </div>
        </section>

        <section className={s.section} aria-labelledby="six-title">
          <div className={s.wrap}>
            <Head id="six-title" label="From day one" title={["Six things every agent", "we ship has from day one."]} lead="Because a confident wrong answer at scale costs more than the work it’s saved." />
            <Safeguards />
          </div>
        </section>

        <section className={s.section} aria-labelledby="ship-title">
          <div className={s.wrap}>
            <Head id="ship-title" label="How we work" title={["Small team, senior people,", "working software early."]} lead="One accountable lead, the engineers and designers doing the work, and a working version in your hands long before a big launch. Agents help inside our delivery; a named person reviews everything that ships." />
            <Cadence />
          </div>
        </section>

        {questions.length > 0 && (
          <section className={s.section} aria-labelledby="q-title">
            <div className={s.wrap}>
              <Head id="q-title" label="Answers" title={["Straight answers", "to what buyers ask first."]} lead="What agents are, what they cost, which tools fit and how the software around them gets built, answered in the first paragraph." />
              <ul className={s.questions} role="list">
                {questions.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/answers/${a.slug}`}>
                      <span className={s.qTopic}>{a.topic}</span>
                      <span className={s.qText}>{a.question}</span>
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M3 8h10M9 4l4 4-4 4" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className={s.more}>
                <Link href="/answers">All answers</Link>
              </p>
            </div>
          </section>
        )}

        <section className={s.section} aria-labelledby="faq-title">
          <JsonLd data={faqLd(FAQS)} />
          <div className={s.wrap}>
            <Head id="faq-title" label="Questions" title={["Before you ask,", "here's the answer."]} lead="The questions that come up in every first conversation." />
            <Faq faqs={FAQS} />
          </div>
        </section>

        <section className={s.ways} aria-labelledby="ways-title">
          <div className={s.wrap}>
            <h2 id="ways-title" className={s.waysTitle}>
              The next version of your company <span>starts here.</span>
            </h2>
            <ul className={s.waysList} role="list">
              {WAYS.map((w) => (
                <li key={w.href}>
                  <Link href={w.href} className={s.way}>
                    <span className={s.wayK}>{w.k}</span>
                    <span className={s.wayT}>{w.title}</span>
                    <span className={s.wayD}>{w.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Stage3Footer tone="dark" />
      <HeroSwitch current={hero} />
    </div>
  );
}

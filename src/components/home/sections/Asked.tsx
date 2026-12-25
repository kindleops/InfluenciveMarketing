import Link from "next/link";
import { Questions, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { brand } from "@/config/brand";
import { faqLd } from "@/seo/jsonld";
import { published } from "@/seo/registry";
import s from "./asked.module.css";

const FAQS = [
  {
    q: `What does ${brand.name} build?`,
    a: "AI agents that work inside your tools, workflow automation between your systems, and the web apps, portals and internal tools around them, front end to back end. We also run the growth work (search, paid media, conversion) that brings demand into those systems.",
  },
  {
    q: "Will it work with the software we already use?",
    a: "Usually, yes. Most business systems have an API or webhooks, and that\u2019s what we build on: CRMs, help desks, accounting, email, chat, databases. Where a system has no usable API, we say so early and find the next-best route rather than promising one.",
  },
  {
    q: "How do you stop an AI agent from making costly mistakes?",
    a: "Four ways. We test it against a set of your real cases before launch. We constrain what it can read, write and say. We put a person in front of anything costly, public or irreversible. And we log every step so a wrong answer can be traced and fixed. Some tasks shouldn\u2019t be given to a model at all, and we\u2019ll tell you which.",
  },
  {
    q: "Where does our data go?",
    a: "Only where it needs to. We review each model provider\u2019s retention and training terms with you, redact personal data before it reaches a model where we can, and can run on your own cloud account. Access is scoped per agent and logged.",
  },
  {
    q: "Who owns the code and the workflows?",
    a: "You do, under the agreement we sign. Code lives in your repository, workflows in your accounts, with documentation your team can run from. We can keep operating and improving the system, or hand it over.",
  },
  {
    q: "How does an engagement start?",
    a: "With the work itself. We map one process with the people who run it, estimate what automating it is worth, and build a working prototype on your real data before anything is hardened or launched widely.",
  },
];

const LONGER = [
  "what-is-an-ai-agent",
  "how-much-does-it-cost-to-build-an-ai-agent",
  "ai-agent-vs-chatbot",
  "n8n-vs-zapier-vs-make",
  "how-much-does-it-cost-to-build-a-web-app",
  "front-end-vs-back-end-development",
  "what-is-rag-in-ai",
  "how-to-rank-in-ai-overviews",
];

/** The last objections, answered in place, then the longer answers as links. */
export function Asked() {
  const longer = LONGER.map((slug) => published.answers.find((a) => a.slug === slug)).filter((a) => a !== undefined);
  return (
    <Room ground="void" className={s.room} aria-labelledby="faq-title">
      <JsonLd data={faqLd(FAQS)} />
      <Questions title="What buyers ask first" faqs={FAQS} />
      <nav className={`${o.wrap} ${s.longer}`} aria-label="Longer answers">
        <h3 className={o.sub}>Longer answers</h3>
        <ul role="list">
          {longer.map((a) => (
            <li key={a.slug}>
              <Link href={`/answers/${a.slug}`}>{a.question}</Link>
            </li>
          ))}
          <li>
            <Link href="/answers">All answers</Link>
          </li>
        </ul>
      </nav>
    </Room>
  );
}

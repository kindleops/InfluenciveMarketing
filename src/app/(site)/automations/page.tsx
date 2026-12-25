import type { Metadata } from "next";
import Link from "next/link";
import { FlowLibrary } from "@/components/flows/FlowLibrary";
import { FlowRoute } from "@/components/flows/FlowRoute";
import { Close, Crumbs, Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import s from "@/components/optic/operations/automations.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { FLOWS } from "@/content/flows";
import { capitalized, inWords } from "@/lib/words";
import { breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

const description = "Example automations across real tools, by department, industry and stack: orders to QuickBooks, leads to HubSpot, AI-drafted replies and proposals.";

/** The library's size in words, so the copy stays true as flows are added. */
const count = inWords(FLOWS.length);
const Count = capitalized(count);

export const metadata: Metadata = pageMetadata({
  title: "Automation Examples Across Your Tools",
  description,
  path: "/automations",
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Automation examples", path: "/automations" },
];
const NEXT = [
  { label: "AI automation", href: "/services/ai-automation" },
  {
    label: "Workflow & process automation",
    href: "/services/workflow-automation",
  },
  { label: "AI agent development", href: "/services/ai-agent-development" },
  { label: "n8n vs Zapier vs Make", href: "/answers/n8n-vs-zapier-vs-make" },
  {
    label: "What AI automation costs",
    href: "/answers/how-much-does-ai-automation-cost",
  },
];
const START = "/start?need=automation";

/**
 * The automation library: example flows across the third-party systems
 * companies already run, one of them at work as the page opens, then all of
 * them in a list. Examples of what we build, not records of client work.
 */
export default function AutomationsPage() {
  return (
    <Optic>
      <JsonLd data={breadcrumbLd(TRAIL)} />
      <Room ground="void" className={s.opening} aria-labelledby="page-title">
        <div className={`${o.wrap} ${s.words}`}>
          <div className={s.trail}>
            <Crumbs trail={TRAIL} />
          </div>
          <h1 id="page-title" className={o.headline}>
            Automation examples, running in your tools
          </h1>
          <p className={`${o.lede} ${s.lede}`}>{Count} flows of the kind we build, in systems you probably already pay for. Every value on screen is an example.</p>
          <div className={`${o.actions} ${s.actions}`}>
            <Button href={START} arrow>
              Automate something
            </Button>
            <a href="#library" className={o.link}>
              See all {count}
            </a>
          </div>
        </div>
        <div id="theater" className={s.theater}>
          <FlowRoute flows={FLOWS} label="Example automations" log={false} opens className={s.tools} />
        </div>
      </Room>

      <Room ground="porcelain" id="library" aria-labelledby="library-title">
        <div className={`${o.wrap} ${s.library}`}>
          <header>
            <h2 id="library-title" className={o.headline}>
              {Count} flows, step by step
            </h2>
            <p className={o.body}>Across sales, marketing, finance, operations and support: what triggers each one, where a model decides, where a person signs off, and what lands in every tool.</p>
          </header>
          <FlowLibrary flows={FLOWS} />
        </div>
      </Room>

      <Room ground="void" id="build" aria-labelledby="build-title">
        <div className={`${o.wrap} ${s.build}`}>
          <div>
            <h2 id="build-title" className={o.headline}>
              Have one built for your tools
            </h2>
            <p className={o.lede}>Every flow here is a starting shape. Yours will have its own systems, exceptions and approvals, and we build it to be logged, retried and owned by someone on your team.</p>
          </div>
          <nav aria-label="Where to go next">
            <ul role="list">
              {NEXT.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={o.title}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Room>

      <Close title="Pick the one you would run first" lead="Tell us the tools it starts and ends in. We will sketch how it could run." href="/start?from=automations">
        <Link href="/architect" className={o.link}>
          Plan it with Project Architect
        </Link>
      </Close>
    </Optic>
  );
}

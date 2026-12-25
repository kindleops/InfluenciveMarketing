import Link from "next/link";
import { WorkflowDemo } from "@/components/bench/eng/workflow/Demo";
import { DisciplinePage } from "@/components/optic/DisciplinePage";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { Arriving } from "./Arriving";
import { Workflows } from "./Workflows";
import s from "./page.module.css";

/*
 * /services/workflow-automation. Work travels by itself until a person has
 * to sign: the capsule in its tube, one request run, retried and recorded,
 * the passage of a bill the visitor may spoil, the platform question, then
 * the work in the order it is done.
 */
const AREAS: { title: string; text: string; items: string }[] = [
  { title: "Process mapping", text: "Every step, system, decision and exception, from the people who do the work.", items: "Walk-throughs, exceptions, steps to remove" },
  { title: "Platform choice", text: "n8n, Make, Zapier, your existing platform or code, chosen by who will maintain it.", items: "Volume, hosting, data rules, cost per run" },
  { title: "The build", text: "Triggers, mapping, branches and integrations, tested against real scenarios.", items: "Versioned workflows, credential store, test runs" },
  { title: "Reliability", text: "Runs that survive timeouts, rate limits and the same webhook arriving twice.", items: "Idempotency keys, retries with backoff, error queue" },
  { title: "AI steps", text: "A model only where a step reads free text, with structured output and a review path.", items: "Classification, drafting, validation" },
  { title: "Ownership", text: "A catalog of every workflow, its owner and what to do when it fails.", items: "Documentation, failure alerts, expiring credentials" },
];

export function WorkflowsPage() {
  const photo = photograph("workflow-tube");
  return (
    <DisciplinePage
      slug="workflow-automation"
      h1="Map the process first, then let it run"
      lead="Workflows across the tools you already pay for, in n8n, Make, Zapier or code, with retries, safe repeats and an owner for every failure."
      aside={{ label: "Which platform?", href: "#platform" }}
      still={photo && { ...photo, measure: 10, over: photograph("workflow-tube", "base", "capsule", "front") && <Arriving /> }}
      watch={{ title: "A no-heat call, handled by itself", lead: "A request comes in at night. The workflow finds the customer, pages the technician and drafts the estimate, and tries again when a system is busy." }}
      demo={<WorkflowDemo />}
      close={{ title: "Which process needs a push?", lead: "Tell us the steps and the tools. We reply with what we would remove and automate.", sun: 34 }}
    >
      <Workflows />
      <Room ground="porcelain" id="scope" aria-labelledby="scope-title">
        <div className={`${o.wrap} ${o.scope}`} data-set="beside">
          <div className={o.scopeHead}>
            <h2 id="scope-title" className={`${o.headline} ${s.title}`}>
              We cross steps out before we build
            </h2>
            <p className={`${o.lede} ${s.lead}`}>The map comes first. Often it shows steps that can simply be removed before anything is automated.</p>
          </div>
          <ul className={o.areas} role="list">
            {AREAS.map((a) => (
              <li key={a.title}>
                <h3 className={o.title}>{a.title}</h3>
                <p className={`${o.body} ${s.text}`}>{a.text}</p>
                <p className={o.small}>{a.items}</p>
              </li>
            ))}
          </ul>
          <div className={o.last}>
            <h3 className={o.sub}>We would talk you out of</h3>
            <ul className={s.not} role="list">
              <li>A process still being invented. Automation would freeze the wrong version.</li>
              <li>Dozens of workflows built with no owner or documentation.</li>
              <li>
                Work that happens a handful of times a month. If it needs reading and judgment, see{" "}
                <Link href="/services/ai-automation" className={o.link}>
                  AI automation
                </Link>
                .
              </li>
            </ul>
          </div>
        </div>
      </Room>
    </DisciplinePage>
  );
}

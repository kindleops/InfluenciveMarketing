import Link from "next/link";
import { WorkflowDemo } from "@/components/bench/eng/workflow/Demo";
import env from "../../material/environments.module.css";
import { Page } from "@/components/kit/Kit";
import { DisciplinePage } from "@/components/optic/DisciplinePage";
import { Workflows } from "./Workflows";
import s from "./page.module.css";

/*
 * /services/workflow-automation. The film (one request run, retried and
 * recorded), the passage of a bill with the platform question, then the work
 * in the order it is done: crossed out first, built after.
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
  return (
    <DisciplinePage
      slug="workflow-automation"
      h1="Map the process first, then let it run"
      lead="Workflows across the tools you already pay for, in n8n, Make, Zapier or code, with retries, safe repeats and an owner for every failure."
      aside={{ label: "Which platform?", href: "#platform" }}
      watch={{ title: "One request, through five tools", lead: "It arrives by web form. When a step fails it is tried again without doing anything twice." }}
      demo={<WorkflowDemo />}
      close={{ title: "Which process needs a push?", lead: "Tell us the steps and the tools. We reply with what we would remove and automate." }}
    >
      <Page>
        <Workflows />
        <section className={`${env.porcelain} ${s.work}`} id="scope" aria-labelledby="scope-title">
          <div className={s.wrap}>
            <div className={s.head}>
              <h2 id="scope-title">First we cross things out.</h2>
              <p>The map comes first. Often it shows steps that can simply be removed before anything is automated.</p>
            </div>
            <ol className={s.path} role="list">
              {AREAS.map((a) => (
                <li key={a.title}>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                  <p className={s.items}>{a.items}</p>
                </li>
              ))}
            </ol>
            <div className={s.not}>
              <h3>We would talk you out of</h3>
              <ul role="list">
                <li>A process still being invented. Automation would freeze the wrong version.</li>
                <li>Dozens of workflows built with no owner or documentation.</li>
                <li>
                  Work that happens a handful of times a month. If it needs reading and judgment, see <Link href="/services/ai-automation">AI automation</Link>.
                </li>
              </ul>
            </div>
          </div>
        </section>
      </Page>
    </DisciplinePage>
  );
}

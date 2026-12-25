import Link from "next/link";
import { AgentDemo } from "@/components/bench/eng/agents/Demo";
import env from "../../material/environments.module.css";
import { Page } from "@/components/kit/Kit";
import { DisciplinePage } from "@/components/optic/DisciplinePage";
import { Agents } from "./Agents";
import s from "./page.module.css";

/*
 * /services/ai-agent-development. The film (one run, its limits, the next
 * version held), the exam, then the work itself set out as terms of
 * employment: an agent is taken on the way a person is, with a job, keys,
 * somebody who signs, an exam and a record.
 */
const TERMS: { name: string; area: string; text: string; items: string[] }[] = [
  { name: "The job", area: "Task and tools", text: "A narrow job, and tools with typed inputs, clear outputs and useful errors.", items: ["Function calling", "Tool descriptions", "Error handling"] },
  { name: "What it reads", area: "Your knowledge", text: "Answers from your documents and records, with the passages it used kept.", items: ["Retrieval", "Citations", "Freshness"] },
  { name: "Its keys", area: "Permissions", text: "Read and write access scoped to the job, checked before every call.", items: ["Allow-lists", "Spend and step caps", "Data masking"] },
  { name: "Who signs", area: "People in the loop", text: "Approval before anything costly or irreversible, in the tool your team uses.", items: ["Approval steps", "Hand-off notes", "Escalation"] },
  { name: "The exam", area: "Evaluation", text: "Realistic cases from your own tickets, run on every change to a prompt, model or tool.", items: ["Test suites", "Regression gates", "Adversarial cases"] },
  { name: "Its record", area: "In production", text: "Every run traced, with cost and a fallback when a model is down.", items: ["Tracing", "Cost limits", "Model fallback", "Alerts"] },
];

export function AgentsPage() {
  return (
    <DisciplinePage
      slug="ai-agent-development"
      h1="Agents that finish, and know when to stop"
      lead="Real work through your own tools, and a person on anything irreversible."
      aside={{ label: "Set the limits", href: "#limits" }}
      watch={{ title: "One refund, start to finish", lead: "A customer writes in. The agent reads the order and the policy, prepares the refund, and stops where a person has to sign." }}
      demo={<AgentDemo />}
      close={{ title: "Tell us the task you want an agent to finish.", lead: "We reply with whether an agent is the right tool, and what it would need to be trusted." }}
    >
      <Page>
        <Agents industry="service" />
        <section className={`${env.porcelain} ${s.terms}`} id="scope" aria-labelledby="scope-title">
          <div className={s.wrap}>
            <div className={s.head}>
              <h2 id="scope-title">
                We take one on <em>like a new hire.</em>
              </h2>
              <p>What a demo doesn’t show, and what decides whether an agent holds up.</p>
            </div>
            <ol className={s.list} role="list">
              {TERMS.map((t) => (
                <li key={t.name}>
                  <h3>
                    {t.name} <span>{t.area}</span>
                  </h3>
                  <p>{t.text}</p>
                  <p className={s.items}>{t.items.map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(", ")}</p>
                </li>
              ))}
            </ol>
            <div className={s.not}>
              <h3>We would turn it down for</h3>
              <ul role="list">
                <li>A fully autonomous agent on irreversible actions from day one.</li>
                <li>
                  A task a fixed workflow handles reliably. That is <Link href="/services/workflow-automation">workflow automation</Link>.
                </li>
                <li>Work where no one can say what a correct outcome looks like.</li>
              </ul>
            </div>
          </div>
        </section>
      </Page>
    </DisciplinePage>
  );
}

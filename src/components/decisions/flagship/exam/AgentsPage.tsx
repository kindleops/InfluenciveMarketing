import Link from "next/link";
import { AgentDemo } from "@/components/bench/eng/agents/Demo";
import { DisciplinePage } from "@/components/optic/DisciplinePage";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { Agents } from "./Agents";
import s from "./page.module.css";

/*
 * /services/ai-agent-development. An agent is taken on the way a person is:
 * the badge that says what it may do, one run that stops where a person
 * signs, the written permission and its exam for the visitor to change, and
 * the terms of the job.
 */
const TERMS: { name: string; area: string; text: string; items: string }[] = [
  { name: "The job", area: "Task and tools", text: "A narrow job, and tools with typed inputs, clear outputs and useful errors.", items: "function calling, tool descriptions, error handling" },
  { name: "What it reads", area: "Your knowledge", text: "Answers from your documents and records, with the passages it used kept.", items: "retrieval, citations, freshness" },
  { name: "Its keys", area: "Permissions", text: "Read and write access scoped to the job, checked before every call.", items: "allow-lists, spend and step caps, data masking" },
  { name: "Who signs", area: "People in the loop", text: "Approval before anything costly or irreversible, in the tool your team uses.", items: "approval steps, hand-off notes, escalation" },
  { name: "The exam", area: "Evaluation", text: "Realistic cases from your own tickets, run on every change to a prompt, model or tool.", items: "test suites, regression gates, adversarial cases" },
  { name: "Its record", area: "In production", text: "Every run traced, with cost and a fallback when a model is down.", items: "tracing, cost limits, model fallback, alerts" },
];

export function AgentsPage() {
  const photo = photograph("agent-badge");
  return (
    <DisciplinePage
      slug="ai-agent-development"
      h1="Agents that finish, and know when to stop"
      lead="Real work through your own tools, and a person on anything irreversible."
      aside={{ label: "Set the limits", href: "#limits" }}
      still={photo && { ...photo, measure: 10 }}
      watch={{ title: "One refund, start to finish", lead: "A customer writes in. The agent reads the order and the policy, prepares the refund, and stops where a person has to sign." }}
      demo={<AgentDemo />}
      close={{ title: "Which job would you give it?", lead: "Tell us the task. We reply with whether an agent is the right tool, and what it would need to be trusted.", sun: 74 }}
    >
      <Agents industry="service" />
      <Room ground="porcelain" id="scope" aria-labelledby="scope-title">
        <div className={o.wrap}>
          <div className={s.head}>
            <h2 id="scope-title" className={o.headline}>
              The terms an agent works under
            </h2>
            <p className={o.lede}>What a demo doesn’t show, and what decides whether an agent holds up.</p>
          </div>
          <dl className={s.terms}>
            {TERMS.map((t) => (
              <div key={t.name}>
                <dt>{t.name}</dt>
                <dd>{t.text}</dd>
                <dd className={s.items}>
                  {t.area}: {t.items}
                </dd>
              </div>
            ))}
            <div>
              <dt>What we turn down</dt>
              <dd className={s.not}>
                <p>A fully autonomous agent on irreversible actions from day one.</p>
                <p>
                  A task a fixed workflow handles reliably. That is{" "}
                  <Link href="/services/workflow-automation" className={o.link}>
                    workflow automation
                  </Link>
                  .
                </p>
                <p>Work where no one can say what a correct outcome looks like.</p>
              </dd>
            </div>
          </dl>
        </div>
      </Room>
    </DisciplinePage>
  );
}

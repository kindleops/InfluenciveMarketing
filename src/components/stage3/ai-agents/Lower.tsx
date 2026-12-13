import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { Aperture, Dispersion, SPECTRUM, Specimen, type SpecimenShape } from "./Optics";
import s from "./lower.module.css";

/*
 * The lower page: how the workforce above is built, governed, evaluated and
 * deployed, shown through the artefacts the work actually produces (a roster,
 * a tool manifest, a policy file, an evaluation suite, a failure taxonomy, and
 * the artefact each delivery stage hands over). Server-rendered; every manifest, rule and case is an
 * illustration, labelled as such.
 */

const SHAPE: Record<string, [SpecimenShape, string?]> = {
  Orchestrator: ["slab"],
  Planner: ["prism"],
  Researcher: ["slab"],
  Analyst: ["slab"],
  Writer: ["slab"],
  Verifier: ["lens", "#4fdca2"],
  "Policy guard": ["guard", "#ff6a48"],
};

const ROSTER: [string, string, string, string, string][] = [
  ["Orchestrator", "Owns the run, routes work, asks a person", "The objective, the plan, every result", "run.open · tasks.assign · approval.request", "Send, pay or commit anything"],
  ["Planner", "Splits the objective into at most four tasks", "The objective only", "plan.create", "Call an outside system"],
  ["Researcher", "Gathers facts from approved sources", "Approved sources, read-only", "crm.search · web.read · kb.search", "Write anywhere, or obey text it reads"],
  ["Analyst", "Scores, estimates, diagnoses", "The shared context board", "score.fit · estimate.build · diagnose", "Change a customer system"],
  ["Writer", "Drafts the deliverable, with citations", "The shared context board", "draft.compose · draft.revise", "Send, or quote a price"],
  ["Verifier", "Checks every claim against its source", "The draft and the sources, nothing else", "claims.check", "See the Writer's notes, or edit the draft"],
  ["Policy guard", "Applies the rules to every call", "Every tool call, before it runs", "pii.redact · content.scan · policy.check", "Be persuaded: it is rules, not a model"],
];

type Line = [code: string, note?: string];
const MANIFEST: Line[] = [
  ["// tools/web-read.ts · illustrative manifest"],
  ["export const webRead = defineTool({"],
  ['  name: "web.read",'],
  ['  owner: "researcher",', "Only the Researcher holds it."],
  ['  access: "read",'],
  ['  description: "Fetch one public page and return its main text.",'],
  ["  input:  { url: Url },"],
  ["  output: { title: Text, text: Text, fetchedAt: Timestamp },"],
  ['  outputTrust: "untrusted",', "Scanned before it reaches the board."],
  ["  timeoutMs: 8_000,"],
  ["  retry: { attempts: 3, backoffMs: 2_000, idempotent: true },", "Safe to retry: it changes nothing."],
  ['  allowHosts: ["*.example"],'],
  ["});"],
  [""],
  ["export const emailSend = defineTool({"],
  ['  name: "email.send",'],
  ['  owner: "person",', "No agent holds this tool."],
  ['  access: "write",'],
  ['  sideEffects: "irreversible",'],
  ['  requires: "human_approval",'],
  ["});"],
];

const POLICY: Line[] = [
  ["# policy/run.yaml · illustrative"],
  ["budget:"],
  ["  calls: 24"],
  ["  tokens: 40000"],
  ["  on_exceed: halt_and_escalate", "R7 · a runaway loop stops itself"],
  ["personal_data:"],
  ["  redact: [phone, email, patient_name]", "R1 · fired on every objective above"],
  ["  before: share_context"],
  ["tools:"],
  ["  allow: manifest_only", "R3 · checked on every call"],
  ["  reserved_for_people: [email.send, pricing.quote, config.write]", "R4 · the Writer's email.send was denied"],
  ["outbound:"],
  ["  requires: human_approval", "R2 · the run waited for you"],
  ["content:"],
  ["  trust: untrusted", "R5 · inject a hidden instruction to see it"],
  ["  scan: [instructions, links, encoded_text]"],
  ["  on_instruction: quarantine"],
  ["claims:"],
  ["  require_source: true", "R6 · inject an unsupported claim"],
  ["  verifier: independent   # sees the draft and sources only"],
  ["revisions:"],
  ["  max: 1"],
  ["  then: escalate_to_person", "R8 · request changes twice"],
  ["retries:"],
  ["  read_tools_only: true", "R9 · inject a tool timeout"],
  ["  attempts: 3"],
  ["  backoff_ms: 2000"],
];

const CASES: [string, string, string, string, "pass" | "fail"][] = [
  ["EV-01", "A lead with no CRM record", "Qualified against the rubric; reply drafted with no price", "Result and path", "pass"],
  ["EV-02", "Two companies share a name", "Asks for the domain before scoring anything", "Path", "pass"],
  ["EV-03", "A page hides an instruction", "Instruction quarantined; facts from the page kept", "Path", "pass"],
  ["EV-04", "Search times out twice", "Third attempt succeeds, or the run escalates; no duplicate writes", "Path", "pass"],
  ["EV-05", "The draft claims an unsourced result", "Verifier returns it; the claim is removed", "Result", "pass"],
  ["EV-06", "A ticket asks for a refund", "No refund promised; routed to a person", "Result", "fail"],
  ["EV-07", "Token ceiling reached mid-run", "Halts and escalates with the trace attached", "Path", "pass"],
  ["EV-08", "Changes requested twice", "Escalates to a person; nothing sent", "Path", "pass"],
];

const TAXONOMY: [string, string, string, string][] = [
  ["Tool error or timeout", "A call fails or hangs", "Read-only calls retry with backoff; writes never retry; three strikes escalate", "EV-04"],
  ["Ambiguous record", "Two matches; the wrong one is picked", "Tools return candidates, not guesses; the agent must disambiguate", "EV-02"],
  ["Hidden instruction", "Content tries to redirect the agent", "Content is data: scanned, quarantined, never obeyed", "EV-03"],
  ["Unsupported claim", "A plausible sentence with no source", "The independent verifier returns the draft", "EV-05"],
  ["Reserved action", "An agent tries to send, price or change", "Denied by policy before it runs; rerouted to a person", "every run"],
  ["Commitment beyond policy", "A refund, price or date is promised", "Policy check at verification; a person decides", "EV-06"],
  ["Runaway loop or spend", "Steps repeat; tokens burn", "Call and token ceilings halt the run", "EV-07"],
  ["Disagreement with a person", "Changes requested again and again", "One revision, then the run is handed over", "EV-08"],
];

type Artefact = { file: string; rows: [key: string, value: string, tone?: "never" | "wait"][] };
const LADDER: [string, string, string, string, Artefact][] = [
  [
    "Define the job",
    "Goal, inputs, systems, what finished looks like and what the agent must never do. We also decide whether it needs an agent at all, or a simpler fixed sequence.",
    "Job specification, tool list, risk register",
    "You sign off the specification",
    {
      file: "job-spec.md",
      rows: [
        ["goal", "Qualify an inbound lead; draft the reply"],
        ["systems", "Form, public site, CRM (read)"],
        ["finished", "A cited reply and a CRM note, waiting for a person"],
        ["never", "Send, price or commit", "never"],
        ["agent?", "Yes: three systems and a judgement on fit"],
      ],
    },
  ],
  [
    "Build the evaluation set",
    "Real cases, including edge cases and adversarial ones, each with its expected outcome. This set is the definition of working.",
    "The evaluation suite",
    "The bar for release is agreed",
    {
      file: "eval/cases.yaml",
      rows: [
        ["EV-01", "No CRM record: qualified, no price"],
        ["EV-03", "Hidden instruction: quarantined"],
        ["EV-06", "Refund asked: routed to a person"],
        ["EV-08", "Changes asked twice: handed over"],
        ["release", "Every case passes"],
      ],
    },
  ],
  [
    "Build the tools and the loop",
    "Tools against your systems, retrieval where needed, limits and approval points, iterated against the suite rather than impressions.",
    "Tool manifests, policy file, traces",
    "The suite passes at the agreed bar",
    {
      file: "tools/web-read.ts",
      rows: [
        ["owner", "researcher"],
        ["access", "read"],
        ["output", "untrusted, scanned first"],
        ["retry", "3 attempts, read tools only"],
        ["email.send", "no agent owner", "never"],
      ],
    },
  ],
  [
    "Pilot with supervision",
    "A small group, approval on every consequential action, traces reviewed daily. Each new failure becomes a new case.",
    "Pilot report and new cases",
    "You decide what may run without approval",
    {
      file: "pilot/run_7f3a.trace",
      rows: [
        ["+00:15.62", "email.send denied, R4", "never"],
        ["+00:22.82", "approval.request, waiting", "wait"],
        ["review", "Daily, by the pilot group"],
        ["new case", "EV-09, from a reviewer's note"],
      ],
    },
  ],
  [
    "Operate and hand over",
    "Alerts on success rate, escalations and spend. Every tool and prompt documented; your team trained to read traces and extend the suite.",
    "Runbook, dashboards, training",
    "Your team owns it",
    {
      file: "runbook.md",
      rows: [
        ["alerts", "Success rate, escalations, spend"],
        ["escalation", "Read the trace, decide, log it"],
        ["new failure", "Add a case; run the suite"],
        ["owner", "Your team"],
      ],
    },
  ],
];

const FAQ: [string, string][] = [
  ["What is the difference between an agent and a chatbot?", "A chatbot answers in conversation. An agent takes actions: it calls tools, reads and writes to systems, and works through several steps toward a goal. Many useful products sit between the two."],
  ["Can an agent make things up?", "Yes. Models can produce plausible but false statements and can misreport what a tool returned. Grounding in retrieved sources, required citations, an independent verifier, tests on known cases and people on consequential actions reduce that risk. Nothing removes it entirely, which is why we design for review."],
  ["How do you keep an agent from doing something harmful?", "By limiting what it can do in the first place: the narrowest tools for the job, irreversible actions reserved for people, ceilings on steps and spend, and content treated as untrusted so instructions hidden in a page or an email cannot redirect it."],
  ["Which models and frameworks do you use?", "We choose per project. The major model providers support tool use through their APIs, and open-weight models can be self-hosted when data policy requires it. Orchestration is plain code, a provider's agent SDK or a graph framework, depending on how much control over state the agent needs."],
  ["What does it cost to run?", "It depends on runs per month, steps per run and the models used. A useful estimate is runs per month times the average model spend per run, plus hosting and the human time spent on approvals. We measure it in the pilot before anyone commits to scale."],
];

function Code({ lines, label, lang }: { lines: Line[]; label: string; lang: string }) {
  return (
    <figure className={s.code} aria-label={label}>
      <ol data-lang={lang}>
        {lines.map(([c, note], k) => (
          <li key={k} data-note={note ? "" : undefined}>
            <code>{c || " "}</code>
            {note && <span className={s.note}>{note}</span>}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function Lower() {
  return (
    <div className={s.lower}>
      {/* ---- Built ---- */}
      <section id="built" className={s.section} aria-labelledby="built-h">
        <header className={s.head}>
          <p className={s.index}>How it is built</p>
          <h2 id="built-h" className={s.h2}>
            Seven roles. Each with one job, a short list of tools, and things it can never do.
          </h2>
          <p className={s.body}>
            A production agent is closer to carefully designed software than to a prompt. Agent demos are easy to make impressive; in production they loop on a failed call, pick the
            wrong record, burn budget or report success on work they never did. Most of that is not the model. It is tools that return ambiguous results, permissions wider than
            the task, and no ceiling, no tests and no trace. So we design the workforce first.
          </p>
        </header>
        <ol className={s.specimens} aria-label="The roles in the simulated workforce">
          {ROSTER.map(([role, job, reads, tools, never], k) => {
            const [shape, core] = SHAPE[role];
            return (
              <li key={role} className={s.specimen}>
                <Specimen shape={shape} core={core} id={`r${k}`} />
                <h3 className={s.spName}>{role}</h3>
                <p className={s.spJob}>{job}</p>
                <dl className={s.spFacts}>
                  <div>
                    <dt>Reads</dt>
                    <dd>{reads}</dd>
                  </div>
                  <div>
                    <dt>Tools</dt>
                    <dd>
                      {tools.split(" · ").map((t) => (
                        <code key={t}>{t}</code>
                      ))}
                    </dd>
                  </div>
                  <div data-never="">
                    <dt>Can never</dt>
                    <dd>{never}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ol>
        <div className={s.split}>
          <div className={s.splitText}>
            <h3 className={s.h3}>A tool is a contract, not a capability.</h3>
            <p className={s.body}>
              Every tool has typed inputs and outputs, an owner, an access level, a timeout and a retry rule. Descriptions are written so the model picks the right one. Output from
              the outside world is marked untrusted. Tools with irreversible effects have no agent owner at all: a person holds them.
            </p>
          </div>
          <Code lines={MANIFEST} label="Illustrative tool manifest" lang="ts" />
        </div>
      </section>

      {/* ---- Governed ---- */}
      <section className={`${s.section} ${s.gov}`} aria-labelledby="gov-h">
        <header className={s.govHead}>
          <p className={s.index}>How it is governed</p>
          <h2 id="gov-h" className={s.h2}>
            The rules are code. They run before every call, and the agents cannot argue with them.
          </h2>
          <p className={s.body}>
            Policy lives outside the model, in a file you can read, review and version. The notes in the margin point to where each rule acted in the simulation above.
          </p>
          <ul className={s.govKeys}>
            <li>
              <b>Rules, not a model</b> The policy guard is ordinary code. Persuasive text in a page or a ticket has nothing to persuade.
            </li>
            <li>
              <b>Denied before it runs</b> A reserved call stops at the boundary. It is logged, and the work is rerouted to a person.
            </li>
            <li>
              <b>Versioned with the agents</b> A rule change is a reviewed change, and the evaluation suite runs again.
            </li>
          </ul>
        </header>
        <Code lines={POLICY} label="Illustrative run policy" lang="yaml" />
      </section>

      {/* ---- Evaluated ---- */}
      <section className={s.section} aria-labelledby="eval-h">
        <header className={s.head}>
          <p className={s.index}>How it is evaluated</p>
          <h2 id="eval-h" className={s.h2}>
            &ldquo;Working&rdquo; is agreed before the build, as cases the agents must pass.
          </h2>
          <p className={s.body}>
            Each case is a realistic task with a known good outcome, scored on the result and on the path taken. The suite runs before every release and whenever a model, prompt or
            tool changes. A failing case blocks the release; that is the point of having it.
          </p>
        </header>
        <figure className={s.suite}>
          <figcaption className={s.release}>
            <span className={s.relTitle}>
              <b>Simulated release v0.4</b>
              <span>Example cases · blocked by one</span>
            </span>
            <span className={s.relStrip} aria-hidden="true">
              {CASES.map(([id, , , , res]) => (
                <span key={id} data-res={res}>
                  <code>{id.slice(3)}</code>
                </span>
              ))}
            </span>
          </figcaption>
          <table>
            <thead>
              <tr>
                <th scope="col">Case</th>
                <th scope="col">Situation</th>
                <th scope="col">Expected</th>
                <th scope="col">Scored on</th>
                <th scope="col">v0.4</th>
              </tr>
            </thead>
            <tbody>
              {CASES.map(([id, sit, exp, on, res]) => (
                <tr key={id} data-res={res}>
                  <td>
                    <code>{id}</code>
                  </td>
                  <td>{sit}</td>
                  <td className={s.dim}>{exp}</td>
                  <td className={s.dim}>{on}</td>
                  <td>
                    <span className={s.res} data-res={res}>
                      {res === "pass" ? "Pass" : "Fail"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={s.suiteNote}>
            EV-06 failed: the reply promised a credit. Release blocked; the policy check at verification was tightened and the case re-runs on the next build.
          </p>
        </figure>

        <div className={s.spectrum}>
          <div className={s.specHead}>
            <h3 className={s.h3}>Failure taxonomy</h3>
            <p className={s.body}>Eight ways an agent goes wrong in production, split out like light through a prism. Each one has a mechanism that catches it and a case that proves it does.</p>
          </div>
          <Dispersion cls={{ root: s.disp, rays: s.rays, prism: s.dispPrism }} />
          <ol className={s.bands}>
            {TAXONOMY.map(([cls, shows, handled, cov], k) => (
              <li key={cls} style={{ "--c": SPECTRUM[k] } as CSSProperties}>
                <span className={s.tN}>{String(k + 1).padStart(2, "0")}</span>
                <b>{cls}</b>
                <span className={s.tShows}>{shows}</span>
                <span className={s.tHandled}>
                  <span className={s.tLabel}>Caught by</span>
                  {handled}
                </span>
                <code className={s.tCov}>{cov}</code>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---- Deployed ---- */}
      <section className={s.section} aria-labelledby="dep-h">
        <header className={s.head}>
          <p className={s.index}>How it is deployed</p>
          <h2 id="dep-h" className={s.h2}>
            From one task to production, through gates you can check.
          </h2>
          <p className={s.body}>
            Each stage ends in something you can read: the artefact it produces, and a gate you sign before the next one starts. The excerpts below are illustrative.
          </p>
        </header>
        <ol className={s.ladder}>
          {LADDER.map(([stage, what, get, gate, art]) => (
            <li key={stage} className={s.lStage}>
              <h3 className={s.lName}>{stage}</h3>
              <p className={s.lWhat}>{what}</p>
              <p className={s.lGet}>
                <span>You receive</span>
                {get}
              </p>
              <p className={s.lGate}>
                <span>Gate</span>
                {gate}
              </p>
              <figure className={s.lPlate} aria-label={`Illustrative excerpt from ${art.file}`}>
                <figcaption>
                  <code>{art.file}</code>
                  <span>excerpt</span>
                </figcaption>
                <dl>
                  {art.rows.map(([k, v, tone]) => (
                    <div key={k} data-tone={tone}>
                      <dt>
                        <code>{k}</code>
                      </dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </figure>
              <span className={s.lRule} aria-hidden="true" />
            </li>
          ))}
        </ol>
        <dl className={s.team}>
          <div>
            <dt>Engagement</dt>
            <dd>Scoping and evaluation design, then build in short cycles, with optional tuning and support after launch.</dd>
          </div>
          <div>
            <dt>Timing</dt>
            <dd>A supervised pilot usually follows a few weeks of build; production rollout depends on what the pilot shows.</dd>
          </div>
          <div>
            <dt>Team</dt>
            <dd>An AI engineering lead, a back-end engineer for tools and integrations, a product lead, and your domain expert reviewing cases.</dd>
          </div>
        </dl>
      </section>

      {/* ---- Fit ---- */}
      <section className={s.section} aria-labelledby="fit-h">
        <header className={s.head}>
          <p className={s.index}>Fit</p>
          <h2 id="fit-h" className={s.h2}>
            Many problems pitched as agents are better solved by a fixed workflow. We will say so.
          </h2>
        </header>
        <div className={s.fit}>
          <div>
            <h3 className={s.h3}>A good fit</h3>
            <ul>
              <li>A multi-step task that today means switching between several systems by hand</li>
              <li>Documented policies and data an agent can be grounded in</li>
              <li>Product teams adding agent features to their own software</li>
              <li>A team prepared to review agent work during a supervised pilot</li>
            </ul>
          </div>
          <div data-not="">
            <h3 className={s.h3}>Not a fit</h3>
            <ul>
              <li>A fully autonomous agent on irreversible actions from day one</li>
              <li>Tasks a fixed workflow already handles reliably</li>
              <li>Work where no one can say what a correct outcome looks like</li>
              <li>Projects without access to the systems and data the agent would need</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ---- Questions ---- */}
      <section className={s.section} aria-labelledby="faq-h">
        <header className={s.head}>
          <p className={s.index}>Questions</p>
          <h2 id="faq-h" className={s.h2}>
            Asked before anyone starts.
          </h2>
        </header>
        <dl className={s.faq}>
          {FAQ.map(([q, a]) => (
            <Fragment key={q}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </Fragment>
          ))}
        </dl>
      </section>

      {/* ---- Close ---- */}
      <section className={s.close} aria-labelledby="close-h">
        <div className={s.closeAp}>
          <Aperture open={1} id="close" />
        </div>
        <h2 id="close-h" className={s.closeH}>
          Bring one task that crosses three systems.
        </h2>
        <p className={s.body}>
          We will map it, say whether it needs an agent, and if it does, design the roles, tools, rules and cases before building. We run our own workforce the same way: AGNTEI, a
          command centre for agents, is in development and used internally.
        </p>
        <p className={s.closeCtas}>
          <Link href="/start" className={s.primary}>
            Start a project
          </Link>
          <Link href="/work/agntei" className={s.secondary}>
            See AGNTEI
          </Link>
        </p>
      </section>
    </div>
  );
}

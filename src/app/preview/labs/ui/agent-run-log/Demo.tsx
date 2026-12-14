"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { AgentRunLog, type ApprovalStep } from "@/labs/ui/agent-run-log/AgentRunLog";
import { useRunReplay } from "@/labs/ui/agent-run-log/run-replay";
import { ApprovalGate } from "@/labs/ui/approval-gate/ApprovalGate";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage, StageAction } from "../../_site/stage/PreviewStage";
import { installed, literal } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import { SCRIPT, SOURCES } from "./script";
import s from "./demo.module.css";

/* Live demonstration: a deterministic replay of a fictional support run.
   It opens at the approval step with the earlier steps in place; approve or
   decline to let it finish, or replay it from the start to watch it stream.
   The approval is the approval gate, passed in through renderApproval. */

const DEFAULTS = { speed: 1, rm: false };
type Settings = typeof DEFAULTS;
const SPEEDS = [0.5, 1, 2];
const accept = (n: Settings): Settings => ({ speed: SPEEDS.includes(n.speed) ? n.speed : 1, rm: n.rm });

function Segmented({ label, options, value, onChange }: { label: string; options: { v: number; label: string }[]; value: number; onChange: (v: number) => void }) {
  const id = useId();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = options.findIndex((o) => o.v === value);
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + options.length) % options.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = options.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onChange(options[n].v);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };
  return (
    <div className={s.field}>
      <span id={id}>{label}</span>
      <div role="radiogroup" aria-labelledby={id} className={s.segments} onKeyDown={onKey} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} tabIndex={value === o.v ? 0 : -1} className={s.segment} onClick={() => onChange(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Demo() {
  const stage = useStage();
  const [st, set, resetSettings] = useUrlState(DEFAULTS, accept);
  const run = useRunReplay(SCRIPT, { speed: st.speed, start: "first-approval" });
  // Declining removes the buttons: focus moves to the decision that replaces them.
  const focusDecision = useRef(false);

  const approval = (step: ApprovalStep) =>
    step.status === "waiting" ? (
      <div className={s.approval}>
        <ApprovalGate
          action="Send refund"
          headingLevel={4}
          kicker="Requested by the agent"
          details={
            <dl>
              <dt>Amount</dt>
              <dd>GBP 48.00</dd>
              <dt>To</dt>
              <dd>Original payment method</dd>
            </dl>
          }
          consequence={<p>{step.title}. The run continues once the undo window closes.</p>}
          undoMs={4000}
          forceReducedMotion={st.rm}
          onExpire={() => run.respond(step.id, "approved")}
        />
        <button
          type="button"
          className={s.decline}
          onClick={() => {
            focusDecision.current = true;
            run.respond(step.id, "declined");
          }}
        >
          Decline and stop the run
        </button>
      </div>
    ) : (
      <p
        className={s.decided}
        tabIndex={-1}
        ref={(el) => {
          if (el && focusDecision.current) {
            focusDecision.current = false;
            el.focus();
          }
        }}
      >
        {step.title}: {step.status === "approved" ? "approved by a person." : "declined by a person."}
      </p>
    );

  const jsx = `const run = useRunReplay(SCRIPT, { speed: ${st.speed} });\n\n<AgentRunLog\n  title="Ticket T-2093"\n  steps={run.steps}\n  status={run.status}\n  sources={SOURCES}\n  renderApproval={(step) => <ApprovalGate … onExpire={() => run.respond(step.id, "approved")} />}\n/>`;

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Replay controls">
      <Segmented
        label="Replay speed"
        value={st.speed}
        onChange={(v) => set("speed", v)}
        options={[
          { v: 0.5, label: "Slow" },
          { v: 1, label: "Normal" },
          { v: 2, label: "Fast" },
        ]}
      />
      <label className={s.check}>
        <input type="checkbox" checked={st.rm} onChange={(e) => set("rm", e.target.checked)} />
        Preview reduced motion
      </label>
      <p className={s.hint}>
        {st.rm
          ? "Reduced motion: no typing effect. A message being written shows “Writing…”, then appears whole."
          : "Messages stream word by word. Screen readers hear whole sentences and finished steps, never single words."}
      </p>
      <p className={s.hint}>Use the filters to show only some step types, and Pause updates to hold new steps while you read.</p>
    </form>
  );

  return (
    <div className={s.demo}>
      <PreviewStage
        stage={stage}
        label="Agent run log, live preview"
        slug="agent-run-log"
        component="AgentRunLog"
        code={jsx}
        controls={controls}
        align="start"
        onReset={() => {
          resetSettings();
          run.restart();
        }}
        actions={<StageAction onClick={run.restart}>Replay from the start</StageAction>}
        phoneNote="The log is a container: below 520 px the step numbers narrow and code wraps, so the text keeps its width."
        example={() => ({
          title: "Agent run log",
          slug: "agent-run-log",
          component: "AgentRunLog",
          imports: [
            `import { AgentRunLog, type RunSource } from "${installed("agent-run-log", "AgentRunLog")}";`,
            `import { useRunReplay, type ReplayEvent } from "${installed("agent-run-log", "run-replay")}";`,
          ],
          before: `/* The scripted run from the Labs page. Example data: the shop, ticket and order are fictional. */\nconst SOURCES: RunSource[] = ${literal(SOURCES)};\n\nconst SCRIPT: ReplayEvent[] = ${literal(SCRIPT)};`,
          hooks: `const run = useRunReplay(SCRIPT, { speed: ${st.speed} });`,
          jsx: [
            "<AgentRunLog",
            '  title="Support agent · ticket T-2093"',
            "  steps={run.steps}",
            "  status={run.status}",
            "  sources={SOURCES}",
            ...(st.rm ? ["  forceReducedMotion"] : []),
            "  renderApproval={(step) =>",
            '    step.status === "waiting" ? (',
            "      // The Labs page renders the approval gate here (npx shadcn add ./approval-gate.json).",
            '      <p style={{ display: "flex", gap: 8 }}>',
            '        <button type="button" onClick={() => run.respond(step.id, "approved")}>Approve</button>',
            '        <button type="button" onClick={() => run.respond(step.id, "declined")}>Decline</button>',
            "      </p>",
            "    ) : (",
            '      <p>{step.title}: {step.status === "approved" ? "approved by a person." : "declined by a person."}</p>',
            "    )",
            "  }",
            "/>",
          ].join("\n"),
        })}
      >
        <div className={s.stage}>
          <p className={s.label}>Example data · a scripted, deterministic run. No model, no network, nothing is sent.</p>
          <AgentRunLog
            className={s.log}
            title="Support agent · ticket T-2093"
            steps={run.steps}
            status={run.status}
            sources={SOURCES}
            renderApproval={approval}
            headingLevel={2}
            forceReducedMotion={st.rm}
          />
        </div>
      </PreviewStage>
    </div>
  );
}

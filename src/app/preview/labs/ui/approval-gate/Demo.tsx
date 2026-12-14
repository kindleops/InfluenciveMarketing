"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ApprovalGate, type GateStatus } from "@/labs/ui/approval-gate/ApprovalGate";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage, StageAction } from "../../_site/stage/PreviewStage";
import { installed } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import s from "./demo.module.css";

/* Live demonstration: an agent run stops before a refund and asks a person.
   Every name, order and amount is example data. The callback log shows what
   your code would receive, and when. Settings live in the URL. */

const DEFAULTS = { mode: "hold", undo: 8, hold: 1.2, destructive: true, rm: false };
type Settings = typeof DEFAULTS;
const UNDO = [0, 5, 8, 20];
const HOLD = [0.8, 1.2, 2];
const accept = (n: Settings): Settings => ({
  mode: n.mode === "click" ? "click" : "hold",
  undo: UNDO.includes(n.undo) ? n.undo : 8,
  hold: HOLD.includes(n.hold) ? n.hold : 1.2,
  destructive: n.destructive,
  rm: n.rm,
});

function Segmented<T extends string | number>({ label, options, value, onChange }: { label: string; options: { v: T; label: string }[]; value: T; onChange: (v: T) => void }) {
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
          <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v} tabIndex={value === o.v ? 0 : -1} className={s.segment} onClick={() => onChange(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

type LogLine = { at: number; name: string; note: string };

export function Demo() {
  const stage = useStage();
  const [st, set, resetSettings] = useUrlState(DEFAULTS, accept);
  const [reset, setReset] = useState(0);
  const [log, setLog] = useState<LogLine[]>([]);
  const [status, setStatus] = useState<GateStatus>("idle");
  const t0 = useRef(0);

  const note = (name: string, text: string) => {
    const now = performance.now();
    if (!t0.current || name === "onConfirm") t0.current = now;
    setLog((l) => [...l.slice(-5), { at: now - t0.current, name, note: text }]);
  };
  const restart = () => {
    setReset((n) => n + 1);
    setLog([]);
    t0.current = 0;
  };
  const change = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    set(k, v);
    restart();
  };

  const mode = st.mode as "click" | "hold";
  const jsx = `<ApprovalGate\n  action="Send refund"\n  consequence={<p>…</p>}\n  details={<dl>…</dl>}\n  mode="${mode}"${mode === "hold" ? `\n  holdMs={${st.hold * 1000}}` : ""}\n  undoMs={${st.undo * 1000}}\n  tone="${st.destructive ? "destructive" : "default"}"\n  onConfirm={showPending}\n  onUndo={restore}\n  onExpire={sendRefund}\n/>`;

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the approval gate">
      <Segmented
        label="Confirm by"
        value={mode}
        onChange={(v) => change("mode", v)}
        options={[
          { v: "hold", label: "Hold or press twice" },
          { v: "click", label: "One press" },
        ]}
      />
      {mode === "hold" ? <Segmented label="Hold length" value={st.hold} onChange={(v) => change("hold", v)} options={HOLD.map((h) => ({ v: h, label: `${h} s` }))} /> : null}
      <Segmented label="Undo window" value={st.undo} onChange={(v) => change("undo", v)} options={UNDO.map((u) => ({ v: u, label: u ? `${u} s` : "None" }))} />
      <label className={s.check}>
        <input type="checkbox" checked={st.destructive} onChange={(e) => set("destructive", e.target.checked)} />
        Destructive styling
      </label>
      <label className={s.check}>
        <input type="checkbox" checked={st.rm} onChange={(e) => set("rm", e.target.checked)} />
        Preview reduced motion
      </label>
      <p className={s.hint}>
        {st.rm
          ? "Reduced motion: no hold fill and no draining bar. Both countdowns are text that changes in whole steps."
          : "Keyboard: Tab to the button, then hold Space or Enter, or press it twice. Escape cancels while armed."}
      </p>
    </form>
  );

  return (
    <div className={s.demo}>
      <PreviewStage
        stage={stage}
        label="Approval gate, live preview"
        slug="approval-gate"
        component="ApprovalGate"
        code={jsx}
        controls={controls}
        onReset={() => {
          resetSettings();
          restart();
        }}
        actions={<StageAction onClick={restart}>Start again</StageAction>}
        phoneNote="One column; the buttons wrap and the confirm button fills the row, at least 44 px tall."
        example={() => ({
          title: "Approval gate",
          slug: "approval-gate",
          component: "ApprovalGate",
          imports: [`import { ApprovalGate } from "${installed("approval-gate", "ApprovalGate")}";`],
          jsx: [
            "<ApprovalGate",
            '  kicker="Agent step 07 · needs a person"',
            '  action="Send refund"',
            "  details={",
            "    <dl>",
            "      <dt>Amount</dt>",
            "      <dd>GBP 48.00</dd>",
            "      <dt>To</dt>",
            "      <dd>Original payment method, card ending 0005</dd>",
            "    </dl>",
            "  }",
            "  consequence={<p>GBP 48.00 goes back to the customer&apos;s card. Once the undo window closes, the payment cannot be recalled.</p>}",
            `  confirmLabel="${mode === "hold" ? "Hold to send refund" : "Send refund"}"`,
            `  mode="${mode}"`,
            ...(mode === "hold" ? [`  holdMs={${st.hold * 1000}}`] : []),
            `  undoMs={${st.undo * 1000}}`,
            `  tone="${st.destructive ? "destructive" : "default"}"`,
            ...(st.rm ? ["  forceReducedMotion"] : []),
            '  onConfirm={() => console.log("show the refund as pending")}',
            '  onUndo={() => console.log("nothing was sent; restore the order")}',
            '  onExpire={() => console.log("now call the payment provider")}',
            "/>",
          ].join("\n"),
        })}
      >
        <div className={s.stage}>
          <p className={s.label}>Example data · a fictional support run, nothing is sent</p>
          <ol className={s.run} aria-label="Agent run so far (example data)">
            <li>
              <span className={s.n}>05</span> Read ticket T-2093: item arrived damaged, photo attached
            </li>
            <li>
              <span className={s.n}>06</span> Checked refund rule 3.2: damaged items are refunded in full
            </li>
            <li className={s.now}>
              <span className={s.n}>07</span> Needs a person before money moves
            </li>
          </ol>
          <ApprovalGate
            key={`${mode}-${st.undo}-${st.hold}`}
            className={s.gate}
            headingLevel={2}
            kicker="Agent step 07 · needs a person"
            action="Send refund"
            details={
              <dl>
                <dt>Amount</dt>
                <dd className={s.mono}>GBP 48.00</dd>
                <dt>To</dt>
                <dd>Original payment method, card ending 0005</dd>
                <dt>Order</dt>
                <dd className={s.mono}>FN-20419</dd>
                <dt>Proposed by</dt>
                <dd>Support agent, from ticket T-2093</dd>
              </dl>
            }
            consequence={
              <p>
                GBP 48.00 goes back to the customer&apos;s card and the order is marked refunded. Once the undo window closes, the payment cannot be recalled.
              </p>
            }
            confirmLabel={mode === "hold" ? "Hold to send refund" : "Send refund"}
            pendingText="Refund queued. It has not left yet."
            doneText="Refund sent. GBP 48.00 is on its way to the card ending 0005."
            undoneText="Refund cancelled before it left. Nothing was sent."
            mode={mode}
            holdMs={st.hold * 1000}
            undoMs={st.undo * 1000}
            tone={st.destructive ? "destructive" : "default"}
            forceReducedMotion={st.rm}
            resetKey={reset}
            onStatusChange={setStatus}
            onConfirm={() => note("onConfirm", "show the refund as pending")}
            onUndo={() => note("onUndo", "nothing was sent; restore the order")}
            onExpire={() => note("onExpire", "now call the payment provider")}
            onCancel={() => note("onCancel", "the person stepped back")}
          />
          <div className={s.callbacks}>
            <p className={s.cbTitle}>
              Callbacks <span className={s.muted}>status: {status}</span>
            </p>
            {log.length ? (
              <ol className={s.cbList}>
                {log.map((l, i) => (
                  <li key={i}>
                    <code>{`+${(l.at / 1000).toFixed(1)} s`}</code> <code>{l.name}</code> <span className={s.muted}>{l.note}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className={s.muted}>None yet. Review the refund, then confirm, undo or let the window close.</p>
            )}
          </div>
        </div>
      </PreviewStage>
    </div>
  );
}

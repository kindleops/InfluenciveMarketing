"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ApprovalGate, type GateStatus } from "@/labs/ui/approval-gate/ApprovalGate";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage, StageAction } from "../../_site/stage/PreviewStage";
import { installed } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import { DIFF, MIGRATIONS, RELEASE } from "./release";
import s from "./demo.module.css";

/* Developer mode: the same story as the Experience and the gallery plate.
   Northline (a fictional company) promotes build 4f2a to production and the
   second person signs it off. Example data; nothing is deployed. The
   callback log shows what your code would receive, and when. The Light
   toggle sets scheme="light". Settings live in the URL (keys mode, undo,
   hold, destructive, rm). */

const DEFAULTS = { mode: "hold", undo: 8, hold: 1.2, destructive: false, rm: false };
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
  const scheme = stage.env === "light" ? "light" : "dark";
  const tone = st.destructive ? "destructive" : "default";
  const confirmLabel = mode === "hold" ? "Hold to deploy" : "Deploy now";
  const jsx = `<ApprovalGate\n  action="${RELEASE.action}"\n  consequence={<p>…</p>}\n  details={<dl>…</dl>}\n  mode="${mode}"${mode === "hold" ? `\n  holdMs={${st.hold * 1000}}` : ""}\n  undoMs={${st.undo * 1000}}\n  tone="${tone}"${scheme === "light" ? `\n  scheme="light"` : ""}\n  onConfirm={showDeploying}\n  onUndo={keepPrevious}\n  onExpire={promoteBuild}\n/>`;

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
        themes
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
            '  kicker="Second sign-off"',
            `  action="${RELEASE.action}"`,
            "  details={",
            "    <dl>",
            "      <dt>Changes</dt>",
            `      <dd>${DIFF.files} files · ${MIGRATIONS.length} migrations</dd>`,
            "      <dt>Rollback</dt>",
            `      <dd>${RELEASE.rollback}</dd>`,
            "    </dl>",
            "  }",
            `  consequence={<p>${RELEASE.consequence.replace("’", "&rsquo;")}</p>}`,
            `  confirmLabel="${confirmLabel}"`,
            `  mode="${mode}"`,
            ...(mode === "hold" ? [`  holdMs={${st.hold * 1000}}`] : []),
            `  undoMs={${st.undo * 1000}}`,
            `  tone="${tone}"`,
            ...(scheme === "light" ? ['  scheme="light"'] : []),
            ...(st.rm ? ["  forceReducedMotion"] : []),
            '  onConfirm={() => console.log("show the deploy as starting")}',
            '  onUndo={() => console.log("nothing moved; production stays on the previous build")}',
            '  onExpire={() => console.log("now promote the build")}',
            "/>",
          ].join("\n"),
        })}
      >
        <div className={s.stage} data-scheme={scheme}>
          <p className={s.label}>Example data · Northline is a fictional company. Nothing is deployed.</p>
          <ol className={s.run} aria-label="Release so far (example data)">
            <li data-done="">
              <span className={s.n}>4f2a</span> Built, tested and smoke-tested on staging
            </li>
            <li data-done="">
              <span className={s.n}>10:42</span> Release manager approved, first of two
            </li>
            <li className={s.now}>
              <span className={s.n}>now</span> The on-call engineer signs off, or does not
            </li>
          </ol>
          <ApprovalGate
            key={`${mode}-${st.undo}-${st.hold}`}
            className={s.gate}
            headingLevel={2}
            kicker="Second sign-off"
            action={RELEASE.action}
            armLabel="Review the deploy"
            details={
              <dl>
                <dt>Changes</dt>
                <dd>
                  {DIFF.files} files · {MIGRATIONS.length} migrations
                </dd>
                <dt>Replaces</dt>
                <dd className={s.mono}>{RELEASE.previous}</dd>
                <dt>Window</dt>
                <dd>{RELEASE.window}</dd>
                <dt>Rollback</dt>
                <dd>{RELEASE.rollback}</dd>
              </dl>
            }
            consequence={<p>{RELEASE.consequence}</p>}
            confirmLabel={confirmLabel}
            pendingText={RELEASE.pending}
            doneText={RELEASE.done}
            undoneText={RELEASE.undone}
            mode={mode}
            holdMs={st.hold * 1000}
            undoMs={st.undo * 1000}
            tone={tone}
            scheme={scheme}
            forceReducedMotion={st.rm}
            resetKey={reset}
            onStatusChange={setStatus}
            onConfirm={() => note("onConfirm", "show the deploy as starting")}
            onUndo={() => note("onUndo", "nothing moved; production stays on 9c1e")}
            onExpire={() => note("onExpire", "now promote build 4f2a")}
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
              <p className={s.muted}>None yet. Review the deploy, then confirm, undo or let the window close.</p>
            )}
          </div>
        </div>
      </PreviewStage>
    </div>
  );
}

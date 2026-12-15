"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Synthetic, Transport } from "../live/Controls";
import { span } from "../live/hooks";
import type { Scenario } from "./scenarios";
import { APPROVED_AT, VERIFIER, checkAt, clock, elapsed, landed, mmss, tally } from "./model";
import { Glyph, Mark, RunMap } from "./RunMap";
import { SceneView } from "./Scenes";
import { Code } from "./Code";
import s from "./runs.module.css";

/*
 * The operations console. Outcome first: the objective that went in and the
 * result it produces, stated in plain language, with each result lighting up
 * as it lands. Below it, the operations field (who is working, what is moving,
 * where the permission boundary is) beside the stage the visitor is looking
 * at. Logs, tool calls and payloads live one click away in the inspector.
 * The timeline under the stage steps or jumps to any stage. Used inline and
 * in the expanded view, where the inspector stays open.
 */

type V = CSSProperties & Record<string, string | number>;

export type Ctl = {
  i: number;
  p: number;
  playing: boolean;
  canPlay: boolean;
  toggle: () => void;
  replay: () => void;
  prev: () => void;
  next: () => void;
  go: (k: number) => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function Console({
  sc,
  ctl,
  variant,
  tabs,
  inspOpen,
  onInsp,
  onExpand,
  expandRef,
  hint,
}: {
  sc: Scenario;
  ctl: Ctl;
  variant: "inline" | "xl";
  tabs: ReactNode;
  inspOpen: boolean;
  onInsp: (open: boolean) => void;
  onExpand?: () => void;
  expandRef?: React.Ref<HTMLButtonElement>;
  hint?: string;
}) {
  const { i, p } = ctl;
  const st = sc.stages[i];
  const kind = st.scene.kind;
  const waiting = kind === "approve" && p < APPROVED_AT;
  const state = kind === "outcome" ? "done" : waiting ? "hold" : kind === "verify" || kind === "review" ? "check" : "run";
  const agent = sc.nodes.agents.find((a) => a.id === st.agent);
  const person = sc.nodes.person;
  const statusMain = state === "done" ? "Complete · verified" : state === "hold" ? `Waiting for ${person.name.toLowerCase()}` : state === "check" ? "Checking" : "Running";
  const statusWho = state === "run" || state === "check" ? agent?.name : "";
  const t = tally(sc, i, p);
  const secs = elapsed(sc, i, p);
  const uid = `${variant}-${sc.id}`;
  const out = sc.stages[sc.stages.length - 1].scene;
  const results = out.kind === "outcome" ? out.landed : [];
  const nLanded = results.filter((r) => landed(sc, r.at, i, p)).length;
  const xl = variant === "xl";
  const open = xl || inspOpen;
  const who = kind === "approve" ? person.name : agent?.name;

  // Keep the current stage in view in the timeline (scrolls the strip only, never the page).
  const strip = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = strip.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const b = el.children[i] as HTMLElement | undefined;
    if (b) el.scrollTo({ left: Math.max(0, b.offsetLeft - 24), behavior: "smooth" });
  }, [i]);

  // Escape closes the inline inspector and returns focus to what opened it.
  const inspBtn = useRef<HTMLButtonElement>(null);
  const closeInsp = () => {
    onInsp(false);
    inspBtn.current?.focus();
  };

  return (
    <div className={s.console} data-variant={variant} data-state={state} data-insp={open || undefined}>
      <div className={s.chrome}>
        <span className={s.brand} aria-hidden="true">
          <i />
          Operations
        </span>
        <div className={s.tabs}>{tabs}</div>
        <p className={s.statusPill} data-state={state}>
          <i />
          <span>
            {statusMain}
            {statusWho ? ` · ${statusWho}` : null}
          </span>
        </p>
        <p className={s.clock} title="Synthetic run time">
          {mmss(secs)}
        </p>
        {onExpand ? (
          <button ref={expandRef} type="button" className={s.iconBtn} onClick={onExpand} aria-label="Open the run in an expanded view" aria-haspopup="dialog">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" />
            </svg>
          </button>
        ) : null}
      </div>

      <div className={s.brief}>
        <div className={s.objective}>
          <p className={s.eyebrow}>
            Objective <span>· {sc.by.role}</span>
          </p>
          <p className={s.objText}>{sc.objective}</p>
        </div>
        <svg className={s.into} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12h15m-5-5 5 5-5 5" />
        </svg>
        <div className={s.outcome} data-done={state === "done" || undefined}>
          <p className={s.eyebrow}>
            Outcome{" "}
            <span>
              · {sc.workspace} · run {sc.runId} · {nLanded} of {results.length} landed{state === "done" ? " · independently verified" : ""}
            </span>
          </p>
          <p className={s.outText}>{sc.outcome}</p>
          <ul className={s.results} aria-label="Results of the run">
            {results.map((r) => {
              const on = landed(sc, r.at, i, p);
              return (
                <li key={r.t} data-on={on || undefined}>
                  <Mark logo={r.logo} mono={r.mono} size={15} />
                  <span>{r.t}</span>
                  <span className={s.vh}>{on ? ", landed" : ", pending"}</span>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className={s.body}>
        <div className={s.mapWrap}>
          <RunMap sc={sc} i={i} p={p} />
        </div>

        <section className={s.scene} aria-labelledby={`${uid}-st`} data-kind={kind}>
          <header className={s.sceneHead} key={`${sc.id}-${st.id}`}>
            <p className={s.sceneK}>
              <span className={s.stageNo}>
                Stage {pad(i + 1)} <span>/ {pad(sc.stages.length)}</span>
              </span>
              <span className={s.agentChip} data-qa={st.agent === VERIFIER || undefined} data-hold={kind === "approve" || undefined}>
                {kind === "approve" ? <Mark initials={person.initials} /> : <Glyph id={st.agent} />}
                {who}
              </span>
              {!xl ? (
                <button ref={inspBtn} type="button" className={s.inspBtn} onClick={() => onInsp(!inspOpen)} aria-expanded={inspOpen} aria-controls={`${uid}-insp`}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M2.5 4h11M2.5 8h7M2.5 12h9" />
                  </svg>
                  {inspOpen ? "Close inspector" : "Inspect"}
                </button>
              ) : null}
            </p>
            <h3 id={`${uid}-st`} className={s.sceneT}>
              {st.name}
            </h3>
            <p className={s.plain}>{st.plain}</p>
          </header>
          <div className={s.sceneBody} key={`${sc.id}-${st.id}-b`}>
            <SceneView sc={sc} scene={st.scene} p={p} />
          </div>
        </section>

        <aside
          id={`${uid}-insp`}
          className={s.insp}
          data-open={open || undefined}
          inert={!open}
          aria-label={`Inspector for stage ${i + 1}: inputs, tool call, output and log`}
          onKeyDown={(e) => {
            if (!xl && e.key === "Escape") {
              e.stopPropagation();
              closeInsp();
            }
          }}
        >
          <Inspector sc={sc} i={i} p={p} go={ctl.go} onClose={xl ? undefined : closeInsp} />
        </aside>
      </div>

      <div className={s.dock}>
        <ol ref={strip} className={s.stages} style={{ "--n": sc.stages.length } as V} aria-label="Stages of the run. Choose one to inspect it.">
          {sc.stages.map((x, k) => {
            const past = k < i;
            const cur = k === i;
            const hold = cur && x.scene.kind === "approve" && p < APPROVED_AT;
            return (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => ctl.go(k)}
                  aria-current={cur ? "step" : undefined}
                  data-past={past || undefined}
                  data-hold={hold || undefined}
                  data-kind={x.scene.kind}
                  style={{ "--p": cur ? p.toFixed(3) : past ? 1 : 0 } as V}
                >
                  <span className={s.stTop}>
                    <span className={s.stN}>{pad(k + 1)}</span>
                    <span className={s.stT}>{past || cur ? clock(sc.start, x.at) : ""}</span>
                  </span>
                  <span className={s.stName}>{x.name}</span>
                  <span className={s.vh}>{past ? ", complete" : cur ? ", in progress" : ", not yet run"}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <div className={s.foot2}>
        <Transport
          label="Illustrative run"
          i={i}
          n={sc.stages.length}
          playing={ctl.playing}
          canPlay={ctl.canPlay}
          onToggle={ctl.toggle}
          onReplay={ctl.replay}
          onPrev={ctl.prev}
          onNext={ctl.next}
        />
        <Synthetic>Illustrative · fictional names · synthetic data · not a live system</Synthetic>
        {hint ? <p className={s.hint}>{hint}</p> : null}
        <dl className={s.tally}>
          <div>
            <dt>Tool calls</dt>
            <dd>{t.calls}</dd>
          </div>
          <div>
            <dt>Records changed</dt>
            <dd>{t.records}</dd>
          </div>
          <div>
            <dt>Approvals</dt>
            <dd data-amber={waiting || undefined}>{waiting ? "1 pending" : t.approvals}</dd>
          </div>
          <div>
            <dt>Checks passed</dt>
            <dd>
              {t.checks} of {t.checksAll}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

/** The engineer's view of one stage, then the run record. The only place Plex Mono is used. */
function Inspector({ sc, i, p, go, onClose }: { sc: Scenario; i: number; p: number; go: (k: number) => void; onClose?: () => void }) {
  const st = sc.stages[i];
  const nx = sc.stages[i + 1];
  const dur = nx ? nx.at - st.at : 0;
  const agent = sc.nodes.agents.find((a) => a.id === st.agent);
  const show = (a: number) => p >= a || undefined;
  const callT = st.insp.call ? span(p, 0.22, 0.6) : 1;
  const sceneCode = st.scene.kind === "call" ? st.scene.code : null;
  const probes = st.scene.kind === "verify" ? st.scene.checks : null;
  return (
    <div className={s.inspBody}>
      <div className={s.inspHead}>
        <p className={s.inspK}>
          Inspector · stage {pad(i + 1)} of {pad(sc.stages.length)}
        </p>
        {onClose ? (
          <button type="button" className={s.inspX} onClick={onClose} aria-label="Close the inspector">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </button>
        ) : null}
        <p className={s.inspT}>{st.name}</p>
        <p className={s.inspWhen}>
          {st.scene.kind === "approve" ? `${agent?.name} → ${sc.nodes.person.name}` : agent?.name} · started {clock(sc.start, st.at, true)} · took{" "}
          {dur ? (dur < 1 ? `${Math.round(dur * 1000)} ms` : `${dur.toFixed(1)} s`) : "—"}
        </p>
      </div>
      <div className={s.inspSec} data-on={show(0.06)}>
        <p className={s.k}>Input</p>
        <ul>
          {st.insp.input.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
      {st.insp.call ? (
        <div className={s.inspSec} data-on={show(0.2)}>
          <p className={s.k}>Tool call</p>
          <pre className={s.inspCode} tabIndex={0} aria-label="Tool call payload">
            <Code src={st.insp.call} upto={st.insp.call.length * callT} />
          </pre>
        </div>
      ) : null}
      {sceneCode ? (
        <div className={s.inspSec} data-on={show(0.3)}>
          <p className={s.k}>Request body · typed and validated</p>
          <pre className={s.inspCode} tabIndex={0} aria-label="Request body">
            <Code src={sceneCode} upto={sceneCode.length * span(p, 0.1, 0.6)} />
          </pre>
        </div>
      ) : null}
      {probes ? (
        <div className={s.inspSec} data-on={show(0.12)}>
          <p className={s.k}>Probes</p>
          <ul>
            {probes.map((c, n) => (
              <li key={c.t} data-ok={p >= checkAt(n) + 0.08 || undefined}>
                {p >= checkAt(n) ? c.probe : "queued"}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className={s.inspSec} data-on={show(0.66)}>
        <p className={s.k}>Output</p>
        <ul data-out="">
          {st.insp.output.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
      <div className={s.inspSec} data-on={show(0.82)}>
        <p className={s.k}>Log</p>
        <p className={s.logLine} data-kind={st.insp.log[0]}>
          <code>{clock(sc.start, st.at)}</code>
          <span>{st.insp.log[0]}</span>
          <code>{st.insp.log[1]}</code>
        </p>
      </div>
      <Record sc={sc} i={i} p={p} go={go} />
    </div>
  );
}

/** The full record of the run, every stage's log line. Each line jumps to its stage. */
export function Record({ sc, i, p, go }: { sc: Scenario; i: number; p: number; go: (k: number) => void }) {
  return (
    <div className={s.record2}>
      <p className={s.k}>Run record · {sc.stages.length} stages</p>
      <ol>
        {sc.stages.map((x, k) => {
          const state = k < i || (k === i && p >= 0.82) ? "done" : k === i ? "now" : "next";
          return (
            <li key={x.id} data-state={state}>
              <button type="button" onClick={() => go(k)} aria-current={k === i ? "step" : undefined}>
                <code>{state === "next" ? "--:--:--" : clock(sc.start, x.at)}</code>
                <span className={s.recKind} data-kind={x.insp.log[0]}>
                  {x.insp.log[0]}
                </span>
                <span className={s.recName}>{x.name}</span>
                <code className={s.recLog}>{state === "next" ? "pending" : x.insp.log[1]}</code>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

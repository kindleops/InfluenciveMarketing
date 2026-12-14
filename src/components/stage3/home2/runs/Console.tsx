"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Synthetic, Transport } from "../live/Controls";
import { span } from "../live/hooks";
import type { Scenario } from "./scenarios";
import { APPROVED_AT, clock, elapsed, mmss, tally } from "./model";
import { RunMap } from "./RunMap";
import { SceneView } from "./Scenes";
import { Code } from "./Code";
import s from "./runs.module.css";

/*
 * The run console: one window that shows a business objective moving
 * through connected systems. Left, the objective and the stages (each one a
 * button that jumps there to inspect it). Top, the system map. Centre, the
 * work itself. Right, the inspector: inputs, the typed tool call, the
 * output, the log line and the time. Used inline and in the expanded view.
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

export function Console({
  sc,
  ctl,
  variant,
  inspOpen,
  onInsp,
  onExpand,
  expandRef,
}: {
  sc: Scenario;
  ctl: Ctl;
  variant: "inline" | "xl";
  inspOpen: boolean;
  onInsp: () => void;
  onExpand?: () => void;
  expandRef?: React.Ref<HTMLButtonElement>;
}) {
  const { i, p } = ctl;
  const st = sc.stages[i];
  const kind = st.scene.kind;
  const waiting = kind === "approve" && p < APPROVED_AT;
  const state = kind === "outcome" ? "done" : waiting ? "hold" : kind === "verify" || kind === "review" ? "check" : "run";
  const agent = sc.nodes.agents.find((a) => a.id === st.agent);
  const person = sc.nodes.person;
  const statusMain = state === "done" ? "Complete" : state === "hold" ? `Waiting for ${person.name.toLowerCase()}` : state === "check" ? "Checking" : "Running";
  const statusWho = state === "run" || state === "check" ? ` · ${agent?.name}` : "";
  const t = tally(sc, i, p);
  const secs = elapsed(sc, i, p);
  const uid = `${variant}-${sc.id}`;

  // Keep the current stage in view in the phone strip (scrolls the strip only, never the page).
  const strip = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = strip.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const b = el.children[i] as HTMLElement | undefined;
    if (b) el.scrollTo({ left: Math.max(0, b.offsetLeft - 24), behavior: "smooth" });
  }, [i]);

  return (
    <div className={s.console} data-variant={variant} data-state={state}>
      <div className={s.chrome}>
        <p className={s.crumbs}>
          <b>{sc.workspace}</b>
          <i>/</i>
          <span className={s.hideS}>Runs</span>
          <i className={s.hideS}>/</i>
          <span className={s.crumbT}>{sc.title}</span>
        </p>
        <p className={s.statusPill} data-state={state}>
          <i />
          <span>
            {statusMain}
            <span className={s.hideS}>{statusWho}</span>
          </span>
        </p>
        <p className={s.clock} title="Synthetic run time">
          <span className={s.hideS}>Run {sc.runId} · </span>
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

      <div className={s.body}>
        <aside className={s.rail}>
          <div className={s.objective}>
            <p className={s.k}>Objective</p>
            <p className={s.objText}>{sc.objective}</p>
            <p className={s.by}>
              <span className={s.avatar}>{sc.by.initials}</span>
              {sc.by.role}
            </p>
          </div>
          <ol ref={strip} className={s.stages} aria-label="Stages of the run. Choose one to inspect it.">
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
                    <span className={s.stN}>{String(k + 1).padStart(2, "0")}</span>
                    <span className={s.stName}>{x.name}</span>
                    <span className={s.stT}>{past || cur ? clock(sc.start, x.at) : ""}</span>
                    <span className={s.vh}>{past ? ", complete" : cur ? ", in progress" : ", not yet run"}</span>
                  </button>
                </li>
              );
            })}
          </ol>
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
                {t.checks}
                <span> / {t.checksAll}</span>
              </dd>
            </div>
          </dl>
        </aside>

        <div className={s.mapWrap}>
          <RunMap sc={sc} i={i} p={p} />
        </div>

        <section className={s.scene} aria-labelledby={`${uid}-st`}>
          <header className={s.sceneHead} key={st.id}>
            <p className={s.sceneK}>
              <span>Stage {String(i + 1).padStart(2, "0")}</span>
              <span className={s.agentChip}>
                <i />
                {kind === "approve" ? person.name : agent?.name}
              </span>
            </p>
            <h3 id={`${uid}-st`} className={s.sceneT}>
              {st.name}
            </h3>
            <p className={s.plain}>{st.plain}</p>
          </header>
          <div className={s.sceneBody} key={`${sc.id}-${st.id}`}>
            <SceneView sc={sc} scene={st.scene} p={p} />
          </div>
        </section>

        <aside className={s.insp} data-open={inspOpen || undefined} aria-label={`Inspector for stage ${i + 1}`}>
          <button type="button" className={s.inspToggle} onClick={onInsp} aria-expanded={inspOpen} aria-controls={`${uid}-insp`}>
            <span>
              Inspect stage {String(i + 1).padStart(2, "0")} <em>inputs, tool call, output, log</em>
            </span>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          <Inspector id={`${uid}-insp`} sc={sc} i={i} p={p} />
        </aside>
      </div>

      <div className={s.dock}>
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
          beatLabel={st.name}
        />
        <div className={s.scrub} aria-hidden="true">
          {sc.stages.map((x, k) => (
            <i key={x.id} data-kind={x.scene.kind} style={{ "--p": k < i ? 1 : k === i ? p.toFixed(3) : 0, flexGrow: x.dur } as V} />
          ))}
        </div>
        <Synthetic>Illustrative · fictional names · synthetic data · not a live system</Synthetic>
      </div>
    </div>
  );
}

function Inspector({ id, sc, i, p }: { id: string; sc: Scenario; i: number; p: number }) {
  const st = sc.stages[i];
  const nx = sc.stages[i + 1];
  const dur = nx ? nx.at - st.at : 0;
  const agent = sc.nodes.agents.find((a) => a.id === st.agent);
  const show = (a: number) => p >= a || undefined;
  const callT = st.insp.call ? span(p, 0.22, 0.6) : 1;
  return (
    <div id={id} className={s.inspBody}>
      <div className={s.inspHead}>
        <p className={s.k}>
          Inspecting stage {String(i + 1).padStart(2, "0")} of {sc.stages.length}
        </p>
        <p className={s.inspT}>{st.name}</p>
        <p className={s.inspWhen}>
          <b>{st.scene.kind === "approve" ? `${agent?.name} → ${sc.nodes.person.name}` : agent?.name}</b>
        </p>
        <p className={s.inspWhen}>
          started {clock(sc.start, st.at, true)} · took {dur ? (dur < 1 ? `${Math.round(dur * 1000)} ms` : `${dur.toFixed(1)} s`) : "—"}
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
    </div>
  );
}

/** The full record of the run, every stage's log line, for the expanded view. */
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

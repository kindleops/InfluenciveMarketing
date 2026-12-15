"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useLive, useTimeline, useFrame, ease, span, type Beat } from "../live/hooks";
import { Transport, Scenarios, Synthetic } from "../live/Controls";
import { FLOWS, type Flow, type Step, type Tone } from "./data";
import { AppWindow, Mark, PRODUCTS, productOf, type WinState } from "./apps";
import f from "./fim.module.css";

/*
 * Flows in motion. One run at a time, played across the client products it
 * touches: each step is its own product (an orders console, a till, a
 * decision desk, a daybook…), wired to a real service as its endpoint.
 * The applications stand on a drum in depth; the camera turns from tool to
 * tool as the work moves, a payload crosses the rail between them, each
 * window plays its part (a model decides, a person signs off, an error is
 * retried or routed), the log records it and the manifest fills with what
 * landed where. At the end the camera pulls back to the whole run.
 *
 * Everything renders from the timeline's (i, p): the server render and the
 * reduced-motion render are the completed run, and stepping shows any beat.
 * On phones the drum stands upright: tools in a vertical sequence, the
 * payload travelling down between them.
 */

const KIND: Record<Step["kind"], string> = { trigger: "Event in", ai: "Model decides", check: "Lookup", human: "Person signs off", action: "Writes" };

function beatsOf(flow: Flow): Beat[] {
  const b: Beat[] = flow.steps.map((s, k) => ({ id: `${flow.id}-${k}`, dur: k === 0 ? 2.8 : s.error ? 4.6 : s.kind === "ai" || s.kind === "human" ? 4.2 : 3.2 }));
  b.push({ id: `${flow.id}-done`, dur: 4.2 });
  return b;
}

/** Local progress of step k at timeline position (i, p). */
function localOf(k: number, i: number, p: number, n: number) {
  if (i >= n || k < i) return 1;
  if (k > i) return 0;
  return k === 0 ? span(p, 0.02, 0.92) : span(p, 0.5, 0.97);
}

/** A step's product name, for labels. */
const pn = (s: Step) => PRODUCTS[productOf(s.screen)].name;

function stateOf(step: Step, lp: number, k: number, i: number, n: number): WinState {
  if (i >= n || k < i) return "done";
  if (k > i || lp <= 0) return "idle";
  if (lp >= 1) return "done";
  if (step.error && lp >= 0.26 && lp < 0.58) return "error";
  if (step.kind === "human" && lp >= 0.12 && lp < 0.78) return "person";
  return "live";
}

const q = (x: number) => Math.round(x * 40) / 40;

function stamp(ms: number) {
  const d = new Date(Date.UTC(2026, 0, 1, 14, 2, 31, 218) + ms);
  const z = (v: number, w = 2) => String(v).padStart(w, "0");
  return `${z(d.getUTCHours())}:${z(d.getUTCMinutes())}:${z(d.getUTCSeconds())}.${z(d.getUTCMilliseconds(), 3)}`;
}

function Theater({ flow, active, reduced, onAdvance }: { flow: Flow; active: boolean; reduced: boolean; onAdvance: () => void }) {
  const beats = useMemo(() => beatsOf(flow), [flow]);
  const tl = useTimeline(beats, { active, reduced, hold: 2.4 });
  const { i, p } = tl;
  const steps = flow.steps;
  const n = steps.length;
  const done = i >= n;

  // After the completed run has been on screen a moment, move to the next flow.
  const acc = useRef(0);
  useEffect(() => {
    acc.current = 0;
  }, [i]);
  useFrame(active && tl.playing && done, (dt) => {
    acc.current += dt;
    if (acc.current > beats[n].dur + 1.6) {
      acc.current = 0;
      onAdvance();
    }
  });

  // Camera: travels behind the payload, pulls back mid-journey, then to the whole run.
  const travel = i > 0 && i < n ? span(p, 0.14, 0.52) : 0;
  const c = done ? n - 1 : i === 0 ? 0 : i - 1 + ease(travel);
  const pull = Math.sin(Math.PI * travel);
  const o = done ? ease(span(p, 0.04, 0.42)) : 0;
  const u = i > 0 && i < n ? ease(span(p, 0.02, 0.46)) : -1;
  const tokenOn = u > 0 && u < 1;

  const lps = steps.map((_, k) => q(localOf(k, i, p, n)));
  const cols = Math.ceil(n / 2);

  // Echoes: later steps writing back into earlier tools.
  const echoes: (string | undefined)[] = steps.map(() => undefined);
  steps.forEach((s, j) => {
    if (s.echo && lps[j] >= 0.9) echoes[s.echo[0]] = s.echo[1];
  });

  // The run log, newest last.
  const lines: { key: string; ts: string; sys: Step["sys"]; text: string; tone?: Tone }[] = [];
  steps.forEach((s, j) => {
    s.log.forEach(([at, text, tone], m) => {
      if (lps[j] >= at && lps[j] > 0) lines.push({ key: `${j}-${m}`, ts: stamp(j * 1370 + at * 900 + m * 40), sys: s.sys, text, tone });
    });
  });
  const shown = lines.slice(-5);

  const cur = steps[Math.min(i, n - 1)];
  const k = Math.min(i, n - 1);
  const retries = steps.filter((s) => s.error).length;
  const people = steps.filter((s) => s.kind === "human").length;
  const beatLabel = done ? "Run complete" : `${cur.sys.name} · ${cur.says}`;
  // The hand-off: the payload's arrival at the next product's intake, 0..1.
  const arrive = (j: number) => (j > 0 && j === i && !done ? q(span(p, 0.16, 0.46)) : 0);

  return (
    <div className={f.theater} data-done={done || undefined}>
      <div className={f.bar}>
        <Transport label="Flow" i={i} n={beats.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={beatLabel} />
      </div>

      <div className={f.sr}>
        <p>
          {flow.title}: {flow.summary}
        </p>
        <ol>
          {steps.map((s, j) => (
            <li key={j}>
              {s.sys.name}, shown in {pn(s)}, {KIND[s.kind].toLowerCase()}: {s.says}.{s.error ? ` ${s.error.what}; ${s.error.fix.toLowerCase()}.` : ""} Lands: {s.lands}.
            </li>
          ))}
        </ol>
        <p>{flow.person}</p>
      </div>

      <div className={f.stage} aria-hidden="true">
        <div className={f.hud}>
          <p className={f.flowTitle}>{flow.title}</p>
          <p className={f.flowSum}>{flow.summary}</p>
        </div>
        <div className={f.readout} data-done={done || undefined}>
          {done ? (
            <>
              <span className={f.readK}>
                <i data-tone="ok" />
                Run complete
              </span>
              <b>{flow.outcome}</b>
              <span className={f.readS}>
                {n} tools · {people ? `${people} sign-off · ` : ""}
                {retries ? `${retries} issue handled` : "no issues"}
              </span>
            </>
          ) : (
            <>
              <span className={f.readK}>
                <span className={f.readN}>{String(k + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")} · {KIND[cur.kind]}
              </span>
              <b>{cur.says}</b>
              <span className={f.readS}>
                <Mark sys={cur.sys} size={14} /> {cur.sys.name} <code>{cur.action}</code>
              </span>
            </>
          )}
        </div>

        <div className={f.view}>
          <div className={f.camera} style={{ "--c": c, "--o": o, "--pull": pull } as CSSProperties}>
            <div className={f.floor} />
            {steps.map((s, j) => {
              const d = j - c;
              const fade = Math.max(0.12, 1 - Math.abs(d) * 0.3);
              const lp = lps[j];
              const st = stateOf(s, lp, j, i, n);
              return (
                <div
                  key={j}
                  className={f.slot}
                  data-state={st}
                  data-front={Math.abs(d) < 0.5 || undefined}
                  data-far={(Math.abs(d) >= 2 && o <= 0) || undefined}
                  style={{ "--d": String(d), "--col": String((j % cols) - (cols - 1) / 2), "--row": String(Math.floor(j / cols) - 0.5), "--fade": String(fade), "--ar": String(arrive(j)) } as CSSProperties}
                >
                  <AppWindow step={s} lp={lp} state={st} echo={echoes[j]} from={j > 0 ? steps[j - 1].sys.name : undefined} ar={arrive(j) >= 1 ? 1 : arrive(j) > 0 ? 0.5 : 0} out={(i === j + 1 && tokenOn) || undefined} />
                  <span className={f.stamp}>
                    <i />
                    <b>{s.sys.name}</b>
                    {s.lands}
                  </span>
                </div>
              );
            })}
            {steps.slice(1).map((_, g) => (
              <span key={g} className={f.rail} data-lit={i > g || undefined} data-run={(i === g + 1 && tokenOn) || undefined} style={{ "--d": String(g + 0.5 - c) } as CSSProperties} />
            ))}
            {tokenOn && (
              <span className={f.token} style={{ "--g": String(i - 1 - c), "--u": String(u) } as CSSProperties}>
                <i />
                <small>
                  {steps[i - 1].sys.name} <span aria-hidden="true">→</span> {steps[i].sys.name}
                </small>
                <code>{steps[i].payload}</code>
              </span>
            )}
          </div>
        </div>
      </div>

      <ol className={f.strip} aria-label="Steps in this flow">
        {steps.map((s, j) => {
          const st = stateOf(s, lps[j], j, i, n);
          const was = (s.error && lps[j] >= 0.58) || undefined;
          return (
            <li key={j}>
              <button type="button" className={f.stepBtn} data-state={st} data-cur={(j === i && !done) || undefined} aria-current={j === i && !done ? "step" : undefined} onClick={() => tl.go(j)} aria-label={`Step ${j + 1}: ${s.sys.name}, ${s.says}, shown in ${pn(s)}`}>
                <span className={f.stepIcon}>
                  <Mark sys={s.sys} size={16} />
                </span>
                <span className={f.stepText}>
                  <b>{s.sys.name}</b>
                  <small>{KIND[s.kind]}</small>
                </span>
                <i className={f.stepDot} data-recovered={was} />
              </button>
            </li>
          );
        })}
        <li>
          <button type="button" className={f.stepBtn} data-state={done ? "done" : "idle"} data-cur={done || undefined} data-end="" onClick={() => tl.go(n)} aria-label="Show the completed run">
            <span className={f.stepText}>
              <b>Landed</b>
              <small>What changed</small>
            </span>
          </button>
        </li>
      </ol>

      <div className={f.panels}>
        <div className={f.log} aria-hidden="true">
          <p className={f.panelHead}>
            <span>Run log</span>
            <span className={f.dim}>run_8f2c · example values</span>
          </p>
          <ol>
            {shown.map((l) => (
              <li key={l.key} data-tone={l.tone}>
                <span className={f.ts}>{l.ts}</span>
                <span className={f.lsys}>
                  <Mark sys={l.sys} size={12} />
                  {l.sys.name.toLowerCase()}
                </span>
                <span className={f.ltext}>{l.text}</span>
              </li>
            ))}
            {!shown.length && (
              <li data-tone="muted">
                <span className={f.ts}>{stamp(0)}</span>
                <span className={f.lsys}>
                  <Mark sys={steps[0].sys} size={12} />
                  {steps[0].sys.name.toLowerCase()}
                </span>
                <span className={f.ltext}>run armed · listening for {steps[0].action}</span>
              </li>
            )}
          </ol>
        </div>
        <div className={f.landed}>
          <p className={f.panelHead}>
            <span>What landed where</span>
            <span className={f.dim}>{steps.filter((_, j) => lps[j] >= 1).length} of {n}</span>
          </p>
          <ul>
            {steps.map((s, j) => (
              <li key={j} data-on={lps[j] >= 1 || undefined}>
                <Mark sys={s.sys} size={14} />
                <b>{s.sys.name}</b>
                <span>{lps[j] >= 1 ? s.lands : "…"}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={f.foot}>
        <p className={f.person}>
          <i aria-hidden="true" />
          {flow.person}
        </p>
        <Synthetic>Illustrative run · synthetic data · each window is a fictional client system built on that tool (.example domains), not a screenshot or a live system</Synthetic>
      </div>
    </div>
  );
}

export function FlowsInMotion() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.5);
  const [fi, setFi] = useState(0);
  // Flows advance on their own until the visitor takes the controls; then the chosen flow loops.
  const [auto, setAuto] = useState(true);
  const flow = FLOWS[fi];
  return (
    <div ref={ref} className={f.root} data-active={active || undefined} role="region" aria-label="Flows in motion: example automations played across the tools they touch" onClickCapture={() => setAuto(false)}>
      <div className={f.top}>
        <Scenarios label="Choose a flow" value={flow.id} options={FLOWS.map((x) => ({ id: x.id, label: x.label }))} onChange={(id) => setFi(FLOWS.findIndex((x) => x.id === id))} />
      </div>
      <Theater key={flow.id} flow={flow} active={active} reduced={reduced} onAdvance={() => auto && setFi((x) => (x + 1) % FLOWS.length)} />
    </div>
  );
}

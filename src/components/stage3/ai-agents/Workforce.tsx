"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { AG, AGENTS, BUDGET, FAILURES, OBJ, OBJ_LIST, PHASE, RULES, buildRun, clock, evState, json, openingT, readRun, toolsFor, type AgentId, type AgentState, type Decision, type FailId, type ObjId, type Reading, type Run, type RunEv, type Status } from "./model";
import { Stage, type StageLabel, type StageTool } from "./Stage";
import type { SceneState } from "./scene";
import s from "./workforce.module.css";

/* ---- Small renderers ---------------------------------------------------- */

/** Text with [S1] citations and {redacted or placeholder} spans. */
function Rich({ text, sources }: { text: string; sources: [string, string][] }) {
  return (
    <>
      {text.split(/(\[S\d\]|\{[^}]+\})/).map((t, k) =>
        /^\[S\d\]$/.test(t) ? <Cite key={k} id={t.slice(1, -1)} sources={sources} /> : t.startsWith("{") ? <mark key={k} className={s.redact}>{t.slice(1, -1)}</mark> : <Fragment key={k}>{t}</Fragment>,
      )}
    </>
  );
}
function Cite({ id, sources }: { id: string; sources: [string, string][] }) {
  const label = sources.find(([k]) => k === id)?.[1] ?? id;
  return (
    <abbr className={s.cite} title={label}>
      {id}
      <span className={s.srOnly}>{`, source: ${label}`}</span>
    </abbr>
  );
}

/** Minimal JSON colouring: keys, strings, numbers, literals. */
function Json({ value, label }: { value: object | string; label: string }) {
  const text = typeof value === "string" ? value : json(value);
  const parts: ReactNode[] = [];
  const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?\b/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<span key={k++} data-j={m[2] ? "k" : "s"}>{m[1]}</span>, m[2] ?? "");
    else parts.push(<span key={k++} data-j={m[3] ? "l" : "n"}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return (
    <pre className={s.json} aria-label={label} tabIndex={0}>
      <code>{parts}</code>
    </pre>
  );
}

const TONE: Record<AgentState, string> = { working: "run", blocked: "err", error: "err", rejected: "err", waiting: "warn", done: "ok", watching: "dim", assigned: "dim", idle: "idle" };
const STATUS_LABEL: Record<string, string> = { denied: "Denied", error: "Timed out", retry: "Retry", quarantined: "Quarantined", rejected: "Returned", waiting: "Waiting", queued: "Queued", escalated: "Escalated", ok: "OK" };
const statusTone = (st: string) => (st === "denied" || st === "error" || st === "quarantined" || st === "rejected" ? "err" : st === "waiting" || st === "retry" || st === "escalated" ? "warn" : st === "queued" ? "ok" : "ok");

function shortSub(a: AgentId, r: Reading): string {
  const g = r.agents[a];
  const cur = r.cur;
  if (g.st === "working" && cur && cur.a === a) return cur.kind === "delegate" ? `briefing ${cur.to?.map((t) => (t in AG ? AG[t as AgentId].name : t)).join(", ")}` : `calling ${cur.tool}`;
  if (g.st === "blocked") return a === "guard" ? "denied a reserved action" : `denied · ${cur?.n && r.visible[cur.n - 1] ? r.visible[cur.n - 1].tool : "reserved action"}`;
  if (g.st === "error") return `timed out · retrying`;
  if (g.st === "rejected") return a === "ver" ? "rejected one claim" : "draft returned";
  if (g.st === "waiting") return "waiting for you";
  if (g.st === "watching") return a === "guard" ? (r.done.filter((e) => e.a === "guard").length ? `${r.done.filter((e) => e.a === "guard").length} interventions` : "checking every call") : "coordinating";
  if (g.st === "assigned") return "task assigned";
  if (g.st === "done") return a === "ver" && r.verdict === "pass" ? "verified" : `done · ${g.calls} call${g.calls === 1 ? "" : "s"}`;
  return "idle";
}

/* ---- The clock ------------------------------------------------------------ */

const RM = "(prefers-reduced-motion: reduce)";
function subRM(cb: () => void) {
  const m = matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
/** Server snapshot is "reduced", so nothing animates or loads before hydration. */
function useReduced() {
  return useSyncExternalStore(subRM, () => matchMedia(RM).matches, () => true);
}

/* ---- Component ---------------------------------------------------------- */

export default function Workforce({ intro, lead }: { intro: ReactNode; lead: ReactNode }) {
  const [objId, setObjId] = useState<ObjId>("lead");
  const [fail, setFail] = useState<FailId>("none");
  const [history, setHistory] = useState<Decision[]>([]);
  const o = OBJ[objId];
  const run: Run = useMemo(() => buildRun(o, history, fail), [o, history, fail]);
  const [t, setT] = useState(() => openingT(buildRun(OBJ.lead, [], "none")));
  const [playing, setPlaying] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [filter, setFilter] = useState<AgentId | null>(null);
  const [notice, setNotice] = useState("");
  const reduced = useReduced();
  const envRef = useRef<HTMLElement>(null);
  const tRef = useRef(t);
  const totalRef = useRef(run.total);
  useEffect(() => {
    totalRef.current = run.total;
  }, [run.total]);
  const [inView, setInView] = useState(true);
  // Phone only: the gate may float while the visitor is inside the demo, past the gate's own slot,
  // and the console still runs below the fold. It never floats over the hero or the sections after the console.
  const [gateFloat, setGateFloat] = useState(false);
  const slotRef = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const m = matchMedia("(max-width: 760px)");
    let raf = 0;
    const measure = () => {
      raf = 0;
      const slot = slotRef.current;
      const con = consoleRef.current;
      if (!m.matches || !slot || !con) {
        setGateFloat(false);
        return;
      }
      const vh = window.innerHeight;
      // The slot has left through the top, and the console still covers the bottom of the screen
      // (with room for the floating bar), so the bar only ever sits over demo panels.
      const inside = slot.getBoundingClientRect().bottom < 0 && con.getBoundingClientRect().bottom > vh + 24;
      // It also steps aside while a panel heading passes through the band it would cover.
      const band = vh - 150;
      const overHeading =
        inside &&
        [...con.querySelectorAll("h3")].some((h) => {
          const b = h.getBoundingClientRect();
          return b.bottom > band && b.top < vh;
        });
      setGateFloat(inside && !overHeading);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    m.addEventListener("change", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      m.removeEventListener("change", onScroll);
    };
  }, []);

  const seek = useCallback((x: number) => {
    const v = Math.max(0, Math.min(totalRef.current, x));
    tRef.current = v;
    setT(v);
  }, []);

  // In view and tab visible: the clock may run.
  useEffect(() => {
    const el = envRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && !document.hidden), { threshold: 0.12 });
    io.observe(el);
    const onVis = () => setInView((v) => (document.hidden ? false : v || el.getBoundingClientRect().top < innerHeight));
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Open mid-run and keep going, once, unless the visitor prefers less motion.
  useEffect(() => {
    if (reduced) return;
    const id = setTimeout(() => setPlaying(true), 900);
    return () => clearTimeout(id);
  }, [reduced]);

  useEffect(() => {
    if (!playing || !inView) return;
    let raf = 0;
    let prev = performance.now();
    let lastSet = 0;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(250, now - prev));
      prev = now;
      const next = Math.min(totalRef.current, tRef.current + dt);
      tRef.current = next;
      if (now - lastSet > 60 || next >= totalRef.current) {
        lastSet = now;
        setT(next);
      }
      if (next >= totalRef.current) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView]);

  const r = useMemo(() => readRun(o, run, t, history, fail), [o, run, t, history, fail]);

  /* -- visitor actions ------------------------------------------------- */
  const chooseObjective = (id: ObjId) => {
    if (id === objId) return;
    const next = buildRun(OBJ[id], [], fail);
    setObjId(id);
    setHistory([]);
    setSel(null);
    setFilter(null);
    totalRef.current = next.total;
    if (reduced) {
      seek(next.total);
    } else {
      seek(0);
      setPlaying(true);
    }
    setNotice(`New run: ${OBJ[id].label.toLowerCase()}.`);
  };

  const inject = (id: Exclude<FailId, "none">) => {
    const nf: FailId = fail === id ? "none" : id;
    const next = buildRun(o, [], nf);
    const phase = FAILURES.find((f) => f.id === id)!.phase;
    const affected = next.phases.find((p) => p.ph === (id === "claim" ? "draft" : phase));
    const from = affected ? affected.start : 0;
    setFail(nf);
    setSel(null);
    totalRef.current = next.total;
    // With reduced motion there is no replay: stop on the moment the failure is handled instead.
    const handledAt = (() => {
      if (nf === "none") return next.total;
      const want: Status = id === "timeout" ? "retry" : id === "inject" ? "quarantined" : "rejected";
      const ev = next.evs.find((e) => e.status === want);
      return ev ? ev.start + Math.round(ev.dur * 0.9) : next.total;
    })();
    if (tRef.current > from || history.length) {
      setHistory([]);
      if (reduced) seek(handledAt);
      else {
        seek(Math.max(0, from - 400));
        setPlaying(true);
      }
      const label = FAILURES.find((f) => f.id === id)!.label.toLowerCase();
      setNotice(
        nf === "none"
          ? `Failure removed. Rewound to ${PHASE[affected?.ph ?? "brief"]}.`
          : reduced
            ? `Injected: ${label}. Showing the moment it is handled; step forward or back with the arrows.`
            : `Injected: ${label}. Rewound to ${PHASE[affected?.ph ?? "brief"]} to replay it.`,
      );
    } else {
      if (reduced) seek(handledAt);
      setNotice(nf === "none" ? "Failure removed." : `Injected: ${FAILURES.find((f) => f.id === id)!.label.toLowerCase()}. It will happen during ${PHASE[affected?.ph ?? "brief"]}.`);
      if (!reduced) setPlaying(true);
    }
  };

  const decide = (d: Decision) => {
    const h = [...history, d];
    const next = buildRun(o, h, fail);
    setHistory(h);
    setSel(null);
    totalRef.current = next.total;
    if (reduced) seek(next.total);
    else setPlaying(true);
    setNotice(d === "approve" ? "Approved. The run queues the draft for a person." : `Changes requested: “${o.note}”`);
  };

  const ends = run.evs.map((e) => e.start + e.dur);
  const stepFwd = () => {
    setPlaying(false);
    const nx = ends.find((x) => x > tRef.current + 1);
    seek(nx ?? run.total);
  };
  const stepBack = () => {
    setPlaying(false);
    const pv = [...ends].reverse().find((x) => x < tRef.current - 1);
    seek(pv ?? 0);
  };
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (tRef.current >= run.total) {
      if (r.waiting) return setNotice("The run is waiting at the approval gate: approve or request changes.");
      setHistory([]);
      totalRef.current = buildRun(o, [], fail).total;
      seek(0);
    }
    setPlaying(true);
  };
  const restart = () => {
    setHistory([]);
    setSel(null);
    totalRef.current = buildRun(o, [], fail).total;
    seek(0);
    if (!reduced) setPlaying(true);
  };

  // Timeline shortcuts belong to the section, but never to a control that owns its own keys:
  // form fields, radio groups, tab lists, scrollable code blocks and grouped choices.
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = e.target as HTMLElement;
    const tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable) return;
    if (el.closest("[role=radiogroup], [role=tablist], [role=listbox], [role=slider], pre, fieldset")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepFwd();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBack();
    } else if (e.key === " " && !["BUTTON", "A", "SUMMARY"].includes(tag)) {
      e.preventDefault();
      toggle();
    }
  };

  // Objective radios: one tab stop, arrows move and select, Home and End jump to the ends.
  const objGroup = useRef<HTMLDivElement>(null);
  const onObjKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = Math.max(0, OBJ_LIST.findIndex((x) => x.id === objId));
    const last = OBJ_LIST.length - 1;
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = i === last ? 0 : i + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = i === 0 ? last : i - 1;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = last;
    if (n < 0) return;
    e.preventDefault();
    chooseObjective(OBJ_LIST[n].id);
    objGroup.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[n]?.focus();
  };

  /* -- derived --------------------------------------------------------- */
  const shown = r.visible.filter((e) => !filter || e.a === filter || e.to?.includes(filter));
  const selEv: RunEv | undefined = (sel !== null ? r.visible.find((e) => e.n === sel) : undefined) ?? [...shown].reverse().find((e) => e.kind !== "delegate") ?? shown[shown.length - 1];
  const tools = toolsFor(o);
  const sceneTools = tools.filter((x) => !["run.open", "tasks.assign", "approval.request", "plan.create", "pii.redact", "content.scan", "policy.check"].includes(x.tool));
  const toolTone = (tool: string) => {
    const e = [...r.visible].reverse().find((x) => x.tool === tool);
    if (!e) return "idle";
    if (evState(e, t) === "run") return e.status === "ok" ? "run" : statusTone(e.status);
    return e.status === "ok" ? "ok" : statusTone(e.status);
  };
  const stageTools: StageTool[] = sceneTools.map((x) => ({ tool: x.tool, tone: toolTone(x.tool), reserved: x.access === "reserved" }));

  const gateSub = r.gate === "waiting" ? "waiting for you" : r.gate === "open" ? "approved" : r.gate === "escalated" ? "escalated" : r.gate === "deciding" ? "decision recorded" : "closed";
  const labels: StageLabel[] = [
    { id: "obj", name: "Objective", sub: o.input.ref, tone: "ok" },
    ...AGENTS.map((a) => ({ id: a.id, name: a.name, sub: shortSub(a.id, r), tone: TONE[r.agents[a.id].st], pressed: filter === a.id, agent: true })),
    { id: "gate", name: "Human approval", sub: gateSub, tone: r.gate === "waiting" ? "warn" : r.gate === "open" ? "ok" : r.gate === "escalated" ? "warn" : "dim" },
    { id: "out", name: "A person", sub: r.ended ? (r.ph === "queued" ? "queued, not sent" : "escalated, not sent") : "nothing sent", tone: r.ended ? (r.ph === "queued" ? "ok" : "warn") : "dim" },
  ];
  const sceneState: SceneState = useMemo(
    () => ({
      agents: Object.fromEntries(AGENTS.map((a) => [a.id, r.agents[a.id].st])) as Record<AgentId, AgentState>,
      edges: r.edges.map((e) => ({ from: e.from, to: e.to, n: e.n, live: e.live, status: e.status })),
      gate: r.gate,
      focus: filter,
      alarm: r.cur && r.cur.a === "guard" && r.cur.status !== "ok" ? r.cur.status : null,
    }),
    [r, filter],
  );

  const pickAgent = (id: string) => {
    if (!(id in AG)) return;
    setFilter((f) => (f === id ? null : (id as AgentId)));
    setSel(null);
  };

  // Keep the newest transcript entry in view, inside its own box only.
  const listRef = useRef<HTMLOListElement>(null);
  const ctxRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = listRef.current;
    if (el && sel === null) el.scrollTop = el.scrollHeight;
  }, [shown.length, sel, filter]);
  // The context board keeps its newest fact in view, and its top edge always lands on a whole fact:
  // a spacer under the list absorbs the remainder, so no fact opens cut in half.
  useEffect(() => {
    const el = ctxRef.current;
    if (!el) return;
    const fit = () => {
      const items = [...el.children] as HTMLElement[];
      const box = el.clientHeight;
      let used = 0;
      for (let k = items.length - 1; k >= 0; k--) {
        const h = items[k].offsetHeight + (k < items.length - 1 ? 1 : 0); // 1px grid gap
        if (used + h > box) break;
        used += h;
      }
      const overflowing = el.scrollHeight - parseFloat(el.style.paddingBottom || "0") > box + 1;
      el.style.paddingBottom = overflowing ? `${Math.max(0, box - used)}px` : "";
      el.scrollTop = el.scrollHeight;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [r.facts.length]);

  /* -- the gate ---------------------------------------------------------- */
  const draftName = r.version === "v2" ? "Version 2" : r.version === "v1.1" ? "Draft v1.1" : "Draft v1";
  const gateText: ReactNode =
    r.gate === "waiting"
      ? r.gateRound === 1
        ? `${draftName} passed independent verification. Approve to queue it for ${o.sendBy}, or request changes.`
        : "Version 2 addresses your note. Approve, or request changes again: the limit is one revision, so a second request hands the run to a person."
      : r.gate === "open"
        ? `Approved by you. Queued for ${o.sendBy} to send. Nothing has been sent; no one has been contacted.`
        : r.gate === "escalated"
          ? `Revision limit reached. Handed to ${o.sendBy} with the full trace. Nothing was sent.`
          : r.gate === "deciding"
            ? history[history.length - 1] === "changes"
              ? <>You asked: <q>{o.note}</q> The Writer revises; the Verifier re-checks.</>
              : "Decision recorded. Closing the run."
            : "Opens after independent verification. Anything that would leave the run stops here for a person.";

  // Phone: while the run waits and the visitor has scrolled past the gate into the console, it floats at the bottom.
  const phoneGate = r.gate === "waiting" && gateFloat;

  const meters: { k: string; v: string; f: number; note: string }[] = [
    { k: "Calls", v: `${r.calls} / ${BUDGET.calls}`, f: r.calls / BUDGET.calls, note: "ceiling per run" },
    { k: "Tokens", v: `${r.tokens.toLocaleString("en-US")} / ${BUDGET.tokens.toLocaleString("en-US")}`, f: r.tokens / BUDGET.tokens, note: "ceiling per run" },
    { k: "Retries", v: `${r.attempts} used`, f: r.attempts / BUDGET.attempts, note: "max 3 attempts, read tools only" },
    { k: "Revisions", v: `${r.revisions} / ${BUDGET.revisions}`, f: r.revisions / BUDGET.revisions, note: "then a person" },
  ];

  const lastRule = [...r.done].reverse().find((e) => e.rule)?.rule;
  const sel0 = selEv;
  const manifest = sel0 ? tools.find((x) => x.tool === sel0.tool) : undefined;
  const totalSpan = run.total || 1;

  return (
    <section ref={envRef} className={s.env} aria-label="AI agent workforce, simulated" onKeyDown={onKey}>
      <div className={s.stageWrap}>
        <div className={s.intro}>
          <div className={s.introHead}>{intro}</div>
          <div className={s.introBody}>{lead}</div>
        </div>
        <Stage scene={sceneState} labels={labels} tools={stageTools} objective={objId} reduced={reduced} onPick={pickAgent}>
          <ul className={s.key} aria-label="Reading the floor">
              <li>
                <b>Agent</b> one role, its state beneath
              </li>
              <li>
                <code>tool</code> what it may call
              </li>
              <li data-tone="run">working</li>
              <li data-tone="ok">done</li>
              <li data-tone="warn">waiting on a person</li>
              <li data-tone="err">denied</li>
          </ul>
          <p className={s.simTag}>Simulated · example data · nothing is sent</p>
        </Stage>

        <div className={s.deck}>
          <div className={s.transport} role="group" aria-label="Run playback" aria-keyshortcuts="Space ArrowLeft ArrowRight">
            <div className={s.tButtons}>
              <button type="button" className={s.icon} onClick={stepBack} aria-label="Back one event">
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4 7 10l6 6" /></svg>
              </button>
              <button type="button" className={s.icon} data-primary="" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
                {playing ? (
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4v12M13 4v12" /></svg>
                ) : (
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z" data-fill="" /></svg>
                )}
              </button>
              <button type="button" className={s.icon} onClick={stepFwd} aria-label="Forward one event">
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" /></svg>
              </button>
            </div>
            <div className={s.readout}>
              <code className={s.clock}>{clock(t)}</code>
              <span className={s.phaseNow}>
                <code>{o.run}</code> · {r.waiting ? "Waiting for you" : r.ended ? (r.ph === "queued" ? "Queued for a person" : "Escalated") : PHASE[r.ph]}
              </span>
            </div>
            <ol className={s.track} aria-label="Run phases">
              {run.phases.map((p, k) => {
                const w = ((p.end - p.start) / totalSpan) * 100;
                const fill = t <= p.start ? 0 : t >= p.end ? 1 : (t - p.start) / (p.end - p.start || 1);
                const bad = r.visible.some((e) => e.phase === p.ph && e.status !== "ok" && e.status !== "waiting" && e.status !== "queued");
                return (
                  <li key={`${p.ph}${k}`} style={{ "--w": `${w}%`, "--f": fill } as CSSProperties} data-bad={bad ? "" : undefined} data-gate={p.ph === "gate" || p.ph === "gate2" ? "" : undefined} data-narrow={w < 6 ? "" : undefined}>
                    <button type="button" onClick={() => { setPlaying(false); seek(p.end); }} aria-label={`Jump to the end of ${PHASE[p.ph]}`}>
                      <i aria-hidden="true" />
                      <span>{PHASE[p.ph]}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <button type="button" className={s.textBtn} onClick={restart}>
              Restart
            </button>
          </div>

          <fieldset className={s.objectives}>
            <legend>Choose the objective</legend>
            <div role="radiogroup" aria-label="Objective" ref={objGroup} onKeyDown={onObjKey}>
              {OBJ_LIST.map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={objId === x.id} tabIndex={objId === x.id ? 0 : -1} className={s.objBtn} onClick={() => chooseObjective(x.id)}>
                  <b>{x.label}</b>
                  <code>{x.ref}</code>
                </button>
              ))}
            </div>
          </fieldset>

          <div className={s.gateSlot} ref={slotRef}>
          <div className={s.gate} data-state={r.gate} data-phone={phoneGate ? "" : undefined} role="region" aria-label="Human approval gate" aria-live="polite">
            <p className={s.gateHead}>
              <i aria-hidden="true" />
              Human approval{r.gateRound === 2 ? " · round 2" : ""}
              {phoneGate && <span className={s.gateShort} aria-hidden="true">{draftName} verified</span>}
            </p>
            <p className={s.gateText}>{gateText}</p>
            <div className={s.gateBtns}>
              <button type="button" className={s.btn} disabled={!r.waiting} onClick={() => decide("changes")} title={`Example note: ${o.note}`}>
                Request changes
              </button>
              <button type="button" className={s.btn} data-primary="" disabled={!r.waiting} onClick={() => decide("approve")}>
                Approve
              </button>
            </div>
          </div>
          </div>

          <fieldset className={s.failures}>
            <legend>Inject a failure</legend>
            <div>
              {FAILURES.map((f) => (
                <button key={f.id} type="button" aria-pressed={fail === f.id} className={s.failBtn} onClick={() => inject(f.id)}>
                  <b>{f.label}</b>
                  <span>{f.handled}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <p className={s.notice} role="status" aria-live="polite">
            {notice}
          </p>
        </div>
      </div>

      {/* ---- The console: every panel reads the same moment of the run ---- */}
      <div className={s.console} ref={consoleRef}>
        <h2 className={s.srOnly}>The run, panel by panel</h2>
        <section className={s.panel} data-area="transcript" aria-labelledby="wf-transcript">
          <header className={s.pHead}>
            <h3 id="wf-transcript">Transcript</h3>
            <span>
              {filter ? (
                <button type="button" className={s.textBtn} onClick={() => setFilter(null)}>
                  {AG[filter].name} only · show all
                </button>
              ) : (
                `${r.visible.length} events · ${o.run}`
              )}
            </span>
          </header>
          <ol className={s.transcript} ref={listRef} tabIndex={0} aria-label="Transcript of the run">
            <li className={s.inputRow}>
              <span className={s.inKind}>
                Objective · <code>{o.input.ref}</code>
              </span>
              <b>{o.label}</b>
              <span className={s.inFrom}>{o.input.from}</span>
              <span className={s.inText}>
                {o.input.text.split("{pii}")[0]}
                {r.redacted ? <mark className={s.redact}>redacted</mark> : <span className={s.pii}>{o.input.pii}</span>}
                {o.input.text.split("{pii}")[1]}
              </span>
            </li>
            {shown.map((e) => {
              const st = evState(e, t);
              return (
                <li key={e.n}>
                  <button type="button" className={s.tRow} data-live={st === "run" ? "" : undefined} data-tone={e.status === "ok" ? undefined : statusTone(e.status)} aria-pressed={selEv?.n === e.n} onClick={() => setSel(e.n)}>
                    <time>{clock(e.start)}</time>
                    <span className={s.who} data-agent={e.a}>
                      {AG[e.a].name}
                      {e.kind === "delegate" && e.to && <em> → {e.to.map((x) => (x in AG ? AG[x as AgentId].name : x)).join(", ")}</em>}
                    </span>
                    <span className={s.say}>{st === "run" && e.kind !== "delegate" ? `${e.tool}…` : e.say}</span>
                    {e.kind !== "delegate" && <code className={s.tTool}>{e.tool}</code>}
                    {e.status !== "ok" && st === "done" && <span className={s.flag} data-tone={statusTone(e.status)}>{STATUS_LABEL[e.status]}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <section className={s.panel} data-area="inspector" aria-labelledby="wf-inspector">
          <header className={s.pHead}>
            <h3 id="wf-inspector">Tool inspector</h3>
            <span>{sel === null ? "following the run" : <button type="button" className={s.textBtn} onClick={() => setSel(null)}>Follow the run</button>}</span>
          </header>
          {sel0 ? (
            <div className={s.insp}>
              <div className={s.inspTop}>
                <code className={s.inspTool}>{sel0.tool}</code>
                <span className={s.flag} data-tone={evState(sel0, t) === "run" ? "run" : statusTone(sel0.status)}>
                  {evState(sel0, t) === "run" ? "Running" : STATUS_LABEL[sel0.status]}
                </span>
              </div>
              <dl className={s.inspMeta}>
                <div>
                  <dt>Called by</dt>
                  <dd>{AG[sel0.a].name}</dd>
                </div>
                <div>
                  <dt>Manifest</dt>
                  <dd>{manifest ? (manifest.access === "reserved" ? `Reserved for people · ${manifest.note}` : `${manifest.owner === "person" ? "person" : AG[manifest.owner].name} · ${manifest.access} · ${manifest.note}`) : sel0.kind === "delegate" ? "Delegation message" : "Runtime"}</dd>
                </div>
                <div>
                  <dt>Started</dt>
                  <dd>
                    <code>{clock(sel0.start)}</code>
                  </dd>
                </div>
                <div>
                  <dt>Latency</dt>
                  <dd>
                    <code>{sel0.ms.toLocaleString("en-US")} ms</code>
                    {sel0.attempt && ` · attempt ${sel0.attempt[0]} of ${sel0.attempt[1]}`}
                  </dd>
                </div>
                <div>
                  <dt>Tokens</dt>
                  <dd>
                    <code>{sel0.tok ? sel0.tok.toLocaleString("en-US") : "0"}</code>
                    {sel0.a === "guard" ? " · rules, not a model" : ""}
                  </dd>
                </div>
                {sel0.rule && (
                  <div>
                    <dt>Policy</dt>
                    <dd>
                      {sel0.rule} · <code>{RULES.find((x) => x.id === sel0.rule)?.key}</code>
                    </dd>
                  </div>
                )}
              </dl>
              <div className={s.io}>
                <div>
                  <h4>Arguments</h4>
                  <Json value={sel0.args} label={`${sel0.tool} arguments`} />
                </div>
                <div>
                  <h4>{sel0.status === "denied" ? "Policy response" : "Output"}</h4>
                  <Json value={evState(sel0, t) === "run" ? "…" : sel0.out} label={`${sel0.tool} output`} />
                </div>
              </div>
            </div>
          ) : (
            <p className={s.empty}>Select an event to inspect it.</p>
          )}
        </section>

        <section className={s.panel} data-area="budget" aria-labelledby="wf-budget">
          <header className={s.pHead}>
            <h3 id="wf-budget">Budget</h3>
            <span>
              <code>{clock(r.agentMs).slice(1)}</code> agent time
            </span>
          </header>
          <ul className={s.meters}>
            {meters.map((m) => (
              <li key={m.k} data-hot={m.f > 0.8 ? "" : undefined}>
                <span>{m.k}</span>
                <b>{m.v}</b>
                <i aria-hidden="true" style={{ "--f": Math.min(1, m.f) } as CSSProperties} />
                <small>{m.note}</small>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.panel} data-area="policy" aria-labelledby="wf-policy">
          <header className={s.pHead}>
            <h3 id="wf-policy">Policy</h3>
            <span>rules, enforced in code</span>
          </header>
          <ol className={s.rules}>
            {RULES.map((x) => (
              <li key={x.id} data-on={r.ruleHits[x.id] > 0 ? "" : undefined} data-last={lastRule === x.id ? "" : undefined} data-tone={x.id === "R3" ? "dim" : undefined}>
                <span className={s.rId}>{x.id}</span>
                <span className={s.rText}>{x.text}</span>
                <span className={s.rHits}>{r.ruleHits[x.id] ? `${r.ruleHits[x.id]}×` : "·"}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.panel} data-area="context" aria-labelledby="wf-context">
          <header className={s.pHead}>
            <h3 id="wf-context">Shared context</h3>
            <span>
              {r.facts.length} fact{r.facts.length === 1 ? "" : "s"}, each with a source
            </span>
          </header>
          <ol className={s.facts} ref={ctxRef} tabIndex={0} aria-label="Facts on the shared context board">
            {r.facts.map(({ f: [key, value, src], by, n }) => (
              <li key={`${n}-${key}`}>
                <code>{key}</code>
                <span className={s.fVal}>
                  <Rich text={value} sources={o.sources} />
                </span>
                <span className={s.fBy}>{AG[by].name}</span>
                <span className={s.fSrc}>
                  {src.split(" ").map((x) => (
                    <Cite key={x} id={x} sources={o.sources} />
                  ))}
                </span>
              </li>
            ))}
            {r.facts.length === 0 && <li className={s.empty}>Agents write facts here, each with the source it came from.</li>}
          </ol>
          <ul className={s.sources} aria-label="Sources">
            {o.sources.map(([k, v]) => {
              const q = fail === "inject" && o.inject.source === k && r.done.some((e) => e.tool === "content.scan");
              return (
                <li key={k} data-q={q ? "" : undefined}>
                  <b>{k}</b> {v}
                  {q && <em> · 1 passage quarantined</em>}
                </li>
              );
            })}
          </ul>
        </section>

        <section className={s.panel} data-area="draft" aria-labelledby="wf-draft">
          <header className={s.pHead}>
            <h3 id="wf-draft">Deliverable</h3>
            <span className={s.flag} data-tone={r.docState[1]}>
              {r.docState[0]}
            </span>
          </header>
          <article className={s.doc} aria-label={`${o.doc.kind}, ${r.version}`}>
            <p className={s.docKind}>
              {o.doc.kind} · <code>{r.paraShown ? r.version : "not started"}</code>
            </p>
            <dl className={s.docMeta}>
              {o.doc.head.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>
                    <Rich text={v} sources={o.sources} />
                  </dd>
                </div>
              ))}
            </dl>
            <div className={s.paras}>
              {o.doc.v1.map((t1, k) => {
                const isV2 = k < r.v2Count;
                const text = isV2 ? o.doc.v2[k] : t1;
                const hidden = k >= r.paraShown;
                return (
                  <p key={k} data-hidden={hidden ? "" : undefined} data-changed={isV2 && text !== t1 ? "" : undefined} aria-hidden={hidden ? true : undefined}>
                    <Rich text={text} sources={o.sources} />
                    {r.claimShown && k === o.claim.para && !isV2 && (
                      <>
                        {" "}
                        <span className={s.claim} data-struck={r.claimStruck ? "" : undefined}>
                          {o.claim.text}
                        </span>
                      </>
                    )}
                  </p>
                );
              })}
              {r.paraShown === 0 && <p className={s.placeholder}>The Writer starts once research and analysis are on the shared context.</p>}
            </div>
            <p className={s.attach} data-hidden={r.paraShown === 0 ? "" : undefined}>
              <span>Attached</span> {o.doc.attach}
            </p>
          </article>
        </section>

        <section className={s.panel} data-area="verifier" aria-labelledby="wf-verifier">
          <header className={s.pHead}>
            <h3 id="wf-verifier">Independent verifier</h3>
            <span className={s.flag} data-tone={r.verdict === "pass" ? "ok" : r.verdict === "fail" ? "err" : r.verdict === "running" ? "run" : "idle"}>
              {r.verdict === "pass" ? "Pass" : r.verdict === "fail" ? "Returned" : r.verdict === "running" ? "Checking" : "Not yet"}
            </span>
          </header>
          <dl className={s.sees}>
            <div>
              <dt>Sees</dt>
              <dd>The draft and sources S1 to S4</dd>
            </div>
            <div>
              <dt>Never sees</dt>
              <dd>The Writer&apos;s notes, prompt or reasoning</dd>
            </div>
          </dl>
          <ul className={s.checks}>
            {r.verdict === "fail" || (fail === "claim" && r.claimShown && r.verdict !== "none" && !r.claimStruck) ? (
              <li data-tone="err" data-hidden={r.checksShown === 0 ? "" : undefined}>
                <i aria-hidden="true" />
                <span>“{o.claim.text}”</span>
                <span className={s.tag2}>no source</span>
              </li>
            ) : null}
            {r.checkList.map(([claim, src], k) => (
              <li key={claim + k} data-hidden={k >= r.checksShown ? "" : undefined} data-tone="ok">
                <i aria-hidden="true" />
                <span>{claim}</span>
                {src.startsWith("S") ? <Cite id={src} sources={o.sources} /> : <span className={s.tag2}>{src === "note" ? "your note" : "policy"}</span>}
              </li>
            ))}
          </ul>
        </section>

        <section className={s.panel} data-area="registry" aria-labelledby="wf-registry">
          <header className={s.pHead}>
            <h3 id="wf-registry">Tool registry</h3>
            <span>Each agent holds only the tools in its manifest</span>
          </header>
          <ul className={s.registry}>
            {tools.map((x) => {
              const used = r.done.filter((e) => e.tool === x.tool);
              const lastE = used[used.length - 1];
              const tone = x.access === "reserved" ? (used.length ? "err" : "res") : lastE ? statusTone(lastE.status) : "idle";
              return (
                <li key={x.tool} data-tone={tone}>
                  <button type="button" onClick={() => lastE && setSel(lastE.n)} disabled={!lastE} aria-label={`${x.tool}: ${x.owner === "person" ? "reserved for people" : AG[x.owner].name}, ${x.access}. ${used.length} calls.${lastE ? " Inspect the last call." : ""}`}>
                    <code>{x.tool}</code>
                    <span>{x.owner === "person" ? "Person only" : AG[x.owner].name}</span>
                    <small>{x.access === "reserved" ? (used.length ? `${used.length} attempt denied` : "reserved") : `${x.access} · ${used.length} call${used.length === 1 ? "" : "s"}`}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </section>
  );
}

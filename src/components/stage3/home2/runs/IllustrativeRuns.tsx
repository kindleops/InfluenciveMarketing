"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useLive, useTimeline } from "../live/hooks";
import { Scenarios } from "../live/Controls";
import { SCENARIOS, type Scenario } from "./scenarios";
import { Console, Record, type Ctl } from "./Console";
import s from "./runs.module.css";

/*
 * Illustrative runs: the homepage's signature experience. Four example
 * objectives, one per department, each played as a complete run through
 * connected systems: the event arrives, is classified, researched and
 * decided; tools are called with typed payloads; agents hand work to each
 * other; records change; documents are drafted; a person approves where it
 * matters; messages go out; a verifier checks; the outcome lands.
 *
 * The server render (and reduced motion) is the completed run, every stage
 * inspectable. While on screen it plays, and moves on to the next
 * department until the visitor takes the controls.
 */

type Id = Scenario["id"];

export function IllustrativeRuns() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.5);
  const [sid, setSid] = useState<Id>("sales");
  const [auto, setAuto] = useState(true);
  const [open, setOpen] = useState(false);
  const [inspOpen, setInspOpen] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  const expandBtn = useRef<HTMLButtonElement>(null);

  const sc = SCENARIOS.find((x) => x.id === sid) ?? SCENARIOS[0];
  const beats = useMemo(() => sc.stages.map((x) => ({ id: x.id, dur: x.dur })), [sc]);
  const tl = useTimeline(beats, { active: active || (open && !reduced), reduced, hold: 6 });
  const last = sc.stages.length - 1;

  // Auto-advance to the next department when a run loops, until the visitor takes over.
  const [seen, setSeen] = useState({ sid, i: tl.i, ran: false });
  if (seen.sid !== sid || seen.i !== tl.i) {
    if (seen.sid === sid && auto && seen.ran && seen.i === last && tl.i === 0 && tl.playing) {
      const k = SCENARIOS.findIndex((x) => x.id === sid);
      const n = SCENARIOS[(k + 1) % SCENARIOS.length].id;
      setSid(n);
      setSeen({ sid: n, i: 0, ran: false });
    } else {
      setSeen({ sid, i: tl.i, ran: seen.sid === sid ? seen.ran || (tl.playing && tl.i > 0 && tl.i !== last) : false });
    }
  }

  // Under reduced motion a newly chosen run shows complete. The jump waits for the render that
  // has the new run's beats, so it lands on the end of the right beat.
  const [endFor, setEndFor] = useState<Id | null>(null);
  if (endFor === sid) {
    setEndFor(null);
    tl.go(last);
  }

  const take = useCallback(() => setAuto(false), []);
  const choose = (id: Id) => {
    setAuto(false);
    setSid(id);
    // A new run starts from the top when motion is allowed; otherwise it shows complete.
    if (reduced) setEndFor(id);
    else tl.replay();
  };

  const ctl: Ctl = {
    i: tl.i,
    p: tl.p,
    playing: tl.playing,
    canPlay: tl.canPlay,
    toggle: () => (take(), tl.toggle()),
    // Under reduced motion nothing plays, so replay returns to the first stage, complete.
    replay: () => (take(), reduced ? tl.go(0) : tl.replay()),
    prev: () => (take(), tl.prev()),
    next: () => (take(), tl.next()),
    go: (k) => (take(), tl.go(k)),
  };

  const openDlg = () => {
    setOpen(true);
    dlg.current?.showModal();
  };
  const closeDlg = () => dlg.current?.close();

  const chips = SCENARIOS.map((x) => ({ id: x.id, label: x.chip }));

  return (
    <div ref={ref} className={s.root} data-active={active || undefined}>
      <p className={s.vh}>
        Illustrative example runs with synthetic data. Currently showing: {sc.title}. {sc.summary} Use the stage list to inspect any stage, or open the expanded view.
      </p>
      <div className={s.top}>
        <div className={s.pick}>
          <p className={s.pickL}>Choose a run</p>
          <Scenarios label="Example runs" value={sid} options={chips} onChange={choose} />
        </div>
        <p className={s.pickNote}>
          {reduced
            ? "Step through the run, or click any stage to inspect it."
            : auto && tl.playing
              ? "Plays through all four departments. Pick one, step through it, or click any stage to inspect it."
              : "Click any stage to inspect it. Replay to watch it again."}
        </p>
      </div>

      <Console sc={sc} ctl={ctl} variant="inline" inspOpen={inspOpen} onInsp={() => setInspOpen((v) => !v)} onExpand={openDlg} expandRef={expandBtn} />

      <dialog
        ref={dlg}
        className={s.dialog}
        aria-labelledby="runs-xl-title"
        onClose={() => {
          setOpen(false);
          expandBtn.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDlg();
        }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          const t = e.target as HTMLElement;
          if (t.closest('[role="radiogroup"], pre, input, textarea')) return;
          e.preventDefault();
          if (e.key === "ArrowLeft") ctl.prev();
          else ctl.next();
        }}
      >
        <div className={s.dlgInner}>
          <div className={s.dlgHead}>
            <h2 id="runs-xl-title" className={s.dlgTitle}>
              Illustrative run <span>· {sc.dept}</span>
            </h2>
            <p className={s.dlgHint}>← → to step · click any stage to inspect</p>
            <button type="button" className={s.closeBtn} onClick={closeDlg} autoFocus>
              Close
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m4 4 8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
          {open ? (
            <>
              <Scenarios label="Example runs" value={sid} options={chips} onChange={choose} />
              <Console sc={sc} ctl={ctl} variant="xl" inspOpen onInsp={() => undefined} />
              <Record sc={sc} i={tl.i} p={tl.p} go={ctl.go} />
            </>
          ) : null}
        </div>
      </dialog>
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ApprovalGate, type GateStatus } from "@/labs/ui/approval-gate/ApprovalGate";
import { CHECKS, COMMITS, DIFF, MIGRATIONS, QUEUE, RELEASE } from "./release";
import s from "./experience.module.css";

/* Experience mode: the approval gate where it earns its place, as the
   second sign-off in a release console. Datumvale is a fictional company and
   everything on screen is example data; nothing is deployed.
   - The gate drives the whole screen: the pipeline, the sign-off list and the
     audit trail follow its status, so the consequence is visible beyond the
     control itself.
   - `still` renders the resting state with no motion (posters, reduced motion).
   - Sizes to its container; below 760 px of its own width it becomes the
     phone composition, with the decision first. */

type Entry = { at: string; text: string };

const BASE = 11 * 3600 + 4 * 60 + 12; // 11:04:12 UTC, example clock
const clock = (sec: number) => {
  const t = BASE + Math.floor(sec);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const x = t % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`;
};

const PRIOR: Entry[] = [
  { at: "10:31:05", text: "Build 4f2a passed every check on staging" },
  { at: "10:42:40", text: "Release manager approved (first of two)" },
];

function Mark() {
  return (
    <svg className={s.mark} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="22" height="22" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 4.5 L16 15 L12 12.6 L8 15 Z" fill="currentColor" />
      <path d="M5 19.5 H19" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Experience({ still = false }: { still?: boolean }) {
  const [status, setStatus] = useState<GateStatus>("idle");
  const [run, setRun] = useState(0);
  const [audit, setAudit] = useState<Entry[]>([]);
  const t0 = useRef(0);
  const restartBtn = useRef<HTMLButtonElement>(null);
  const focusRestart = useRef(false);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;

  useEffect(() => {
    t0.current = performance.now();
  }, []);
  const log = (text: string) => setAudit((a) => [...a, { at: clock((performance.now() - t0.current) / 1000), text }]);

  const signed = status === "pending" || status === "done";
  const stage: "waiting" | "starting" | "live" | "held" = status === "pending" ? "starting" : status === "done" ? "live" : status === "undone" ? "held" : "waiting";

  const steps = [
    { name: "Build", note: "4f2a · 4 min", state: "done" },
    { name: "Tests", note: "3 of 3 passed", state: "done" },
    { name: "Staging", note: "Smoke test passed", state: "done" },
    { name: "Sign-off", note: signed ? "2 of 2" : "1 of 2", state: signed ? "done" : "current" },
    {
      name: "Production",
      note: stage === "starting" ? "Starting · can be undone" : stage === "live" ? "Live" : stage === "held" ? "Not deployed" : "Waiting",
      state: stage === "live" ? "done" : stage === "starting" ? "current" : "todo",
    },
  ] as const;

  useEffect(() => {
    if (focusRestart.current) {
      focusRestart.current = false;
      restartBtn.current?.focus();
    }
  }, [run]);

  return (
    <div className={s.root} data-still={still ? "" : undefined} data-stage={stage}>
      <div className={s.app}>
        <header className={s.bar}>
          <span className={s.brand}>
            <Mark />
            <span>{RELEASE.company}</span>
          </span>
          <span className={s.crumbs}>
            <span>Releases</span>
            <span aria-hidden="true">/</span>
            <span>{RELEASE.name}</span>
          </span>
          <span className={s.env}>
            <span className={s.envDot} aria-hidden="true" />
            Production
          </span>
          <span className={s.example}>Example data · fictional company</span>
        </header>

        <div className={s.body}>
          <nav className={s.rail} aria-label="Release queue (example data)">
            <p className={s.railTitle}>Release queue</p>
            <ol className={s.queue}>
              {QUEUE.map((q) => (
                <li key={q.name} aria-current={"current" in q && q.current ? "true" : undefined}>
                  <span className={s.qName}>{q.name}</span>
                  <span className={s.qBuild}>{q.build}</span>
                  <span className={s.qState}>{"current" in q && q.current ? (stage === "live" ? "Live now" : stage === "held" ? "Held" : q.state) : q.state}</span>
                </li>
              ))}
            </ol>
            <dl className={s.railFacts}>
              <dt>Change window</dt>
              <dd>{RELEASE.window}</dd>
              <dt>Rule</dt>
              <dd>Production needs two people: a release manager and the on-call engineer.</dd>
            </dl>
          </nav>

          <main className={s.main}>
            <div className={s.titleRow}>
              <div>
                <p className={s.kicker}>
                  {RELEASE.company} web app · build <span className={s.mono}>{RELEASE.build}</span> replaces <span className={s.mono}>{RELEASE.previous}</span>
                </p>
                <h2 className={s.title}>{RELEASE.name}</h2>
              </div>
              {status === "done" || status === "undone" ? (
                <button
                  ref={restartBtn}
                  type="button"
                  className={s.ghost}
                  onClick={() => {
                    focusRestart.current = true;
                    setRun((n) => n + 1);
                    setStatus("idle");
                    setAudit([]);
                  }}
                >
                  Reset the example
                </button>
              ) : null}
            </div>

            <ol className={s.pipe} aria-label="Pipeline">
              {steps.map((st, i) => (
                <li key={st.name} data-state={st.state}>
                  <span className={s.node} aria-hidden="true">
                    {st.state === "done" ? (
                      <svg viewBox="0 0 12 12">
                        <path d="M2.5 6.2 L5 8.6 L9.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                      </svg>
                    ) : (
                      String(i + 1)
                    )}
                  </span>
                  <span className={s.pipeName}>{st.name}</span>
                  <span className={s.pipeNote}>{st.note}</span>
                  <span className={s.sr}>{st.state === "done" ? ", complete" : st.state === "current" ? ", in progress" : ", not started"}</span>
                </li>
              ))}
            </ol>

            <div className={s.grid}>
              <section className={s.signoff} aria-labelledby={id("sign")}>
                <h3 id={id("sign")} className={s.h3}>
                  Sign-off
                </h3>
                <ol className={s.people}>
                  <li data-done="">
                    <span className={s.avatar} aria-hidden="true">
                      RM
                    </span>
                    <span>
                      <b>Release manager</b>
                      <span className={s.muted}>Approved at 10:42 · read the diff and the migration plan</span>
                    </span>
                  </li>
                  <li data-done={signed ? "" : undefined}>
                    <span className={s.avatar} aria-hidden="true">
                      You
                    </span>
                    <span>
                      <b>On-call platform engineer</b>
                      <span className={s.muted}>{signed ? "Approved just now" : stage === "held" ? "Withdrew the approval" : "Your decision"}</span>
                    </span>
                  </li>
                </ol>

                <ApprovalGate
                  key={run}
                  className={s.gate}
                  headingLevel={4}
                  kicker="Second sign-off"
                  action={RELEASE.action}
                  armLabel="Review the deploy"
                  confirmLabel="Hold to deploy"
                  details={
                    <dl>
                      <dt>Changes</dt>
                      <dd>
                        {DIFF.files} files · {MIGRATIONS.length} migrations
                      </dd>
                      <dt>Window</dt>
                      <dd>{RELEASE.window}</dd>
                      <dt>Rollback</dt>
                      <dd>{RELEASE.rollback}</dd>
                    </dl>
                  }
                  consequence={<p>{RELEASE.consequence}</p>}
                  pendingText={RELEASE.pending}
                  doneText={RELEASE.done}
                  undoneText={RELEASE.undone}
                  mode="hold"
                  holdMs={1200}
                  undoMs={10000}
                  forceReducedMotion={still}
                  onStatusChange={(next) => {
                    setStatus(next);
                    if (next === "armed") log("You opened the deploy for review");
                  }}
                  onConfirm={() => log("You approved (second of two). Deploy started")}
                  onUndo={() => log("You undid the approval. Nothing was deployed")}
                  onExpire={() => log("Undo window closed. Build 4f2a is live")}
                  onCancel={() => log("You stepped back without deciding")}
                />
              </section>

              <section className={s.changes} aria-labelledby={id("changes")}>
                <h3 id={id("changes")} className={s.h3}>
                  What changes
                </h3>
                <p className={s.diff}>
                  <span className={s.mono}>{DIFF.files} files</span>
                  <span className={s.add}>+{DIFF.added}</span>
                  <span className={s.del}>&minus;{DIFF.removed}</span>
                  <span className={s.diffBar} aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((k) => (
                      <i key={k} data-k={k < 4 ? "add" : "del"} />
                    ))}
                  </span>
                </p>
                <ul className={s.commits}>
                  {COMMITS.map((c) => (
                    <li key={c.hash}>
                      <span className={s.hash}>{c.hash}</span>
                      <span>{c.title}</span>
                    </li>
                  ))}
                </ul>
                <h4 className={s.h4}>Migrations</h4>
                <ul className={s.migrations}>
                  {MIGRATIONS.map((m) => (
                    <li key={m.id}>
                      <span className={s.hash}>{m.id}</span>
                      <span>{m.text}</span>
                    </li>
                  ))}
                </ul>
                <h4 className={s.h4}>Checks</h4>
                <ul className={s.checks}>
                  {CHECKS.map((c) => (
                    <li key={c.name}>
                      <span className={s.pass} aria-hidden="true" />
                      <span>{c.name}</span>
                      <span className={s.muted}>{c.result}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={s.audit} aria-labelledby={id("audit")}>
                <h3 id={id("audit")} className={s.h3}>
                  Audit trail
                </h3>
                <ol className={s.trail}>
                  {[...PRIOR, ...audit].map((e, i) => (
                    <li key={i}>
                      <time className={s.mono}>{e.at}</time>
                      <span>{e.text}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

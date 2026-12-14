"use client";

import { useState } from "react";
import { ApprovalGate } from "@/labs/ui/approval-gate/ApprovalGate";
import s from "./live.module.css";

/* U16 in place: the shipped approval gate in hold mode, with example data
   (a deploy for the fictional Northline app). Run it: arm, hold or press
   twice, then undo or let the window close. "Start again" resets it. */

export default function GateLive() {
  const [run, setRun] = useState(0);
  const [status, setStatus] = useState("idle");
  return (
    <div className={s.gateStage}>
      <ApprovalGate
        key={run}
        headingLevel={4}
        kicker="Example data · fictional app"
        action="Deploy build 4f2a to production"
        consequence={<p>Northline&rsquo;s live site is replaced for every visitor. The previous build stays one click away.</p>}
        details={
          <dl className={s.gateDiff}>
            <div>
              <dt>Changes</dt>
              <dd>12 files · 2 migrations</dd>
            </div>
            <div>
              <dt>Checks</dt>
              <dd>Passed on this build</dd>
            </div>
          </dl>
        }
        mode="hold"
        holdMs={1000}
        undoMs={6000}
        armLabel="Review deploy"
        onStatusChange={setStatus}
      />
      {status === "done" || status === "undone" ? (
        <button type="button" className={s.liveBtn} onClick={() => setRun((n) => n + 1)}>
          Start again
        </button>
      ) : null}
    </div>
  );
}

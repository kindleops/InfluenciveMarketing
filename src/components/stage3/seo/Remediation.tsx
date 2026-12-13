"use client";

import { useEffect, useRef } from "react";
import { ISSUE, ISSUES, ORDER, prio, type Fx, type IssueId } from "./model";
import s from "./workbench.module.css";

export type Phase = "idle" | "deploying" | "recrawl" | "verified";

function Diff({ text }: { text: string }) {
  return (
    <pre className={s.diff} tabIndex={0} aria-label="Fix as a code diff">
      <code>
        {text.split("\n").map((l, k) => (
          <span key={k} data-k={l.startsWith("---") || l.startsWith("+++") ? "file" : l[0] === "+" ? "add" : l[0] === "-" ? "del" : undefined}>{l}{"\n"}</span>
        ))}
      </code>
    </pre>
  );
}

export function Remediation({ staged, live, focus, phase, verification, onToggle, onFocus, onDeploy, onRevert }: {
  staged: Fx; live: Fx; focus: IssueId; phase: Phase;
  verification: { label: string; before: number; after: number }[] | null;
  onToggle: (id: IssueId) => void; onFocus: (id: IssueId) => void; onDeploy: () => void; onRevert: () => void;
}) {
  const pending = ISSUES.filter((i) => staged[i.id] && !live[i.id]);
  const busy = phase === "deploying" || phase === "recrawl";
  const issue = ISSUE[focus];
  const anyLive = ISSUES.some((i) => live[i.id]);
  const verifyRef = useRef<HTMLTableElement>(null);
  useEffect(() => {
    if (phase !== "verified") return;
    const t = verifyRef.current;
    const panel = t?.closest("aside");
    if (t && panel && panel.scrollHeight > panel.clientHeight) panel.scrollTo({ top: Math.max(0, t.offsetTop - 120), behavior: "smooth" });
  }, [phase]);
  return (
    <div className={s.remed}>
      <header className={s.remedHead}>
        <h3>Fix queue</h3>
        <p className={s.dim}>Ranked by impact × ease. Each fix ships as a reviewable diff; the re-crawl checks it.</p>
      </header>
      <ol className={s.queue}>
        {ORDER.map((id) => {
          const i = ISSUE[id];
          const st = live[id] ? "live" : staged[id] ? "staged" : "open";
          return (
            <li key={id} data-state={st} data-focus={focus === id ? "" : undefined}>
              <label className={s.qCheck}>
                <input type="checkbox" checked={staged[id] || live[id]} disabled={live[id] || busy} onChange={() => onToggle(id)} />
                <span className={s.sr}>{`Stage ${i.title}`}</span>
              </label>
              <button type="button" className={s.qMain} onClick={() => onFocus(id)} aria-pressed={focus === id}>
                <span className={s.issueCode}>{i.code}</span>
                <span className={s.qTitleRow}>{i.title}</span>
                <span className={s.qMeta}>{`${i.urls.length} URL${i.urls.length > 1 ? "s" : ""} · impact ${i.impact} · effort ${i.effort} · priority ${prio(i)}`}</span>
              </button>
              <span className={s.qState} data-state={st}>{st === "live" ? "Verified" : st === "staged" ? "Staged" : "Open"}</span>
            </li>
          );
        })}
      </ol>


      <div className={s.deploy}>
        <button type="button" className={s.primary} disabled={busy || pending.length === 0} onClick={onDeploy}>
          {phase === "deploying" ? "Applying diffs to staging…" : phase === "recrawl" ? "Re-crawling affected URLs…" : pending.length ? `Deploy ${pending.length} fix${pending.length > 1 ? "es" : ""} and re-crawl` : anyLive ? "All staged fixes verified" : "Stage a fix to deploy"}
        </button>
        {anyLive && !busy && <button type="button" className={s.ghostBtn} onClick={onRevert}>Revert deployment</button>}
        <p className={s.phase} aria-live="polite">
          {phase === "deploying" && "Staging build with the diffs applied. Nothing touches a live site in this example."}
          {phase === "recrawl" && "Re-crawling only the URLs these fixes affect, with the same crawler settings."}
          {phase === "verified" && "Re-crawl complete. The architecture shows the result; changed URLs are outlined in green."}
        </p>
      </div>

      {verification && (
        <table className={s.verify} ref={verifyRef}>
          <caption>Re-crawl verification</caption>
          <thead><tr><th scope="col">Check</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
          <tbody>
            {verification.map((r) => (
              <tr key={r.label} data-better={r.after < r.before ? "" : undefined}>
                <th scope="row">{r.label}</th>
                <td className={s.num}>{r.before}</td>
                <td className={s.num}>{r.after}{r.after < r.before && <span className={s.delta}>{` −${r.before - r.after}`}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {verification && <p className={s.honest}>A re-crawl verifies the fix. It does not measure rankings or traffic; those are read from search data over the following weeks.</p>}
      <section className={s.fixDetail} aria-label={`${issue.code} ${issue.title}`}>
        <p className={s.fixWhy}>{issue.why}</p>
        <p className={s.fixFile}><code>{issue.file}</code></p>
        <Diff text={issue.diff} />
        <p className={s.fixVerify}><b>Verification:</b> {issue.verify}</p>
      </section>
    </div>
  );
}

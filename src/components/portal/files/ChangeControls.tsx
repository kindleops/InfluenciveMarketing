"use client";

import { useId, useState, useTransition } from "react";
import { decideChange, requestChange, withdrawChange } from "@/app/portal/actions";
import { PButton } from "../ui";
import s from "./files.module.css";

/** Approve or decline a scope change the studio proposed. Declining asks why. */
export function ChangeDecision({ id, title, canApprove }: { id: string; title: string; canApprove: boolean }) {
  const [mode, setMode] = useState<"idle" | "decline">("idle");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const noteId = useId();
  if (!canApprove) return <p className={s.hint}>An owner, admin or member on your account decides scope changes.</p>;
  if (done) return <p className={s.hint} data-ok="" role="status">{done}</p>;
  const send = (decision: "approved" | "rejected") =>
    start(async () => {
      setError(null);
      const r = await decideChange(id, decision, note);
      if (r.ok) setDone(decision === "approved" ? "Accepted. The team has been told." : "Declined. The team will follow up.");
      else setError(r.error);
    });
  return (
    <div className={s.decide}>
      {mode === "decline" && (
        <label className={s.field} htmlFor={noteId}>
          What should change, or why not?
          <textarea id={noteId} className={s.textarea} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} />
        </label>
      )}
      <div className={s.row}>
        {mode === "idle" ? (
          <>
            <PButton size="sm" variant="primary" icon="check" pending={pending} disabled={pending} onClick={() => send("approved")}>
              Accept change<span className="sr-only">: {title}</span>
            </PButton>
            <PButton size="sm" variant="secondary" disabled={pending} onClick={() => setMode("decline")}>
              Decline
            </PButton>
          </>
        ) : (
          <>
            <PButton size="sm" variant="primary" pending={pending} disabled={pending || !note.trim()} onClick={() => send("rejected")}>
              Send decline
            </PButton>
            <PButton size="sm" variant="ghost" disabled={pending} onClick={() => setMode("idle")}>
              Cancel
            </PButton>
          </>
        )}
      </div>
      {error && (
        <p className={s.hint} data-error="" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function WithdrawChange({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className={s.row}>
      <PButton
        size="sm"
        variant="ghost"
        pending={pending}
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const r = await withdrawChange(id);
            if (!r.ok) setError(r.error);
          })
        }
      >
        Withdraw request
      </PButton>
      {error && (
        <span className={s.hint} data-error="" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}

/** Ask the studio for a change in scope. The studio prices it and replies with a proposal. */
export function RequestChange({ projects }: { projects: { id: string; name: string }[] }) {
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [pending, start] = useTransition();
  const pId = useId();
  const tId = useId();
  const dId = useId();
  if (!projects.length) return null;
  return (
    <details className={s.disclose}>
      <summary>Request a change in scope</summary>
      <form
        className={s.decide}
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            setMsg(null);
            const r = await requestChange(projectId, title, detail);
            if (r.ok) {
              setTitle("");
              setDetail("");
              setMsg({ text: "Sent. The team will review it and reply with what it involves." });
            } else setMsg({ text: r.error, error: true });
          });
        }}
      >
        {projects.length > 1 && (
          <label className={s.field} htmlFor={pId}>
            Project
            <select id={pId} className={s.select} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className={s.field} htmlFor={tId}>
          What would you like to change?
          <input id={tId} className={s.input} value={title} maxLength={200} required onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className={s.field} htmlFor={dId}>
          Details (optional)
          <textarea id={dId} className={s.textarea} value={detail} maxLength={4000} onChange={(e) => setDetail(e.target.value)} />
        </label>
        <div className={s.row}>
          <PButton type="submit" size="sm" variant="primary" pending={pending} disabled={pending || !title.trim()}>
            Send request
          </PButton>
          <span className={s.hint} data-error={msg?.error ? "" : undefined} data-ok={msg && !msg.error ? "" : undefined} aria-live="polite">
            {msg?.text ?? "Requests don’t change the agreement until both sides approve a priced change."}
          </span>
        </div>
      </form>
    </details>
  );
}

"use client";

import { useActionState, useEffect, useRef, useTransition, type FormEvent, type ReactNode, type RefObject } from "react";
import type { ClientResult } from "./model";
import s from "./client.module.css";

type Act = (prev: ClientResult, form: FormData) => Promise<ClientResult>;

/** Set before a submit that will replace this component, so the next screen can take focus. */
export const FOCUS_FLAG = "proposal-focus-result";

function useClientAction(action: Act, opts: { flag?: boolean; confirm?: string } = {}) {
  const [state, run, pending] = useActionState(action, undefined);
  const [, start] = useTransition();
  const msg = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!state) return;
    msg.current?.focus();
    if (state.error && opts.flag) {
      try {
        sessionStorage.removeItem(FOCUS_FLAG);
      } catch {}
    }
  }, [state, opts.flag]);
  // With JavaScript, submit in a transition so typed values survive an error.
  // Without it, the form posts to the server action natively.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (opts.confirm && !window.confirm(opts.confirm)) return;
    if (opts.flag) {
      try {
        sessionStorage.setItem(FOCUS_FLAG, "1");
      } catch {}
    }
    const fd = new FormData(e.currentTarget);
    start(() => run(fd));
  };
  return { state, run, pending, onSubmit, msg };
}

function Result({ state, msgRef }: { state: ClientResult; msgRef: RefObject<HTMLParagraphElement | null> }) {
  return (
    <p ref={msgRef} tabIndex={-1} className={s.result} role={state?.error ? "alert" : "status"} data-error={state?.error ? "" : undefined} data-ok={state?.ok ? "" : undefined}>
      {state?.error ?? state?.message ?? ""}
    </p>
  );
}

function Submit({ pending, children, variant = "secondary" }: { pending: boolean; children: ReactNode; variant?: "primary" | "secondary" | "quiet" }) {
  return (
    <button type="submit" className={s.button} data-variant={variant} disabled={pending} aria-busy={pending || undefined}>
      {pending ? "Sending…" : children}
    </button>
  );
}

export function ClientActions({
  statement,
  ask,
  accept,
  decline,
}: {
  /** The exact acceptance statement, as the domain records it. */
  statement: string;
  ask: Act;
  accept: Act;
  decline: Act;
}) {
  const a = useClientAction(accept, { flag: true });
  const q = useClientAction(ask);
  const d = useClientAction(decline, { flag: true, confirm: "Decline this proposal? The studio will be told it is not going ahead." });

  return (
    <section className={s.respond} aria-labelledby="respond-title">
      <header className={s.respondHead}>
        <p className={s.kicker}>Your response</p>
        <h2 id="respond-title" className={s.respondTitle}>
          Ready to proceed, or want to talk it through?
        </h2>
        <p className={s.respondLead}>Accept below to move forward, or send a question or change request first. Nothing here is a signature: accepting records commercial acceptance, and an agreement follows for signature.</p>
      </header>

      <div className={s.card} data-primary="">
        <h3 className={s.cardTitle}>Accept this proposal</h3>
        <form action={a.run} onSubmit={a.onSubmit} className={s.form}>
          <div className={s.row}>
            <label className={s.field}>
              <span>Full name</span>
              <input name="name" required autoComplete="name" maxLength={120} />
            </label>
            <label className={s.field}>
              <span>
                Title <small>(optional)</small>
              </span>
              <input name="title" autoComplete="organization-title" maxLength={120} />
            </label>
          </div>
          <label className={s.field}>
            <span>Work email</span>
            <input name="email" type="email" required autoComplete="email" maxLength={200} />
          </label>
          <label className={s.check}>
            <input type="checkbox" name="confirm" required />
            <span>{statement}</span>
          </label>
          <div className={s.foot}>
            <Submit pending={a.pending} variant="primary">
              Accept proposal
            </Submit>
            <Result state={a.state} msgRef={a.msg} />
          </div>
        </form>
      </div>

      <div className={s.pair}>
        <div className={s.card}>
          <h3 className={s.cardTitle}>Ask a question or request changes</h3>
          <p className={s.cardLead}>Your message is recorded with this proposal for the studio team. If changes are needed, they will prepare an updated version.</p>
          <form action={q.run} onSubmit={q.onSubmit} className={s.form}>
            <label className={s.field}>
              <span>Your name</span>
              <input name="name" required autoComplete="name" maxLength={120} />
            </label>
            <label className={s.field}>
              <span>This is</span>
              <select name="kind" defaultValue="question">
                <option value="question">A question</option>
                <option value="changes">A request for changes</option>
              </select>
            </label>
            <label className={s.field}>
              <span>Message</span>
              <textarea name="message" required rows={5} maxLength={4000} />
            </label>
            <div className={s.foot}>
              <Submit pending={q.pending}>Send to the studio</Submit>
              <Result state={q.state} msgRef={q.msg} />
            </div>
          </form>
        </div>

        <details className={s.card} data-quiet="">
          <summary className={s.summary}>
            <h3 className={s.cardTitle}>Not going ahead?</h3>
            <span className={s.summaryHint}>Decline this proposal</span>
          </summary>
          <form action={d.run} onSubmit={d.onSubmit} className={s.form}>
            <label className={s.field}>
              <span>
                Your name <small>(optional)</small>
              </span>
              <input name="name" autoComplete="name" maxLength={120} />
            </label>
            <label className={s.field}>
              <span>
                Reason <small>(optional)</small>
              </span>
              <textarea name="reason" rows={3} maxLength={1000} />
            </label>
            <div className={s.foot}>
              <Submit pending={d.pending} variant="quiet">
                Decline proposal
              </Submit>
              <Result state={d.state} msgRef={d.msg} />
            </div>
          </form>
        </details>
      </div>
    </section>
  );
}

/**
 * Takes focus when it mounts right after an action replaced the previous
 * screen (accept, decline), so keyboard and screen reader users land on the
 * outcome. On an ordinary page load it does nothing.
 */
export function FocusOnArrival({ children, className, labelledBy }: { children: ReactNode; className?: string; labelledBy?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let flagged = false;
    try {
      flagged = sessionStorage.getItem(FOCUS_FLAG) === "1";
      sessionStorage.removeItem(FOCUS_FLAG);
    } catch {}
    if (flagged) ref.current?.focus();
  }, []);
  return (
    <div ref={ref} tabIndex={-1} className={className} role="region" aria-labelledby={labelledBy}>
      {children}
    </div>
  );
}

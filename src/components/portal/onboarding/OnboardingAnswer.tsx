"use client";

import { useId, useState, useTransition } from "react";
import { answerOnboarding } from "@/app/portal/actions";
import { PButton } from "../ui";
import { Icon } from "../ui/Icon";
import s from "./onboarding.module.css";

/**
 * Answer (or correct) one client-owned onboarding step in place. Pre-filled
 * answers come from what the client already told us; they confirm or fix
 * them rather than re-typing.
 */
export function OnboardingAnswer({ id, label, value, prefilled, done }: { id: string; label: string; value?: string; prefilled?: boolean; done: boolean }) {
  const [text, setText] = useState(value ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const field = useId();
  const hint = useId();
  const submit = () =>
    start(async () => {
      setError(null);
      const r = await answerOnboarding(id, text);
      if (!r.ok) setError(r.error);
    });
  return (
    <details className={s.wrap}>
      <summary className={s.summary}>
        <Icon name="arrowRight" size={13} className={s.chev} />
        {done ? "Edit your answer" : prefilled ? "Review and confirm" : "Answer here"}
      </summary>
      <form
        className={s.form}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {prefilled && <p className={s.prefill}>Pre-filled from what you told us — correct anything that’s wrong.</p>}
        <div className={s.box}>
          <label className="sr-only" htmlFor={field}>
            {label}
          </label>
          <textarea id={field} className={s.input} rows={3} value={text} maxLength={4000} aria-describedby={hint} onChange={(e) => setText(e.target.value)} />
          <div className={s.row}>
            <span id={hint} className={s.hint} data-error={error ? "" : undefined} aria-live="polite">
              {error ?? "Never include passwords — invite our accounts through your provider instead."}
            </span>
            <PButton type="submit" size="sm" variant="primary" pending={pending} disabled={pending || !text.trim()}>
              {done ? "Save" : prefilled ? "Confirm" : "Mark done"}
            </PButton>
          </div>
        </div>
      </form>
    </details>
  );
}

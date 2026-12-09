"use client";

import { useActionState } from "react";
import s from "./account.module.css";

export type AccountState = { error?: string; message?: string; secret?: string; codes?: string[] } | undefined;
type Field = { name: string; label: string; type: string; autoComplete?: string; hint?: string; code?: boolean; inputMode?: "numeric" | "text" };

/** Small server-action form for account flows: errors and confirmations are announced. */
export function AccountForm({
  action,
  fields,
  submit,
  hidden,
  variant = "button",
}: {
  action: (s: AccountState, f: FormData) => Promise<AccountState>;
  fields: Field[];
  submit: string;
  hidden?: Record<string, string>;
  variant?: "button" | "ghost" | "danger";
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className={s.form}>
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => (
        <label key={f.name} className={s.field}>
          <span>{f.label}</span>
          <input
            name={f.name}
            type={f.type}
            autoComplete={f.autoComplete}
            inputMode={f.inputMode}
            className={f.code ? s.code : undefined}
            required
            aria-describedby={f.hint ? `${f.name}-hint` : undefined}
          />
          {f.hint && (
            <small id={`${f.name}-hint`} className={s.hint}>
              {f.hint}
            </small>
          )}
        </label>
      ))}
      <p className={s.error} role="alert" aria-live="assertive">
        {state?.error ?? ""}
      </p>
      {state?.message && (
        <p className={s.message} role="status">
          {state.message}
        </p>
      )}
      {state?.secret && <code className={s.secret}>{state.secret}</code>}
      {state?.codes && (
        <div role="region" aria-label="Recovery codes">
          <p className={s.fine}>Save these recovery codes somewhere safe. Each works once; they won&apos;t be shown again.</p>
          <ul className={s.codes}>
            {state.codes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
      <button type="submit" className={s[variant]} disabled={pending}>
        {pending ? "One moment…" : submit}
      </button>
    </form>
  );
}

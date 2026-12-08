"use client";

import { useActionState } from "react";
import { PButton } from "@/components/portal/ui";
import type { AuthState } from "@/app/workspace/auth-actions";
import s from "./auth.module.css";

type Field = { name: string; label: string; type: string; autoComplete?: string; hint?: string };

/** Sign-in and setup forms: native fields, server actions, errors announced. */
export function AuthForm({ action, fields, submit, hidden }: { action: (s: AuthState, f: FormData) => Promise<AuthState>; fields: Field[]; submit: string; hidden?: Record<string, string> }) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className={s.form} noValidate={false}>
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => (
        <label key={f.name} className={s.field}>
          <span>{f.label}</span>
          <input name={f.name} type={f.type} autoComplete={f.autoComplete} required aria-describedby={f.hint ? `${f.name}-hint` : undefined} />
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
      <PButton type="submit" variant="primary" pending={pending} disabled={pending}>
        {pending ? "One moment…" : submit}
      </PButton>
    </form>
  );
}

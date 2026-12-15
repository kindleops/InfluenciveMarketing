"use client";

import { useActionState } from "react";
import type { AccountState } from "@/components/account/AccountForm";
import s from "@/components/account/account.module.css";
import a from "./area.module.css";

type Field =
  | { kind?: "input"; name: string; label: string; type: string; autoComplete?: string; hint?: string; defaultValue?: string; required?: boolean; maxLength?: number }
  | { kind: "checkbox"; name: string; label: string; hint?: string; defaultChecked?: boolean; value?: string };

/** A server-action form for the customer area: default values, optional fields and checkboxes; errors and confirmations announced. */
export function ActionForm({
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
      {fields.map((f) =>
        f.kind === "checkbox" ? (
          <label key={f.name + (f.value ?? "")} className={a.check}>
            <input type="checkbox" name={f.name} value={f.value ?? "on"} defaultChecked={f.defaultChecked} />
            <span>
              {f.label}
              {f.hint && <small>{f.hint}</small>}
            </span>
          </label>
        ) : (
          <label key={f.name} className={s.field}>
            <span>{f.label}</span>
            <input
              name={f.name}
              type={f.type}
              autoComplete={f.autoComplete}
              defaultValue={f.defaultValue}
              required={f.required ?? true}
              maxLength={f.maxLength}
              aria-describedby={f.hint ? `${f.name}-hint` : undefined}
            />
            {f.hint && (
              <small id={`${f.name}-hint`} className={s.hint}>
                {f.hint}
              </small>
            )}
          </label>
        ),
      )}
      <p className={s.error} role="alert" aria-live="assertive">
        {state?.error ?? ""}
      </p>
      {state?.message && (
        <p className={s.message} role="status">
          {state.message}
        </p>
      )}
      <button type="submit" className={s[variant]} disabled={pending}>
        {pending ? "One moment…" : submit}
      </button>
    </form>
  );
}

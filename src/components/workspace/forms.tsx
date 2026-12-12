"use client";

import { startTransition, useActionState, useEffect, useRef, type ReactNode } from "react";
import { PButton } from "@/components/portal/ui";
import s from "./ui.module.css";

/**
 * Every workspace mutation is a server action with this shape:
 *   (prev: ActionResult, form: FormData) => Promise<ActionResult>
 * ActionForm shows pending state, announces errors and success, and can
 * reveal one-time secrets (share links, invitation links) after success.
 *
 * It submits through onSubmit inside a transition rather than the form's
 * `action` prop: with a function action, React resets the form whenever the
 * action returns, including when it returns a validation error, which
 * silently put every field back to its default (a chosen status, a typed
 * amount). Fields now keep what the person entered until the action succeeds.
 */
export type ActionResult = { ok?: boolean; error?: string; message?: string; secret?: string } | undefined;

export function ActionForm({
  action,
  children,
  submit,
  variant = "secondary",
  confirm,
  className,
  inline,
  hidden,
}: {
  action: (prev: ActionResult, form: FormData) => Promise<ActionResult>;
  children?: ReactNode;
  submit: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  confirm?: string;
  className?: string;
  inline?: boolean;
  hidden?: Record<string, string | number | null | undefined>;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && !state.secret) ref.current?.reset();
  }, [state]);
  return (
    <form
      ref={ref}
      className={`${inline ? s.formInline : s.form} ${className ?? ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        if (confirm && !window.confirm(confirm)) return;
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => run(data));
      }}
    >
      {hidden && Object.entries(hidden).map(([k, v]) => (v == null ? null : <input key={k} type="hidden" name={k} value={String(v)} />))}
      {children}
      <div className={s.formFoot}>
        <PButton type="submit" variant={variant === "danger" ? "secondary" : variant} size="sm" pending={pending} disabled={pending} data-danger={variant === "danger" ? "" : undefined}>
          {pending ? "Working…" : submit}
        </PButton>
        <span className={s.formMsg} role={state?.error ? "alert" : "status"} data-error={state?.error ? "" : undefined}>
          {state?.error ?? state?.message ?? ""}
        </span>
      </div>
      {state?.secret && (
        <div className={s.secret}>
          <label>
            <span>Copy now — shown once</span>
            <input readOnly value={state.secret} onFocus={(e) => e.currentTarget.select()} />
          </label>
        </div>
      )}
    </form>
  );
}

export function Field({ label, name, type = "text", defaultValue, required, hint, placeholder, min, step }: { label: string; name: string; type?: string; defaultValue?: string | number | null; required?: boolean; hint?: string; placeholder?: string; min?: number; step?: string }) {
  return (
    <label className={s.field}>
      <span>{label}</span>
      <input name={name} type={type} defaultValue={defaultValue ?? undefined} required={required} placeholder={placeholder} min={min} step={step} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Area({ label, name, defaultValue, required, rows = 4, hint }: { label: string; name: string; defaultValue?: string | null; required?: boolean; rows?: number; hint?: string }) {
  return (
    <label className={s.field}>
      <span>{label}</span>
      <textarea name={name} defaultValue={defaultValue ?? undefined} required={required} rows={rows} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Select({ label, name, options, defaultValue, required }: { label: string; name: string; options: { value: string; label: string }[]; defaultValue?: string | null; required?: boolean }) {
  return (
    <label className={s.field}>
      <span>{label}</span>
      <select name={name} defaultValue={defaultValue ?? undefined} required={required}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Check({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className={s.check}>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      <span>{label}</span>
    </label>
  );
}

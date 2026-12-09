"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { deleteViewAction, saveViewAction } from "@/app/workspace/(app)/opportunities/view-actions";
import type { ActionResult } from "@/components/workspace/forms";
import s from "./commercial.module.css";

type View = { id: string; name: string; query: string };

/**
 * Personal saved views for a list: apply (a link), delete, or save the
 * current filters under a name. Views are private to the signed-in person;
 * the server re-validates every key when a view is applied.
 */
export function SavedViews({ scope, base, views, current }: { scope: "pipeline" | "opportunities" | "proposals" | "agreements"; base: string; views: View[]; current: string }) {
  const [state, save, pending] = useActionState<ActionResult, FormData>(saveViewAction, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  return (
    <div className={s.filterFoot}>
      <ul className={s.views} role="list" aria-label="Your saved views">
        <li className={s.viewsLabel} aria-hidden="true">
          Views
        </li>
        <li className={s.view} data-current={current === "" ? "" : undefined}>
          <Link href={base} aria-current={current === "" ? "true" : undefined}>
            All
          </Link>
        </li>
        {views.map((v) => (
          <li key={v.id} className={s.view} data-current={v.query === current ? "" : undefined}>
            <Link href={v.query ? `${base}?${v.query}` : base} aria-current={v.query === current ? "true" : undefined}>
              {v.name}
            </Link>
            <DeleteView id={v.id} name={v.name} scope={scope} />
          </li>
        ))}
      </ul>
      <form ref={form} action={save} className={s.saveView} aria-label="Save the current filters as a view">
        <input type="hidden" name="scope" value={scope} />
        <input type="hidden" name="query" value={current} />
        <label>
          <span>Save these filters as</span>
          <input name="name" required minLength={2} maxLength={60} placeholder="View name" />
        </label>
        <button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save view"}
        </button>
        <span className={s.saveMsg} role={state?.error ? "alert" : "status"} data-error={state?.error ? "" : undefined}>
          {state?.error ?? state?.message ?? ""}
        </span>
      </form>
    </div>
  );
}

function DeleteView({ id, name, scope }: { id: string; name: string; scope: string }) {
  const [state, del, pending] = useActionState<ActionResult, FormData>(deleteViewAction, undefined);
  return (
    <form
      action={del}
      onSubmit={(e) => {
        if (!window.confirm(`Delete the view “${name}”?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="viewId" value={id} />
      <input type="hidden" name="scope" value={scope} />
      <button type="submit" disabled={pending} aria-label={`Delete view ${name}`} title={state?.error ?? "Delete view"}>
        <span aria-hidden="true">×</span>
      </button>
    </form>
  );
}

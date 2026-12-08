import "server-only";
import type { Db } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { Forbidden } from "@/server/auth/roles";
import type { StaffCapability } from "@/server/auth/roles";

/**
 * Small server-only helpers for the commercial workspace: authorization for
 * server actions, strict FormData parsing and a few shared reads. Nothing in
 * here trusts a hidden field for authorization; ids are only ever looked up.
 */

type Staff = Awaited<ReturnType<typeof requireStaff>>;

/** requireStaff for actions: a missing session still redirects; a missing capability becomes an error message. */
export async function staffFor(cap: StaffCapability): Promise<{ staff: Staff; error?: undefined } | { staff?: undefined; error: string }> {
  try {
    return { staff: await requireStaff(cap) };
  } catch (e) {
    if (e instanceof Forbidden) return { error: e.message };
    throw e;
  }
}

export class InputError extends Error {}

export const errorMessage = (e: unknown) => (e instanceof Error && e.message ? e.message : "Something went wrong. Nothing was changed.");

const ID = /^[a-z]{2,4}_[A-Za-z0-9_-]{1,64}$/;

/** A record id from the form, checked for shape only (the domain looks it up). */
export function idField(form: FormData, name: string, prefix?: string): string {
  const v = form.get(name);
  if (typeof v !== "string" || !ID.test(v) || (prefix && !v.startsWith(`${prefix}_`))) throw new InputError("That record reference is not valid.");
  return v;
}

/** Trimmed text. Empty → null unless required. */
export function textField(form: FormData, name: string, opts: { label: string; max: number; required?: boolean; min?: number }): string | null {
  const raw = form.get(name);
  if (raw !== null && typeof raw !== "string") throw new InputError(`${opts.label}: expected text.`);
  const v = (raw ?? "").trim();
  if (!v) {
    if (opts.required) throw new InputError(`${opts.label} is required.`);
    return null;
  }
  if (v.length > opts.max) throw new InputError(`${opts.label} is too long (at most ${opts.max} characters).`);
  if (opts.min && v.length < opts.min) throw new InputError(`${opts.label} is too short (at least ${opts.min} characters).`);
  return v;
}

/** One of an allow-list. */
export function choiceField<T extends string>(form: FormData, name: string, allowed: readonly T[], label: string): T {
  const v = form.get(name);
  if (typeof v !== "string" || !(allowed as readonly string[]).includes(v)) throw new InputError(`Choose a valid ${label.toLowerCase()}.`);
  return v as T;
}

/** A yyyy-mm-dd date input → an ISO timestamp at the end of that day (UTC), or null. */
export function dateField(form: FormData, name: string, label: string): string | null {
  const v = textField(form, name, { label, max: 10 });
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(`${v}T23:59:59.000Z`))) throw new InputError(`${label}: use a valid date.`);
  return `${v}T23:59:59.000Z`;
}

/** Dollars typed by an operator → integer cents, or null when blank. */
export function dollarsField(form: FormData, name: string, label: string): number | null {
  const v = textField(form, name, { label, max: 20 });
  if (v === null) return null;
  const n = Number(v.replace(/[$,\s]/g, ""));
  if (!Number.isFinite(n) || n < 0) throw new InputError(`${label}: enter a non-negative amount in dollars.`);
  if (n > 1_000_000_000) throw new InputError(`${label}: that amount is too large.`);
  return Math.round(n * 100);
}

/* ---- Shared reads ------------------------------------------------------------ */

export type StaffOption = { id: string; name: string; staff_role: string | null };

export function activeStaff(db: Db) {
  return db.all<StaffOption>("SELECT id, name, staff_role FROM users WHERE kind = 'staff' AND status = 'active' ORDER BY name");
}

/** COUNT/SUM/BIGINT values arrive as strings from Postgres. */
export const num = (v: unknown): number | null => (v === null || v === undefined || v === "" ? null : Number(v));

export const daysSince = (iso: string | null | undefined) => (iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86_400_000)) : null);

/** Escape a user's search text for `lower(x) LIKE ? ESCAPE '\'`. */
export const likeParam = (q: string) => `%${q.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export const isOverdue = (due: string | null | undefined) => Boolean(due && Date.parse(due) < Date.now());

/** A single string from a searchParams value. */
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

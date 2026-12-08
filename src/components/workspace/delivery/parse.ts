import "server-only";
import { DatabaseUnavailable } from "@/server/db";
import { Forbidden } from "@/server/auth/roles";

/**
 * Strict FormData parsing for workspace server actions. Values are trimmed,
 * bounded, and checked against allowed sets; anything else is refused with
 * a message the operator can act on.
 */
export class Invalid extends Error {}

export function text(form: FormData, name: string, opts: { max?: number; required?: string } = {}): string {
  const v = form.get(name);
  const s = typeof v === "string" ? v.trim() : "";
  if (opts.required && !s) throw new Invalid(opts.required);
  const max = opts.max ?? 500;
  if (s.length > max) throw new Invalid(`Keep it under ${max} characters.`);
  return s;
}

export function oneOf<T extends string>(form: FormData, name: string, allowed: readonly T[], message = "Choose a valid option."): T {
  const v = form.get(name);
  if (typeof v !== "string" || !(allowed as readonly string[]).includes(v)) throw new Invalid(message);
  return v as T;
}

/** Record ids are prefixed and URL-safe: `prj_…`, `dlv_…`. */
export function recordId(form: FormData, name: string, prefix: string): string {
  const v = form.get(name);
  if (typeof v !== "string" || !new RegExp(`^${prefix}_[A-Za-z0-9_-]{8,64}$`).test(v)) throw new Invalid("That record reference is not valid.");
  return v;
}

export function optionalRecordId(form: FormData, name: string, prefix: string): string | null {
  const v = form.get(name);
  if (v == null || v === "") return null;
  return recordId(form, name, prefix);
}

export function email(form: FormData, name: string): string {
  const s = text(form, name, { max: 200, required: "Add an email address." }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new Invalid("That email address doesn't look right.");
  return s;
}

/** Dollars as typed ("1,250" or "1250.50") → integer cents. */
export function dollarsToCents(form: FormData, name: string): number {
  const raw = text(form, name, { max: 20, required: "Add an amount." }).replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new Invalid("Enter the amount in dollars, e.g. 2500 or 2500.50.");
  const cents = Math.round(Number(raw) * 100);
  if (!Number.isSafeInteger(cents) || cents <= 0) throw new Invalid("The amount must be more than zero.");
  return cents;
}

/** A calendar date (YYYY-MM-DD) stored at midday UTC so it reads as the same day everywhere. */
export function optionalDate(form: FormData, name: string): string | null {
  const s = text(form, name, { max: 10 });
  if (!s) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(`${s}T12:00:00.000Z`))) throw new Invalid("Use a valid date.");
  return `${s}T12:00:00.000Z`;
}

export function httpsLink(form: FormData, name: string): string | null {
  const s = text(form, name, { max: 1000 });
  if (!s) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:") throw new Error();
    return u.toString();
  } catch {
    throw new Invalid("Links must be full https:// addresses.");
  }
}

/** Turn anything thrown into an operator-facing message. */
export function problem(e: unknown): { error: string } {
  if (e instanceof Invalid || e instanceof Forbidden || e instanceof DatabaseUnavailable) return { error: e.message };
  if (e instanceof Error && e.message) {
    // Domain errors are written for operators; database errors are not.
    if (/SQLITE|constraint|violates|syntax error|relation .* does not exist/i.test(e.message)) {
      console.error("[workspace action]", e);
      return { error: "That couldn't be saved. Nothing was changed." };
    }
    return { error: e.message };
  }
  return { error: "Something went wrong. Nothing was changed." };
}

/**
 * For `requireStaff(cap).catch(denied)` in actions: a missing capability
 * becomes an `{ error }` result; sign-in redirects still propagate.
 */
export function denied(e: unknown): { error: string } {
  if (e instanceof Forbidden) return { error: "Your role doesn't have authority for this." };
  throw e;
}

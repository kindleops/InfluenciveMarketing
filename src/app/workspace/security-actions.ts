"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb, requireDb } from "@/server/db";
import { sha256, passwordProblem } from "@/server/auth/password";
import { hit, limited } from "@/server/ratelimit";
import { authenticate, markSessionMfa, pendingMfaUser, revokeSessionByHandle, revokeSessions, setPassword } from "@/server/auth/users";
import { beginEnrolment, confirmEnrolment, disableMfa, mfaRequiredFor, MfaUnavailable, verifySecondFactor } from "@/server/auth/mfa";
import { issueResetLink } from "@/server/auth/recovery";
import { record } from "@/server/activity";
import { requireStaff, SESSION_COOKIE, sessionToken, startSession } from "@/server/next/auth";
import { brand } from "@/config/brand";
import type { AccountState } from "@/components/account/AccountForm";

const safeNext = (n: string, fallback: string) => (/^\/(workspace|portal)(\/[\w\-/?=&%.]*)?$/.test(n) && !n.startsWith("//") ? n : fallback);

/** Second factor at sign-in. Five failures end the pending session. */
export async function verifyMfaAction(_: AccountState, form: FormData): Promise<AccountState> {
  const db = await getDb();
  if (!db) return { error: "No database is configured." };
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  const pending = await pendingMfaUser(db, raw);
  if (!pending || !raw) return { error: "Your sign-in expired. Start again." };
  const key = `mfa-fail:${sha256(pending.userId)}`;
  if (await limited(db, key, 5, 900)) {
    await revokeSessions(db, pending.userId);
    jar.delete(SESSION_COOKIE);
    return { error: "Too many wrong codes. Sign in again in a few minutes." };
  }
  const r = await verifySecondFactor(db, pending.userId, String(form.get("code") ?? "").slice(0, 40));
  if (!r.ok) {
    await hit(db, key, 5, 900);
    return { error: "That code didn't work. Codes can't be reused." };
  }
  await markSessionMfa(db, raw);
  await record(db, { kind: "system", id: null, name: "Security" }, {
    kind: r.usedRecovery ? "security.mfa_recovery_used" : "auth.mfa_verified",
    summary: r.usedRecovery ? `${pending.email} signed in with a recovery code (${r.remainingRecovery} left).` : `${pending.email} completed two-step verification.`,
    entity: { kind: "user", id: pending.userId },
  });
  redirect(safeNext(String(form.get("next") ?? ""), "/workspace"));
}

export async function beginMfaAction(_: AccountState): Promise<AccountState> {
  const me = await requireStaff(undefined, { allowWithoutMfa: true });
  const db = await requireDb();
  try {
    const { secret, uri } = await beginEnrolment(db, me.id, me.email, brand.name);
    return { message: "Add this key to your authenticator app (manual entry, time-based), or open the link on the device that has the app. Then enter a code below to finish.", secret: `${secret.replace(/(.{4})/g, "$1 ").trim()}\n${uri}` };
  } catch (e) {
    return { error: e instanceof MfaUnavailable || e instanceof Error ? e.message : "Couldn't start enrolment." };
  }
}

export async function confirmMfaAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireStaff(undefined, { allowWithoutMfa: true });
  const db = await requireDb();
  const raw = await sessionToken();
  try {
    const codes = await confirmEnrolment(db, me.id, String(form.get("code") ?? ""));
    if (raw) await markSessionMfa(db, raw);
    // Other sessions predate the second factor: end them.
    await revokeSessions(db, me.id, raw);
    await record(db, me, { kind: "security.mfa_enabled", summary: `${me.name} turned on two-step verification.`, entity: { kind: "user", id: me.id } });
    // No revalidation here: the recovery codes live in this form's state and
    // must stay on screen until the user has saved them.
    return { message: "Two-step verification is on. Other sessions were signed out.", codes };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "That code didn't match." };
  }
}

export async function disableMfaAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireStaff(undefined, { allowWithoutMfa: true });
  const db = await requireDb();
  if (mfaRequiredFor(me.role)) return { error: "Two-step verification is required for your role and can't be turned off." };
  const ok = await authenticate(db, me.email, String(form.get("password") ?? ""));
  if (!ok) return { error: "Password incorrect." };
  await disableMfa(db, me.id);
  await record(db, me, { kind: "security.mfa_disabled", summary: `${me.name} turned off two-step verification.`, entity: { kind: "user", id: me.id } });
  revalidatePath("/workspace/account/security");
  return { message: "Two-step verification is off." };
}

export async function changePasswordAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireStaff(undefined, { allowWithoutMfa: true });
  const db = await requireDb();
  if (!(await hit(db, `pw-change:${sha256(me.id)}`, 5, 900))) return { error: "Too many attempts. Wait a few minutes." };
  const current = String(form.get("current") ?? "");
  const next = String(form.get("password") ?? "");
  if (!(await authenticate(db, me.email, current))) return { error: "Current password incorrect." };
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  await setPassword(db, me.id, next); // ends all sessions, including this one
  await startSession(me.id);
  const raw = await sessionToken();
  if (raw && me.mfa) await markSessionMfa(db, raw);
  await record(db, me, { kind: "security.password_changed", summary: `${me.name} changed their password; other sessions ended.`, entity: { kind: "user", id: me.id } });
  return { message: "Password changed. Every other session was signed out." };
}

export async function revokeOtherSessionsAction(): Promise<void> {
  const me = await requireStaff(undefined, { allowWithoutMfa: true });
  const db = await requireDb();
  await revokeSessions(db, me.id, await sessionToken());
  await record(db, me, { kind: "security.sessions_revoked", summary: `${me.name} signed out all other sessions.`, entity: { kind: "user", id: me.id } });
  revalidatePath("/workspace/account/security");
}

export async function revokeSessionAction(form: FormData): Promise<void> {
  const me = await requireStaff(undefined, { allowWithoutMfa: true });
  const db = await requireDb();
  await revokeSessionByHandle(db, me.id, String(form.get("handle") ?? ""));
  revalidatePath("/workspace/account/security");
}

/** Founder issues a one-time reset link for a staff member (shown once). */
export async function issueResetLinkAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireStaff("users.manage");
  const db = await requireDb();
  try {
    const link = await issueResetLink(db, me, String(form.get("userId") ?? ""));
    return { message: "Reset link created. It works once, for 30 minutes. Share it privately.", secret: link };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't create a link." };
  }
}

export async function signOutEverywhere(): Promise<void> {
  const me = await requireStaff(undefined, { allowWithoutMfa: true });
  const db = await requireDb();
  await revokeSessions(db, me.id);
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/workspace/login");
}

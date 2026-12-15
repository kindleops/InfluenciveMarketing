"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { sha256 } from "@/server/auth/password";
import { hit, limited } from "@/server/ratelimit";
import { record } from "@/server/activity";
import { SYSTEM } from "@/server/auth/users";
import { ipBucket } from "@/server/auth/client-ip";
import { authenticateCustomer, confirmEmailToken, normaliseEmail, publicMessage, requestEmailChange, RESEND_MESSAGE, resendVerification, signUp, updateProfile } from "@/server/customers";
import { clientIp, currentActor, endSession, requireCustomer, sessionToken, startSession } from "@/server/next/auth";
import type { AccountState } from "@/components/account/AccountForm";

const UNAVAILABLE = { error: "Accounts are unavailable on this deployment." };
/** Only messages written for people reach the browser; anything else is logged and replaced (publicMessage). */
const failed = (e: unknown): AccountState => ({ error: publicMessage(e) });

/** Self-signup. The answer is the same whether or not the address already has an account. */
export async function customerSignUp(_: AccountState, form: FormData): Promise<AccountState> {
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  const r = await signUp(db, {
    email: form.get("email"),
    name: form.get("name"),
    password: form.get("password"),
    ip: await clientIp(),
    source: form.get("source"),
    detail: form.get("detail"),
  });
  return r.ok ? { message: r.message } : { error: r.error };
}

/**
 * Customer sign-in. Shares the failure counters of the studio and client
 * sign-in (per address and per account), and gives one answer for every
 * failure, including a correct staff or client password: those accounts
 * sign in at /sign-in.
 */
export async function customerSignIn(_: AccountState, form: FormData): Promise<AccountState> {
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  const email = normaliseEmail(form.get("email")) ?? String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const ip = (await clientIp()) ?? "unknown";
  const ipKey = `login-fail:ip:${sha256(ip)}`;
  const emailKey = `login-fail:email:${sha256(email)}`;
  if ((await limited(db, ipKey, 20, 900)) || (await limited(db, emailKey, 8, 900))) return { error: "Too many attempts. Wait a few minutes and try again." };
  const user = await authenticateCustomer(db, email, form.get("password"));
  if (!user) {
    await hit(db, ipKey, 20, 900);
    await hit(db, emailKey, 8, 900);
    return { error: "That email and password don't match an active account." };
  }
  await startSession(user.id);
  await record(db, SYSTEM, { kind: "auth.signed_in", summary: "A customer signed in.", entity: { kind: "user", id: user.id } });
  redirect("/account");
}

export async function customerSignOut() {
  await endSession();
  redirect("/account/sign-in");
}

/** The confirm button on a link from an email (a GET never consumes a token, so mail scanners can't). */
export async function confirmEmailLink(_: AccountState, form: FormData): Promise<AccountState> {
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  // Per-IP throttle only when the IP is known (never one shared bucket for everyone).
  const ip = await clientIp();
  const bucket = ipBucket(ip);
  if (bucket && !(await hit(db, `email-link:ip:${sha256(bucket)}`, 30, 3600))) return { error: "Too many attempts. Try again later." };
  // An email change needs the signed-in session of the same account.
  const r = await confirmEmailToken(db, form.get("token"), { actor: await currentActor(), raw: await sessionToken() });
  if (!r.ok) return { error: r.error };
  return { message: r.purpose === "verify_email" ? "Email address confirmed. You can sign in and use your account." : `Your account now uses ${r.email}. Sign in with that address from now on.` };
}

export async function resendVerificationAction(): Promise<AccountState> {
  const me = await requireCustomer();
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  try {
    // Only the uniform message goes back to the browser, never what happened.
    return { message: (await resendVerification(db, me, { ip: await clientIp() })).message };
  } catch (e) {
    console.error("[account] resend verification", e);
    return { message: RESEND_MESSAGE };
  }
}

export async function updateProfileAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireCustomer();
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  try {
    await updateProfile(db, me, { name: form.get("name") });
    return { message: "Saved." };
  } catch (e) {
    return failed(e);
  }
}

export async function changeEmailAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireCustomer();
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  try {
    return await requestEmailChange(db, me, { email: form.get("email"), password: form.get("password"), ip: await clientIp() });
  } catch (e) {
    return failed(e);
  }
}

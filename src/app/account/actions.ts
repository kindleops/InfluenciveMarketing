"use server";

import { getDb } from "@/server/db";
import { sha256 } from "@/server/auth/password";
import { hit } from "@/server/ratelimit";
import { requestPasswordReset, resetPassword } from "@/server/auth/recovery";
import { clientIp } from "@/server/next/auth";
import type { AccountState } from "@/components/account/AccountForm";

const SAME = "If an account exists for that email, a reset link is on its way. It works for 30 minutes. No email? Ask your studio contact or workspace administrator for a reset link.";

/** Same answer whether or not the account exists; limited per address and per email. */
export async function forgotAction(_: AccountState, form: FormData): Promise<AccountState> {
  const db = await getDb();
  if (!db) return { error: "Accounts are unavailable on this deployment." };
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter the email you sign in with." };
  const ip = (await clientIp()) ?? "unknown";
  const ipOk = await hit(db, `reset:ip:${sha256(ip)}`, 10, 3600);
  const emailOk = await hit(db, `reset:email:${sha256(email)}`, 3, 3600);
  // Over the limit we still answer the same way, but nothing is sent.
  if (ipOk && emailOk) await requestPasswordReset(db, email, { ipHash: sha256(ip) });
  return { message: SAME };
}

export async function resetAction(_: AccountState, form: FormData): Promise<AccountState> {
  const db = await getDb();
  if (!db) return { error: "Accounts are unavailable on this deployment." };
  const ip = (await clientIp()) ?? "unknown";
  if (!(await hit(db, `reset-use:ip:${sha256(ip)}`, 20, 3600))) return { error: "Too many attempts. Try again later." };
  const raw = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (password !== confirm) return { error: "The two passwords don't match." };
  try {
    await resetPassword(db, raw, password);
    return { message: "Password changed. Every existing session has been signed out. Sign in with your new password." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "That didn't work." };
  }
}

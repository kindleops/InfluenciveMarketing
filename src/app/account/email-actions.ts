"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getDb } from "@/server/db";
import { sha256 } from "@/server/auth/password";
import { hit } from "@/server/ratelimit";
import { ipBucket } from "@/server/auth/client-ip";
import { confirmConsent, requestFromAccount, SCOPE_LABEL, withdrawByToken, withdrawFromAccount } from "@/server/consent";
import { clientIp, requireCustomer } from "@/server/next/auth";
import { publicMessage } from "@/server/customers";
import type { AccountState } from "@/components/account/AccountForm";

const UNAVAILABLE = { error: "Email preferences are unavailable on this deployment." };

/** Subscribe from the account (verified customers): still confirmed by email. */
export async function subscribeAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireCustomer();
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  try {
    const r = await requestFromAccount(db, me, form.get("scope"), { ip: await clientIp(), userAgent: (await headers()).get("user-agent") });
    revalidatePath("/account/email");
    return r.ok ? { message: r.message } : { error: r.error };
  } catch (e) {
    return { error: publicMessage(e) };
  }
}

export async function unsubscribeAction(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireCustomer();
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  try {
    await withdrawFromAccount(db, me, form.get("scope"));
    revalidatePath("/account/email");
    return { message: "Unsubscribed. Nothing more will be sent for this." };
  } catch (e) {
    return { error: publicMessage(e) };
  }
}

/** The confirmation link's button (double opt-in). Works signed out. */
export async function confirmConsentAction(_: AccountState, form: FormData): Promise<AccountState> {
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  const ip = await clientIp();
  const bucket = ipBucket(ip);
  if (bucket && !(await hit(db, `consent-link:ip:${sha256(bucket)}`, 30, 3600))) return { error: "Too many attempts. Try again later." };
  const r = await confirmConsent(db, form.get("token"));
  return r.ok ? { message: `Confirmed: you're subscribed to ${SCOPE_LABEL[r.scope]}. Every email has an unsubscribe link.` } : { error: r.error };
}

/** The unsubscribe link's button. Works signed out; no password, no questions. */
export async function unsubscribeByLinkAction(_: AccountState, form: FormData): Promise<AccountState> {
  const db = await getDb();
  if (!db) return UNAVAILABLE;
  const r = await withdrawByToken(db, form.get("token"), "link");
  return r.ok ? { message: `Unsubscribed from ${SCOPE_LABEL[r.scope]}. Nothing more will be sent for this.` } : { error: "This unsubscribe link isn't valid. Unsubscribe from your account's email preferences instead." };
}

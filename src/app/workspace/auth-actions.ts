"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { authenticate, createUser, staffCount } from "@/server/auth/users";
import { passwordProblem } from "@/server/auth/password";
import { hit, limited } from "@/server/ratelimit";
import { record } from "@/server/activity";
import { clientIp, endSession, startSession } from "@/server/next/auth";
import { sha256 } from "@/server/auth/password";
import { timingSafeEqual } from "node:crypto";

export type AuthState = { error?: string } | undefined;

/** Staff sign-in. Rate limited per address and per email; same answer for every failure. */
export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const db = await getDb();
  if (!db) return { error: "No database is configured for this deployment." };
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const ip = (await clientIp()) ?? "unknown";
  // Failed attempts are counted per address and per account; successes don't lock anyone out.
  const ipKey = `login-fail:ip:${sha256(ip)}`;
  const emailKey = `login-fail:email:${sha256(email)}`;
  if ((await limited(db, ipKey, 20, 900)) || (await limited(db, emailKey, 8, 900))) return { error: "Too many attempts. Wait a few minutes and try again." };
  const user = await authenticate(db, email, password);
  if (!user) {
    await hit(db, ipKey, 20, 900);
    await hit(db, emailKey, 8, 900);
    return { error: "That email and password don't match an active account." };
  }
  await startSession(user.id);
  const who = user.kind === "staff" ? ({ kind: "staff", id: user.id, name: user.name, email: user.email, role: user.staff_role ?? "operator" } as const) : ({ kind: "client", id: user.id, name: user.name } as const);
  await record(db, who, { kind: "auth.signed_in", summary: `${user.name} signed in.`, entity: { kind: "user", id: user.id } });
  const next = String(form.get("next") ?? "");
  // Only same-site workspace paths; never an absolute or protocol-relative URL.
  const safe = /^\/workspace(\/[\w\-/?=&%.]*)?$/.test(next) && !next.startsWith("//") ? next : "/workspace";
  // Second factor: the session exists but grants nothing until verified.
  if (user.mfa_enabled_at) redirect(`/workspace/login/verify?next=${encodeURIComponent(user.kind === "staff" ? safe : "/portal")}`);
  redirect(user.kind === "staff" ? safe : "/portal");
}

export async function signOut() {
  await endSession();
  redirect("/workspace/login");
}

export async function signOutClient() {
  await endSession();
  redirect("/portal/access");
}

const tokenOk = (given: string) => {
  const want = process.env.SETUP_TOKEN ?? "";
  if (want.length < 24) return false;
  const a = Buffer.from(sha256(given));
  const b = Buffer.from(sha256(want));
  return timingSafeEqual(a, b);
};

/**
 * First-run setup: create the founder account. Works only while no staff
 * account exists AND the request carries SETUP_TOKEN (set in the deployment's
 * environment, at least 24 characters). After the first account exists this
 * action refuses, whatever the token.
 */
export async function setupFounder(_: AuthState, form: FormData): Promise<AuthState> {
  const db = await getDb();
  if (!db) return { error: "No database is configured for this deployment." };
  if ((await staffCount(db)) > 0) return { error: "Setup is already complete. Sign in instead." };
  const ip = (await clientIp()) ?? "unknown";
  if (!(await hit(db, `setup:${sha256(ip)}`, 5, 900))) return { error: "Too many attempts." };
  if (!tokenOk(String(form.get("token") ?? ""))) return { error: "The setup token is missing or wrong." };
  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(form.get("password") ?? "");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Add your name and a valid email." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  const userId = await db.tx(async (tx) => {
    if ((await staffCount(tx)) > 0) throw new Error("Setup is already complete.");
    return createUser(tx, { email, name, kind: "staff", staffRole: "founder", password });
  });
  await startSession(userId);
  redirect("/workspace");
}

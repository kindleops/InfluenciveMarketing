"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import type { AuthState } from "@/app/workspace/auth-actions";
import { getDb } from "@/server/db";
import { passwordProblem, sha256 } from "@/server/auth/password";
import { acceptInvitation, invitationByToken } from "@/server/delivery";
import { hit, limited } from "@/server/ratelimit";
import { clientIp, COMPANY_COOKIE, startSession } from "@/server/next/auth";
import { insecureCookies } from "@/server/env-guard";

/**
 * Accept a portal invitation: create (or reuse) the client user, sign them
 * in and open the portal on the inviting company. Rate limited per address.
 */
export async function acceptInvite(_: AuthState, form: FormData): Promise<AuthState> {
  const db = await getDb().catch(() => null);
  if (!db) return { error: "Sign-in isn’t available on this deployment yet." };
  const ip = (await clientIp()) ?? "unknown";
  // Failed attempts (unknown or used tokens) are counted per address; a successful join never is.
  const key = `invite-fail:ip:${sha256(ip)}`;
  if (await limited(db, key, 10, 900)) return { error: "Too many attempts. Wait a few minutes and try again." };

  const raw = String(form.get("token") ?? "").slice(0, 100);
  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  const password = String(form.get("password") ?? "").slice(0, 300);
  const confirm = String(form.get("confirm") ?? "").slice(0, 300);
  if (!name) return { error: "Add your name." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (password !== confirm) return { error: "The two passwords don’t match." };

  const inv = await invitationByToken(db, raw);
  if (!inv) {
    await hit(db, key, 10, 900);
    return { error: "This invitation has expired or was already used. Ask your team for a new link." };
  }

  let userId: string;
  try {
    userId = await acceptInvitation(db, raw, { name, password });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "That didn’t go through. Try again." };
  }
  await startSession(userId);
  (await cookies()).set(COMPANY_COOKIE, inv.company_id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && !insecureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  after(async () => {
    try {
      const { drainAll } = await import("@/server/handlers");
      await drainAll(db);
    } catch (e) {
      console.error("[portal] follow-up automation failed; the runner will retry", e);
    }
  });
  redirect("/portal/welcome");
}

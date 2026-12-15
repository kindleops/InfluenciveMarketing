import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, requireDb } from "../db";
import type { Actor } from "../auth/users";
import { actorFromSession, createSession, destroySession, pendingMfaUser, SESSION_DAYS } from "../auth/users";
import { mfaRequiredFor } from "../auth/mfa";
import type { StaffCapability } from "../auth/roles";
import { Forbidden, staffCan } from "../auth/roles";
import { insecureCookies } from "../env-guard";
import { ipFromHeaders } from "../auth/client-ip";

export const SESSION_COOKIE = "asx_session";
export const COMPANY_COOKIE = "asx_company";

type Staff = Extract<Actor, { kind: "staff" }>;
type Client = Extract<Actor, { kind: "client" }>;
type Customer = Extract<Actor, { kind: "customer" }>;

/** The signed-in actor for this request, or null. Never trusts anything but the session. */
export const currentActor = cache(async (): Promise<Actor | null> => {
  const db = await getDb();
  if (!db) return null;
  const jar = await cookies();
  return actorFromSession(db, jar.get(SESSION_COOKIE)?.value, jar.get(COMPANY_COOKIE)?.value);
});

/**
 * Pages and actions in the internal workspace. Unauthenticated → login;
 * privileged account without MFA (when enforced) → MFA enrolment; wrong
 * role → Forbidden.
 */
export async function requireStaff(cap?: StaffCapability, opts: { allowWithoutMfa?: boolean } = {}): Promise<Staff> {
  const a = await currentActor();
  if (!a || a.kind !== "staff") {
    const db = await getDb();
    const raw = (await cookies()).get(SESSION_COOKIE)?.value;
    if (db && (await pendingMfaUser(db, raw))) redirect("/workspace/login/verify");
    redirect("/workspace/login");
  }
  if (!opts.allowWithoutMfa && !a.mfa && mfaRequiredFor(a.role)) redirect("/workspace/account/security?required=1");
  if (cap && !staffCan(a.role, cap)) throw new Forbidden();
  return a;
}

/** The raw session token of this request (for revoking other sessions). */
export async function sessionToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** Pages and actions in the client portal. */
export async function requireClient(): Promise<Client> {
  const a = await currentActor();
  if (!a || a.kind !== "client") redirect("/portal/access");
  return a;
}

/**
 * Pages and actions in the customer account area (/account). Only a
 * self-serve customer passes: staff and client sessions are sent to the
 * customer sign-in like a signed-out visitor (a consulting client is not a
 * customer; the two stay separate accounts unless the founder decides
 * otherwise). `verified` additionally requires a confirmed email address
 * (see src/server/customers.ts for which actions need it).
 */
export async function requireCustomer(opts: { verified?: boolean } = {}): Promise<Customer> {
  const a = await currentActor();
  if (!a || a.kind !== "customer") redirect("/account/sign-in");
  if (opts.verified && !a.verified) redirect("/account?verify=required");
  return a;
}

/** The visitor's IP, or null when no trustworthy header carries one (see src/server/auth/client-ip.ts). */
export async function clientIp() {
  return ipFromHeaders(await headers());
}

export async function startSession(userId: string) {
  const db = await requireDb();
  const h = await headers();
  const raw = await createSession(db, userId, { ip: await clientIp(), userAgent: h.get("user-agent") });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, raw, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && !insecureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  const db = await getDb();
  if (raw && db) await destroySession(db, raw);
  jar.delete(SESSION_COOKIE);
  jar.delete(COMPANY_COOKIE);
}

/** Route handlers (not Server Actions) must check the origin themselves. */
export async function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") !== "cross-site";
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

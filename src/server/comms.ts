import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor } from "./auth/users";
import type { PolicyAction } from "./policy";
import { decide } from "./policy";
import { brand } from "../config/brand";
import { isTestRecord } from "./classification";

/**
 * Communications. Every outbound message is a `communications` row with an
 * honest status:
 *
 *   sent      the provider accepted it (2xx) — and only then
 *   drafted   prepared for a person; policy says a human sends it
 *   skipped   no provider configured, outbound disabled, or a test company
 *   blocked   policy refused it
 *   failed    the provider refused or errored
 *
 * Outbound email requires three things: a provider (RESEND_API_KEY and
 * OUTBOUND_FROM_EMAIL), an explicit switch (OUTBOUND_EMAIL=on — an
 * integration existing is not consent to use it), and a policy that allows
 * the purpose. Test companies never receive real email.
 */
export type Purpose = "transactional" | "client_update" | "sales_followup" | "internal";

const POLICY: Record<Purpose, PolicyAction> = {
  transactional: "communication.transactional",
  client_update: "communication.client_update",
  sales_followup: "communication.sales_followup",
  internal: "communication.internal",
};

export function emailProvider(): { ready: boolean; reason: string } {
  if (!process.env.RESEND_API_KEY || !process.env.OUTBOUND_FROM_EMAIL) return { ready: false, reason: "No email provider configured (RESEND_API_KEY and OUTBOUND_FROM_EMAIL)." };
  if (process.env.OUTBOUND_EMAIL !== "on") return { ready: false, reason: "Outbound email is switched off (set OUTBOUND_EMAIL=on to enable)." };
  return { ready: true, reason: "Resend" };
}

export async function sendEmail(
  db: Db,
  actor: Actor,
  m: { purpose: Purpose; to: string; subject: string; body: string; companyId?: string | null; opportunityId?: string | null; projectId?: string | null; correlationId?: string | null; isTest?: boolean },
) {
  const commId = id("com");
  const base = [commId, "email", m.purpose, m.to, m.subject.slice(0, 300), m.body.slice(0, 20000)];
  const test = Boolean(m.isTest) || (await isTestRecord(db, { companyId: m.companyId, opportunityId: m.opportunityId, projectId: m.projectId }));
  const refs = [m.companyId ?? null, m.opportunityId ?? null, m.projectId ?? null, m.correlationId ?? null, actor.id, now()];
  const write = (status: string, provider: string | null, decision: string, error: string | null, ref: string | null, sentAt: string | null) =>
    db.run(
      "INSERT INTO communications (id, channel, purpose, to_address, subject, body, status, provider, decision, error, provider_ref, company_id, opportunity_id, project_id, correlation_id, created_by, created_at, sent_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [...base, status, provider, decision, error, ref, ...refs, sentAt],
    ).then(async (r) => {
      if (test) await db.run("UPDATE communications SET is_test = 1 WHERE id = ?", [commId]);
      return r;
    });
  const d = await decide(db, POLICY[m.purpose], actor.kind === "staff" ? actor.role : null);
  if (d.mode === "draft_only") return (await write("drafted", null, d.reason, null, null, null), { id: commId, status: "drafted" as const, reason: d.reason });
  if (!d.allowed) return (await write("blocked", null, d.reason, null, null, null), { id: commId, status: "blocked" as const, reason: d.reason });
  if (test) return (await write("skipped", null, "Test company: real email is never sent.", null, null, null), { id: commId, status: "skipped" as const, reason: "Test company." });
  const p = emailProvider();
  if (!p.ready) return (await write("skipped", null, p.reason, null, null, null), { id: commId, status: "skipped" as const, reason: p.reason });
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": commId },
      body: JSON.stringify({ from: process.env.OUTBOUND_FROM_EMAIL, to: [m.to], subject: m.subject, text: `${m.body}\n\n— ${brand.name}` }),
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) return (await write("failed", "resend", d.reason, data.message ?? `HTTP ${res.status}`, null, null), { id: commId, status: "failed" as const, reason: data.message ?? `HTTP ${res.status}` });
    await write("sent", "resend", d.reason, null, data.id ?? null, now());
    return { id: commId, status: "sent" as const, reason: "Accepted by Resend." };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await write("failed", "resend", d.reason, msg, null, null);
    return { id: commId, status: "failed" as const, reason: msg };
  }
}

/** In-app notifications for staff. Always internal, always allowed. */
export async function notifyStaff(db: Db, roles: string[], n: { kind: string; title: string; body?: string; href?: string }, onlyUserId?: string | null) {
  const users = onlyUserId
    ? await db.all<{ id: string }>("SELECT id FROM users WHERE id = ? AND status = 'active'", [onlyUserId])
    : await db.all<{ id: string }>(`SELECT id FROM users WHERE kind = 'staff' AND status = 'active' AND staff_role IN (${roles.map(() => "?").join(",")})`, roles);
  for (const u of users) {
    await db.run("INSERT INTO notifications (id, user_id, kind, title, body, href, created_at) VALUES (?,?,?,?,?,?,?)", [id("ntf"), u.id, n.kind, n.title.slice(0, 200), n.body?.slice(0, 1000) ?? null, n.href ?? null, now()]);
  }
  return users.length;
}

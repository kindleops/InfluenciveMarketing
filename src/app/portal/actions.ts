"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { after } from "next/server";
import { getPortal, CLIENT_COOKIE, ROLE_COOKIE } from "@/portal/source";
import { getDb } from "@/server/db";
import { Forbidden } from "@/server/auth/roles";
import { completeOnboardingItem } from "@/server/delivery";
import { COMPANY_COOKIE, requireClient } from "@/server/next/auth";
import { can } from "@/portal/access";
import type { Capability, ClientRole, Insight, NotificationPrefs } from "@/portal/model";
import { insecureCookies } from "@/server/env-guard";

/*
 * Every action re-resolves the session and checks the capability itself —
 * server actions are reachable by direct POST, so the UI hiding a button is
 * never the only guard.
 */

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

async function session(capability?: Capability) {
  const portal = await getPortal();
  if (!portal) throw new Error("No portal session");
  if (capability && !can(portal.session.user.role, capability)) return { portal, denied: true as const };
  return { portal, denied: false as const };
}

const clean = (s: unknown, max = 4000) => (typeof s === "string" ? s.trim().slice(0, max) : "");
const DENIED: ActionResult = { ok: false, error: "Your role on this account can’t do that. Ask an owner or admin." };
const FAILED: ActionResult = { ok: false, error: "That didn’t go through. Try again, or message your strategist." };

export async function decideApproval(approvalId: string, decision: "approved" | "changes_requested", note?: string): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("approve");
    if (denied) return DENIED;
    const body = clean(note, 2000);
    if (decision === "changes_requested" && !body) return { ok: false, error: "Tell the team what should change." };
    await portal.source.decide(clean(approvalId, 80), decision === "approved" ? "approved" : "changes_requested", body);
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

export async function addComment(kind: "content" | "creative" | "approval", id: string, body: string): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("comment");
    if (denied) return DENIED;
    const text = clean(body);
    if (!text) return { ok: false, error: "Write a comment first." };
    if (!["content", "creative", "approval"].includes(kind)) return FAILED;
    await portal.source.comment({ kind, id: clean(id, 80) }, text);
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

export async function sendReply(threadId: string, body: string): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("comment");
    if (denied) return DENIED;
    const text = clean(body);
    if (!text) return { ok: false, error: "Write a message first." };
    await portal.source.reply(clean(threadId, 80), text);
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

export async function startThread(subject: string, body: string, ref?: { kind: string; id: string; label: string }): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("comment");
    if (denied) return DENIED;
    const s = clean(subject, 140);
    const b = clean(body);
    if (!s || !b) return { ok: false, error: "Add a subject and a message." };
    const id = await portal.source.startThread(
      s,
      b,
      ref ? { kind: clean(ref.kind, 20), id: clean(ref.id, 80), label: clean(ref.label, 140) } : undefined,
    );
    refresh();
    return { ok: true, id };
  } catch {
    return FAILED;
  }
}

export async function setThreadStatus(threadId: string, status: "open" | "resolved"): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("comment");
    if (denied) return DENIED;
    await portal.source.setThreadStatus(clean(threadId, 80), status === "resolved" ? "resolved" : "open");
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

export async function markThreadRead(threadId: string): Promise<ActionResult> {
  try {
    const { portal } = await session();
    await portal.source.readThread(clean(threadId, 80));
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

export async function markNotificationsRead(): Promise<ActionResult> {
  try {
    const { portal } = await session();
    await portal.source.markNotificationsRead();
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

export async function setInsightStatus(id: string, status: Insight["status"]): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("approve");
    if (denied) return DENIED;
    if (!["accepted", "dismissed", "new"].includes(status)) return FAILED;
    await portal.source.setInsightStatus(clean(id, 80), status);
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

export async function savePrefs(prefs: NotificationPrefs): Promise<ActionResult> {
  try {
    const { portal } = await session();
    const b = (v: unknown) => v === true;
    await portal.source.setPrefs({
      approvals: b(prefs.approvals),
      launches: b(prefs.launches),
      deliverables: b(prefs.deliverables),
      replies: b(prefs.replies),
      reports: b(prefs.reports),
      digest: prefs.digest === "daily" || prefs.digest === "off" ? prefs.digest : "weekly",
    });
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

export async function switchClient(clientId: string): Promise<ActionResult> {
  try {
    const { portal } = await session();
    // session.clients is the signed-in user's own memberships (or the fixture list).
    if (!portal.session.clients.some((c) => c.id === clientId)) return FAILED;
    const jar = await cookies();
    if (portal.source.kind === "api")
      jar.set(COMPANY_COOKIE, clientId, {
        path: "/",
        sameSite: "lax",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" && !insecureCookies(),
        maxAge: 60 * 60 * 24 * 180,
      });
    else jar.set(CLIENT_COOKIE, clientId, { path: "/portal", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 180 });
    return { ok: true };
  } catch {
    return FAILED;
  }
}

/** Developer fixtures only: preview the portal as another client role. */
export async function setDemoRole(role: ClientRole): Promise<ActionResult> {
  try {
    const { portal } = await session();
    if (!portal.session.demo) return FAILED;
    if (!["owner", "admin", "member", "viewer"].includes(role)) return FAILED;
    (await cookies()).set(ROLE_COOKIE, role, { path: "/portal", sameSite: "lax", httpOnly: true });
    refresh();
    return { ok: true };
  } catch {
    return FAILED;
  }
}

/**
 * Answer a client-owned onboarding item (signed-in clients only). The domain
 * service re-checks the company, the item's owner and the role.
 */
export async function answerOnboarding(itemId: string, text: string): Promise<ActionResult> {
  const actor = await requireClient();
  const body = clean(text, 4000);
  if (!body) return { ok: false, error: "Add a short answer first." };
  if (/\b(password|passcode|passwd)\b\s*[:=]/i.test(body))
    return { ok: false, error: "Please don’t send passwords here. Invite our accounts through your provider instead, and tell us when that’s done." };
  try {
    const db = await getDb();
    if (!db) return FAILED;
    await completeOnboardingItem(db, actor, clean(itemId, 80), body);
    after(async () => {
      try {
        const { drainAll } = await import("@/server/handlers");
        await drainAll(db);
      } catch (e) {
        console.error("[portal] follow-up automation failed; the runner will retry", e);
      }
    });
    refresh();
    return { ok: true };
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, error: e.message };
    return FAILED;
  }
}

/* ---- Engagement: scope changes and files (signed-in clients only) ---------- */

/** Domain errors are written for the person acting; database errors are not. */
function friendly(e: unknown): ActionResult {
  if (e instanceof Forbidden) return { ok: false, error: e.message };
  if (e instanceof Error && e.message && !/SQLITE|constraint|violates|syntax error|relation .* does not exist/i.test(e.message)) return { ok: false, error: e.message };
  return FAILED;
}

export async function decideChange(changeId: string, decision: "approved" | "rejected", note?: string): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("approve");
    if (denied) return DENIED;
    if (!portal.source.decideChange) return FAILED;
    if (decision !== "approved" && decision !== "rejected") return FAILED;
    await portal.source.decideChange(clean(changeId, 80), decision, clean(note, 2000) || undefined);
    refresh();
    return { ok: true };
  } catch (e) {
    return friendly(e);
  }
}

export async function requestChange(projectId: string, title: string, detail: string): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("comment");
    if (denied) return DENIED;
    if (!portal.source.requestChange) return FAILED;
    const t = clean(title, 200);
    if (!t) return { ok: false, error: "Give the change a short title." };
    await portal.source.requestChange(clean(projectId, 80), t, clean(detail, 4000));
    refresh();
    return { ok: true };
  } catch (e) {
    return friendly(e);
  }
}

export async function withdrawChange(changeId: string): Promise<ActionResult> {
  try {
    const { portal, denied } = await session("comment");
    if (denied) return DENIED;
    if (!portal.source.withdrawChange) return FAILED;
    await portal.source.withdrawChange(clean(changeId, 80));
    refresh();
    return { ok: true };
  } catch (e) {
    return friendly(e);
  }
}

export async function deleteFile(fileId: string): Promise<ActionResult> {
  try {
    const { portal } = await session();
    if (!portal.source.deleteFile) return FAILED;
    await portal.source.deleteFile(clean(fileId, 80));
    refresh();
    return { ok: true };
  } catch (e) {
    return friendly(e);
  }
}

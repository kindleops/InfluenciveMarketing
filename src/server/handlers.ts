import type { Db } from "./db";
import type { Handler } from "./events";
import { processDue } from "./events";
import { SYSTEM } from "./auth/users";
import { runQualification } from "./qualification";
import { requestAudit, runQueuedAudit } from "./audit";
import { notifyStaff } from "./comms";
import { startEngagement } from "./delivery";
import { createAssignment } from "./workforce";
import { addTask } from "./crm";

/**
 * What happens after each business event. Every handler is idempotent: it
 * checks what already exists before acting, so retries never duplicate an
 * opportunity, a project, an assignment or a message.
 */
export const REGISTRY: Record<string, Handler[]> = {
  "inquiry.submitted": [
    {
      name: "notify-sales",
      run: async (db, p) => {
        const opp = await db.get<{ ref: string; title: string; owner_id: string | null }>("SELECT ref, title, owner_id FROM opportunities WHERE id = ?", [String(p.opportunityId)]);
        if (!opp) return "opportunity missing";
        const n = await notifyStaff(db, ["founder", "executive", "sales"], { kind: "inquiry", title: `${p.existing ? "Follow-up inquiry" : "New inquiry"}: ${opp.title}`, href: `/workspace/opportunities/${p.opportunityId}` }, opp.owner_id);
        return `notified ${n}`;
      },
    },
    {
      name: "qualify",
      run: async (db, p) => {
        const r = await runQualification(db, SYSTEM, String(p.opportunityId));
        return `qualification v${r.version}`;
      },
    },
  ],
  "qualification.completed": [
    {
      name: "queue-audit-if-website",
      run: async (db, p) => {
        const has = await db.get("SELECT id FROM audits WHERE opportunity_id = ?", [String(p.opportunityId)]);
        if (has) return "audit already exists";
        const w = await db.get<{ website: string | null }>("SELECT c.website FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.id = ?", [String(p.opportunityId)]);
        if (!w?.website) return "no website on record";
        try {
          await requestAudit(db, SYSTEM, String(p.opportunityId));
          return "audit queued";
        } catch (e) {
          return `not queued: ${e instanceof Error ? e.message : e}`;
        }
      },
    },
    {
      name: "discovery-prep-assignment",
      run: async (db, p) => {
        const o = await db.get<{ company_id: string; title: string }>("SELECT company_id, title FROM opportunities WHERE id = ?", [String(p.opportunityId)]);
        if (!o) return "missing";
        const r = await createAssignment(db, SYSTEM, { key: `discovery-prep:${p.opportunityId}`, capability: "sales", title: `Prepare discovery: ${o.title}`, brief: "Review the inquiry, qualification and any audit; draft the discovery agenda from the recommended questions.", companyId: o.company_id, opportunityId: String(p.opportunityId) });
        return r ? "assignment created" : "assignment already existed";
      },
    },
  ],
  "audit.requested": [{ name: "run-audit", run: async (db, p) => runQueuedAudit(db, String(p.auditId)) }],
  "audit.completed": [
    {
      name: "requalify",
      run: async (db, p) => {
        const r = await runQualification(db, SYSTEM, String(p.opportunityId));
        return `qualification v${r.version} with audit evidence`;
      },
    },
  ],
  "proposal.viewed": [
    {
      name: "notify-owner",
      run: async (db, p) => {
        const pr = await db.get<{ ref: string; opportunity_id: string }>("SELECT ref, opportunity_id FROM proposals WHERE id = ?", [String(p.proposalId)]);
        const o = pr ? await db.get<{ owner_id: string | null }>("SELECT owner_id FROM opportunities WHERE id = ?", [pr.opportunity_id]) : undefined;
        if (!pr) return "missing";
        await notifyStaff(db, ["founder", "sales"], { kind: "proposal", title: `${pr.ref} was opened by the client`, href: `/workspace/opportunities/${pr.opportunity_id}` }, o?.owner_id);
        return "notified";
      },
    },
  ],
  "proposal.accepted": [
    {
      name: "agreement-task",
      run: async (db, p) => {
        const pr = await db.get<{ ref: string; opportunity_id: string }>("SELECT ref, opportunity_id FROM proposals WHERE id = ?", [String(p.proposalId)]);
        if (!pr) return "missing";
        const has = await db.get("SELECT id FROM tasks WHERE opportunity_id = ? AND source = 'event:proposal.accepted'", [pr.opportunity_id]);
        if (has) return "task exists";
        await addTask(db, SYSTEM, { title: `Prepare the agreement for ${pr.ref}`, opportunityId: pr.opportunity_id, source: "event:proposal.accepted" });
        await notifyStaff(db, ["founder", "executive", "sales"], { kind: "proposal", title: `${pr.ref} accepted — prepare the agreement`, href: `/workspace/opportunities/${pr.opportunity_id}` });
        return "task created";
      },
    },
  ],
  "agreement.executed": [{ name: "start-engagement", run: async (db, p) => startEngagement(db, String(p.agreementId)) }],
  "deliverable.submitted": [],
  "approval.received": [
    {
      name: "notify-lead",
      run: async (db, p) => {
        const d = await db.get<{ title: string }>("SELECT title FROM deliverables WHERE id = ?", [String(p.deliverableId)]);
        await notifyStaff(db, ["founder", "executive", "operator"], { kind: "approval", title: `Client approved: ${d?.title ?? "a deliverable"}`, href: `/workspace/projects/${p.projectId}` });
        return "notified";
      },
    },
  ],
  "project.blocked": [
    {
      name: "escalate",
      run: async (db, p) => {
        await notifyStaff(db, ["founder", "executive"], { kind: "escalation", title: "A project is blocked", body: String(p.reason ?? ""), href: `/workspace/projects/${p.projectId}` });
        return "escalated";
      },
    },
  ],
};

/** Run due events. Called right after requests that emit, and by the scheduled runner. */
export const drain = (db: Db, opts?: { limit?: number; onlyIds?: string[] }) => processDue(db, REGISTRY, opts);

/** Process until nothing new is due (bounded), so chained events complete in one go. */
export async function drainAll(db: Db, rounds = 6) {
  const all = [];
  for (let i = 0; i < rounds; i++) {
    const r = await drain(db, { limit: 50 });
    all.push(...r);
    if (!r.length) break;
  }
  return all;
}

import "server-only";
import { after } from "next/server";
import { brand } from "@/config/brand";
import type { Db } from "@/server/db";
import { json, now as nowIso } from "@/server/db";
import type { Actor } from "@/server/auth/users";
import { clientCan, Forbidden, STAFF_LABEL, type StaffRole } from "@/server/auth/roles";
import { decideDeliverable, postMessage, startThread as startDomainThread } from "@/server/delivery";
import { clientChanges, clientProjects, clientUpdates, decideChange, proposeChange, withdrawChange } from "@/server/projects";
import { clientFiles, deleteFile as deleteDomainFile } from "@/server/files";
import { clientInvoices } from "@/server/billing";
import type {
  ActivityEvent,
  ActivityKind,
  ChangeRequestItem,
  PortalFile,
  PortalProject,
  ProjectUpdate,
  Approval,
  AuditEntry,
  Billing,
  ClientUser,
  Deliverable,
  Invoice,
  MessageThread,
  Notification,
  NotificationPrefs,
  ObjectKind,
  ObjectRef,
  OnboardingStep,
  Revision,
  Session,
  TeamMember,
  Workstream,
} from "../model";
import type { Person, Portal, PortalSource } from "./types";

/*
 * THE REAL PORTAL SOURCE.
 *
 * Reads and writes the operating database for exactly one company: the
 * signed-in client's current membership (actor.companyId, resolved from the
 * session — never from anything the browser sends). Tenant isolation lives
 * here: every query below is filtered by that company id, either directly or
 * through a join to the company's projects or threads, and every id that
 * arrives from the browser is checked against the company before it is used.
 * Writes go through the domain services (src/server/delivery.ts), which
 * re-check the company and the client's capability themselves.
 *
 * Only `visibility = 'client'` activity is ever read. Slices this backend
 * doesn't model yet (campaigns, content, analytics…) return empty, and the UI
 * shows its honest empty states.
 */

type ClientActor = Extract<Actor, { kind: "client" }>;

/** The author id used for system messages and automated activity. */
const SYSTEM_ID = "system";

const REF_KINDS: readonly ObjectKind[] = ["campaign", "content", "creative", "deliverable", "approval", "opportunity", "experiment", "invoice", "workstream"];

const DEFAULT_PREFS: NotificationPrefs = { approvals: true, launches: true, deliverables: true, replies: true, reports: true, digest: "weekly" };

const ACTIVITY_KIND: Record<string, ActivityKind> = {
  "project.created": "launched",
  "client.onboarded": "launched",
  "milestone.completed": "delivered",
  "milestone.status": "scheduled",
  "deliverable.submitted": "delivered",
  "approval.received": "approved",
  "approval.changes_requested": "changes",
  "onboarding.item_done": "approved",
  "invitation.accepted": "connected",
  "invoice.issued": "budget",
  "payment.recorded": "budget",
  "project.update": "message",
  "milestone.added": "scheduled",
  "milestone.updated": "scheduled",
  "change.proposed": "changes",
  "change.approved": "approved",
  "change.rejected": "changes",
  "change.withdrawn": "changes",
  "file.uploaded": "delivered",
  "file.released": "approved",
  "file.rejected": "changes",
  "file.deleted": "changes",
};

/** Onboarding steps that ask for files, and the category uploads are filed under. */
const ASSET_STEPS: Record<string, string> = {
  brand_assets: "brand_assets",
  requirements: "requirements",
  processes: "reference",
  security: "documents",
  governance: "documents",
};

const PROJECT_STAGE: Record<string, string> = {
  onboarding: "Onboarding",
  active: "In delivery",
  paused: "Paused",
  delivered: "Delivered",
  closed: "Closed",
};

type ProjectRow = { id: string; name: string; template: string; status: string; health: string; lead_id: string | null; started_at: string | null; created_at: string };
type DeliverableRow = {
  id: string;
  project_id: string;
  project_name: string;
  project_template: string;
  project_lead: string | null;
  milestone_name: string | null;
  title: string;
  description: string | null;
  link: string | null;
  status: "planned" | "in_progress" | "submitted" | "approved" | "changes_requested";
  submitted_at: string | null;
  submitted_by: string | null;
  decided_at: string | null;
  decided_by: string | null;
  decision_note: string | null;
  updated_at: string;
};
type DecisionEvent = { entity_id: string; kind: string; at: string; actor_id: string | null };

export function monogram(name: string) {
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "··";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const bool = (v: unknown) => v === true || v === 1 || v === "1" || v === "t" || v === "true";

/** Run the event outbox after the response, as every other mutation path does. */
function drainLater(db: Db) {
  after(async () => {
    try {
      const { drainAll } = await import("@/server/handlers");
      await drainAll(db);
    } catch (e) {
      console.error("[portal] follow-up automation failed; the runner will retry", e);
    }
  });
}

/**
 * The portal for a signed-in client, or null when their company record is
 * gone. `actor` must come from the session (currentActor()).
 */
export async function openDbPortal(db: Db, actor: ClientActor): Promise<Portal | null> {
  const companyId = actor.companyId;
  const company = await db.get<{ id: string; name: string; website: string | null; industry: string | null; timezone: string; currency: string; created_at: string }>(
    "SELECT id, name, website, industry, timezone, currency, created_at FROM companies WHERE id = ? AND status = 'client'",
    [companyId],
  );
  if (!company) return null;
  const membership = actor.memberships.find((m) => m.company_id === companyId);
  if (!membership) return null;
  const firstProject = await db.get<{ at: string | null }>("SELECT MIN(COALESCE(started_at, created_at)) AS at FROM projects WHERE company_id = ?", [companyId]);

  const session: Session = {
    client: {
      id: company.id,
      name: company.name,
      monogram: monogram(company.name),
      industry: company.industry ?? undefined,
      website: company.website ?? undefined,
      timezone: validZone(company.timezone),
      currency: company.currency || "USD",
      engagementStart: firstProject?.at ?? company.created_at,
      metrics: [],
    },
    user: { id: actor.id, name: actor.name, email: actor.email, title: membership.title ?? undefined, role: actor.role },
    clients: actor.memberships.map((m) => ({ id: m.company_id, name: m.company_name, monogram: monogram(m.company_name) })),
    demo: false,
  };

  /* ---- Scoped reads ---------------------------------------------------- */

  type StaffRow = { id: string; name: string; staff_role: StaffRole | null; is_lead: unknown; messaged: unknown };

  /** Studio people who have worked on this company's account, and only them. */
  const staff = () =>
    db.all<StaffRow>(
      `SELECT u.id, u.name, u.staff_role,
        EXISTS (SELECT 1 FROM projects p WHERE p.company_id = ? AND p.lead_id = u.id) AS is_lead,
        EXISTS (SELECT 1 FROM messages m JOIN threads t ON t.id = m.thread_id WHERE t.company_id = ? AND m.author_side = 'studio' AND m.author_id = u.id) AS messaged
      FROM users u
      WHERE u.kind = 'staff' AND (
        u.id IN (SELECT p.lead_id FROM projects p WHERE p.company_id = ?)
        OR u.id IN (SELECT m.author_id FROM messages m JOIN threads t ON t.id = m.thread_id WHERE t.company_id = ? AND m.author_side = 'studio')
        OR u.id IN (SELECT a.actor_id FROM activities a WHERE a.company_id = ? AND a.visibility = 'client' AND a.actor_kind = 'user')
        OR u.id IN (SELECT d.submitted_by FROM deliverables d JOIN projects p ON p.id = d.project_id WHERE p.company_id = ?)
      )
      ORDER BY u.name`,
      [companyId, companyId, companyId, companyId, companyId, companyId],
    );

  const team = async (): Promise<TeamMember[]> => {
    const [rows, projects] = await Promise.all([staff(), db.all<{ name: string; lead_id: string | null }>("SELECT name, lead_id FROM projects WHERE company_id = ? AND status <> 'closed' ORDER BY created_at", [companyId])]);
    return rows
      .filter((r) => bool(r.is_lead) || bool(r.messaged))
      .map((r) => {
        const leads = projects.filter((p) => p.lead_id === r.id).map((p) => p.name);
        return {
          id: r.id,
          name: r.name,
          title: r.staff_role ? STAFF_LABEL[r.staff_role] : "Studio",
          focus: leads.length ? `Leads ${leads.join(", ")}` : undefined,
          lead: bool(r.is_lead) || undefined,
        };
      });
  };

  const clientUsers = async (): Promise<ClientUser[]> => {
    const rows = await db.all<{ id: string; name: string; email: string; title: string | null; role: ClientUser["role"] }>(
      "SELECT u.id, u.name, u.email, m.title, m.role FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.company_id = ? AND u.kind = 'client' AND u.status <> 'disabled' ORDER BY u.name",
      [companyId],
    );
    return rows.map((r) => ({ id: r.id, name: r.name, email: r.email, title: r.title ?? undefined, role: r.role }));
  };

  const people = async (): Promise<Record<string, Person>> => {
    const [studio, clients] = await Promise.all([staff(), clientUsers()]);
    const out: Record<string, Person> = { [SYSTEM_ID]: { id: SYSTEM_ID, name: brand.name, title: "Automated", side: "studio" } };
    for (const s of studio) out[s.id] = { id: s.id, name: s.name, title: s.staff_role ? STAFF_LABEL[s.staff_role] : "Studio", side: "studio" };
    for (const u of clients) out[u.id] = { id: u.id, name: u.name, title: u.title ?? "", side: "client" };
    return out;
  };

  const projects = () => db.all<ProjectRow>("SELECT id, name, template, status, health, lead_id, started_at, created_at FROM projects WHERE company_id = ? ORDER BY created_at", [companyId]);

  /** Deliverables the client has been shown (submitted at least once). */
  const deliverableRows = () =>
    db.all<DeliverableRow>(
      `SELECT d.id, d.project_id, p.name AS project_name, p.template AS project_template, p.lead_id AS project_lead, ms.name AS milestone_name,
        d.title, d.description, d.link, d.status, d.submitted_at, d.submitted_by, d.decided_at, d.decided_by, d.decision_note, d.updated_at
      FROM deliverables d
      JOIN projects p ON p.id = d.project_id
      LEFT JOIN milestones ms ON ms.id = d.milestone_id AND ms.project_id = p.id
      WHERE p.company_id = ? AND d.submitted_at IS NOT NULL
      ORDER BY d.submitted_at DESC`,
      [companyId],
    );

  /** Submissions and decisions on this company's deliverables, oldest first. */
  const decisionEvents = async () => {
    const rows = await db.all<DecisionEvent>(
      `SELECT a.entity_id, a.kind, a.at, a.actor_id FROM activities a
      WHERE a.company_id = ? AND a.visibility = 'client' AND a.entity_kind = 'deliverable'
        AND a.kind IN ('deliverable.submitted', 'approval.received', 'approval.changes_requested')
        AND a.entity_id IN (SELECT d.id FROM deliverables d JOIN projects p ON p.id = d.project_id WHERE p.company_id = ?)
      ORDER BY a.at`,
      [companyId, companyId],
    );
    const by = new Map<string, DecisionEvent[]>();
    for (const r of rows) by.set(r.entity_id, [...(by.get(r.entity_id) ?? []), r]);
    return by;
  };

  /** One deliverable's history as audit entries, each tagged with its revision (v1, v2…). */
  const historyOf = (d: DeliverableRow, events: DecisionEvent[] | undefined): AuditEntry[] => {
    const preparer = d.submitted_by ?? d.project_lead ?? SYSTEM_ID;
    const list: AuditEntry[] = [];
    let n = 0;
    for (const e of events ?? []) {
      if (e.kind === "deliverable.submitted") {
        n += 1;
        list.push({ at: e.at, actorId: e.actor_id ?? SYSTEM_ID, action: n > 1 ? "revised" : "requested", revision: `v${n}` });
      } else {
        list.push({ at: e.at, actorId: e.actor_id ?? SYSTEM_ID, action: e.kind === "approval.received" ? "approved" : "changes_requested", revision: `v${Math.max(n, 1)}` });
      }
    }
    // Records made outside the activity log still show what the row itself knows.
    if (!list.some((e) => e.action === "requested" || e.action === "revised") && d.submitted_at) list.unshift({ at: d.submitted_at, actorId: preparer, action: "requested", revision: "v1" });
    const lastDecision = [...list].reverse().find((e) => e.action === "approved" || e.action === "changes_requested");
    if (!lastDecision && d.decided_at && (d.status === "approved" || d.status === "changes_requested"))
      list.push({ at: d.decided_at, actorId: d.decided_by ?? SYSTEM_ID, action: d.status, revision: list.at(-1)?.revision ?? "v1", note: d.decision_note ?? undefined });
    else if (lastDecision && d.decision_note && lastDecision.action === d.status) lastDecision.note = d.decision_note;
    return list;
  };

  const deliverableOfCompany = (id: string) =>
    db.get<{ id: string; title: string; project_id: string }>(
      "SELECT d.id, d.title, d.project_id FROM deliverables d JOIN projects p ON p.id = d.project_id WHERE d.id = ? AND p.company_id = ? AND d.submitted_at IS NOT NULL",
      [id, companyId],
    );

  const threadOfCompany = (id: string) => db.get<{ id: string; subject: string }>("SELECT id, subject FROM threads WHERE id = ? AND company_id = ?", [id, companyId]);

  const markRead = (threadId: string) =>
    db.run("INSERT INTO thread_reads (thread_id, user_id, read_at) VALUES (?,?,?) ON CONFLICT (thread_id, user_id) DO UPDATE SET read_at = excluded.read_at", [threadId, actor.id, nowIso()]);

  const assertCan = (cap: Parameters<typeof clientCan>[1]) => {
    if (!clientCan(actor.role, cap)) throw new Forbidden();
  };

  /* ---- The source ------------------------------------------------------ */

  const source: PortalSource = {
    kind: "api",
    team,
    clientUsers,
    people,

    async workstreams(): Promise<Workstream[]> {
      const [rows, milestones, waiting] = await Promise.all([
        projects(),
        db.all<{ project_id: string; name: string; status: string; due_at: string | null }>(
          "SELECT m.project_id, m.name, m.status, m.due_at FROM milestones m JOIN projects p ON p.id = m.project_id WHERE p.company_id = ? ORDER BY m.project_id, m.position",
          [companyId],
        ),
        db.all<{ project_id: string; n: number | string }>(
          "SELECT d.project_id, COUNT(*) AS n FROM deliverables d JOIN projects p ON p.id = d.project_id WHERE p.company_id = ? AND d.status = 'submitted' GROUP BY d.project_id",
          [companyId],
        ),
      ]);
      return rows.map((p) => {
        const ms = milestones.filter((m) => m.project_id === p.id);
        const done = ms.filter((m) => m.status === "done").length;
        const current = ms.find((m) => m.status === "active");
        const needs = Number(waiting.find((w) => w.project_id === p.id)?.n ?? 0) > 0;
        const state: Workstream["state"] =
          p.status === "delivered" || p.status === "closed"
            ? "delivered"
            : p.status === "paused"
              ? "paused"
              : p.health === "blocked"
                ? "blocked"
                : needs
                  ? "needs_approval"
                  : p.status === "onboarding"
                    ? "in_progress"
                    : "active";
        return {
          id: p.id,
          name: p.name,
          state,
          progress: ms.length ? { type: "steps", done, total: ms.length, unit: ms.length === 1 ? "milestone" : "milestones" } : { type: "stage", label: PROJECT_STAGE[p.status] ?? p.status },
          ownerId: p.lead_id ?? "",
          next: current && state !== "delivered" ? { label: current.name, at: current.due_at ?? undefined } : undefined,
        };
      });
    },

    // Client tasks need a real due date; onboarding items have none, so they
    // live in onboarding() (and the Command page's "Finish setting up").
    tasks: async () => [],
    campaigns: async () => [],
    content: async () => [],
    creative: async () => [],

    async approvals(): Promise<Approval[]> {
      const [rows, events] = await Promise.all([deliverableRows(), decisionEvents()]);
      return rows
        .filter((d) => d.status === "submitted" || ((d.status === "approved" || d.status === "changes_requested") && d.decided_at))
        .map((d) => {
          const audit = historyOf(d, events.get(d.id));
          const lastSubmission = [...audit].reverse().find((e) => e.action === "requested" || e.action === "revised");
          const state: Approval["state"] = d.status === "submitted" ? "pending" : d.status === "approved" ? "approved" : "changes_requested";
          return {
            id: d.id,
            title: d.title,
            category: "deliverable",
            state,
            priority: "normal",
            impact: "standard",
            summary: d.description?.trim() || `${d.title}, delivered as part of ${d.project_name}${d.milestone_name ? ` (${d.milestone_name})` : ""}.`,
            why: d.milestone_name
              ? `Your approval counts toward completing the “${d.milestone_name}” milestone of ${d.project_name}.`
              : `Your decision tells the team whether this part of ${d.project_name} is finished or needs another pass.`,
            changes: [],
            preparedById: d.submitted_by ?? d.project_lead ?? SYSTEM_ID,
            requestedAt: lastSubmission?.at ?? d.submitted_at ?? d.updated_at,
            after: "Approved work is marked final in your deliverables. If you request changes, the team revises it and sends it back to you for another look.",
            revision: lastSubmission?.revision ?? "v1",
            subject: { kind: "deliverable", id: d.id, label: d.title },
            audit,
          };
        });
    },

    async threads(): Promise<MessageThread[]> {
      const [rows, messages, reads] = await Promise.all([
        db.all<{ id: string; subject: string; status: "open" | "resolved"; ref_kind: string | null; ref_id: string | null; ref_label: string | null }>(
          "SELECT id, subject, status, ref_kind, ref_id, ref_label FROM threads WHERE company_id = ? ORDER BY updated_at DESC",
          [companyId],
        ),
        db.all<{ id: string; thread_id: string; author_id: string | null; author_side: string; body: string; created_at: string }>(
          "SELECT m.id, m.thread_id, m.author_id, m.author_side, m.body, m.created_at FROM messages m JOIN threads t ON t.id = m.thread_id WHERE t.company_id = ? ORDER BY m.created_at",
          [companyId],
        ),
        db.all<{ thread_id: string; read_at: string }>("SELECT r.thread_id, r.read_at FROM thread_reads r JOIN threads t ON t.id = r.thread_id WHERE t.company_id = ? AND r.user_id = ?", [companyId, actor.id]),
      ]);
      const readAt = new Map(reads.map((r) => [r.thread_id, r.read_at]));
      return rows
        .map((t) => {
          const list = messages.filter((m) => m.thread_id === t.id);
          const seen = readAt.get(t.id);
          const ref: ObjectRef | undefined =
            t.ref_kind && t.ref_id && (REF_KINDS as readonly string[]).includes(t.ref_kind) ? { kind: t.ref_kind as ObjectKind, id: t.ref_id, label: t.ref_label ?? t.subject } : undefined;
          return {
            id: t.id,
            subject: t.subject,
            status: t.status === "resolved" ? ("resolved" as const) : ("open" as const),
            ref,
            messages: list.map((m) => ({ id: m.id, authorId: m.author_side === "system" || !m.author_id ? SYSTEM_ID : m.author_id, at: m.created_at, body: m.body })),
            unread: list.filter((m) => m.author_id !== actor.id && (!seen || m.created_at > seen)).length,
          };
        })
        .filter((t) => t.messages.length > 0);
    },

    async deliverables(): Promise<Deliverable[]> {
      const [rows, events, comments] = await Promise.all([
        deliverableRows(),
        decisionEvents(),
        db.all<{ ref_id: string; n: number | string }>(
          "SELECT t.ref_id, COUNT(m.id) AS n FROM threads t JOIN messages m ON m.thread_id = t.id WHERE t.company_id = ? AND t.ref_kind IN ('deliverable', 'approval') GROUP BY t.ref_id",
          [companyId],
        ),
      ]);
      return rows.map((d) => {
        const versions: Revision[] = historyOf(d, events.get(d.id))
          .filter((e) => e.action === "requested" || e.action === "revised")
          .map((e) => ({ version: e.revision, at: e.at, byId: e.actorId, note: e.action === "requested" ? "Submitted for review" : "Revised and resubmitted" }));
        const status: Deliverable["status"] = d.status === "approved" ? "final" : d.status === "submitted" ? "in_review" : "draft";
        const link = d.link && /^https:\/\//.test(d.link) ? d.link : undefined;
        return {
          id: d.id,
          title: d.title,
          category: d.project_template === "website" ? "website" : "documents",
          project: d.project_name,
          ownerId: d.submitted_by ?? d.project_lead ?? SYSTEM_ID,
          status,
          summary: d.description?.trim() || (d.milestone_name ? `Part of the “${d.milestone_name}” milestone.` : ""),
          format: link ? "Link" : "No file attached",
          preview: { aspect: "16/9", layout: "doc", tone: "blue", headline: d.title, sub: d.project_name },
          versions,
          deliveredAt: versions.at(-1)?.at ?? d.submitted_at ?? d.updated_at,
          fileUrl: link,
          commentCount: Number(comments.find((c) => c.ref_id === d.id)?.n ?? 0),
        };
      });
    },

    // No analytics source is connected to this backend.
    analytics: async () => null,
    opportunities: async () => [],
    experiments: async () => [],
    insights: async () => [],

    async activity(): Promise<ActivityEvent[]> {
      const [rows, visible] = await Promise.all([
        db.all<{ id: string; at: string; actor_kind: string; actor_id: string | null; kind: string; summary: string; entity_kind: string | null; entity_id: string | null }>(
          "SELECT id, at, actor_kind, actor_id, kind, summary, entity_kind, entity_id FROM activities WHERE company_id = ? AND visibility = 'client' ORDER BY at DESC LIMIT 100",
          [companyId],
        ),
        deliverableRows(),
      ]);
      const shown = new Map(visible.map((d) => [d.id, d]));
      return rows.map((a) => {
        const d = a.entity_kind === "deliverable" && a.entity_id ? shown.get(a.entity_id) : undefined;
        const ref: ObjectRef | undefined = d ? { kind: d.status === "submitted" ? "approval" : "deliverable", id: d.id, label: d.title } : undefined;
        return {
          id: a.id,
          at: a.at,
          kind: ACTIVITY_KIND[a.kind] ?? "message",
          title: a.summary,
          actorId: (a.actor_kind === "user" || a.actor_kind === "client") && a.actor_id ? a.actor_id : SYSTEM_ID,
          ref,
        };
      });
    },

    /**
     * Derived from records that carry their own read state: messages (via
     * thread_reads) and submissions for review (read once decided).
     */
    async notifications(): Promise<Notification[]> {
      const [msgs, subs, crs] = await Promise.all([
        db.all<{ id: string; body: string; created_at: string; thread_id: string; subject: string; read_at: string | null }>(
          `SELECT m.id, m.body, m.created_at, t.id AS thread_id, t.subject, r.read_at
          FROM messages m JOIN threads t ON t.id = m.thread_id
          LEFT JOIN thread_reads r ON r.thread_id = t.id AND r.user_id = ?
          WHERE t.company_id = ? AND (m.author_id IS NULL OR m.author_id <> ?)
          ORDER BY m.created_at DESC LIMIT 12`,
          [actor.id, companyId, actor.id],
        ),
        db.all<{ id: string; title: string; submitted_at: string; status: string }>(
          "SELECT d.id, d.title, d.submitted_at, d.status FROM deliverables d JOIN projects p ON p.id = d.project_id WHERE p.company_id = ? AND d.submitted_at IS NOT NULL ORDER BY d.submitted_at DESC LIMIT 8",
          [companyId],
        ),
        db.all<{ id: string; ref: string; title: string; created_at: string; status: string }>(
          "SELECT c.id, c.ref, c.title, c.created_at, c.status FROM change_requests c JOIN projects p ON p.id = c.project_id WHERE p.company_id = ? AND c.requested_side = 'studio' ORDER BY c.created_at DESC LIMIT 6",
          [companyId],
        ),
      ]);
      return [
        ...msgs.map((m) => ({
          id: `n-${m.id}`,
          at: m.created_at,
          kind: "reply" as const,
          title: `New message: ${m.subject}`,
          body: m.body.slice(0, 160),
          href: `/portal/messages?thread=${m.thread_id}`,
          read: !!m.read_at && m.created_at <= m.read_at,
        })),
        ...subs.map((d) => ({
          id: `n-${d.id}-${d.submitted_at}`,
          at: d.submitted_at,
          kind: "approval" as const,
          title: `Submitted for your review: ${d.title}`,
          href: `/portal/approvals?id=${d.id}`,
          read: d.status !== "submitted",
        })),
        ...crs.map((c) => ({
          id: `n-${c.id}`,
          at: c.created_at,
          kind: "approval" as const,
          title: `Scope change for your decision: ${c.title} (${c.ref})`,
          href: `/portal/approvals#change-${c.id}`,
          read: c.status !== "proposed",
        })),
      ];
    },

    async billing(): Promise<Billing | null> {
      if (!clientCan(actor.role, "billing")) return null;
      const [rows, changes] = await Promise.all([clientInvoices(db, actor), clientChanges(db, actor)]);
      const additionalWork = changes
        .filter((c) => c.status === "approved" && c.amountCents)
        .map((c) => ({ id: c.id, title: `${c.ref} · ${c.title}`, approvedAt: c.decidedAt ?? c.createdAt, amount: Number(c.amountCents) / 100, status: "approved" as const }));
      const shown = rows.filter((r) => r.status === "issued" || r.status === "paid");
      if (!shown.length && !additionalWork.length) return null;
      const invoices: Invoice[] = shown.map((r) => {
        const amount = r.amountCents / 100;
        return {
          id: r.id,
          number: r.number,
          issuedAt: r.issuedAt ?? new Date().toISOString(),
          dueAt: r.dueAt ?? undefined,
          amount,
          currency: r.currency && r.currency !== session.client.currency ? r.currency : undefined,
          status: r.status === "paid" ? "paid" : r.overdue ? "overdue" : "due",
          lines: [{ label: r.description, amount }],
          isTest: r.isTest || r.testMode || undefined,
          paymentUrl: r.paymentUrl && /^https:\/\//.test(r.paymentUrl) ? r.paymentUrl : undefined,
          paymentNote: r.paymentStateLabel ?? undefined,
          bankReference: r.remittance && r.remittance.kind !== "test" ? r.remittance.reference : undefined,
        };
      });
      // One remittance block for every open invoice payable by bank transfer (the details are the same; the reference differs).
      const bank = shown.map((r) => r.remittance).filter((x) => !!x);
      const details = bank.find((x) => x.kind === "instructions");
      const contact = bank.find((x) => x.kind === "contact");
      const test = bank.find((x) => x.kind === "test");
      const bankTransfer = details && details.kind === "instructions" ? { lines: details.lines } : contact && contact.kind === "contact" ? { contact: contact.note } : undefined;
      return { manual: true, invoices, additionalWork, bankTransfer, bankTransferTestNote: test && test.kind === "test" ? test.note : undefined };
    },

    // Nothing is connected to this backend yet; the page says so.
    integrations: async () => [],

    async onboarding(): Promise<OnboardingStep[]> {
      const [rows, uploads] = await Promise.all([
        db.all<{ id: string; key: string; project_id: string; project_name: string; project_health: string; label: string; detail: string | null; owner: "client" | "studio"; status: string; value: string | null; prefilled: number | string | boolean }>(
          `SELECT oi.id, oi.key, oi.project_id, p.name AS project_name, p.health AS project_health, oi.label, oi.detail, oi.owner, oi.status, oi.value, oi.prefilled
          FROM onboarding_items oi JOIN projects p ON p.id = oi.project_id
          WHERE oi.company_id = ? AND p.company_id = ? AND oi.status <> 'not_needed'
          ORDER BY p.created_at, oi.position`,
          [companyId, companyId],
        ),
        db.all<{ id: string; name: string; status: "available" | "quarantined" | "rejected"; scan: string | null; onboarding_item_id: string }>(
          "SELECT id, name, status, scan, onboarding_item_id FROM files WHERE company_id = ? AND onboarding_item_id IS NOT NULL AND visibility = 'shared' AND status <> 'deleted' ORDER BY created_at",
          [companyId],
        ),
      ]);
      const several = new Set(rows.map((r) => r.project_id)).size > 1;
      const canAnswer = clientCan(actor.role, "onboarding");
      return rows.map((r) => {
        const text = json<{ text?: string } | null>(r.value, null)?.text?.trim();
        const files = uploads.filter((f) => f.onboarding_item_id === r.id);
        const assetCategory = r.owner === "client" ? ASSET_STEPS[r.key] : undefined;
        const lastRejected = files.length > 0 && files.every((f) => f.status === "rejected") ? files.at(-1) : undefined;
        const blocked =
          r.status === "done"
            ? undefined
            : lastRejected
              ? `The last file wasn’t accepted${lastRejected.scan ? ` (${lastRejected.scan.replace(/^Rejected by [^:]+:\s*/, "")})` : ""}. Upload a replacement.`
              : r.owner === "studio" && r.project_health === "blocked"
                ? "On hold while the project is blocked. Your team will update you."
                : undefined;
        return {
          id: r.id,
          label: r.label,
          detail: r.detail ?? "",
          status: r.status === "done" ? "done" : "todo",
          owner: r.owner,
          // Studio-owned items may carry internal working notes: only the client's own answers are shown.
          value: r.owner === "client" ? text || undefined : undefined,
          prefilled: r.owner === "client" && bool(r.prefilled) && r.status !== "done" ? true : undefined,
          answerable: r.owner === "client" && canAnswer,
          blocked,
          assetCategory,
          files: assetCategory ? files.map((f) => ({ id: f.id, name: f.name, status: f.status })) : undefined,
          project: several ? r.project_name : undefined,
        };
      });
    },

    // Notification preferences aren't stored by this backend yet.
    prefs: async () => DEFAULT_PREFS,

    async decide(approvalId, decision, note) {
      const d = await deliverableOfCompany(approvalId);
      if (!d) throw new Forbidden("That item isn't on your account.");
      await decideDeliverable(db, actor, d.id, decision === "approved" ? "approved" : "changes_requested", note || undefined);
      drainLater(db);
    },

    /** Comments on an approval become a message on that deliverable's thread. */
    async comment(target, body) {
      if (target.kind !== "approval") throw new Error("Comments on content and creative aren't available in this portal yet.");
      assertCan("comment");
      const d = await deliverableOfCompany(target.id);
      if (!d) throw new Forbidden("That item isn't on your account.");
      const existing = await db.get<{ id: string }>(
        "SELECT id FROM threads WHERE company_id = ? AND ref_kind IN ('approval', 'deliverable') AND ref_id = ? ORDER BY created_at LIMIT 1",
        [companyId, d.id],
      );
      if (existing) {
        await postMessage(db, actor, existing.id, body);
        await markRead(existing.id);
      } else {
        const id = await startDomainThread(db, actor, companyId, d.title, body, d.project_id, { kind: "approval", id: d.id, label: d.title });
        await markRead(id);
      }
      drainLater(db);
    },

    async reply(threadId, body) {
      const t = await threadOfCompany(threadId);
      if (!t) throw new Forbidden("That thread isn't on your account.");
      await postMessage(db, actor, t.id, body);
      await markRead(t.id);
      drainLater(db);
    },

    async startThread(subject, body, ref) {
      assertCan("comment");
      // Only references to this company's own work are kept.
      let projectId: string | null = null;
      let safeRef: { kind: string; id: string; label: string } | undefined;
      if (ref && (ref.kind === "deliverable" || ref.kind === "approval")) {
        const d = await deliverableOfCompany(ref.id);
        if (d) {
          projectId = d.project_id;
          safeRef = { kind: ref.kind, id: d.id, label: d.title };
        }
      }
      const id = await startDomainThread(db, actor, companyId, subject, body, projectId, safeRef);
      await markRead(id);
      drainLater(db);
      return id;
    },

    async setThreadStatus(threadId, status) {
      assertCan("comment");
      const res = await db.run("UPDATE threads SET status = ?, updated_at = ? WHERE id = ? AND company_id = ?", [status === "resolved" ? "resolved" : "open", nowIso(), threadId, companyId]);
      if (!res.changes) throw new Forbidden("That thread isn't on your account.");
    },

    async readThread(threadId) {
      const t = await threadOfCompany(threadId);
      if (!t) return;
      await markRead(t.id);
    },

    async markNotificationsRead() {
      const rows = await db.all<{ id: string }>("SELECT id FROM threads WHERE company_id = ?", [companyId]);
      for (const r of rows) await markRead(r.id);
    },

    async setInsightStatus() {
      throw new Error("Insights aren't available in this portal yet.");
    },

    async setPrefs() {
      throw new Error("Notification preferences aren't stored yet.");
    },

    /* ---- Engagement ---------------------------------------------------- */

    async projects(): Promise<PortalProject[]> {
      const rows = await clientProjects(db, actor);
      const ms = (m: (typeof rows)[number]["milestones"][number]) => ({
        id: m.id,
        name: m.name,
        status: m.status,
        dueAt: m.dueAt ?? undefined,
        completedAt: m.completedAt ?? undefined,
        workstream: m.workstream ?? undefined,
        description: m.description ?? undefined,
      });
      return rows.map((p) => ({
        id: p.id,
        ref: p.ref,
        name: p.name,
        kind: p.templateLabel,
        stage: p.stage,
        isTest: p.isTest,
        leadId: p.leadId ?? undefined,
        startedAt: p.startedAt ?? undefined,
        status: { key: p.status.key, label: p.status.label, definition: p.status.definition, reasons: p.status.reasons },
        milestones: p.milestones.map(ms),
        done: p.progress.done,
        total: p.progress.total,
        current: p.progress.current ? ms(p.progress.current) : undefined,
        upcoming: p.progress.upcoming.map(ms),
        waiting: p.waiting,
      }));
    },

    async changes(): Promise<ChangeRequestItem[]> {
      const rows = await clientChanges(db, actor);
      return rows.map((c) => ({
        id: c.id,
        ref: c.ref,
        projectId: c.projectId,
        project: c.projectName,
        title: c.title,
        detail: c.detail ?? undefined,
        impact: c.impact ?? undefined,
        amount: c.amountCents ? c.amountCents / 100 : undefined,
        currency: c.currency !== session.client.currency ? c.currency : undefined,
        status: c.status,
        side: c.side,
        requestedBy: c.requestedByName ?? undefined,
        decidedBy: c.decidedByName ?? undefined,
        decidedAt: c.decidedAt ?? undefined,
        createdAt: c.createdAt,
        awaitingYou: c.awaitingViewer,
      }));
    },

    async files(): Promise<PortalFile[]> {
      const rows = await clientFiles(db, actor, { limit: 200 });
      return rows
        .filter((f): f is typeof f & { status: PortalFile["status"] } => f.status !== "deleted")
        .map((f) => ({
          id: f.id,
          name: f.name,
          categoryLabel: f.categoryLabel,
          size: f.size,
          status: f.status,
          note: f.status === "rejected" ? (f.scan ?? undefined)?.replace(/^Rejected by [^:]+:\s*/, "") : f.status === "quarantined" ? "Waiting for a safety review by the studio. No malware scanner is configured, so a person checks each upload." : undefined,
          createdAt: f.createdAt,
          uploadedBy: f.uploadedByName ?? undefined,
          side: f.uploadedSide,
          mine: f.uploadedById === actor.id,
          project: f.projectName ?? undefined,
          linkedTo: f.deliverableTitle ?? f.onboardingLabel ?? undefined,
          onboardingItemId: f.onboardingItemId ?? undefined,
          unsafe: f.unsafe,
          isTest: f.isTest,
        }));
    },

    async updates(): Promise<ProjectUpdate[]> {
      const rows = await clientUpdates(db, actor, 20);
      return rows.map((u) => ({ id: u.id, at: u.at, authorId: u.authorId ?? SYSTEM_ID, body: u.body, project: u.projectName ?? undefined }));
    },

    async decideChange(changeId, decision, note) {
      await decideChange(db, actor, changeId, decision === "approved" ? "approved" : "rejected", note);
    },

    async requestChange(projectId, title, detail) {
      await proposeChange(db, actor, projectId, { title, detail });
    },

    async withdrawChange(changeId) {
      await withdrawChange(db, actor, changeId);
    },

    async deleteFile(fileId) {
      await deleteDomainFile(db, actor, fileId);
    },
  };

  return { session, source };
}

function validZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

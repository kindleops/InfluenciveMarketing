import type { Db } from "./db";
import { id, json, nextRef, now, str } from "./db";
import type { Actor } from "./auth/users";
import { SYSTEM } from "./auth/users";
import { Forbidden, staffCan } from "./auth/roles";
import type { StaffCapability } from "./auth/roles";
import { record } from "./activity";
import { emit } from "./events";
import { sha256 } from "./auth/password";
import type { EngagementType, OppFacts, Stage } from "./lifecycle";
import { checkStage, engagementFor, nextStage, PATHS, STAGES, stageGate } from "./lifecycle";
import type { StageGate } from "./lifecycle";
import type { Param } from "./db/driver";
import { classify } from "./classification";
import { forcesTestData } from "./config";

/* ---- Guards -------------------------------------------------------------- */

export function assertStaff(actor: Actor, cap: StaffCapability): asserts actor is Extract<Actor, { kind: "staff" }> {
  if (actor.kind !== "staff" || !staffCan(actor.role, cap)) throw new Forbidden();
}

/* ---- Rows ------------------------------------------------------------------ */

/**
 * CRM lists and counts show only CRM organisations (origin 'crm'). A
 * self-serve buyer's organisation (origin 'self_serve', migration 0010) is
 * not a prospect and never appears in the pipeline or workspace counts.
 */
export const CRM_ORIGIN = "c.origin = 'crm'";

export const COMPANY_STATUSES = ["prospect", "client", "former", "disqualified"] as const;

export type CompanyListRow = {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  size_band: string | null;
  status: string;
  is_test: number | string;
  updated_at: string;
  open_opps: number | string;
  contacts: number | string;
};

/** The workspace companies list (most recently updated first) and its total. */
export async function listCompanies(db: Db, actor: Actor, f: { q?: string; status?: string; hideTest?: boolean; limit?: number } = {}) {
  assertStaff(actor, "crm.read");
  const where: string[] = [CRM_ORIGIN];
  const params: Param[] = [];
  const q = (f.q ?? "").trim().slice(0, 100);
  if (q) {
    const like = likeOf(q);
    where.push("(lower(c.name) LIKE ? ESCAPE '\\' OR lower(c.domain) LIKE ? ESCAPE '\\')");
    params.push(like, like);
  }
  if (f.status && (COMPANY_STATUSES as readonly string[]).includes(f.status)) {
    where.push("c.status = ?");
    params.push(f.status);
  }
  if (f.hideTest) where.push("c.is_test = 0");
  const whereSql = `WHERE ${where.join(" AND ")}`;
  const limit = Math.max(1, Math.min(f.limit ?? 200, 1000));
  const [rows, total] = await Promise.all([
    db.all<CompanyListRow>(
      `SELECT c.id, c.name, c.domain, c.industry, c.size_band, c.status, c.is_test, c.updated_at,
              (SELECT COUNT(*) FROM opportunities o WHERE o.company_id = c.id AND o.stage NOT IN ('won','lost')) AS open_opps,
              (SELECT COUNT(*) FROM contacts ct WHERE ct.company_id = c.id) AS contacts
       FROM companies c ${whereSql}
       ORDER BY c.updated_at DESC
       LIMIT ${limit}`,
      params,
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n FROM companies c ${whereSql}`, params),
  ]);
  return { rows, total: Number(total?.n ?? 0) };
}

export type CompanyRow = {
  id: string;
  name: string;
  website: string | null;
  domain: string | null;
  industry: string | null;
  business_model: string | null;
  size_band: string | null;
  status: "prospect" | "client" | "former" | "disqualified";
  timezone: string;
  currency: string;
  is_test: number;
  created_at: string;
  updated_at: string;
};

export type ContactRow = { id: string; company_id: string | null; name: string; email: string; role_title: string | null; phone: string | null; created_at: string };

export type OpportunityRow = {
  id: string;
  ref: string;
  company_id: string;
  contact_id: string | null;
  title: string;
  stage: Stage;
  engagement_type: EngagementType;
  owner_id: string | null;
  source: string;
  source_detail: string | null;
  needs: string | null;
  systems: string | null;
  problem: string | null;
  timeline: string | null;
  scope_band: string | null;
  size_band: string | null;
  value_low: number | null;
  value_high: number | null;
  value_basis: string | null;
  next_action: string | null;
  next_action_due: string | null;
  lost_reason: string | null;
  is_test: number;
  created_at: string;
  updated_at: string;
  stage_changed_at: string;
};

/* ---- Inquiry ingestion ------------------------------------------------------ */

export type InquiryInput = {
  building: string;
  needs: string[];
  size: string;
  scope: string;
  timeline: string;
  name: string;
  email: string;
  company: string;
  role?: string;
  website?: string;
  details: { stack: string[]; stackOther?: string; challenges?: string; outcomes?: string; notes?: string };
  context: Record<string, unknown> & { blueprint?: unknown; flow?: string; service?: string; pillar?: string; need?: string; from?: string };
  attribution: Record<string, string | undefined>;
};

export function domainOf(website?: string | null, email?: string | null) {
  const fromUrl = (() => {
    if (!website) return null;
    try {
      return new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return null;
    }
  })();
  if (fromUrl) return fromUrl;
  const d = email?.split("@")[1]?.toLowerCase();
  // Free mailboxes say nothing about the company.
  if (!d || /^(gmail|googlemail|yahoo|outlook|hotmail|icloud|me|aol|proton|protonmail|live|msn)\./.test(d)) return null;
  return d;
}

/** The acquisition source, in words an operator can scan. */
export function sourceOf(i: InquiryInput): { source: string; detail: Record<string, unknown> } {
  const c = i.context ?? {};
  const a = i.attribution ?? {};
  const detail = { ...c, blueprint: c.blueprint ? true : undefined, attribution: a };
  const bpOrigin = c.blueprint && typeof c.blueprint === "object" ? (c.blueprint as { origin?: unknown }).origin : undefined;
  if (c.from === "consultant" || bpOrigin === "consultant") return { source: "Solutions consultant", detail };
  if (c.blueprint || c.from === "architect") return { source: "Project Architect", detail };
  if (c.flow) return { source: "Automation library", detail };
  if (c.service) return { source: "Service page", detail };
  if (c.pillar) return { source: "Pillar page", detail };
  if (a.utm_medium && /cpc|paid|ads?/i.test(a.utm_medium)) return { source: "Paid campaign", detail };
  if (a.utm_source) return { source: `Campaign: ${a.utm_source}`, detail };
  if (a.referrer && /google|bing|duckduckgo|yahoo/i.test(a.referrer)) return { source: "Organic search", detail };
  if (a.referrer) return { source: "Referral", detail };
  return { source: "Direct inquiry", detail };
}

export type IngestResult = { inquiryId: string; opportunityId: string; opportunityRef: string; duplicate: boolean; updatedExisting: boolean };

/**
 * Persist an inquiry and connect it to the CRM, in one transaction:
 *   1. store the inquiry exactly as validated
 *   2. same person, same request within 24 hours → mark duplicate, link it
 *   3. same email with an open opportunity → attach to that opportunity
 *   4. otherwise create (or reuse by domain) the company, the contact and a
 *      new opportunity in stage `new`
 *   5. emit inquiry.submitted (handlers: qualification, notifications)
 */
/**
 * Addresses on reserved domains (RFC 2606/6761: .invalid, .test, .example,
 * .localhost, example.com/net/org) can never belong to a real customer, so
 * anything arriving from them is a test record: labelled, and excluded from
 * revenue and live reporting.
 */
export const isReservedEmail = (email: string) => {
  const d = email.split("@")[1]?.toLowerCase() ?? "";
  return /\.(invalid|test|example|localhost)$/.test(d) || /^(.+\.)?example\.(com|net|org)$/.test(d);
};

export async function ingestInquiry(db: Db, input: InquiryInput, meta: { ipHash?: string | null; isTest?: boolean } = {}): Promise<IngestResult> {
  const email = input.email.trim().toLowerCase();
  meta = { ...meta, isTest: meta.isTest || isReservedEmail(email) || forcesTestData() };
  const fingerprint = sha256([email, input.company.trim().toLowerCase(), input.building.trim().toLowerCase().slice(0, 300)].join("|"));
  const t = now();
  return db.tx(async (tx) => {
    const inquiryId = id("inq");
    const recent = await tx.get<{ id: string; opportunity_id: string | null }>(
      "SELECT id, opportunity_id FROM inquiries WHERE fingerprint = ? AND received_at > ? AND opportunity_id IS NOT NULL ORDER BY received_at DESC",
      [fingerprint, new Date(Date.now() - 864e5).toISOString()],
    );
    const { source, detail } = sourceOf(input);

    const insertInquiry = (status: string, oppId: string | null, dupOf: string | null) =>
      tx.run(
        "INSERT INTO inquiries (id, received_at, status, fingerprint, email, name, company_name, payload, context, attribution, opportunity_id, duplicate_of, ip_hash, is_test) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        [inquiryId, t, status, fingerprint, email, input.name, input.company, JSON.stringify(input), str(input.context), str(input.attribution), oppId, dupOf, meta.ipHash ?? null, meta.isTest ? 1 : 0],
      );

    if (recent?.opportunity_id) {
      await insertInquiry("duplicate", recent.opportunity_id, recent.id);
      const opp = (await tx.get<{ ref: string; company_id: string }>("SELECT ref, company_id FROM opportunities WHERE id = ?", [recent.opportunity_id]))!;
      await record(tx, SYSTEM, { kind: "inquiry.duplicate", summary: "The same inquiry arrived again within 24 hours; linked, nothing new created.", opportunityId: recent.opportunity_id, companyId: opp.company_id, entity: { kind: "inquiry", id: inquiryId } });
      return { inquiryId, opportunityId: recent.opportunity_id, opportunityRef: opp.ref, duplicate: true, updatedExisting: false };
    }

    const openOpp = await tx.get<{ id: string; ref: string; company_id: string }>(
      "SELECT o.id, o.ref, o.company_id FROM opportunities o JOIN contacts c ON c.id = o.contact_id WHERE c.email = ? AND o.stage NOT IN ('won','lost') ORDER BY o.created_at DESC",
      [email],
    );
    if (openOpp) {
      await insertInquiry("linked", openOpp.id, null);
      await record(tx, SYSTEM, { kind: "inquiry.received", summary: `New inquiry from an existing contact, attached to ${openOpp.ref}: “${input.building.slice(0, 140)}”`, opportunityId: openOpp.id, companyId: openOpp.company_id, entity: { kind: "inquiry", id: inquiryId }, detail: { source } });
      await emit(tx, { type: "inquiry.submitted", key: inquiryId, payload: { inquiryId, opportunityId: openOpp.id, existing: true } });
      return { inquiryId, opportunityId: openOpp.id, opportunityRef: openOpp.ref, duplicate: false, updatedExisting: true };
    }

    const domain = domainOf(input.website, email);
    // Only CRM organisations: a self-serve buyer's organisation is never matched to an inquiry.
    let company = domain ? await tx.get<CompanyRow>("SELECT * FROM companies WHERE domain = ? AND origin = 'crm'", [domain]) : undefined;
    if (!company) company = await tx.get<CompanyRow>("SELECT * FROM companies WHERE lower(name) = ? AND origin = 'crm'", [input.company.trim().toLowerCase()]);
    let companyId = company?.id;
    if (!companyId) {
      companyId = id("co");
      await tx.run("INSERT INTO companies (id, name, website, domain, size_band, status, is_test, created_at, updated_at) VALUES (?,?,?,?,?, 'prospect', ?, ?, ?)", [
        companyId,
        input.company.trim(),
        input.website?.trim() || null,
        domain,
        input.size,
        meta.isTest ? 1 : 0,
        t,
        t,
      ]);
    }
    let contact = await tx.get<ContactRow>("SELECT * FROM contacts WHERE email = ?", [email]);
    if (!contact) {
      const contactId = id("ct");
      await tx.run("INSERT INTO contacts (id, company_id, name, email, role_title, created_at, updated_at) VALUES (?,?,?,?,?,?,?)", [contactId, companyId, input.name.trim(), email, input.role?.trim() || null, t, t]);
      contact = { id: contactId, company_id: companyId, name: input.name, email, role_title: input.role ?? null, phone: null, created_at: t };
    }

    const oppId = id("opp");
    const ref = await nextRef(tx, "opportunity", "OPP");
    const engagement = engagementFor(input.needs, input.scope);
    const systems = [...input.details.stack, ...(input.details.stackOther ? [input.details.stackOther] : [])];
    await tx.run(
      "INSERT INTO opportunities (id, ref, company_id, contact_id, title, stage, engagement_type, source, source_detail, needs, systems, problem, timeline, scope_band, size_band, next_action, is_test, created_at, updated_at, stage_changed_at) VALUES (?,?,?,?,?, 'new', ?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [
        oppId,
        ref,
        companyId,
        contact.id,
        `${input.company.trim()} — ${input.building.trim().slice(0, 80)}`,
        engagement,
        source,
        JSON.stringify(detail),
        JSON.stringify(input.needs),
        JSON.stringify(systems),
        input.building,
        input.timeline,
        input.scope,
        input.size,
        "Review the inquiry and the qualification analysis",
        meta.isTest || Number(company?.is_test) === 1 ? 1 : 0,
        t,
        t,
        t,
      ],
    );
    await insertInquiry("linked", oppId, null);

    if (input.context?.blueprint) {
      await tx.run("INSERT INTO blueprints (id, opportunity_id, inquiry_id, source, title, data, created_at) VALUES (?,?,?, 'architect-rules', ?, ?, ?)", [
        id("bp"),
        oppId,
        inquiryId,
        "Project Architect blueprint (visitor's answers, rules-based)",
        JSON.stringify(input.context.blueprint),
        t,
      ]);
    }

    await record(tx, SYSTEM, { kind: "opportunity.created", summary: `Opportunity ${ref} created from a ${source.toLowerCase()} inquiry.`, opportunityId: oppId, companyId, entity: { kind: "opportunity", id: oppId }, detail: { source } });
    await emit(tx, { type: "inquiry.submitted", key: inquiryId, payload: { inquiryId, opportunityId: oppId, existing: false }, correlationId: oppId });
    await emit(tx, { type: "opportunity.created", key: oppId, payload: { opportunityId: oppId }, correlationId: oppId });
    return { inquiryId, opportunityId: oppId, opportunityRef: ref, duplicate: false, updatedExisting: false };
  });
}

/* ---- Opportunity facts and stage movement ------------------------------------ */

export async function oppFacts(db: Db, oppId: string): Promise<OppFacts> {
  const o = await db.get<OpportunityRow & { website: string | null }>(
    "SELECT o.*, c.website FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.id = ?",
    [oppId],
  );
  if (!o) throw new Error("Opportunity not found.");
  const n = async (sql: string) => Number((await db.get<{ n: number }>(sql, [oppId]))?.n ?? 0);
  return {
    hasContact: Boolean(o.contact_id),
    hasWebsite: Boolean(o.website),
    hasOwner: Boolean(o.owner_id),
    qualified: (await n("SELECT COUNT(*) AS n FROM qualifications WHERE opportunity_id = ?")) > 0,
    hasDiscoveryNotes: (await n("SELECT COUNT(*) AS n FROM activities WHERE opportunity_id = ? AND kind = 'discovery.notes'")) > 0,
    auditCompleted: (await n("SELECT COUNT(*) AS n FROM audits WHERE opportunity_id = ? AND status = 'completed'")) > 0,
    hasBlueprint: (await n("SELECT COUNT(*) AS n FROM blueprints WHERE opportunity_id = ?")) > 0,
    proposalApproved: (await n("SELECT COUNT(*) AS n FROM proposals WHERE opportunity_id = ? AND approved_version IS NOT NULL")) > 0,
    proposalShared: (await n("SELECT COUNT(*) AS n FROM proposals WHERE opportunity_id = ? AND shared_at IS NOT NULL")) > 0,
    proposalAccepted: (await n("SELECT COUNT(*) AS n FROM proposals WHERE opportunity_id = ? AND status = 'accepted'")) > 0,
    agreementPrepared: (await n("SELECT COUNT(*) AS n FROM agreements WHERE opportunity_id = ? AND status <> 'void'")) > 0,
    agreementExecuted: (await n("SELECT COUNT(*) AS n FROM agreements WHERE opportunity_id = ? AND status = 'executed'")) > 0,
  };
}

/**
 * Move an opportunity. Entry checks must pass, or the operator gives a
 * written reason (recorded as an exception). `won` can never be forced: it
 * requires an executed agreement.
 */
export async function moveStage(db: Db, actor: Actor, oppId: string, target: Stage, opts: { reason?: string; lostReason?: string } = {}) {
  if (actor.kind !== "system") assertStaff(actor, "crm.write");
  const o = await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [oppId]);
  if (!o) throw new Error("Opportunity not found.");
  if (o.stage === target) return;
  if (target !== "lost" && !PATHS[o.engagement_type].includes(target)) throw new Error(`${STAGES[target].name} is not on the ${o.engagement_type.replace("_", " ")} path.`);
  if (target === "lost" && !opts.lostReason?.trim()) throw new Error("Give a reason for closing.");
  const facts = await oppFacts(db, oppId);
  const { unmet } = checkStage(target, facts);
  if (unmet.length && (target === "won" || !opts.reason?.trim())) {
    const remedies = stageGate(o.engagement_type, target, facts).blockers.map((b) => b.remedy);
    throw new Error(`Not ready for ${STAGES[target].name}: ${unmet.join("; ")}. To unblock: ${remedies.join("; ")}.${target === "won" ? "" : " Or add a reason to move anyway (recorded as an exception)."}`);
  }
  await db.tx(async (tx) => {
    await tx.run("UPDATE opportunities SET stage = ?, stage_changed_at = ?, updated_at = ?, lost_reason = ? WHERE id = ?", [target, now(), now(), target === "lost" ? opts.lostReason!.trim() : null, oppId]);
    await record(tx, actor, {
      kind: unmet.length ? "stage.exception" : "stage.changed",
      summary: `${STAGES[o.stage].name} → ${STAGES[target].name}${unmet.length ? ` (exception: ${opts.reason!.trim()})` : ""}${target === "lost" ? ` — ${opts.lostReason!.trim()}` : ""}`,
      opportunityId: oppId,
      companyId: o.company_id,
      detail: { from: o.stage, to: target, unmet },
    });
  });
}

export async function updateOpportunity(
  db: Db,
  actor: Actor,
  oppId: string,
  patch: Partial<Pick<OpportunityRow, "title" | "engagement_type" | "owner_id" | "contact_id" | "next_action" | "next_action_due" | "value_low" | "value_high" | "value_basis">>,
) {
  assertStaff(actor, "crm.write");
  const o = await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [oppId]);
  if (!o) throw new Error("Opportunity not found.");
  const OPP_FIELDS = ["title", "engagement_type", "owner_id", "contact_id", "next_action", "next_action_due", "value_low", "value_high", "value_basis"] as const;
  if (patch.contact_id) {
    const ct = await db.get<{ company_id: string | null }>("SELECT company_id FROM contacts WHERE id = ?", [patch.contact_id]);
    if (!ct || ct.company_id !== o.company_id) throw new Error("Choose a contact at this opportunity's company.");
  }
  // Column names come from this allow-list only, never from the caller.
  const keys = OPP_FIELDS.filter((k) => (patch as Record<string, unknown>)[k] !== undefined);
  if (!keys.length) return;
  if (patch.engagement_type && !(patch.engagement_type in PATHS)) throw new Error("Unknown engagement type.");
  if (patch.engagement_type && !PATHS[patch.engagement_type].includes(o.stage) && o.stage !== "lost") throw new Error("That engagement type has no such stage; move the opportunity first.");
  if ((patch.value_low != null || patch.value_high != null) && !patch.value_basis?.trim() && !o.value_basis) throw new Error("Say what the value estimate is based on.");
  await db.tx(async (tx) => {
    await tx.run(`UPDATE opportunities SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = ? WHERE id = ?`, [...keys.map((k) => patch[k] as never), now(), oppId]);
    await record(tx, actor, { kind: "opportunity.updated", summary: `Updated ${keys.map((k) => k.replace(/_/g, " ")).join(", ")}.`, opportunityId: oppId, companyId: o.company_id, detail: patch });
  });
}

export async function addNote(db: Db, actor: Actor, oppId: string, body: string, kind: "note" | "discovery.notes" = "note") {
  assertStaff(actor, "crm.write");
  const o = await db.get<{ company_id: string }>("SELECT company_id FROM opportunities WHERE id = ?", [oppId]);
  if (!o) throw new Error("Opportunity not found.");
  const text = body.trim().slice(0, 8000);
  if (!text) throw new Error("Write something first.");
  await record(db, actor, { kind, summary: text.slice(0, 500), detail: { body: text }, opportunityId: oppId, companyId: o.company_id });
}

export async function addTask(db: Db, actor: Actor, t: { title: string; dueAt?: string | null; assigneeId?: string | null; opportunityId?: string | null; projectId?: string | null; source?: string }) {
  if (actor.kind !== "system") assertStaff(actor, "crm.write");
  const title = t.title.trim().slice(0, 300);
  if (!title) throw new Error("A task needs a title.");
  const taskId = id("tsk");
  const company = t.opportunityId
    ? (await db.get<{ company_id: string }>("SELECT company_id FROM opportunities WHERE id = ?", [t.opportunityId]))?.company_id
    : t.projectId
      ? (await db.get<{ company_id: string }>("SELECT company_id FROM projects WHERE id = ?", [t.projectId]))?.company_id
      : null;
  await db.run("INSERT INTO tasks (id, title, status, assignee_id, due_at, company_id, opportunity_id, project_id, source, created_by, created_at) VALUES (?,?, 'open', ?,?,?,?,?,?,?,?)", [
    taskId,
    title,
    t.assigneeId ?? null,
    t.dueAt ?? null,
    company ?? null,
    t.opportunityId ?? null,
    t.projectId ?? null,
    t.source ?? "operator",
    actor.id,
    now(),
  ]);
  await record(db, actor, { kind: "task.created", summary: `Task: ${title}`, opportunityId: t.opportunityId, projectId: t.projectId, companyId: company, entity: { kind: "task", id: taskId } });
  return taskId;
}

export async function completeTask(db: Db, actor: Actor, taskId: string) {
  assertStaff(actor, "crm.read");
  const task = await db.get<{ title: string; opportunity_id: string | null; project_id: string | null; company_id: string | null; status: string }>("SELECT * FROM tasks WHERE id = ?", [taskId]);
  if (!task || task.status !== "open") return;
  await db.run("UPDATE tasks SET status = 'done', completed_at = ? WHERE id = ?", [now(), taskId]);
  await record(db, actor, { kind: "task.completed", summary: `Done: ${task.title}`, opportunityId: task.opportunity_id, projectId: task.project_id, companyId: task.company_id });
}

export async function updateCompany(db: Db, actor: Actor, companyId: string, patch: Partial<Pick<CompanyRow, "name" | "website" | "industry" | "business_model" | "size_band">>) {
  assertStaff(actor, "crm.write");
  const COMPANY_FIELDS = ["name", "website", "industry", "business_model", "size_band"] as const;
  const keys = COMPANY_FIELDS.filter((k) => (patch as Record<string, unknown>)[k] !== undefined);
  if (!keys.length) return;
  const extra = patch.website !== undefined ? ", domain = ?" : "";
  const params = [...keys.map((k) => (patch[k] ?? null) as never), ...(patch.website !== undefined ? [domainOf(patch.website)] : []), now(), companyId];
  await db.run(`UPDATE companies SET ${keys.map((k) => `${k} = ?`).join(", ")}${extra}, updated_at = ? WHERE id = ?`, params);
  await record(db, actor, { kind: "company.updated", summary: `Updated ${keys.join(", ").replace(/_/g, " ")}.`, companyId, detail: patch });
}

/** Everything the opportunity workspace shows, in one read. Staff only. */
export async function opportunityWorkspace(db: Db, actor: Actor, oppId: string) {
  assertStaff(actor, "crm.read");
  const opp = await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [oppId]);
  if (!opp) return null;
  const [company, contact, owner, inquiries, activity, tasks, qualification, audits, blueprints, proposals, agreements, projects, assignments, facts] = await Promise.all([
    db.get<CompanyRow>("SELECT * FROM companies WHERE id = ?", [opp.company_id]),
    opp.contact_id ? db.get<ContactRow>("SELECT * FROM contacts WHERE id = ?", [opp.contact_id]) : Promise.resolve(undefined),
    opp.owner_id ? db.get<{ id: string; name: string }>("SELECT id, name FROM users WHERE id = ?", [opp.owner_id]) : Promise.resolve(undefined),
    db.all<{ id: string; received_at: string; status: string; payload: string }>("SELECT id, received_at, status, payload FROM inquiries WHERE opportunity_id = ? ORDER BY received_at", [oppId]),
    db.all<{ id: string; at: string; actor_kind: string; actor_label: string; kind: string; summary: string; detail: string | null }>("SELECT id, at, actor_kind, actor_label, kind, summary, detail FROM activities WHERE opportunity_id = ? ORDER BY at DESC LIMIT 200", [oppId]),
    db.all<{ id: string; title: string; status: string; due_at: string | null; assignee_id: string | null; source: string }>("SELECT id, title, status, due_at, assignee_id, source FROM tasks WHERE opportunity_id = ? ORDER BY status, due_at", [oppId]),
    db.get<{ version: number; result: string; created_at: string; method: string }>("SELECT version, result, created_at, method FROM qualifications WHERE opportunity_id = ? ORDER BY version DESC", [oppId]),
    db.all<{ id: string; url: string; status: string; summary: string | null; requested_at: string; completed_at: string | null; error: string | null }>("SELECT id, url, status, summary, requested_at, completed_at, error FROM audits WHERE opportunity_id = ? ORDER BY requested_at DESC", [oppId]),
    db.all<{ id: string; source: string; title: string; data: string; created_at: string }>("SELECT id, source, title, data, created_at FROM blueprints WHERE opportunity_id = ? ORDER BY created_at DESC", [oppId]),
    db.all<{ id: string; ref: string; title: string; status: string; current_version: number; approved_version: number | null; expires_at: string | null; updated_at: string }>("SELECT id, ref, title, status, current_version, approved_version, expires_at, updated_at FROM proposals WHERE opportunity_id = ? ORDER BY created_at DESC", [oppId]),
    db.all<{ id: string; ref: string; title: string; kind: string; status: string; provider: string; executed_at: string | null }>("SELECT id, ref, title, kind, status, provider, executed_at FROM agreements WHERE opportunity_id = ? ORDER BY created_at DESC", [oppId]),
    db.all<{ id: string; ref: string; name: string; status: string }>("SELECT id, ref, name, status FROM projects WHERE opportunity_id = ?", [oppId]),
    db.all<{ id: string; title: string; status: string; adapter: string; capability: string }>("SELECT id, title, status, adapter, capability FROM assignments WHERE opportunity_id = ? ORDER BY created_at DESC", [oppId]),
    oppFacts(db, oppId),
  ]);
  const [communications, companyContacts] = await Promise.all([
    db.all<CommunicationRow>(
      "SELECT id, channel, purpose, to_address, subject, status, provider, error, decision, created_at, sent_at, delivery_state, delivery_at, is_test FROM communications WHERE opportunity_id = ? ORDER BY created_at DESC LIMIT 50",
      [oppId],
    ),
    db.all<ContactRow>("SELECT * FROM contacts WHERE company_id = ? ORDER BY name LIMIT 100", [opp.company_id]),
  ]);
  return {
    communications,
    companyContacts,
    opp,
    company: company!,
    contact,
    owner,
    inquiries: inquiries.map((i) => ({ ...i, payload: json<InquiryInput | null>(i.payload, null) })),
    activity,
    tasks,
    qualification: qualification ? { ...qualification, result: json<unknown>(qualification.result, null) } : null,
    audits,
    blueprints: blueprints.map((b) => ({ ...b, data: json<unknown>(b.data, null) })),
    proposals,
    agreements,
    projects,
    assignments,
    facts,
  };
}

export type CommunicationRow = {
  id: string;
  channel: string;
  purpose: string;
  to_address: string | null;
  subject: string | null;
  status: "drafted" | "sent" | "failed" | "blocked" | "skipped";
  provider: string | null;
  error: string | null;
  decision: string | null;
  created_at: string;
  sent_at: string | null;
  delivery_state: string | null;
  delivery_at: string | null;
  is_test: number | string;
};

/* ---- Contacts ------------------------------------------------------------------ */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Add a person to a company. Optionally make them the contact on an opportunity at that company. */
export async function createContact(db: Db, actor: Actor, c: { companyId: string; name: string; email: string; roleTitle?: string | null; phone?: string | null; opportunityId?: string | null }) {
  assertStaff(actor, "crm.write");
  const name = c.name.trim().slice(0, 160);
  const email = c.email.trim().toLowerCase().slice(0, 254);
  if (!name || !EMAIL.test(email)) throw new Error("A contact needs a name and a valid email.");
  const company = await db.get<{ id: string }>("SELECT id FROM companies WHERE id = ?", [c.companyId]);
  if (!company) throw new Error("Company not found.");
  const existing = await db.get<{ id: string; company_id: string | null }>("SELECT id, company_id FROM contacts WHERE email = ?", [email]);
  if (existing && existing.company_id && existing.company_id !== c.companyId) throw new Error("That email belongs to a contact at another company.");
  const contactId = existing?.id ?? id("ct");
  const t = now();
  await db.tx(async (tx) => {
    if (!existing) {
      await tx.run("INSERT INTO contacts (id, company_id, name, email, role_title, phone, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)", [contactId, c.companyId, name, email, c.roleTitle?.trim() || null, c.phone?.trim() || null, t, t]);
    } else if (!existing.company_id) {
      await tx.run("UPDATE contacts SET company_id = ?, updated_at = ? WHERE id = ?", [c.companyId, t, contactId]);
    }
    if (c.opportunityId) {
      const r = await tx.run("UPDATE opportunities SET contact_id = ?, updated_at = ? WHERE id = ? AND company_id = ?", [contactId, t, c.opportunityId, c.companyId]);
      if (!r.changes) throw new Error("That opportunity is not at this company.");
    }
    await record(tx, actor, { kind: "contact.added", summary: `Contact ${name} <${email}>${existing ? " linked" : " added"}${c.opportunityId ? " and set as the opportunity's contact" : ""}.`, companyId: c.companyId, opportunityId: c.opportunityId ?? null, entity: { kind: "contact", id: contactId } });
  });
  return contactId;
}

export async function updateContact(db: Db, actor: Actor, contactId: string, patch: Partial<Pick<ContactRow, "name" | "role_title" | "phone">>) {
  assertStaff(actor, "crm.write");
  const c = await db.get<ContactRow>("SELECT * FROM contacts WHERE id = ?", [contactId]);
  if (!c) throw new Error("Contact not found.");
  const FIELDS = ["name", "role_title", "phone"] as const;
  const keys = FIELDS.filter((k) => patch[k] !== undefined);
  if (!keys.length) return;
  if (patch.name !== undefined && !patch.name?.trim()) throw new Error("A contact needs a name.");
  await db.run(`UPDATE contacts SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = ? WHERE id = ?`, [...keys.map((k) => (patch[k]?.trim() || null) as never), now(), contactId]);
  await record(db, actor, { kind: "contact.updated", summary: `Updated ${c.name}: ${keys.join(", ").replace(/_/g, " ")}.`, companyId: c.company_id, entity: { kind: "contact", id: contactId } });
}

/* ---- Opportunity lists, the board and risk ---------------------------------------- */

export const STAGE_ORDER: Stage[] = ["new", "qualified", "discovery", "audit", "architecture", "proposal", "negotiation", "agreement", "won", "lost"];
const STAGE_CASE = `CASE o.stage ${STAGE_ORDER.map((st, i) => `WHEN '${st}' THEN ${i}`).join(" ")} ELSE 99 END`;

export type OppSort = "updated" | "created" | "ref" | "company" | "stage" | "value" | "due" | "idle";
/** Sort keys → SQL. Only these strings ever reach ORDER BY. */
export const OPP_SORTS: Record<OppSort, { label: string; sql: string; dir: "asc" | "desc" }> = {
  updated: { label: "Updated", sql: "o.updated_at", dir: "desc" },
  created: { label: "Created", sql: "o.created_at", dir: "desc" },
  ref: { label: "Ref", sql: "o.ref", dir: "desc" },
  company: { label: "Company", sql: "lower(c.name)", dir: "asc" },
  stage: { label: "Stage", sql: STAGE_CASE, dir: "asc" },
  value: { label: "Potential", sql: "COALESCE(o.value_high, o.value_low, -1)", dir: "desc" },
  due: { label: "Next action", sql: "COALESCE(o.next_action_due, '9999')", dir: "asc" },
  idle: { label: "Days in stage", sql: "o.stage_changed_at", dir: "asc" },
};

export type OppRisk = "stale" | "overdue" | "no_contact" | "no_next";
export type OppQuery = {
  stage: "" | "open" | Stage;
  type: "" | EngagementType;
  source: string;
  owner: string;
  q: string;
  /** "" shows test records (labelled); "hide" excludes them; "only" shows nothing else. */
  test: "" | "hide" | "only";
  risk: "" | OppRisk;
  sort: OppSort;
  dir: "asc" | "desc";
  page: number;
};

export const PAGE_SIZE = 50;
export const STALE_DAYS = 14;
/** Bookkeeping that does not count as movement on a deal. */
const NOISE = ["opportunity.updated", "company.updated", "audit.requested", "assignment.created", "inquiry.duplicate", "proposal.comment", "contact.updated"];
const NOISE_SQL = NOISE.map((k) => `'${k}'`).join(",");
const LAST_ACTIVITY_SQL = `COALESCE((SELECT MAX(a.at) FROM activities a WHERE a.opportunity_id = o.id AND a.kind NOT IN (${NOISE_SQL})), o.created_at)`;

export const OPP_QUERY_KEYS = ["stage", "type", "source", "owner", "q", "test", "risk", "sort", "dir", "page"] as const;

/** Parse a query from search params (or a saved view). Unknown values fall back to defaults; nothing reaches SQL unchecked. */
export function parseOppQuery(raw: Record<string, string | string[] | undefined>, known: { staffIds: string[] }): OppQuery {
  const one = (k: string) => {
    const v = raw[k];
    return ((Array.isArray(v) ? v[0] : v) ?? "").trim();
  };
  const stageP = one("stage");
  const typeP = one("type");
  const ownerP = one("owner");
  const sortP = one("sort") as OppSort;
  const sort: OppSort = sortP in OPP_SORTS ? sortP : "updated";
  const dirP = one("dir");
  const testP = one("test");
  const riskP = one("risk");
  const page = Math.max(1, Math.min(10_000, Math.floor(Number(one("page")) || 1)));
  return {
    stage: stageP === "open" || stageP in STAGES ? (stageP as OppQuery["stage"]) : "",
    type: typeP in PATHS ? (typeP as EngagementType) : "",
    source: one("source").slice(0, 120),
    owner: ownerP === "me" || ownerP === "none" || known.staffIds.includes(ownerP) ? ownerP : "",
    q: one("q").slice(0, 100),
    test: testP === "hide" || testP === "only" ? testP : "",
    risk: (["stale", "overdue", "no_contact", "no_next"] as const).includes(riskP as OppRisk) ? (riskP as OppRisk) : "",
    sort,
    dir: dirP === "asc" || dirP === "desc" ? dirP : OPP_SORTS[sort].dir,
    page,
  };
}

/** The query as search params, omitting defaults, for links and saved views. */
export function oppQueryString(q: Partial<OppQuery>, opts: { page?: boolean } = {}) {
  const u = new URLSearchParams();
  const sort = (q.sort ?? "updated") as OppSort;
  for (const k of OPP_QUERY_KEYS) {
    const v = q[k];
    if (v === undefined || v === "" || v === null) continue;
    if (k === "sort" && v === "updated") continue;
    if (k === "dir" && v === OPP_SORTS[sort].dir) continue;
    if (k === "page" && (v === 1 || opts.page === false)) continue;
    u.set(k, String(v));
  }
  return u.toString();
}

const likeOf = (q: string) => `%${q.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

function oppWhere(q: OppQuery, actorId: string, extra: string[] = []) {
  const where: string[] = [...extra];
  const params: Param[] = [];
  if (q.stage === "open") where.push("o.stage NOT IN ('won','lost')");
  else if (q.stage) (where.push("o.stage = ?"), params.push(q.stage));
  if (q.type) (where.push("o.engagement_type = ?"), params.push(q.type));
  if (q.source) (where.push("o.source = ?"), params.push(q.source));
  if (q.owner === "me") (where.push("o.owner_id = ?"), params.push(actorId));
  else if (q.owner === "none") where.push("o.owner_id IS NULL");
  else if (q.owner) (where.push("o.owner_id = ?"), params.push(q.owner));
  if (q.test === "hide") where.push("o.is_test = 0 AND c.is_test = 0");
  else if (q.test === "only") where.push("(o.is_test = 1 OR c.is_test = 1)");
  if (q.risk === "overdue") (where.push("o.next_action_due IS NOT NULL AND o.next_action_due < ? AND o.stage NOT IN ('won','lost')"), params.push(now()));
  else if (q.risk === "no_contact") where.push("o.contact_id IS NULL AND o.stage NOT IN ('won','lost')");
  else if (q.risk === "no_next") where.push("(o.next_action IS NULL OR o.next_action = '') AND o.stage NOT IN ('won','lost')");
  else if (q.risk === "stale") (where.push(`o.stage NOT IN ('won','lost') AND ${LAST_ACTIVITY_SQL} < ?`), params.push(new Date(Date.now() - STALE_DAYS * 864e5).toISOString()));
  if (q.q) {
    const like = likeOf(q.q);
    const cols = ["c.name", "ct.name", "ct.email", "o.title", "o.ref"];
    where.push(`(${cols.map((c) => `lower(${c}) LIKE ? ESCAPE '\\'`).join(" OR ")})`);
    params.push(...cols.map(() => like));
  }
  return { sql: where.length ? `WHERE ${where.join(" AND ")}` : "", params };
}

export type OppListRow = {
  id: string;
  ref: string;
  title: string;
  stage: Stage;
  engagement_type: EngagementType;
  source: string;
  owner_id: string | null;
  contact_id: string | null;
  next_action: string | null;
  next_action_due: string | null;
  value_low: number | string | null;
  value_high: number | string | null;
  value_basis: string | null;
  updated_at: string;
  created_at: string;
  stage_changed_at: string;
  is_test: number | string;
  company_id: string;
  company: string;
  co_test: number | string;
  website: string | null;
  contact: string | null;
  contact_email: string | null;
  owner: string | null;
};

const FROM = `FROM opportunities o
       JOIN companies c ON c.id = o.company_id
       LEFT JOIN contacts ct ON ct.id = o.contact_id
       LEFT JOIN users u ON u.id = o.owner_id`;

/**
 * One page of opportunities. Two cheap queries (count, page of ids with
 * the columns the list shows); per-row derived data comes from
 * `enrichOpportunities` for that page only, so cost stays flat as the table grows.
 */
export async function listOpportunities(db: Db, actor: Actor, q: OppQuery, opts: { pageSize?: number; excludeLost?: boolean; limit?: number } = {}) {
  assertStaff(actor, "crm.read");
  const { sql, params } = oppWhere(q, actor.id, opts.excludeLost ? ["o.stage <> 'lost'"] : []);
  const size = Math.max(1, Math.min(opts.limit ?? opts.pageSize ?? PAGE_SIZE, 1000));
  const offset = opts.limit ? 0 : (q.page - 1) * size;
  const sort = OPP_SORTS[q.sort];
  const [rows, total] = await Promise.all([
    db.all<OppListRow>(
      `SELECT o.id, o.ref, o.title, o.stage, o.engagement_type, o.source, o.owner_id, o.contact_id, o.next_action, o.next_action_due, o.value_low, o.value_high, o.value_basis,
              o.updated_at, o.created_at, o.stage_changed_at, o.is_test, c.id AS company_id, c.name AS company, c.is_test AS co_test, c.website,
              ct.name AS contact, ct.email AS contact_email, u.name AS owner
       ${FROM}
       ${sql}
       ORDER BY ${sort.sql} ${q.dir === "asc" ? "ASC" : "DESC"}, o.created_at DESC, o.id
       LIMIT ${size} OFFSET ${offset}`,
      params,
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n ${FROM} ${sql}`, params),
  ]);
  return { rows, total: Number(total?.n ?? 0), pageSize: size, page: q.page, pages: Math.max(1, Math.ceil(Number(total?.n ?? 0) / size)) };
}

/** Distinct sources, for the filter. */
export async function opportunitySources(db: Db) {
  return (await db.all<{ source: string }>("SELECT DISTINCT source FROM opportunities ORDER BY source LIMIT 200")).map((r) => r.source);
}

export type Risk = { code: OppRisk | "test"; label: string };
export type QualificationSummary = { version: number; fit: string | null; readiness: string | null; edited: boolean; counts: Record<"provided" | "verified" | "inferred" | "unknown", number> };
export type Enriched = {
  facts: OppFacts;
  lastActivity: { at: string; kind: string; summary: string; actor: string } | null;
  idleDays: number;
  qualification: QualificationSummary | null;
  next: Stage | null;
  gate: StageGate | null;
  risks: Risk[];
};

const days = (iso: string) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 864e5));

/** Facts, last meaningful activity, latest qualification, next-stage gate and risks for a set of rows. */
export async function enrichOpportunities(db: Db, rows: OppListRow[]): Promise<Map<string, Enriched>> {
  const out = new Map<string, Enriched>();
  for (let i = 0; i < rows.length; i += 200) {
    const chunk = rows.slice(i, i + 200);
    const ids = chunk.map((r) => r.id);
    const ph = ids.map(() => "?").join(",");
    const [facts, acts, quals] = await Promise.all([
      db.all<Record<string, number | string> & { id: string }>(
        `SELECT o.id,
          (SELECT COUNT(*) FROM qualifications q WHERE q.opportunity_id = o.id) AS qualified,
          (SELECT COUNT(*) FROM activities a WHERE a.opportunity_id = o.id AND a.kind = 'discovery.notes') AS notes,
          (SELECT COUNT(*) FROM audits x WHERE x.opportunity_id = o.id AND x.status = 'completed') AS audit,
          (SELECT COUNT(*) FROM blueprints b WHERE b.opportunity_id = o.id) AS blueprint,
          (SELECT COUNT(*) FROM proposals p WHERE p.opportunity_id = o.id AND p.approved_version IS NOT NULL) AS p_approved,
          (SELECT COUNT(*) FROM proposals p WHERE p.opportunity_id = o.id AND p.shared_at IS NOT NULL) AS p_shared,
          (SELECT COUNT(*) FROM proposals p WHERE p.opportunity_id = o.id AND p.status = 'accepted') AS p_accepted,
          (SELECT COUNT(*) FROM agreements g WHERE g.opportunity_id = o.id AND g.status <> 'void') AS a_prepared,
          (SELECT COUNT(*) FROM agreements g WHERE g.opportunity_id = o.id AND g.status = 'executed') AS a_executed
         FROM opportunities o WHERE o.id IN (${ph})`,
        ids,
      ),
      db.all<{ opportunity_id: string; at: string; kind: string; summary: string; actor_label: string }>(
        `SELECT a.opportunity_id, a.at, a.kind, a.summary, a.actor_label FROM activities a
         WHERE a.opportunity_id IN (${ph}) AND a.kind NOT IN (${NOISE_SQL})
           AND a.at = (SELECT MAX(a2.at) FROM activities a2 WHERE a2.opportunity_id = a.opportunity_id AND a2.kind NOT IN (${NOISE_SQL}))`,
        ids,
      ),
      db.all<{ opportunity_id: string; version: number | string; method: string; result: string }>(
        `SELECT q.opportunity_id, q.version, q.method, q.result FROM qualifications q
         WHERE q.opportunity_id IN (${ph}) AND q.version = (SELECT MAX(q2.version) FROM qualifications q2 WHERE q2.opportunity_id = q.opportunity_id)`,
        ids,
      ),
    ]);
    const factBy = new Map(facts.map((f) => [f.id, f]));
    const actBy = new Map<string, (typeof acts)[number]>();
    for (const a of acts) if (!actBy.has(a.opportunity_id)) actBy.set(a.opportunity_id, a);
    const qualBy = new Map(quals.map((q) => [q.opportunity_id, q]));
    for (const r of chunk) {
      const f = factBy.get(r.id);
      const n = (k: string) => Number(f?.[k] ?? 0) > 0;
      const of: OppFacts = {
        hasContact: Boolean(r.contact_id),
        hasWebsite: Boolean(r.website),
        hasOwner: Boolean(r.owner_id),
        qualified: n("qualified"),
        hasDiscoveryNotes: n("notes"),
        auditCompleted: n("audit"),
        hasBlueprint: n("blueprint"),
        proposalApproved: n("p_approved"),
        proposalShared: n("p_shared"),
        proposalAccepted: n("p_accepted"),
        agreementPrepared: n("a_prepared"),
        agreementExecuted: n("a_executed"),
      };
      const a = actBy.get(r.id);
      const qr = qualBy.get(r.id);
      let qualification: QualificationSummary | null = null;
      if (qr) {
        const res = json<{ fit?: { level?: string }; readiness?: { level?: string }; facts?: { provenance?: string }[] } | null>(qr.result, null);
        const counts = { provided: 0, verified: 0, inferred: 0, unknown: 0 };
        for (const fact of res?.facts ?? []) if (fact.provenance && fact.provenance in counts) counts[fact.provenance as keyof typeof counts]++;
        qualification = { version: Number(qr.version), fit: res?.fit?.level ?? null, readiness: res?.readiness?.level ?? null, edited: qr.method !== "rules-v1", counts };
      }
      const open = r.stage !== "won" && r.stage !== "lost";
      const next = open ? nextStage(r.engagement_type, r.stage) : null;
      const lastAt = a?.at ?? r.created_at;
      const idle = days(lastAt);
      const risks: Risk[] = [];
      if (open && idle > STALE_DAYS) risks.push({ code: "stale", label: `No meaningful activity for ${idle} days` });
      if (open && r.next_action_due && Date.parse(r.next_action_due) < Date.now()) risks.push({ code: "overdue", label: "Next action overdue" });
      if (open && !r.next_action) risks.push({ code: "no_next", label: "No next action set" });
      if (open && !r.contact_id) risks.push({ code: "no_contact", label: "No contact on record" });
      if (Number(r.is_test) === 1 || Number(r.co_test) === 1) risks.push({ code: "test", label: "Test record" });
      out.set(r.id, {
        facts: of,
        lastActivity: a ? { at: a.at, kind: a.kind, summary: a.summary, actor: a.actor_label } : null,
        idleDays: idle,
        qualification,
        next,
        gate: next ? stageGate(r.engagement_type, next, of) : null,
        risks,
      });
    }
  }
  return out;
}

/** The value an operator recorded, with its basis. Never computed or inferred. */
export function potentialOf(r: Pick<OppListRow, "value_low" | "value_high" | "value_basis">) {
  const lo = r.value_low == null ? null : Number(r.value_low);
  const hi = r.value_high == null ? null : Number(r.value_high);
  if (lo == null && hi == null) return null;
  return { low: lo, high: hi, basis: r.value_basis };
}

/* ---- Company and contact detail ---------------------------------------------------- */

/** A company's commercial history: opportunities, proposals, agreements, projects, invoices, contacts, activity. */
export async function companyDetail(db: Db, actor: Actor, companyId: string) {
  assertStaff(actor, "crm.read");
  const company = await db.get<CompanyRow>("SELECT * FROM companies WHERE id = ?", [companyId]);
  if (!company) return null;
  const [contacts, opportunities, proposals, agreements, projects, invoices, activity, comms] = await Promise.all([
    db.all<ContactRow & { opps: number | string }>("SELECT ct.*, (SELECT COUNT(*) FROM opportunities o WHERE o.contact_id = ct.id) AS opps FROM contacts ct WHERE ct.company_id = ? ORDER BY ct.name", [companyId]),
    db.all<{ id: string; ref: string; title: string; stage: Stage; engagement_type: EngagementType; updated_at: string; created_at: string; owner: string | null; contact: string | null; value_low: number | string | null; value_high: number | string | null; value_basis: string | null; is_test: number | string; lost_reason: string | null }>(
      "SELECT o.id, o.ref, o.title, o.stage, o.engagement_type, o.updated_at, o.created_at, o.value_low, o.value_high, o.value_basis, o.is_test, o.lost_reason, u.name AS owner, ct.name AS contact FROM opportunities o LEFT JOIN users u ON u.id = o.owner_id LEFT JOIN contacts ct ON ct.id = o.contact_id WHERE o.company_id = ? ORDER BY o.created_at DESC",
      [companyId],
    ),
    db.all<{ id: string; ref: string; title: string; status: string; current_version: number; approved_version: number | null; accepted_at: string | null; updated_at: string; is_test: number | string; content: string | null }>(
      "SELECT p.id, p.ref, p.title, p.status, p.current_version, p.approved_version, p.accepted_at, p.updated_at, p.is_test, v.content FROM proposals p LEFT JOIN proposal_versions v ON v.proposal_id = p.id AND v.version = COALESCE(p.shared_version, p.approved_version) WHERE p.company_id = ? ORDER BY p.created_at DESC",
      [companyId],
    ),
    db.all<{ id: string; ref: string; title: string; kind: string; status: string; executed_at: string | null; is_test: number | string }>("SELECT id, ref, title, kind, status, executed_at, is_test FROM agreements WHERE company_id = ? ORDER BY created_at DESC", [companyId]),
    db.all<{ id: string; ref: string; name: string; status: string; health: string; started_at: string | null }>("SELECT id, ref, name, status, health, started_at FROM projects WHERE company_id = ? ORDER BY created_at DESC", [companyId]),
    db.all<{ status: string; currency: string; n: number | string; total: number | string | null }>("SELECT status, currency, COUNT(*) AS n, SUM(amount_cents) AS total FROM invoices WHERE company_id = ? GROUP BY status, currency", [companyId]),
    db.all<{ id: string; at: string; actor_kind: string; actor_label: string; kind: string; summary: string }>("SELECT id, at, actor_kind, actor_label, kind, summary FROM activities WHERE company_id = ? ORDER BY at DESC LIMIT 60", [companyId]),
    db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM communications WHERE company_id = ?", [companyId]),
  ]);
  return {
    company,
    contacts,
    opportunities,
    proposals: proposals.map(({ content, ...p }) => ({ ...p, priced: content ? json<{ investment?: { currency?: string; lines?: { amountCents: number | null; cadence: string }[] } } | null>(content, null) : null })),
    agreements,
    projects,
    invoices,
    activity,
    communications: Number(comms?.n ?? 0),
  };
}

/** A person and every commercial record they are connected to. */
export async function contactDetail(db: Db, actor: Actor, contactId: string) {
  assertStaff(actor, "crm.read");
  const contact = await db.get<ContactRow>("SELECT * FROM contacts WHERE id = ?", [contactId]);
  if (!contact) return null;
  const [company, opportunities, inquiries, comms, portal] = await Promise.all([
    contact.company_id ? db.get<CompanyRow>("SELECT * FROM companies WHERE id = ?", [contact.company_id]) : Promise.resolve(undefined),
    db.all<{ id: string; ref: string; title: string; stage: Stage; engagement_type: EngagementType; updated_at: string; owner: string | null; value_low: number | string | null; value_high: number | string | null; value_basis: string | null; is_test: number | string }>(
      "SELECT o.id, o.ref, o.title, o.stage, o.engagement_type, o.updated_at, o.value_low, o.value_high, o.value_basis, o.is_test, u.name AS owner FROM opportunities o LEFT JOIN users u ON u.id = o.owner_id WHERE o.contact_id = ? ORDER BY o.created_at DESC",
      [contactId],
    ),
    db.all<{ id: string; received_at: string; status: string; opportunity_id: string | null; is_test: number | string }>("SELECT id, received_at, status, opportunity_id, is_test FROM inquiries WHERE email = ? ORDER BY received_at DESC LIMIT 50", [contact.email]),
    db.all<CommunicationRow>("SELECT id, channel, purpose, to_address, subject, status, provider, error, decision, created_at, sent_at, delivery_state, delivery_at, is_test FROM communications WHERE lower(to_address) = ? ORDER BY created_at DESC LIMIT 50", [contact.email.toLowerCase()]),
    db.get<{ id: string; status: string; last_login_at: string | null }>("SELECT id, status, last_login_at FROM users WHERE email = ? AND kind = 'client'", [contact.email]),
  ]);
  const oppIds = opportunities.map((o) => o.id);
  const ph = oppIds.map(() => "?").join(",");
  const [proposals, agreements, activity] = oppIds.length
    ? await Promise.all([
        db.all<{ id: string; ref: string; title: string; status: string; current_version: number; approved_version: number | null; updated_at: string; opportunity_id: string }>(`SELECT id, ref, title, status, current_version, approved_version, updated_at, opportunity_id FROM proposals WHERE opportunity_id IN (${ph}) ORDER BY created_at DESC`, oppIds),
        db.all<{ id: string; ref: string; title: string; kind: string; status: string; executed_at: string | null }>(`SELECT id, ref, title, kind, status, executed_at FROM agreements WHERE opportunity_id IN (${ph}) ORDER BY created_at DESC`, oppIds),
        db.all<{ id: string; at: string; actor_kind: string; actor_label: string; kind: string; summary: string }>(`SELECT id, at, actor_kind, actor_label, kind, summary FROM activities WHERE opportunity_id IN (${ph}) OR (entity_kind = 'contact' AND entity_id = ?) ORDER BY at DESC LIMIT 60`, [...oppIds, contactId]),
      ])
    : [[], [], await db.all<{ id: string; at: string; actor_kind: string; actor_label: string; kind: string; summary: string }>("SELECT id, at, actor_kind, actor_label, kind, summary FROM activities WHERE entity_kind = 'contact' AND entity_id = ? ORDER BY at DESC LIMIT 60", [contactId])];
  return { contact, company, opportunities, inquiries, communications: comms, portal, proposals, agreements, activity };
}

/* ---- Researched prospects (outbound, founder-reviewed) -------------------- */

export type ProspectInput = {
  company: string;
  website?: string | null;
  contactName?: string | null;
  contactEmail?: string | null;
  contactRole?: string | null;
  engagementType: EngagementType;
  source: "research" | "referral" | "direct";
  summary: string;
  /** Publicly observable facts only, each with where it was seen. */
  evidence?: string | null;
  /** Personal outreach draft, for review. Nothing is sent from here. */
  outreachDraft?: string | null;
  isTest?: boolean;
};

/**
 * Record a researched or referred prospect as an opportunity. Same tables and
 * lifecycle as website inquiries; no message is sent and nothing is
 * automated. Evidence and the outreach draft are kept as notes on the timeline.
 */
export async function createProspect(db: Db, actor: Actor, p: ProspectInput): Promise<{ opportunityId: string; ref: string; existing: boolean }> {
  assertStaff(actor, "crm.write");
  const company = p.company.trim().slice(0, 160);
  if (!company) throw new Error("Company name is required.");
  const summary = p.summary.trim().slice(0, 600);
  if (!summary) throw new Error("Say why this business is worth a conversation.");
  const email = p.contactEmail?.trim().toLowerCase() || null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("That contact email isn't valid.");
  let website = p.website?.trim() || null;
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  if (website) {
    try {
      new URL(website);
    } catch {
      throw new Error("That website address isn't valid.");
    }
  }
  if (!PATHS[p.engagementType]) throw new Error("Choose an engagement type.");
  const isTest = Boolean(p.isTest) || (email ? isReservedEmail(email) : false) || forcesTestData();
  const t = now();
  return db.tx(async (tx) => {
    const domain = domainOf(website, email);
    let co = domain ? await tx.get<{ id: string; is_test: number }>("SELECT id, is_test FROM companies WHERE domain = ? AND origin = 'crm'", [domain]) : undefined;
    if (!co) co = await tx.get<{ id: string; is_test: number }>("SELECT id, is_test FROM companies WHERE lower(name) = ? AND origin = 'crm'", [company.toLowerCase()]);
    let companyId = co?.id;
    if (companyId) {
      const open = await tx.get<{ id: string; ref: string }>("SELECT id, ref FROM opportunities WHERE company_id = ? AND stage NOT IN ('won','lost') ORDER BY created_at DESC", [companyId]);
      if (open) return { opportunityId: open.id, ref: open.ref, existing: true };
    } else {
      companyId = id("co");
      await tx.run("INSERT INTO companies (id, name, website, domain, status, is_test, created_at, updated_at) VALUES (?,?,?,?, 'prospect', ?, ?, ?)", [companyId, company, website, domain, isTest ? 1 : 0, t, t]);
    }
    let contactId: string | null = null;
    if (p.contactName?.trim() && email) {
      const ex = await tx.get<{ id: string }>("SELECT id FROM contacts WHERE email = ?", [email]);
      contactId = ex?.id ?? id("ct");
      if (!ex) await tx.run("INSERT INTO contacts (id, company_id, name, email, role_title, created_at, updated_at) VALUES (?,?,?,?,?,?,?)", [contactId, companyId, p.contactName.trim().slice(0, 120), email, p.contactRole?.trim().slice(0, 120) || null, t, t]);
    }
    const oppId = id("opp");
    const ref = await nextRef(tx, "opportunity", "OPP");
    await tx.run(
      "INSERT INTO opportunities (id, ref, company_id, contact_id, title, stage, engagement_type, owner_id, source, source_detail, problem, next_action, is_test, created_at, updated_at, stage_changed_at) VALUES (?,?,?,?,?, 'new', ?,?,?,?,?,?,?,?,?,?)",
      [oppId, ref, companyId, contactId, `${company} — ${summary.slice(0, 80)}`, p.engagementType, actor.id, p.source, JSON.stringify({ via: "workspace", by: actor.name }), summary, "Review the evidence and the outreach draft", isTest || Number(co?.is_test) === 1 ? 1 : 0, t, t, t],
    );
    await record(tx, actor, { kind: "opportunity.created", summary: `${ref} recorded by ${actor.name} (${p.source}). No message has been sent.`, opportunityId: oppId, companyId });
    if (p.evidence?.trim()) await record(tx, actor, { kind: "note", summary: `Public evidence: ${p.evidence.trim().slice(0, 400)}`, detail: { body: p.evidence.trim().slice(0, 8000) }, opportunityId: oppId, companyId });
    if (p.outreachDraft?.trim()) await record(tx, actor, { kind: "note", summary: `Outreach draft (for review, not sent): ${p.outreachDraft.trim().slice(0, 300)}`, detail: { body: p.outreachDraft.trim().slice(0, 8000) }, opportunityId: oppId, companyId });
    return { opportunityId: oppId, ref, existing: false };
  });
}

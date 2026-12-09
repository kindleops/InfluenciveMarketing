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
import { checkStage, engagementFor, PATHS, STAGES } from "./lifecycle";
import { classify } from "./classification";
import { forcesTestData } from "./config";

/* ---- Guards -------------------------------------------------------------- */

export function assertStaff(actor: Actor, cap: StaffCapability): asserts actor is Extract<Actor, { kind: "staff" }> {
  if (actor.kind !== "staff" || !staffCan(actor.role, cap)) throw new Forbidden();
}

/* ---- Rows ------------------------------------------------------------------ */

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
    let company = domain ? await tx.get<CompanyRow>("SELECT * FROM companies WHERE domain = ?", [domain]) : undefined;
    if (!company) company = await tx.get<CompanyRow>("SELECT * FROM companies WHERE lower(name) = ?", [input.company.trim().toLowerCase()]);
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
  const { unmet } = checkStage(target, await oppFacts(db, oppId));
  if (unmet.length && (target === "won" || !opts.reason?.trim())) {
    throw new Error(`Not ready for ${STAGES[target].name}: ${unmet.join("; ")}.${target === "won" ? "" : " Add a reason to move anyway."}`);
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
  patch: Partial<Pick<OpportunityRow, "title" | "engagement_type" | "owner_id" | "next_action" | "next_action_due" | "value_low" | "value_high" | "value_basis">>,
) {
  assertStaff(actor, "crm.write");
  const o = await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [oppId]);
  if (!o) throw new Error("Opportunity not found.");
  const OPP_FIELDS = ["title", "engagement_type", "owner_id", "next_action", "next_action_due", "value_low", "value_high", "value_basis"] as const;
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
  return {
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

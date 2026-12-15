import type { Db } from "./db";
import { id, json, nextRef, now } from "./db";
import type { Actor } from "./auth/users";
import { SYSTEM, createUser, findUserByEmail, setPassword } from "./auth/users";
import { clientCan, Forbidden } from "./auth/roles";
import { passwordProblem, sha256, token } from "./auth/password";
import { record } from "./activity";
import { emit } from "./events";
import { assertStaff } from "./crm";
import type { InquiryInput, OpportunityRow } from "./crm";
import type { EngagementType } from "./lifecycle";
import { TEMPLATES } from "./lifecycle";
import { decide } from "./policy";
import { createAssignment } from "./workforce";
import { notifyStaff } from "./comms";
import { sendTemplate } from "./email";
import { labelOf, stackOptions } from "../content/intake";
import { classify } from "./classification";

/**
 * Onboarding and delivery.
 *
 * agreement.executed → startEngagement():
 *   1. verify the agreement is executed and the proposal (if any) accepted
 *   2. the company becomes a client (same record — never a copy)
 *   3. one project per agreement (unique), from the engagement's template
 *   4. milestones from the template's phases; the first is active
 *   5. onboarding items, pre-filled from what the client already told us
 *   6. an invitation for the contact (token; emailed only if a provider is
 *      configured and allowed, otherwise the link is shown to the operator)
 *   7. a workforce assignment for the kickoff brief
 * Every step is idempotent; running it twice changes nothing.
 */

type ProjectRow = { id: string; ref: string; company_id: string; opportunity_id: string | null; agreement_id: string | null; name: string; template: EngagementType; status: string; health: string };

export async function startEngagement(db: Db, agreementId: string): Promise<string> {
  const a = await db.get<{ id: string; status: string; opportunity_id: string; company_id: string; proposal_id: string | null; ref: string }>("SELECT * FROM agreements WHERE id = ?", [agreementId]);
  if (!a) throw new Error("Agreement not found.");
  if (a.status !== "executed") throw new Error(`Agreement ${a.ref} is not executed; onboarding refused.`);
  if (a.proposal_id) {
    const p = await db.get<{ status: string }>("SELECT status FROM proposals WHERE id = ?", [a.proposal_id]);
    if (p?.status !== "accepted") throw new Error("The linked proposal is not accepted; onboarding refused.");
  }
  const opp = (await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [a.opportunity_id]))!;
  const company = (await db.get<{ name: string; is_test: number }>("SELECT name, is_test FROM companies WHERE id = ?", [a.company_id]))!;
  const contact = opp.contact_id ? await db.get<{ name: string; email: string }>("SELECT name, email FROM contacts WHERE id = ?", [opp.contact_id]) : undefined;

  let created = false;
  const existing = await db.get<{ id: string; ref: string }>("SELECT id, ref FROM projects WHERE agreement_id = ?", [agreementId]);
  if (!existing) {
    const d = await decide(db, "project.create", null);
    if (!d.allowed) throw new Error(d.reason);
    created = await createProjectFromAgreement(db, a, opp, company, contact);
  }
  const project = await db.get<{ id: string; ref: string }>("SELECT id, ref FROM projects WHERE agreement_id = ?", [agreementId]);
  if (!project) throw new Error("The project could not be created.");

  // Every step below is idempotent and runs on every attempt, so a crash
  // after the project insert never leaves the kickoff or invitation undone.
  await createAssignment(db, SYSTEM, { key: `kickoff:${project.id}`, capability: "client_success", title: `Prepare the kickoff brief for ${company.name}`, brief: `Summarize the accepted proposal, onboarding gaps and first-phase plan for ${company.name}.`, companyId: a.company_id, opportunityId: opp.id, projectId: project.id });
  if (created) await notifyStaff(db, ["founder", "executive", "operator"], { kind: "project.created", title: `Onboarding started: ${company.name}`, href: `/workspace/projects/${project.id}` });
  if (contact) await ensureInvitation(db, { companyId: a.company_id, companyName: company.name, projectId: project.id, email: contact.email, name: contact.name, isTest: Boolean(Number(company.is_test)) });
  return created ? `project ${project.ref} created` : `project ${project.ref} already exists; follow-up steps checked`;
}

async function createProjectFromAgreement(
  db: Db,
  a: { id: string; company_id: string },
  opp: OpportunityRow,
  company: { name: string },
  contact: { name: string; email: string } | undefined,
): Promise<boolean> {
  const inquiry = json<InquiryInput | null>((await db.get<{ payload: string }>("SELECT payload FROM inquiries WHERE opportunity_id = ? AND status <> 'duplicate' ORDER BY received_at", [opp.id]))?.payload, null);
  const blueprint = json<{ components?: string[]; objectiveNote?: string } | null>((await db.get<{ data: string }>("SELECT data FROM blueprints WHERE opportunity_id = ? ORDER BY created_at DESC", [opp.id]))?.data, null);
  const tpl = TEMPLATES[opp.engagement_type];
  const projectId = id("prj");
  const t = now();
  let created = false;
  await db.tx(async (tx) => {
    await tx.run("UPDATE companies SET status = 'client', updated_at = ? WHERE id = ?", [t, a.company_id]);
    const ref = await nextRef(tx, "project", "PRJ");
    const ins = await tx.run(
      "INSERT INTO projects (id, ref, company_id, opportunity_id, agreement_id, name, template, status, health, lead_id, started_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?, 'onboarding', 'on_track', ?, ?, ?, ?) ON CONFLICT (agreement_id) DO NOTHING",
      [projectId, ref, a.company_id, opp.id, a.id, `${tpl.label} — ${company.name}`, opp.engagement_type, opp.owner_id, t, t, t],
    );
    if (!ins.changes) return;
    created = true;
    await classify(tx, "projects", projectId, { companyId: a.company_id, agreementId: a.id });
    for (const [i, phase] of tpl.phases.entries()) {
      await tx.run("INSERT INTO milestones (id, project_id, name, position, status) VALUES (?,?,?,?,?)", [id("mls"), projectId, phase, i, i === 0 ? "active" : "pending"]);
    }
    const prefill: Record<string, string | undefined> = {
      engagement: `${tpl.label}. Scope from the accepted proposal; start on kickoff.`,
      processes: inquiry ? [inquiry.building, inquiry.details.challenges].filter(Boolean).join("\n\n") : undefined,
      requirements: inquiry ? [inquiry.building, inquiry.details.outcomes].filter(Boolean).join("\n\n") : undefined,
      systems: inquiry?.details.stack.length ? inquiry.details.stack.map((x) => labelOf(stackOptions, x)).join(", ") : undefined,
      goals: inquiry?.details.outcomes || undefined,
      stakeholders: contact ? `${contact.name} (${contact.email})` : undefined,
    };
    if (blueprint?.components?.length && prefill.processes) prefill.processes += `\n\nBlueprint components: ${blueprint.components.join("; ")}`;
    for (const [i, item] of tpl.onboarding.entries()) {
      const value = prefill[item.key];
      await tx.run("INSERT INTO onboarding_items (id, company_id, project_id, key, label, detail, owner, status, value, prefilled, position) VALUES (?,?,?,?,?,?,?, 'todo', ?, ?, ?)", [
        id("onb"),
        a.company_id,
        projectId,
        item.key,
        item.label,
        item.detail,
        item.owner,
        value ? JSON.stringify({ text: value }) : null,
        value ? 1 : 0,
        i,
      ]);
    }
    const thread = id("thr");
    await tx.run("INSERT INTO threads (id, company_id, project_id, subject, status, created_at, updated_at) VALUES (?,?,?,?, 'open', ?, ?)", [thread, a.company_id, projectId, "Welcome and kickoff", t, t]);
    await tx.run("INSERT INTO messages (id, thread_id, author_id, author_side, body, created_at) VALUES (?,?,NULL,'system',?,?)", [id("msg"), thread, `Welcome to ${tpl.label.toLowerCase()} with us. Your onboarding checklist is ready; we've filled in what you already told us, so please correct rather than re-type.`, t]);
    await record(tx, SYSTEM, { kind: "project.created", summary: `Project ${ref} created from ${tpl.label.toLowerCase()} template with ${tpl.phases.length} milestones and ${tpl.onboarding.length} onboarding items.`, companyId: a.company_id, opportunityId: opp.id, projectId, entity: { kind: "project", id: projectId }, visibility: "client" });
    await emit(tx, { type: "project.created", key: projectId, payload: { projectId }, correlationId: opp.id });
  });
  return created;
}

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

/**
 * The automatic invitation for the engagement contact, exactly once:
 *   - nothing to do when they already joined, or an open invitation was
 *     already sent (a communication row exists for it, whatever its status);
 *   - an open invitation with no communication row means a crash between the
 *     insert and the send: its raw token is gone, so it is revoked and a
 *     fresh one is issued and sent;
 *   - an address that belongs to a customer or studio account can't join the
 *     portal: no invitation, and the studio is told once (activity and
 *     notification), as inviteClientUser tells the operator.
 * Exported for tests.
 */
export async function ensureInvitation(db: Db, i: { companyId: string; companyName: string; projectId: string; email: string; name: string; isTest: boolean }) {
  const email = i.email.trim().toLowerCase();
  const joined = await db.get("SELECT 1 AS x FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.company_id = ? AND u.email = ?", [i.companyId, email]);
  if (joined) return;
  const holder = await findUserByEmail(db, email);
  if (holder && holder.kind !== "client") {
    const told = await db.get("SELECT 1 AS x FROM activities WHERE kind = 'invitation.skipped' AND project_id = ?", [i.projectId]);
    if (told) return;
    const why = holder.kind === "customer" ? CUSTOMER_ADDRESS : STUDIO_ADDRESS;
    await record(db, SYSTEM, { kind: "invitation.skipped", summary: `No portal invitation for ${email}: ${why}`, companyId: i.companyId, projectId: i.projectId });
    await notifyStaff(db, ["founder", "executive", "operator"], { kind: "invitation.skipped", title: `Portal invitation not sent: ${i.companyName}`, body: `${email}: ${why}`, href: `/workspace/projects/${i.projectId}` });
    return;
  }
  const open = await db.get<{ id: string; created_at: string }>(
    "SELECT id, created_at FROM invitations WHERE company_id = ? AND email = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ? ORDER BY created_at DESC LIMIT 1",
    [i.companyId, email, now()],
  );
  if (open) {
    const sent = await db.get("SELECT 1 AS x FROM communications WHERE company_id = ? AND to_address = ? AND (template = 'client_invitation' OR purpose = 'transactional') AND subject LIKE ? AND created_at >= ?", [i.companyId, email, "%invitation%", open.created_at]);
    if (sent) return;
    await db.run("UPDATE invitations SET revoked_at = ? WHERE id = ?", [now(), open.id]);
  }
  const raw = token();
  await db.run("INSERT INTO invitations (id, company_id, email, name, role, created_by, created_at, expires_at, token_hash) VALUES (?,?,?,?, 'owner', NULL, ?, ?, ?)", [sha256(raw), i.companyId, email, i.name, now(), new Date(Date.now() + 14 * 864e5).toISOString(), sha256(raw)]);
  const r = await sendTemplate(db, SYSTEM, { template: "client_invitation", data: { name: i.name, companyName: i.companyName, url: `${siteUrl()}/portal/invite/${raw}`, expiresDays: 14 }, to: email, companyId: i.companyId, projectId: i.projectId, isTest: i.isTest });
  await record(db, SYSTEM, { kind: "invitation.created", summary: `Portal invitation for ${email}: email ${r.status} (${r.reason}).`, companyId: i.companyId, projectId: i.projectId, detail: { status: r.status } });
}

/**
 * Operators invite a client user. The link is returned once (to show the
 * operator) and emailed with the client_invitation template under the
 * communications policy (never for test companies; only through a
 * configured provider).
 */
export async function inviteClientUser(db: Db, actor: Actor, companyId: string, email: string, name: string, role: "owner" | "admin" | "member" | "viewer") {
  assertStaff(actor, "client.invite");
  const c = await db.get<{ status: string; name: string; is_test: number | string }>("SELECT status, name, is_test FROM companies WHERE id = ?", [companyId]);
  if (c?.status !== "client") throw new Error("Only client organizations can have portal users.");
  const address = email.trim().toLowerCase();
  // Tell the operator now, not the invitee later: these addresses can't accept a portal invitation.
  const existing = await findUserByEmail(db, address);
  if (existing?.kind === "customer") throw new Error(CUSTOMER_ADDRESS);
  if (existing?.kind === "staff") throw new Error(STUDIO_ADDRESS);
  const raw = token();
  await db.run("INSERT INTO invitations (id, company_id, email, name, role, created_by, created_at, expires_at, token_hash) VALUES (?,?,?,?,?,?,?,?,?)", [sha256(raw), companyId, address, name.trim(), role, actor.id, now(), new Date(Date.now() + 14 * 864e5).toISOString(), sha256(raw)]);
  const r = await sendTemplate(db, actor, { template: "client_invitation", data: { name: name.trim() || address, companyName: c.name, url: `${siteUrl()}/portal/invite/${raw}`, expiresDays: 14 }, to: address, companyId, isTest: Number(c.is_test) > 0 });
  await record(db, actor, { kind: "invitation.created", summary: `Invitation issued to ${address} (${role}). Link shown to the operator; email ${r.status} (${r.reason}).`, companyId, detail: { status: r.status } });
  return { raw, email: { status: r.status, reason: r.reason } };
}

/** Kept for existing callers: the raw link only. */
export async function issueInvitation(db: Db, actor: Actor, companyId: string, email: string, name: string, role: "owner" | "admin" | "member" | "viewer") {
  return (await inviteClientUser(db, actor, companyId, email, name, role)).raw;
}

export async function invitationByToken(db: Db, raw: string) {
  if (!raw || raw.length > 64) return null;
  const inv = await db.get<{ id: string; company_id: string; email: string; name: string | null; role: "owner" | "admin" | "member" | "viewer"; expires_at: string; accepted_at: string | null; revoked_at: string | null }>("SELECT * FROM invitations WHERE id = ?", [sha256(raw)]);
  if (!inv || inv.accepted_at || inv.revoked_at || Date.parse(inv.expires_at) < Date.now()) return null;
  const company = await db.get<{ name: string }>("SELECT name FROM companies WHERE id = ?", [inv.company_id]);
  return { ...inv, companyName: company?.name ?? "" };
}

const CUSTOMER_ADDRESS = "This address belongs to a customer account (signed up on the site). A customer account and a client portal account are kept separate, so it can't be invited to the portal. Invite a different address.";
const STUDIO_ADDRESS = "This address belongs to a studio account and can't join a client portal.";

/** Accept an invitation: create (or reuse) the client user and the membership. */
export async function acceptInvitation(db: Db, raw: string, input: { name: string; password: string }) {
  const inv = await invitationByToken(db, raw);
  if (!inv) throw new Error("This invitation has expired or was already used.");
  const problem = passwordProblem(input.password);
  if (problem) throw new Error(problem);
  return db.tx(async (tx) => {
    let user = await findUserByEmail(tx, inv.email);
    if (user?.kind === "customer") throw new Error("This email already has a customer account on the site, which is kept separate from the client portal. Ask the person who invited you to use a different address.");
    if (user && user.kind !== "client") throw new Error(STUDIO_ADDRESS);
    let userId = user?.id;
    if (!userId) userId = await createUser(tx, { email: inv.email, name: input.name.trim() || inv.name || inv.email, kind: "client", password: input.password });
    else await setPassword(tx, userId, input.password);
    await tx.run("INSERT INTO memberships (user_id, company_id, role, created_at) VALUES (?,?,?,?) ON CONFLICT (user_id, company_id) DO NOTHING", [userId, inv.company_id, inv.role, now()]);
    await tx.run("UPDATE invitations SET accepted_at = ?, user_id = ? WHERE id = ?", [now(), userId, inv.id]);
    await record(tx, { kind: "client", id: userId, name: input.name.trim() || inv.email }, { kind: "invitation.accepted", summary: `${inv.email} joined the client portal as ${inv.role}.`, companyId: inv.company_id, visibility: "client" });
    user = await findUserByEmail(tx, inv.email);
    return user!.id;
  });
}

/** Active portal users of a company with one of these roles (capped: notifications, not a mailing list). */
async function clientRecipients(db: Db, companyId: string, roles: string[]) {
  return db.all<{ name: string; email: string }>(
    `SELECT u.name, u.email FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.company_id = ? AND u.kind = 'client' AND u.status = 'active' AND m.role IN (${roles.map(() => "?").join(",")}) ORDER BY m.created_at LIMIT 5`,
    [companyId, ...roles],
  );
}

/* ---- Client-scoped writes. Every one re-checks the actor's company. ---- */

type ClientActor = Extract<Actor, { kind: "client" }>;

async function projectOfClient(db: Db, actor: ClientActor, projectId: string) {
  const p = await db.get<ProjectRow>("SELECT * FROM projects WHERE id = ? AND company_id = ?", [projectId, actor.companyId]);
  if (!p) throw new Forbidden("That project isn't on your account.");
  return p;
}

export async function completeOnboardingItem(db: Db, actor: Actor, itemId: string, text: string) {
  const item = await db.get<{ id: string; project_id: string; company_id: string; owner: string; label: string; status: string }>("SELECT * FROM onboarding_items WHERE id = ?", [itemId]);
  if (!item) throw new Error("Item not found.");
  if (actor.kind === "client") {
    if (item.company_id !== actor.companyId) throw new Forbidden("That item isn't on your account.");
    if (!clientCan(actor.role, "onboarding")) throw new Forbidden();
    if (item.owner !== "client") throw new Forbidden("The studio completes this item.");
  } else assertStaff(actor, "project.write");
  await db.run("UPDATE onboarding_items SET status = 'done', value = ?, completed_at = ?, completed_by = ? WHERE id = ?", [JSON.stringify({ text: text.trim().slice(0, 4000) }), now(), actor.id, itemId]);
  await record(db, actor, { kind: "onboarding.item_done", summary: `Onboarding: ${item.label} — done.`, companyId: item.company_id, projectId: item.project_id, visibility: "client" });
  const open = await db.get<{ n: number }>("SELECT COUNT(*) AS n FROM onboarding_items WHERE project_id = ? AND status = 'todo'", [item.project_id]);
  if (Number(open?.n ?? 0) === 0) {
    const moved = await db.run("UPDATE projects SET status = 'active', updated_at = ? WHERE id = ? AND status = 'onboarding'", [now(), item.project_id]);
    await record(db, SYSTEM, { kind: "client.onboarded", summary: "Onboarding complete; the project is active.", companyId: item.company_id, projectId: item.project_id, visibility: "client" });
    await emit(db, { type: "client.onboarded", key: item.project_id, payload: { projectId: item.project_id } });
    if (moved.changes) {
      const p = await db.get<{ name: string }>("SELECT name FROM projects WHERE id = ?", [item.project_id]);
      const total = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM onboarding_items WHERE project_id = ? AND status <> 'not_needed'", [item.project_id]);
      for (const to of await clientRecipients(db, item.company_id, ["owner", "admin"]))
        await sendTemplate(db, SYSTEM, { template: "onboarding_progress", data: { name: to.name, projectName: p?.name ?? "Your project", done: Number(total?.n ?? 0), total: Number(total?.n ?? 0), url: `${siteUrl()}/portal` }, to: to.email, companyId: item.company_id, projectId: item.project_id });
    }
  }
}

export async function addDeliverable(db: Db, actor: Actor, projectId: string, d: { title: string; description?: string; milestoneId?: string | null; link?: string | null }) {
  assertStaff(actor, "project.write");
  const p = await db.get<ProjectRow>("SELECT * FROM projects WHERE id = ?", [projectId]);
  if (!p) throw new Error("Project not found.");
  if (d.link && !/^https:\/\//.test(d.link)) throw new Error("Links must be https.");
  const delId = id("dlv");
  await db.run("INSERT INTO deliverables (id, project_id, milestone_id, title, description, link, status, created_at, updated_at) VALUES (?,?,?,?,?,?, 'in_progress', ?, ?)", [delId, projectId, d.milestoneId ?? null, d.title.trim().slice(0, 200), d.description?.trim().slice(0, 4000) ?? null, d.link ?? null, now(), now()]);
  await record(db, actor, { kind: "deliverable.created", summary: `Deliverable: ${d.title.trim()}`, companyId: p.company_id, projectId, entity: { kind: "deliverable", id: delId } });
  return delId;
}

export async function submitDeliverable(db: Db, actor: Actor, deliverableId: string) {
  assertStaff(actor, "project.write");
  const d = await db.get<{ id: string; project_id: string; title: string; status: string; review_state: string | null }>("SELECT * FROM deliverables WHERE id = ?", [deliverableId]);
  if (!d || !["in_progress", "changes_requested", "planned"].includes(d.status)) throw new Error("This deliverable can't be submitted now.");
  // Internal review is optional; once asked for, it must finish before the client sees the work.
  if (d.review_state === "pending") throw new Error("This deliverable is awaiting internal review. Record the review before submitting it to the client.");
  if (d.review_state === "changes_requested") throw new Error("Internal review asked for changes. Request another review once they're made.");
  const p = (await db.get<ProjectRow>("SELECT * FROM projects WHERE id = ?", [d.project_id]))!;
  await db.tx(async (tx) => {
    await tx.run("UPDATE deliverables SET status = 'submitted', submitted_at = ?, submitted_by = ?, updated_at = ? WHERE id = ?", [now(), actor.id, now(), deliverableId]);
    await record(tx, actor, { kind: "deliverable.submitted", summary: `Submitted for your review: ${d.title}`, companyId: p.company_id, projectId: p.id, entity: { kind: "deliverable", id: deliverableId }, visibility: "client" });
    await emit(tx, { type: "deliverable.submitted", key: `${deliverableId}:${now()}`, payload: { deliverableId, projectId: p.id } });
  });
  for (const to of await clientRecipients(db, p.company_id, ["owner", "admin", "member"]))
    await sendTemplate(db, actor, { template: "approval_requested", data: { name: to.name, title: d.title, projectName: p.name, url: `${siteUrl()}/portal/approvals?id=${deliverableId}` }, to: to.email, companyId: p.company_id, projectId: p.id });
}

/** Client decision on a submitted deliverable. Needs the `approve` capability on that company. */
export async function decideDeliverable(db: Db, actor: Actor, deliverableId: string, decision: "approved" | "changes_requested", note?: string) {
  if (actor.kind !== "client") throw new Forbidden("Only the client approves deliverables.");
  if (!clientCan(actor.role, "approve")) throw new Forbidden("Your role can't approve.");
  const d = await db.get<{ id: string; project_id: string; title: string; status: string; milestone_id: string | null }>("SELECT * FROM deliverables WHERE id = ?", [deliverableId]);
  if (!d) throw new Error("Not found.");
  const p = await projectOfClient(db, actor, d.project_id);
  if (d.status !== "submitted") throw new Error("This deliverable isn't awaiting a decision.");
  if (decision === "changes_requested" && !note?.trim()) throw new Error("Say what should change.");
  await db.tx(async (tx) => {
    await tx.run("UPDATE deliverables SET status = ?, decided_at = ?, decided_by = ?, decision_note = ?, updated_at = ? WHERE id = ?", [decision, now(), actor.id, note?.trim().slice(0, 2000) ?? null, now(), deliverableId]);
    await record(tx, actor, { kind: decision === "approved" ? "approval.received" : "approval.changes_requested", summary: `${d.title}: ${decision === "approved" ? "approved" : `changes requested — ${note!.trim().slice(0, 200)}`} by ${actor.name}.`, companyId: p.company_id, projectId: p.id, entity: { kind: "deliverable", id: deliverableId }, visibility: "client" });
    if (decision === "approved") await emit(tx, { type: "approval.received", key: `${deliverableId}:${now()}`, payload: { deliverableId, projectId: p.id } });
    if (decision === "approved" && d.milestone_id) {
      const left = await tx.get<{ n: number }>("SELECT COUNT(*) AS n FROM deliverables WHERE milestone_id = ? AND status <> 'approved'", [d.milestone_id]);
      if (Number(left?.n ?? 0) === 0) {
        await tx.run("UPDATE milestones SET status = 'done', completed_at = ? WHERE id = ?", [now(), d.milestone_id]);
        const next = await tx.get<{ id: string; name: string }>("SELECT id, name FROM milestones WHERE project_id = ? AND status = 'pending' ORDER BY position", [p.id]);
        if (next) await tx.run("UPDATE milestones SET status = 'active' WHERE id = ?", [next.id]);
        const m = await tx.get<{ name: string }>("SELECT name FROM milestones WHERE id = ?", [d.milestone_id]);
        await record(tx, SYSTEM, { kind: "milestone.completed", summary: `Milestone complete: ${m?.name}${next ? `. Next: ${next.name}` : ""}.`, companyId: p.company_id, projectId: p.id, visibility: "client" });
        await emit(tx, { type: "milestone.completed", key: d.milestone_id, payload: { milestoneId: d.milestone_id, projectId: p.id } });
        if (!next) await tx.run("UPDATE projects SET status = 'delivered', updated_at = ? WHERE id = ?", [now(), p.id]);
      }
    }
  });
}

export async function setProjectHealth(db: Db, actor: Actor, projectId: string, health: "on_track" | "at_risk" | "blocked", reason: string) {
  assertStaff(actor, "project.write");
  if (!["on_track", "at_risk", "blocked"].includes(health)) throw new Error("Unknown health.");
  const p = await db.get<ProjectRow>("SELECT * FROM projects WHERE id = ?", [projectId]);
  if (!p) throw new Error("Project not found.");
  if (health !== "on_track" && !reason.trim()) throw new Error("Say why.");
  await db.run("UPDATE projects SET health = ?, updated_at = ? WHERE id = ?", [health, now(), projectId]);
  await record(db, actor, { kind: "project.health", summary: `Health: ${health.replace("_", " ")}${reason ? ` — ${reason.trim().slice(0, 300)}` : ""}`, companyId: p.company_id, projectId });
  if (health === "blocked") await emit(db, { type: "project.blocked", key: `${projectId}:${now()}`, payload: { projectId, reason } });
}

export async function setMilestoneStatus(db: Db, actor: Actor, milestoneId: string, status: "pending" | "active" | "done") {
  assertStaff(actor, "project.write");
  const m = await db.get<{ project_id: string; name: string }>("SELECT project_id, name FROM milestones WHERE id = ?", [milestoneId]);
  if (!m) throw new Error("Milestone not found.");
  const p = (await db.get<ProjectRow>("SELECT * FROM projects WHERE id = ?", [m.project_id]))!;
  await db.run("UPDATE milestones SET status = ?, completed_at = ? WHERE id = ?", [status, status === "done" ? now() : null, milestoneId]);
  await record(db, actor, { kind: "milestone.status", summary: `${m.name}: ${status}`, companyId: p.company_id, projectId: p.id, visibility: "client" });
}

/** Messages: the studio and the client, on the same thread, scoped to the company. */
export async function postMessage(db: Db, actor: Actor, threadId: string, body: string) {
  const th = await db.get<{ id: string; company_id: string; project_id: string | null; subject: string }>("SELECT * FROM threads WHERE id = ?", [threadId]);
  if (!th) throw new Error("Thread not found.");
  if (actor.kind === "client") {
    if (th.company_id !== actor.companyId) throw new Forbidden("That thread isn't on your account.");
    if (!clientCan(actor.role, "comment")) throw new Forbidden();
  } else assertStaff(actor, "project.write");
  const text = body.trim().slice(0, 8000);
  if (!text) throw new Error("Write a message first.");
  await db.run("INSERT INTO messages (id, thread_id, author_id, author_side, body, created_at) VALUES (?,?,?,?,?,?)", [id("msg"), threadId, actor.id, actor.kind === "client" ? "client" : "studio", text, now()]);
  await db.run("UPDATE threads SET updated_at = ?, status = 'open' WHERE id = ?", [now(), threadId]);
  if (actor.kind === "client") await notifyStaff(db, ["founder", "executive", "operator"], { kind: "message", title: `New message: ${th.subject}`, body: text.slice(0, 200), href: th.project_id ? `/workspace/projects/${th.project_id}` : undefined });
}

export async function startThread(db: Db, actor: Actor, companyId: string, subject: string, body: string, projectId?: string | null, ref?: { kind: string; id: string; label: string }) {
  // Only the studio and the client's own people start threads; nothing is written for anyone else.
  if (actor.kind !== "client" && actor.kind !== "staff") throw new Forbidden();
  if (actor.kind === "client" && companyId !== actor.companyId) throw new Forbidden();
  // Check the right to post before anything is written.
  if (actor.kind === "client" && !clientCan(actor.role, "comment")) throw new Forbidden();
  if (!body.trim()) throw new Error("Write a message first.");
  if (actor.kind === "staff") assertStaff(actor, "project.write");
  if (projectId) {
    const p = await db.get<{ company_id: string }>("SELECT company_id FROM projects WHERE id = ?", [projectId]);
    if (p?.company_id !== companyId) throw new Forbidden();
  }
  const threadId = id("thr");
  await db.run("INSERT INTO threads (id, company_id, project_id, subject, status, ref_kind, ref_id, ref_label, created_by, created_at, updated_at) VALUES (?,?,?,?, 'open', ?,?,?,?,?,?)", [threadId, companyId, projectId ?? null, subject.trim().slice(0, 200) || "Message", ref?.kind ?? null, ref?.id ?? null, ref?.label ?? null, actor.id, now(), now()]);
  await postMessage(db, actor, threadId, body);
  return threadId;
}

import type { Db } from "../db";
import { id, json, now } from "../db";
import type { Actor } from "../auth/users";
import { SYSTEM } from "../auth/users";
import { record } from "../activity";
import { emit } from "../events";
import { assertStaff } from "../crm";
import { isTestRecord } from "../classification";
import { notifyStaff } from "../comms";
import type { ProposalContent } from "../proposals";
import { draftInvoice, issueIfAutomatic } from "../billing";

/**
 * Billing schedules: what an executed agreement says the client will be
 * invoiced, turned into drafts at the moment each charge falls due.
 *
 *   milestone  every `milestone` line of the accepted proposal becomes a
 *              schedule item. An item linked to a project milestone raises
 *              its draft invoice when the client accepts that milestone
 *              (the `milestone.completed` event, emitted when the last
 *              deliverable of the milestone is approved). Unlinked items are
 *              linked or raised by a person.
 *   recurring  the `monthly` lines become one billing plan per agreement
 *              (cadence, next invoice date). Each cycle is a scheduled
 *              `billing.cycle_due` event in the outbox; the scheduled runner
 *              raises that period's draft invoice once and schedules the next.
 *              A person can also create a plan for a client directly.
 *
 * Amounts come only from records a person wrote (proposal lines approved
 * under pricing authority, or a plan entered by staff). Nothing here issues
 * an invoice unless the founder has set `invoice.issue` to auto: by default
 * every raised draft waits for someone with issuing authority, who issues it
 * manually or as a hosted payment page (Stripe test mode unless live
 * payments are authorized). No subscription is created at the provider and
 * no card is stored or charged: in live mode a cycle's invoice is a Stripe
 * hosted invoice like any other.
 */
export type Cadence = "monthly" | "quarterly" | "annual";
export const CADENCES: Cadence[] = ["monthly", "quarterly", "annual"];
export const CADENCE_LABEL: Record<Cadence, string> = { monthly: "Monthly", quarterly: "Quarterly", annual: "Annual" };
const MONTHS: Record<Cadence, number> = { monthly: 1, quarterly: 3, annual: 12 };

type PlanRow = {
  id: string;
  company_id: string;
  project_id: string | null;
  agreement_id: string | null;
  label: string;
  amount_cents: number | string;
  currency: string;
  cadence: Cadence;
  anchor_day: number | string;
  next_invoice_on: string;
  status: "active" | "paused" | "cancelled";
  revision: number | string;
  is_test: number | string;
};

type ItemRow = {
  id: string;
  agreement_id: string;
  company_id: string;
  project_id: string | null;
  milestone_id: string | null;
  position: number | string;
  label: string;
  amount_cents: number | string | null;
  currency: string;
  status: "scheduled" | "invoiced" | "cancelled";
  invoice_id: string | null;
};

/* ---- Dates and periods (UTC calendar dates, YYYY-MM-DD) ---------------------- */

const ymd = (d: Date) => d.toISOString().slice(0, 10);
export const today = () => ymd(new Date());

function validDate(s: string) {
  return /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s) && ymd(new Date(`${s}T00:00:00Z`)) === s;
}

/** The cycle after `on`, on the plan's anchor day (1–28, so every month has it). */
export function nextCycleDate(on: string, cadence: Cadence, anchorDay: number): string {
  const [y, m] = on.split("-").map(Number);
  const total = y * 12 + (m - 1) + MONTHS[cadence];
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${String(nm).padStart(2, "0")}-${String(anchorDay).padStart(2, "0")}`;
}

/** The billing period a cycle date opens: 2027-01, 2027-Q1 or 2027. */
export function periodOf(on: string, cadence: Cadence): string {
  const [y, m] = on.split("-");
  if (cadence === "annual") return y;
  if (cadence === "quarterly") return `${y}-Q${Math.floor((Number(m) - 1) / 3) + 1}`;
  return `${y}-${m}`;
}

/* ---- Creation from an executed agreement --------------------------------------- */

async function acceptedContent(db: Db, proposalId: string): Promise<ProposalContent | null> {
  const p = await db.get<{ v: number | null }>("SELECT COALESCE(shared_version, approved_version) AS v FROM proposals WHERE id = ? AND status = 'accepted'", [proposalId]);
  if (p?.v == null) return null;
  const row = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.v]);
  return json<ProposalContent | null>(row?.content, null);
}

/**
 * Derive the billing schedule from an executed agreement's accepted proposal.
 * Idempotent: items are unique per agreement and position, a plan is unique
 * per agreement, so the handler can run any number of times. Runs after
 * start-engagement, so the project and its milestones exist to link to.
 */
export async function scheduleFromAgreement(db: Db, agreementId: string): Promise<string> {
  const a = await db.get<{ id: string; ref: string; status: string; company_id: string; proposal_id: string | null; executed_at: string | null }>("SELECT id, ref, status, company_id, proposal_id, executed_at FROM agreements WHERE id = ?", [agreementId]);
  if (!a) throw new Error("Agreement not found.");
  if (a.status !== "executed") throw new Error(`Agreement ${a.ref} is not executed; no billing schedule.`);
  if (!a.proposal_id) return "no proposal on this agreement: nothing to schedule";
  const content = await acceptedContent(db, a.proposal_id);
  if (!content) return "no accepted proposal version: nothing to schedule";
  const project = await db.get<{ id: string; ref: string }>("SELECT id, ref FROM projects WHERE agreement_id = ?", [agreementId]);
  const isTest = await isTestRecord(db, { agreementId, companyId: a.company_id });
  const currency = content.investment.currency || "USD";
  const milestoneLines = content.investment.lines.filter((l) => l.cadence === "milestone");
  const monthly = content.investment.lines.filter((l) => l.cadence === "monthly" && (l.amountCents ?? 0) > 0);
  const t = now();
  let items = 0;
  let planId: string | null = null;
  await db.tx(async (tx) => {
    for (const [i, line] of milestoneLines.entries()) {
      const r = await tx.run(
        "INSERT INTO billing_schedule_items (id, agreement_id, company_id, project_id, position, label, amount_cents, currency, status, is_test, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?, 'scheduled', ?, ?, ?) ON CONFLICT (agreement_id, position) DO NOTHING",
        [id("bsi"), agreementId, a.company_id, project?.id ?? null, i, line.label.trim().slice(0, 200), line.amountCents ?? null, currency, isTest ? 1 : 0, t, t],
      );
      items += r.changes;
    }
    if (monthly.length) {
      const start = a.executed_at?.slice(0, 10) && validDate(a.executed_at.slice(0, 10)) ? a.executed_at.slice(0, 10) : today();
      const pid = id("bpl");
      const r = await tx.run(
        "INSERT INTO billing_plans (id, company_id, project_id, agreement_id, label, amount_cents, currency, cadence, anchor_day, next_invoice_on, status, revision, is_test, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?,?, 'monthly', ?, ?, 'active', 1, ?, NULL, ?, ?) ON CONFLICT (agreement_id) DO NOTHING",
        [pid, a.company_id, project?.id ?? null, agreementId, monthly.map((l) => l.label.trim()).join(" + ").slice(0, 200), monthly.reduce((s, l) => s + (l.amountCents ?? 0), 0), currency, Math.min(28, Number(start.slice(8, 10))), start, isTest ? 1 : 0, t, t],
      );
      if (r.changes) {
        planId = pid;
        await scheduleCycle(tx, (await tx.get<PlanRow>("SELECT * FROM billing_plans WHERE id = ?", [pid]))!);
      }
    }
    if (items || planId)
      await record(tx, SYSTEM, {
        kind: "billing.scheduled",
        summary: `Billing schedule from ${a.ref}: ${milestoneLines.length} milestone ${milestoneLines.length === 1 ? "charge" : "charges"}${monthly.length ? " and a monthly billing plan" : ""}. Invoices are drafted when each falls due and issued by a person with authority.`,
        companyId: a.company_id,
        projectId: project?.id ?? null,
        entity: { kind: "agreement", id: agreementId },
      });
  });
  const linked = project ? await linkToMilestones(db, agreementId, project.id) : 0;
  return `${items} schedule item(s) created, ${linked} linked to milestones${planId ? ", monthly plan created" : ""}`;
}

/**
 * Link unlinked items to the project's milestones: by name (case-insensitive)
 * first; when the counts match exactly, the rest by order. Anything else is
 * left for a person to link, never guessed.
 */
async function linkToMilestones(db: Db, agreementId: string, projectId: string): Promise<number> {
  const [items, ms] = await Promise.all([
    db.all<ItemRow>("SELECT * FROM billing_schedule_items WHERE agreement_id = ? ORDER BY position", [agreementId]),
    db.all<{ id: string; name: string; position: number | string }>("SELECT id, name, position FROM milestones WHERE project_id = ? ORDER BY position", [projectId]),
  ]);
  const taken = new Set(items.map((i) => i.milestone_id).filter(Boolean));
  let n = 0;
  const link = async (item: ItemRow, milestoneId: string) => {
    const r = await db.run("UPDATE billing_schedule_items SET milestone_id = ?, project_id = ?, updated_at = ? WHERE id = ? AND milestone_id IS NULL", [milestoneId, projectId, now(), item.id]);
    if (!r.changes) return;
    taken.add(milestoneId);
    item.milestone_id = milestoneId;
    n++;
  };
  for (const item of items.filter((i) => !i.milestone_id)) {
    const m = ms.find((x) => !taken.has(x.id) && x.name.trim().toLowerCase() === item.label.trim().toLowerCase());
    if (m) await link(item, m.id);
  }
  if (items.length === ms.length) for (const [i, item] of items.entries()) if (!item.milestone_id && !taken.has(ms[i].id)) await link(item, ms[i].id);
  if (!n) await db.run("UPDATE billing_schedule_items SET project_id = ?, updated_at = ? WHERE agreement_id = ? AND project_id IS NULL", [projectId, now(), agreementId]);
  return n;
}

/* ---- Milestone billing ------------------------------------------------------------ */

async function invoiceDescription(db: Db, item: ItemRow) {
  if (item.milestone_id) {
    const m = await db.get<{ name: string; ref: string }>("SELECT m.name, p.ref FROM milestones m JOIN projects p ON p.id = m.project_id WHERE m.id = ?", [item.milestone_id]);
    // The same description createMilestoneInvoice uses, so a milestone is never invoiced twice by the two paths.
    if (m) return `${m.ref} milestone: ${m.name}`;
  }
  const a = await db.get<{ ref: string }>("SELECT ref FROM agreements WHERE id = ?", [item.agreement_id]);
  return `${a?.ref ?? "Agreement"} — ${item.label}`;
}

/** Raise one schedule item's draft invoice. Returns the invoice id, or null when already raised. */
async function raiseItem(db: Db, actor: Actor, item: ItemRow, amountCents?: number): Promise<{ invoiceId: string; created: boolean } | null> {
  const amount = item.amount_cents != null ? Number(item.amount_cents) : amountCents;
  if (!amount || amount <= 0) throw new Error(`“${item.label}” has no amount in the agreement; enter the amount to raise it.`);
  const description = await invoiceDescription(db, item);
  const out = await db.tx(async (tx) => {
    const claim = await tx.run("UPDATE billing_schedule_items SET status = 'invoiced', amount_cents = ?, updated_at = ? WHERE id = ? AND status = 'scheduled'", [amount, now(), item.id]);
    if (!claim.changes) return null;
    // A person may already have invoiced this milestone by hand: link that invoice instead of a second one.
    const existing = item.project_id ? await tx.get<{ id: string }>("SELECT id FROM invoices WHERE project_id = ? AND kind = 'milestone' AND description = ? AND status <> 'void'", [item.project_id, description]) : undefined;
    const invoiceId =
      existing?.id ??
      (await draftInvoice(tx, actor, { companyId: item.company_id, projectId: item.project_id, agreementId: item.agreement_id, description, amountCents: amount, currency: item.currency, kind: "milestone", scheduleItemId: item.id }));
    await tx.run("UPDATE billing_schedule_items SET invoice_id = ? WHERE id = ?", [invoiceId, item.id]);
    if (existing) await tx.run("UPDATE invoices SET schedule_item_id = ? WHERE id = ? AND schedule_item_id IS NULL", [item.id, invoiceId]);
    return { invoiceId, created: !existing };
  });
  return out;
}

async function afterRaise(db: Db, invoiceId: string, what: string) {
  const issued = await issueIfAutomatic(db, invoiceId);
  if (!issued) {
    const inv = await db.get<{ number: string }>("SELECT number FROM invoices WHERE id = ?", [invoiceId]);
    await notifyStaff(db, ["founder", "executive"], { kind: "billing", title: `Invoice ready to issue: ${inv?.number ?? ""}`, body: `${what} A draft invoice was raised from the agreement's billing schedule. Review and issue it.`, href: "/workspace/billing" });
  }
  return issued;
}

/**
 * Handler for `milestone.completed`: the client accepted the milestone's
 * deliverables, so each schedule item linked to it raises its draft invoice.
 */
export async function invoiceAcceptedMilestone(db: Db, milestoneId: string): Promise<string> {
  const items = await db.all<ItemRow>("SELECT * FROM billing_schedule_items WHERE milestone_id = ? AND status = 'scheduled'", [milestoneId]);
  if (!items.length) return "no scheduled charge for this milestone";
  const out: string[] = [];
  for (const item of items) {
    if (item.amount_cents == null) {
      await notifyStaff(db, ["founder", "executive"], { kind: "billing", title: `Milestone accepted, amount missing: ${item.label}`, body: "The billing schedule has no amount for this milestone. Enter it on the billing page to raise the invoice.", href: "/workspace/billing" });
      out.push(`${item.label}: no amount`);
      continue;
    }
    const r = await raiseItem(db, SYSTEM, item);
    if (!r) continue;
    const issued = await afterRaise(db, r.invoiceId, `Milestone accepted: ${item.label}.`);
    out.push(`${item.label}: ${r.created ? "draft raised" : "linked to the existing invoice"}${issued ? " and issued (policy: auto)" : ""}`);
  }
  return out.join("; ") || "already raised";
}

/** A person raises an item now (a deposit on signature, or an item with no milestone). */
export async function raiseScheduleItem(db: Db, actor: Actor, itemId: string, amountCents?: number) {
  assertStaff(actor, "invoice.write");
  const item = await db.get<ItemRow>("SELECT * FROM billing_schedule_items WHERE id = ?", [itemId]);
  if (!item) throw new Error("Schedule item not found.");
  if (item.status !== "scheduled") throw new Error("This charge is already invoiced or cancelled.");
  const r = await raiseItem(db, actor, item, amountCents);
  if (!r) throw new Error("This charge is already invoiced.");
  await record(db, actor, { kind: "billing.item_raised", summary: `Billing schedule: “${item.label}” raised as a draft invoice.`, companyId: item.company_id, projectId: item.project_id, entity: { kind: "invoice", id: r.invoiceId } });
  return r.invoiceId;
}

/** Link an item to a milestone of the agreement's project. If that milestone is already accepted, the draft is raised now. */
export async function linkScheduleItem(db: Db, actor: Actor, itemId: string, milestoneId: string) {
  assertStaff(actor, "invoice.write");
  const item = await db.get<ItemRow>("SELECT * FROM billing_schedule_items WHERE id = ?", [itemId]);
  if (!item || item.status !== "scheduled") throw new Error("Only a scheduled charge can be linked.");
  const m = await db.get<{ status: string; project_id: string; company_id: string; name: string }>("SELECT m.status, m.project_id, p.company_id, m.name FROM milestones m JOIN projects p ON p.id = m.project_id WHERE m.id = ?", [milestoneId]);
  if (!m || m.company_id !== item.company_id) throw new Error("That milestone belongs to a different client.");
  if (item.project_id && item.project_id !== m.project_id) throw new Error("That milestone is on a different project.");
  await db.run("UPDATE billing_schedule_items SET milestone_id = ?, project_id = ?, updated_at = ? WHERE id = ?", [milestoneId, m.project_id, now(), itemId]);
  await record(db, actor, { kind: "billing.item_linked", summary: `Billing schedule: “${item.label}” invoiced when “${m.name}” is accepted.`, companyId: item.company_id, projectId: m.project_id });
  if (m.status === "done") return invoiceAcceptedMilestone(db, milestoneId);
  return "linked";
}

export async function cancelScheduleItem(db: Db, actor: Actor, itemId: string, reason: string) {
  assertStaff(actor, "invoice.write");
  if (!reason.trim()) throw new Error("Say why this charge is cancelled.");
  const item = await db.get<ItemRow>("SELECT * FROM billing_schedule_items WHERE id = ?", [itemId]);
  const r = await db.run("UPDATE billing_schedule_items SET status = 'cancelled', updated_at = ? WHERE id = ? AND status = 'scheduled'", [now(), itemId]);
  if (!item || !r.changes) throw new Error("Only a scheduled charge can be cancelled.");
  await record(db, actor, { kind: "billing.item_cancelled", summary: `Billing schedule: “${item.label}” cancelled — ${reason.trim().slice(0, 200)}`, companyId: item.company_id, projectId: item.project_id });
}

/* ---- Recurring plans ------------------------------------------------------------------ */

/** Put the plan's next cycle in the outbox, held until its date. */
async function scheduleCycle(db: Db, plan: PlanRow) {
  const period = periodOf(plan.next_invoice_on, plan.cadence);
  await emit(db, {
    type: "billing.cycle_due",
    key: `${plan.id}:r${Number(plan.revision)}:${period}`,
    payload: { planId: plan.id, revision: Number(plan.revision), period, companyId: plan.company_id },
    correlationId: plan.id,
    notBefore: `${plan.next_invoice_on}T00:00:00.000Z`,
  });
}

/** A plan entered by a person (a retainer with no proposal behind it, or a change of terms). */
export async function createBillingPlan(
  db: Db,
  actor: Actor,
  p: { companyId: string; projectId?: string | null; label: string; amountCents: number; currency?: string; cadence: Cadence; startOn: string },
) {
  assertStaff(actor, "invoice.write");
  if (!Number.isInteger(p.amountCents) || p.amountCents <= 0) throw new Error("Amount must be a positive number.");
  if (!CADENCES.includes(p.cadence)) throw new Error("Choose monthly, quarterly or annual.");
  if (!validDate(p.startOn)) throw new Error("Start date must be a date, e.g. 2027-01-01.");
  const label = p.label.trim();
  if (!label) throw new Error("Name what the plan is for.");
  const c = await db.get<{ currency: string }>("SELECT currency FROM companies WHERE id = ? AND status = 'client'", [p.companyId]);
  if (!c) throw new Error("Billing plans are for client organizations.");
  if (p.projectId) {
    const pr = await db.get<{ company_id: string }>("SELECT company_id FROM projects WHERE id = ?", [p.projectId]);
    if (pr?.company_id !== p.companyId) throw new Error("That project belongs to a different client.");
  }
  const isTest = await isTestRecord(db, { companyId: p.companyId, projectId: p.projectId });
  const planId = id("bpl");
  const t = now();
  await db.tx(async (tx) => {
    await tx.run(
      "INSERT INTO billing_plans (id, company_id, project_id, agreement_id, label, amount_cents, currency, cadence, anchor_day, next_invoice_on, status, revision, is_test, created_by, created_at, updated_at) VALUES (?,?,?, NULL, ?,?,?,?,?,?, 'active', 1, ?, ?, ?, ?)",
      [planId, p.companyId, p.projectId ?? null, label.slice(0, 200), p.amountCents, p.currency ?? c.currency, p.cadence, Math.min(28, Number(p.startOn.slice(8, 10))), p.startOn, isTest ? 1 : 0, actor.id, t, t],
    );
    await scheduleCycle(tx, (await tx.get<PlanRow>("SELECT * FROM billing_plans WHERE id = ?", [planId]))!);
    await record(tx, actor, { kind: "billing.plan_created", summary: `${CADENCE_LABEL[p.cadence]} billing plan “${label.slice(0, 120)}” from ${p.startOn}. Each cycle drafts an invoice for review.`, companyId: p.companyId, projectId: p.projectId ?? null });
  });
  return planId;
}

/**
 * Pause, resume or cancel. Every change bumps the plan's revision, so a cycle
 * event scheduled before it is recognised as stale and does nothing. Resuming
 * skips the paused periods: the next cycle is the first one on or after today.
 */
export async function setPlanStatus(db: Db, actor: Actor, planId: string, status: "active" | "paused" | "cancelled", reason: string) {
  assertStaff(actor, "invoice.write");
  if (status !== "active" && !reason.trim()) throw new Error("Say why.");
  const plan = await db.get<PlanRow>("SELECT * FROM billing_plans WHERE id = ?", [planId]);
  if (!plan) throw new Error("Plan not found.");
  if (plan.status === "cancelled") throw new Error("A cancelled plan stays cancelled; create a new one.");
  if (plan.status === status) return;
  let next = plan.next_invoice_on;
  if (status === "active") while (next < today()) next = nextCycleDate(next, plan.cadence, Number(plan.anchor_day));
  await db.tx(async (tx) => {
    await tx.run("UPDATE billing_plans SET status = ?, next_invoice_on = ?, revision = revision + 1, updated_at = ?, ended_at = ? WHERE id = ?", [status, next, now(), status === "cancelled" ? now() : null, planId]);
    if (status === "active") await scheduleCycle(tx, (await tx.get<PlanRow>("SELECT * FROM billing_plans WHERE id = ?", [planId]))!);
    await record(tx, actor, { kind: `billing.plan_${status === "active" ? "resumed" : status}`, summary: `Billing plan “${plan.label.slice(0, 120)}” ${status === "active" ? `resumed; next invoice ${next}` : status}${reason.trim() ? ` — ${reason.trim().slice(0, 200)}` : ""}.`, companyId: plan.company_id, projectId: plan.project_id });
  });
}

/**
 * Handler for `billing.cycle_due`. Exactly one draft per plan and period
 * (a unique index backs this), then the plan advances and the next cycle is
 * scheduled — all in one transaction. A stale event (the plan was paused,
 * resumed or already advanced since) does nothing.
 */
export async function runBillingCycle(db: Db, payload: { planId: string; revision: number; period: string }): Promise<string> {
  const plan = await db.get<PlanRow>("SELECT * FROM billing_plans WHERE id = ?", [payload.planId]);
  if (!plan) throw new Error("Billing plan not found.");
  if (plan.status !== "active") return `plan ${plan.status}: nothing raised`;
  if (Number(plan.revision) !== Number(payload.revision)) return "stale cycle (the plan changed since it was scheduled)";
  const period = periodOf(plan.next_invoice_on, plan.cadence);
  if (period !== payload.period) return `already advanced past ${payload.period}`;
  const description = `${plan.cadence === "monthly" ? "Retainer" : `${CADENCE_LABEL[plan.cadence]} services`} ${period} — ${plan.label}`.slice(0, 300);
  const raised = await db.tx(async (tx) => {
    let inv = await tx.get<{ id: string }>("SELECT id FROM invoices WHERE plan_id = ? AND period = ? AND status <> 'void'", [plan.id, period]);
    let created = false;
    if (!inv && plan.cadence === "monthly") {
      // A person may have recorded this month's retainer by hand (createRetainerInvoice): adopt it.
      inv = await tx.get<{ id: string }>("SELECT id FROM invoices WHERE company_id = ? AND kind = 'retainer' AND COALESCE(project_id, '') = ? AND description LIKE ? AND plan_id IS NULL AND status <> 'void'", [plan.company_id, plan.project_id ?? "", `Retainer ${period}%`]);
      if (inv) await tx.run("UPDATE invoices SET plan_id = ?, period = ? WHERE id = ?", [plan.id, period, inv.id]);
    }
    if (!inv) {
      const invoiceId = await draftInvoice(tx, SYSTEM, { companyId: plan.company_id, projectId: plan.project_id, agreementId: plan.agreement_id, description, amountCents: Number(plan.amount_cents), currency: plan.currency, kind: "retainer", planId: plan.id, period });
      inv = { id: invoiceId };
      created = true;
    }
    const next = nextCycleDate(plan.next_invoice_on, plan.cadence, Number(plan.anchor_day));
    const moved = await tx.run("UPDATE billing_plans SET next_invoice_on = ?, updated_at = ? WHERE id = ? AND next_invoice_on = ? AND revision = ?", [next, now(), plan.id, plan.next_invoice_on, Number(plan.revision)]);
    if (!moved.changes) throw new Error("The plan changed while this cycle ran; it will be retried.");
    await scheduleCycle(tx, { ...plan, next_invoice_on: next });
    return { invoiceId: inv.id, created, next };
  });
  const issued = raised.created ? await afterRaise(db, raised.invoiceId, `Billing plan “${plan.label.slice(0, 80)}”, period ${period}.`) : false;
  return `${period}: ${raised.created ? "draft raised" : "existing invoice adopted"}${issued ? " and issued (policy: auto)" : ""}; next cycle ${raised.next}`;
}

/* ---- Lists ------------------------------------------------------------------------ */

export type PlanView = { id: string; companyId: string; company: string; projectRef: string | null; agreementRef: string | null; label: string; amountCents: number; currency: string; cadence: Cadence; nextInvoiceOn: string; status: PlanRow["status"]; isTest: boolean; lastInvoice: string | null };
export type ScheduleView = { id: string; company: string; agreementRef: string; projectId: string | null; projectRef: string | null; milestoneId: string | null; milestone: string | null; milestoneStatus: string | null; label: string; amountCents: number | null; currency: string; status: ItemRow["status"]; invoiceNumber: string | null; isTest: boolean };

export async function billingSchedules(db: Db, actor: Actor): Promise<{ plans: PlanView[]; items: ScheduleView[] }> {
  assertStaff(actor, "invoice.read");
  const [plans, items] = await Promise.all([
    db.all<PlanRow & { company: string; co_test: number | string; project_ref: string | null; agreement_ref: string | null; last_invoice: string | null }>(
      `SELECT bp.*, c.name AS company, c.is_test AS co_test, p.ref AS project_ref, a.ref AS agreement_ref,
              (SELECT i.number FROM invoices i WHERE i.plan_id = bp.id ORDER BY i.created_at DESC LIMIT 1) AS last_invoice
       FROM billing_plans bp JOIN companies c ON c.id = bp.company_id LEFT JOIN projects p ON p.id = bp.project_id LEFT JOIN agreements a ON a.id = bp.agreement_id
       ORDER BY CASE bp.status WHEN 'active' THEN 0 WHEN 'paused' THEN 1 ELSE 2 END, bp.next_invoice_on LIMIT 200`,
    ),
    db.all<ItemRow & { company: string; co_test: number | string; is_test: number | string; agreement_ref: string; project_ref: string | null; milestone: string | null; milestone_status: string | null; invoice_number: string | null }>(
      `SELECT b.*, c.name AS company, c.is_test AS co_test, a.ref AS agreement_ref, p.ref AS project_ref, m.name AS milestone, m.status AS milestone_status, i.number AS invoice_number
       FROM billing_schedule_items b JOIN companies c ON c.id = b.company_id JOIN agreements a ON a.id = b.agreement_id
       LEFT JOIN projects p ON p.id = b.project_id LEFT JOIN milestones m ON m.id = b.milestone_id LEFT JOIN invoices i ON i.id = b.invoice_id
       ORDER BY CASE b.status WHEN 'scheduled' THEN 0 WHEN 'invoiced' THEN 1 ELSE 2 END, b.created_at DESC, b.position LIMIT 300`,
    ),
  ]);
  return {
    plans: plans.map((p) => ({ id: p.id, companyId: p.company_id, company: p.company, projectRef: p.project_ref, agreementRef: p.agreement_ref, label: p.label, amountCents: Number(p.amount_cents), currency: p.currency, cadence: p.cadence, nextInvoiceOn: p.next_invoice_on, status: p.status, isTest: Number(p.is_test) === 1 || Number(p.co_test) === 1, lastInvoice: p.last_invoice })),
    items: items.map((b) => ({
      id: b.id,
      company: b.company,
      agreementRef: b.agreement_ref,
      projectId: b.project_id,
      projectRef: b.project_ref,
      milestoneId: b.milestone_id,
      milestone: b.milestone,
      milestoneStatus: b.milestone_status,
      label: b.label,
      amountCents: b.amount_cents == null ? null : Number(b.amount_cents),
      currency: b.currency,
      status: b.status,
      invoiceNumber: b.invoice_number,
      isTest: Number(b.is_test) === 1 || Number(b.co_test) === 1,
    })),
  };
}

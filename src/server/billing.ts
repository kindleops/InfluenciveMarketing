import type { Db } from "./db";
import { id, json, nextRef, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { emit } from "./events";
import { assertStaff } from "./crm";
import { decide } from "./policy";
import type { ProposalContent } from "./proposals";
import { proposalTotal } from "./proposals";
import { classify } from "./classification";

/**
 * Billing. No payment provider is integrated, so this system never moves
 * money: invoices are records the studio issues through its own accounting,
 * and payments are recorded by someone with authority. Charging and refunds
 * are policy `deny` until a verified provider exists.
 *
 * Revenue is classified strictly:
 *   proposed     approved, shared proposals not yet accepted — NOT revenue
 *   accepted     commercially accepted, not yet signed — NOT revenue
 *   contracted   executed agreements (from the accepted proposal's lines)
 *   invoiced     issued or paid invoices
 *   collected    paid invoices
 *   outstanding  issued, unpaid
 *   recurring    monthly lines of executed agreements
 */
export function paymentProvider() {
  return { connected: false, note: "No payment provider (e.g. Stripe) is integrated. Invoices are recorded here and issued through your accounting system." };
}

export async function createInvoice(db: Db, actor: Actor, i: { companyId: string; projectId?: string | null; description: string; amountCents: number; currency?: string; dueAt?: string | null }) {
  assertStaff(actor, "invoice.write");
  if (!Number.isInteger(i.amountCents) || i.amountCents <= 0) throw new Error("Amount must be a positive number.");
  const c = await db.get<{ currency: string }>("SELECT currency FROM companies WHERE id = ? AND status = 'client'", [i.companyId]);
  if (!c) throw new Error("Invoices are for client organizations.");
  const invId = id("inv");
  await db.tx(async (tx) => {
    const number = await nextRef(tx, "invoice", "INV");
    await tx.run("INSERT INTO invoices (id, number, company_id, project_id, description, amount_cents, currency, status, due_at, created_by, created_at) VALUES (?,?,?,?,?,?,?, 'draft', ?, ?, ?)", [invId, number, i.companyId, i.projectId ?? null, i.description.trim().slice(0, 300), i.amountCents, i.currency ?? c.currency, i.dueAt ?? null, actor.id, now()]);
    await classify(tx, "invoices", invId, { companyId: i.companyId, projectId: i.projectId });
    await record(tx, actor, { kind: "invoice.drafted", summary: `Invoice ${number} drafted.`, companyId: i.companyId, projectId: i.projectId });
  });
  return invId;
}

export async function issueInvoice(db: Db, actor: Actor, invoiceId: string) {
  assertStaff(actor, "invoice.write");
  const d = await decide(db, "invoice.issue", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  const inv = await db.get<{ number: string; company_id: string; project_id: string | null; status: string }>("SELECT * FROM invoices WHERE id = ?", [invoiceId]);
  if (!inv || inv.status !== "draft") throw new Error("Only a draft invoice can be issued.");
  await db.tx(async (tx) => {
    await tx.run("UPDATE invoices SET status = 'issued', issued_at = ? WHERE id = ?", [now(), invoiceId]);
    await record(tx, actor, { kind: "invoice.issued", summary: `Invoice ${inv.number} issued (recorded; send it through your accounting system).`, companyId: inv.company_id, projectId: inv.project_id, visibility: "client" });
    await emit(tx, { type: "invoice.issued", key: invoiceId, payload: { invoiceId } });
  });
}

export async function recordPayment(db: Db, actor: Actor, invoiceId: string, reference: string) {
  assertStaff(actor, "invoice.write");
  const d = await decide(db, "invoice.record_payment", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  const inv = await db.get<{ number: string; company_id: string; project_id: string | null; status: string }>("SELECT * FROM invoices WHERE id = ?", [invoiceId]);
  if (!inv || inv.status !== "issued") throw new Error("Only an issued invoice can be marked paid.");
  if (!reference.trim()) throw new Error("Add the payment reference from your bank or accounting system.");
  await db.tx(async (tx) => {
    await tx.run("UPDATE invoices SET status = 'paid', paid_at = ? WHERE id = ?", [now(), invoiceId]);
    await record(tx, actor, { kind: "payment.recorded", summary: `Payment recorded for ${inv.number} (ref ${reference.trim().slice(0, 80)}).`, companyId: inv.company_id, projectId: inv.project_id, visibility: "client" });
    await emit(tx, { type: "payment.recorded", key: invoiceId, payload: { invoiceId } });
  });
}

export type Revenue = { proposed: number; accepted: number; contracted: number; invoiced: number; collected: number; outstanding: number; recurringMonthly: number; currency: string; testExcluded: boolean };

/** Every figure is computed from records; test companies are excluded. */
export async function revenue(db: Db): Promise<Revenue> {
  const versionContent = async (rows: { id: string; approved_version: number | null }[]) => {
    const out: ProposalContent[] = [];
    for (const r of rows) {
      if (r.approved_version == null) continue;
      const v = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [r.id, r.approved_version]);
      const c = json<ProposalContent | null>(v?.content, null);
      if (c) out.push(c);
    }
    return out;
  };
  const sum = (cs: ProposalContent[]) => cs.reduce((s, c) => s + proposalTotal(c).oneTime, 0);
  const proposedRows = await db.all<{ id: string; approved_version: number | null }>("SELECT p.id, COALESCE(p.shared_version, p.approved_version) AS approved_version FROM proposals p JOIN companies c ON c.id = p.company_id WHERE c.is_test = 0 AND p.status IN ('shared','viewed','changes_requested')");
  const acceptedRows = await db.all<{ id: string; approved_version: number | null }>("SELECT p.id, COALESCE(p.shared_version, p.approved_version) AS approved_version FROM proposals p JOIN companies c ON c.id = p.company_id WHERE c.is_test = 0 AND p.status = 'accepted' AND NOT EXISTS (SELECT 1 FROM agreements a WHERE a.proposal_id = p.id AND a.status = 'executed')");
  const contractedRows = await db.all<{ id: string; approved_version: number | null }>("SELECT p.id, COALESCE(p.shared_version, p.approved_version) AS approved_version FROM proposals p JOIN agreements a ON a.proposal_id = p.id JOIN companies c ON c.id = p.company_id WHERE c.is_test = 0 AND a.status = 'executed'");
  const contracted = await versionContent(contractedRows);
  const inv = await db.all<{ status: string; amount: number | string }>("SELECT i.status, SUM(i.amount_cents) AS amount FROM invoices i JOIN companies c ON c.id = i.company_id WHERE c.is_test = 0 GROUP BY i.status");
  const by = (s: string) => Number(inv.find((r) => r.status === s)?.amount ?? 0);
  return {
    proposed: sum(await versionContent(proposedRows)),
    accepted: sum(await versionContent(acceptedRows)),
    contracted: sum(contracted),
    invoiced: by("issued") + by("paid"),
    collected: by("paid"),
    outstanding: by("issued"),
    recurringMonthly: contracted.reduce((s, c) => s + proposalTotal(c).monthly, 0),
    currency: "USD",
    testExcluded: true,
  };
}

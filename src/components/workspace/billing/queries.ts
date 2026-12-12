import type { Db } from "@/server/db";
import type { Actor } from "@/server/auth/users";
import { assertStaff } from "@/server/crm";
import type { PaymentState, InvoiceKind } from "@/server/billing";

/** Read models for the staff billing screen (separate from the delivery workstream's queries). */

const n = (v: unknown) => Number(v ?? 0);

export type LedgerRow = {
  id: string;
  number: string;
  company_id: string;
  company_name: string;
  company_test: number;
  is_test: number;
  project_id: string | null;
  project_ref: string | null;
  description: string;
  kind: InvoiceKind;
  amount_cents: number;
  amount_paid_cents: number;
  amount_refunded_cents: number;
  currency: string;
  status: "draft" | "issued" | "paid" | "void";
  provider: string;
  provider_ref: string | null;
  payment_url: string | null;
  payment_state: PaymentState | null;
  /** bank_transfer | stripe | both, set when issued (payments/bank-transfer.ts). */
  payment_methods: string | null;
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  created_at: string;
};

export const LEDGER_PAGE = 50;

export async function invoiceLedger(db: Db, actor: Actor, page = 1) {
  assertStaff(actor, "invoice.read");
  const offset = Math.max(0, page - 1) * LEDGER_PAGE;
  const rows = await db.all<LedgerRow>(
    `SELECT i.id, i.number, i.company_id, c.name AS company_name, c.is_test AS company_test, i.is_test, i.project_id, p.ref AS project_ref, i.description, i.kind,
            i.amount_cents, i.amount_paid_cents, i.amount_refunded_cents, i.currency, i.status, i.provider, i.provider_ref, i.payment_url, i.payment_state, i.payment_methods,
            i.issued_at, i.due_at, i.paid_at, i.created_at
     FROM invoices i JOIN companies c ON c.id = i.company_id LEFT JOIN projects p ON p.id = i.project_id
     ORDER BY i.created_at DESC LIMIT ? OFFSET ?`,
    [LEDGER_PAGE + 1, offset],
  );
  const total = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM invoices");
  return {
    rows: rows.slice(0, LEDGER_PAGE).map((r) => ({ ...r, amount_cents: n(r.amount_cents), amount_paid_cents: n(r.amount_paid_cents), amount_refunded_cents: n(r.amount_refunded_cents), is_test: n(r.is_test), company_test: n(r.company_test) })),
    hasMore: rows.length > LEDGER_PAGE,
    total: n(total?.n),
  };
}

export async function billingOptions(db: Db, actor: Actor) {
  assertStaff(actor, "invoice.read");
  const [companies, projects, milestones] = await Promise.all([
    db.all<{ id: string; name: string; is_test: number | string }>("SELECT id, name, is_test FROM companies WHERE status = 'client' ORDER BY name"),
    db.all<{ id: string; ref: string; company_id: string; company_name: string }>("SELECT p.id, p.ref, p.company_id, c.name AS company_name FROM projects p JOIN companies c ON c.id = p.company_id WHERE c.status = 'client' ORDER BY c.name, p.ref"),
    db.all<{ id: string; name: string; ref: string; company_name: string; status: string }>(
      `SELECT m.id, m.name, p.ref, c.name AS company_name, m.status FROM milestones m JOIN projects p ON p.id = m.project_id JOIN companies c ON c.id = p.company_id
       WHERE c.status = 'client' AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.project_id = p.id AND i.kind = 'milestone' AND i.status <> 'void' AND i.description = p.ref || ' milestone: ' || m.name)
       ORDER BY p.ref, m.position LIMIT 200`,
    ),
  ]);
  return { companies: companies.map((c) => ({ ...c, is_test: n(c.is_test) })), projects, milestones };
}

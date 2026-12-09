/**
 * Explicit test-record classification.
 *
 * A record is test data when its company is (companies.is_test), when it was
 * created in a preview deployment, or when it was explicitly marked. The flag
 * is copied onto every derived record at creation — proposals, agreements,
 * projects, invoices, communications, assignments, events, files, AI runs —
 * so reports and guards can filter on the row itself without trusting a join,
 * and the flag survives if a company is later reclassified.
 */
import type { Db } from "./db";
import { forcesTestData } from "./config";

const TABLES = new Set(["proposals", "agreements", "projects", "invoices", "communications", "assignments", "events", "files", "ai_runs", "inquiries", "notifications"]);

export type Refs = { companyId?: string | null; opportunityId?: string | null; projectId?: string | null; proposalId?: string | null; agreementId?: string | null; inquiryId?: string | null };

/** Whether any referenced record belongs to test data. */
export async function isTestRecord(db: Db, refs: Refs): Promise<boolean> {
  if (forcesTestData()) return true;
  const checks: [string, string | null | undefined][] = [
    ["SELECT is_test FROM companies WHERE id = ?", refs.companyId],
    ["SELECT o.is_test + c.is_test AS is_test FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.id = ?", refs.opportunityId],
    ["SELECT p.is_test + c.is_test AS is_test FROM projects p JOIN companies c ON c.id = p.company_id WHERE p.id = ?", refs.projectId],
    ["SELECT p.is_test + c.is_test AS is_test FROM proposals p JOIN companies c ON c.id = p.company_id WHERE p.id = ?", refs.proposalId],
    ["SELECT a.is_test + c.is_test AS is_test FROM agreements a JOIN companies c ON c.id = a.company_id WHERE a.id = ?", refs.agreementId],
    ["SELECT is_test FROM inquiries WHERE id = ?", refs.inquiryId],
  ];
  for (const [sql, v] of checks) {
    if (!v) continue;
    const r = await db.get<{ is_test: number | string | null }>(sql, [v]);
    if (r && Number(r.is_test) > 0) return true;
  }
  return false;
}

/** Copy the classification onto a freshly inserted row. */
export async function classify(db: Db, table: string, rowId: string, refs: Refs): Promise<boolean> {
  if (!TABLES.has(table)) throw new Error(`classify: unsupported table ${table}`);
  const test = await isTestRecord(db, refs);
  if (test) await db.run(`UPDATE ${table} SET is_test = 1 WHERE id = ?`, [rowId]);
  return test;
}

/** Pull record references out of an event payload. */
export function refsFromPayload(p: Record<string, unknown>): Refs {
  const s = (k: string) => (typeof p[k] === "string" ? (p[k] as string) : null);
  return { companyId: s("companyId"), opportunityId: s("opportunityId"), projectId: s("projectId"), proposalId: s("proposalId"), agreementId: s("agreementId"), inquiryId: s("inquiryId") };
}

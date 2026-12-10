import type { Db } from "./db";
import { id, json, nextRef, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { emit } from "./events";
import { assertStaff } from "./crm";
import { decide } from "./policy";
import type { ProposalContent } from "./proposals";
import { brand } from "../config/brand";
import { classify } from "./classification";
import { testOnly } from "./env-guard";

/**
 * Agreements: from accepted proposal to executed contract.
 *
 *   proposal accepted (commercial acceptance — not a contract)
 *     → agreement draft (from an approved template)
 *     → ready → out_for_signature (via a signature provider)
 *     → executed (only with signature evidence, only by a role holding
 *       `agreement.execute` authority) → event agreement.executed
 *
 * Signature providers:
 *   manual   the studio sends the document through its own process and an
 *            authorized person records the evidence (who signed, when, how,
 *            reference). Works today.
 *   test     a labelled test adapter for automated tests and local runs.
 *            Refused in production.
 *   signpro  boundary only. No verified SignPro API is available to this
 *            codebase; selecting it fails with a clear message.
 *
 * Templates are starting points written for review by counsel before first
 * use; they are labelled as such and nothing here is legal advice.
 */
export type AgreementKind = "sow" | "msa" | "nda" | "change_order" | "recurring";
export type Provider = "manual" | "test" | "signpro";

export const AGREEMENT_LABEL: Record<AgreementKind, string> = {
  sow: "Statement of work",
  msa: "Master services agreement",
  nda: "Mutual confidentiality agreement",
  change_order: "Change order",
  recurring: "Recurring services agreement",
};

export const providerStatus = (p: Provider): { ok: boolean; reason: string } =>
  p === "manual"
    ? { ok: true, reason: "The studio sends the document and records signature evidence." }
    : p === "test"
      ? process.env.NODE_ENV === "production" && !testOnly("AGREEMENT_TEST_ADAPTER")
        ? { ok: false, reason: "The test signature adapter is disabled in production." }
        : { ok: true, reason: "Test adapter: simulates a counterparty signature. Never use for real contracts." }
      : { ok: false, reason: "SignPro is not connected: no verified SignPro API or credentials are available to this system." };

const fmt = (cents: number | null, cur: string) => (cents == null ? "To be confirmed" : new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(cents / 100));

export function renderAgreement(kind: AgreementKind, client: string, ref: string, c: ProposalContent | null, proposalRef: string | null, owner?: string | null): string {
  const head = `${AGREEMENT_LABEL[kind]} — ${client}\nBetween ${brand.legalName} ("the Studio") and ${client} ("the Client").\nTemplate notice: this is a starting template for review by counsel before first use. It is not legal advice.\nReference: ${ref}${proposalRef ? ` · Based on accepted proposal ${proposalRef}` : ""}\n`;
  if (kind === "nda") return `${head}\n1. Each party will keep the other's confidential information confidential and use it only to evaluate or perform work together.\n2. Exclusions: information that is public, already known, independently developed or lawfully received from others.\n3. Term: [to be completed].\n4. Return or destroy confidential information on request.\n`;
  if (kind === "msa") return `${head}\n1. Services are described in statements of work that reference this agreement.\n2. Fees and payment terms are set in each statement of work.\n3. Intellectual property: [to be completed by counsel].\n4. Confidentiality, warranties, liability and termination: [to be completed by counsel].\n`;
  if (!c) return `${head}\n[Scope to be completed]\n`;
  const lines = c.investment.lines.map((l) => `  - ${l.label}: ${fmt(l.amountCents, c.investment.currency)} (${l.cadence.replace("_", " ")})`).join("\n");
  return [
    head,
    "1. Scope",
    ...c.scope.map((s) => `  - ${s}`),
    "",
    "2. Deliverables",
    ...c.deliverables.map((s) => `  - ${s}`),
    "",
    "3. Phases",
    ...c.phases.map((p) => `  - ${p.name}${p.detail ? `: ${p.detail}` : ""}`),
    "",
    "4. Responsibilities",
    "  Studio:",
    ...c.responsibilities.studio.map((s) => `    - ${s}`),
    "  Client:",
    ...c.responsibilities.client.map((s) => `    - ${s}`),
    "",
    "5. Exclusions",
    ...c.exclusions.map((s) => `  - ${s}`),
    "",
    "6. Fees",
    lines,
    "",
    "7. Payment schedule",
    ...c.paymentSchedule.map((s) => `  - ${s}`),
    "",
    "8. Acceptance criteria",
    ...c.acceptance.map((s) => `  - ${s}`),
    "",
    ...(kind === "recurring" ? recurringTerms(owner) : ["9. Changes to scope require a signed change order."]),
  ].join("\n");
}

/**
 * Recurring services: the terms a managed engagement needs beyond a statement
 * of work. Operated manually: each month is a retainer invoice (billing.ts)
 * and a project update; no subscription or automatic charge exists.
 */
function recurringTerms(owner?: string | null): string[] {
  return [
    "9. Service cadence and delivery",
    "  - Work is delivered each calendar month against the scope above. Cadence of check-ins: [weekly / fortnightly / monthly — to be confirmed].",
    "  - Delivery expectations: [response times and delivery windows — to be confirmed].",
    "",
    "10. Reporting",
    "  - A written report each month in the client portal: work completed, results observed and their sources, open items, and the plan for the next month.",
    "",
    "11. Fees and payment",
    "  - Monthly fees are invoiced monthly in advance. Third-party costs (software, media, usage) are disclosed in advance and passed through only as agreed in writing.",
    "",
    "12. Term, renewal and termination",
    "  - Monthly term, renewing each month unless either party gives [30] days' written notice. Changes to scope or fees need a signed change order. [Confirm with counsel.]",
    "",
    "13. Commercial owner",
    `  - ${owner?.trim() || "[Name]"} is the Studio's commercial owner for this agreement: renewals, scope changes and fees go through them.`,
  ];
}

type AgreementRow = { id: string; ref: string; opportunity_id: string; proposal_id: string | null; company_id: string; kind: AgreementKind; title: string; body: string; status: "draft" | "ready" | "out_for_signature" | "executed" | "void"; provider: Provider; signers: string | null; executed_at: string | null; evidence: string | null };

export async function prepareAgreement(db: Db, actor: Actor, oppId: string, kind: AgreementKind) {
  assertStaff(actor, "agreement.write");
  const opp = await db.get<{ company_id: string; owner: string | null }>("SELECT o.company_id, u.name AS owner FROM opportunities o LEFT JOIN users u ON u.id = o.owner_id WHERE o.id = ?", [oppId]);
  if (!opp) throw new Error("Opportunity not found.");
  const company = (await db.get<{ name: string }>("SELECT name FROM companies WHERE id = ?", [opp.company_id]))!;
  let proposal: { id: string; ref: string; approved_version: number } | undefined;
  if (kind === "sow" || kind === "recurring") {
    proposal = await db.get("SELECT id, ref, COALESCE(shared_version, approved_version) AS approved_version FROM proposals WHERE opportunity_id = ? AND status = 'accepted' ORDER BY accepted_at DESC", [oppId]);
    if (!proposal) throw new Error("A statement of work needs an accepted proposal first.");
  }
  const content = proposal ? json<ProposalContent | null>((await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposal.id, proposal.approved_version]))?.content, null) : null;
  const agreementId = id("agr");
  await db.tx(async (tx) => {
    const ref = await nextRef(tx, "agreement", "AGR");
    await tx.run("INSERT INTO agreements (id, ref, opportunity_id, proposal_id, company_id, kind, title, body, status, provider, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?, 'draft', 'manual', ?, ?, ?)", [
      agreementId,
      ref,
      oppId,
      proposal?.id ?? null,
      opp.company_id,
      kind,
      `${AGREEMENT_LABEL[kind]} — ${company.name}`,
      renderAgreement(kind, company.name, ref, content, proposal?.ref ?? null, opp.owner),
      actor.id,
      now(),
      now(),
    ]);
    await classify(tx, "agreements", agreementId, { companyId: opp.company_id, opportunityId: oppId });
    await record(tx, actor, { kind: "agreement.prepared", summary: `${AGREEMENT_LABEL[kind]} ${ref} prepared from template${proposal ? ` and proposal ${proposal.ref}` : ""}. Not binding until executed.`, opportunityId: oppId, companyId: opp.company_id, entity: { kind: "agreement", id: agreementId } });
  });
  return agreementId;
}

export async function sendForSignature(db: Db, actor: Actor, agreementId: string, provider: Provider, signer: { name: string; email: string }) {
  assertStaff(actor, "agreement.write");
  const a = await db.get<AgreementRow>("SELECT * FROM agreements WHERE id = ?", [agreementId]);
  if (!a || !["draft", "ready"].includes(a.status)) throw new Error("This agreement can't be sent now.");
  const ps = providerStatus(provider);
  if (!ps.ok) throw new Error(ps.reason);
  if (!signer.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signer.email)) throw new Error("Name the client signer.");
  await db.run("UPDATE agreements SET status = 'out_for_signature', provider = ?, signers = ?, updated_at = ? WHERE id = ?", [provider, JSON.stringify([{ name: signer.name.trim(), email: signer.email.trim().toLowerCase() }]), now(), agreementId]);
  await record(db, actor, { kind: "agreement.sent", summary: `${a.ref} out for signature via ${provider === "manual" ? "the studio's own process (nothing sent by this system)" : "the TEST adapter"} to ${signer.name.trim()}.`, opportunityId: a.opportunity_id, companyId: a.company_id, entity: { kind: "agreement", id: agreementId } });
}

/** Test adapter only: simulate the counterparty signing. Produces evidence; does not execute. */
export async function testAdapterSign(db: Db, actor: Actor, agreementId: string) {
  assertStaff(actor, "agreement.write");
  if (!providerStatus("test").ok) throw new Error(providerStatus("test").reason);
  const a = await db.get<AgreementRow>("SELECT * FROM agreements WHERE id = ?", [agreementId]);
  if (!a || a.status !== "out_for_signature" || a.provider !== "test") throw new Error("Only an agreement sent through the test adapter can be test-signed.");
  const signer = json<{ name: string; email: string }[]>(a.signers, [])[0];
  const evidence = { method: "test-adapter", signedBy: signer?.name ?? "Test signer", signedAt: now(), reference: `TEST-${a.ref}`, note: "Simulated signature from the test adapter. Not a real signature." };
  await db.run("UPDATE agreements SET evidence = ?, updated_at = ? WHERE id = ?", [JSON.stringify(evidence), now(), agreementId]);
  await record(db, { kind: "system", id: null, name: "Test signature adapter" }, { kind: "agreement.signed_test", summary: `${a.ref}: TEST adapter recorded a simulated counterparty signature.`, opportunityId: a.opportunity_id, companyId: a.company_id, entity: { kind: "agreement", id: agreementId } });
}

/**
 * Record execution. Material action: needs `agreement.execute` capability and
 * the policy's authority, plus signature evidence. Emits agreement.executed,
 * which starts onboarding.
 */
export async function recordExecution(db: Db, actor: Actor, agreementId: string, evidence?: { signedBy: string; signedAt: string; method: string; reference: string }) {
  assertStaff(actor, "agreement.execute");
  const d = await decide(db, "agreement.execute", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  const a = await db.get<AgreementRow>("SELECT * FROM agreements WHERE id = ?", [agreementId]);
  if (!a) throw new Error("Agreement not found.");
  if (a.status === "executed") return;
  if (a.status !== "out_for_signature") throw new Error("Send the agreement for signature first.");
  const ev = evidence ?? json<{ signedBy: string; signedAt: string; method: string; reference: string } | null>(a.evidence, null);
  if (!ev || !ev.signedBy?.trim() || !ev.signedAt || !ev.method?.trim() || !ev.reference?.trim()) throw new Error("Signature evidence is required: who signed, when, how, and a reference.");
  if (a.provider === "test" && ev.method !== "test-adapter") throw new Error("Test agreements can only carry test-adapter evidence.");
  await db.tx(async (tx) => {
    const r = await tx.run("UPDATE agreements SET status = 'executed', executed_at = ?, executed_by = ?, evidence = ?, updated_at = ? WHERE id = ? AND status = 'out_for_signature'", [now(), actor.id, JSON.stringify(ev), now(), agreementId]);
    if (!r.changes) return;
    await tx.run("UPDATE opportunities SET stage = 'won', stage_changed_at = ?, updated_at = ?, next_action = 'Onboarding' WHERE id = ? AND stage <> 'won'", [now(), now(), a.opportunity_id]);
    await record(tx, actor, { kind: "agreement.executed", summary: `${a.ref} executed (${ev.method}, signed by ${ev.signedBy}, ref ${ev.reference}). ${d.reason}`, opportunityId: a.opportunity_id, companyId: a.company_id, entity: { kind: "agreement", id: agreementId }, detail: ev });
    await emit(tx, { type: "agreement.executed", key: agreementId, payload: { agreementId }, correlationId: a.opportunity_id, actorId: actor.id });
  });
}

export async function voidAgreement(db: Db, actor: Actor, agreementId: string, reason: string) {
  assertStaff(actor, "agreement.write");
  const a = await db.get<AgreementRow>("SELECT * FROM agreements WHERE id = ?", [agreementId]);
  if (!a || a.status === "executed") throw new Error("An executed agreement can't be voided here.");
  await db.run("UPDATE agreements SET status = 'void', updated_at = ? WHERE id = ?", [now(), agreementId]);
  await record(db, actor, { kind: "agreement.void", summary: `${a.ref} voided: ${reason.slice(0, 200)}`, opportunityId: a.opportunity_id, companyId: a.company_id });
}

/* ---- Lists ------------------------------------------------------------------------ */

export const AGREEMENT_STATUSES = ["draft", "ready", "out_for_signature", "executed", "void"] as const;

export async function listAgreements(db: Db, actor: Actor, q: { status?: string; kind?: string; test?: string; q?: string; page?: number }, pageSize = 50) {
  assertStaff(actor, "crm.read");
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (q.status === "open") where.push("a.status IN ('draft','ready','out_for_signature')");
  else if (q.status && (AGREEMENT_STATUSES as readonly string[]).includes(q.status)) (where.push("a.status = ?"), params.push(q.status));
  if (q.kind && q.kind in AGREEMENT_LABEL) (where.push("a.kind = ?"), params.push(q.kind));
  if (q.test === "hide") where.push("a.is_test = 0 AND c.is_test = 0");
  else if (q.test === "only") where.push("(a.is_test = 1 OR c.is_test = 1)");
  if (q.q) {
    const like = `%${q.q.toLowerCase().slice(0, 100).replace(/[\\%_]/g, (x) => `\\${x}`)}%`;
    where.push("(lower(a.ref) LIKE ? ESCAPE '\\' OR lower(a.title) LIKE ? ESCAPE '\\' OR lower(c.name) LIKE ? ESCAPE '\\')");
    params.push(like, like, like);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const page = Math.max(1, Math.floor(q.page ?? 1));
  const [rows, total] = await Promise.all([
    db.all<{ id: string; ref: string; title: string; kind: AgreementKind; status: string; provider: string; executed_at: string | null; created_at: string; updated_at: string; is_test: number | string; company_id: string; company: string; co_test: number | string; opportunity_id: string; opp_ref: string; proposal_ref: string | null }>(
      `SELECT a.id, a.ref, a.title, a.kind, a.status, a.provider, a.executed_at, a.created_at, a.updated_at, a.is_test, c.id AS company_id, c.name AS company, c.is_test AS co_test, o.id AS opportunity_id, o.ref AS opp_ref, p.ref AS proposal_ref
       FROM agreements a JOIN companies c ON c.id = a.company_id JOIN opportunities o ON o.id = a.opportunity_id LEFT JOIN proposals p ON p.id = a.proposal_id
       ${w} ORDER BY a.updated_at DESC, a.id LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`,
      params,
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n FROM agreements a JOIN companies c ON c.id = a.company_id ${w}`, params),
  ]);
  return { rows, total: Number(total?.n ?? 0), page, pages: Math.max(1, Math.ceil(Number(total?.n ?? 0) / pageSize)) };
}

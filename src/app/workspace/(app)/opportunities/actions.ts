"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireDb } from "@/server/db";
import type { Db } from "@/server/db";
import { addNote, addTask, createContact, moveStage, updateOpportunity } from "@/server/crm";
import type { OpportunityRow } from "@/server/crm";
import { PATHS, STAGES } from "@/server/lifecycle";
import type { EngagementType, Stage } from "@/server/lifecycle";
import { editQualificationFact, runQualification } from "@/server/qualification";
import { requestAudit } from "@/server/audit";
import { createProposal, MODULES } from "@/server/proposals";
import type { ModuleId } from "@/server/proposals";
import { AGREEMENT_LABEL, prepareAgreement, recordExecution, sendForSignature, testAdapterSign, voidAgreement } from "@/server/agreements";
import type { AgreementKind, Provider } from "@/server/agreements";
import { drainAll } from "@/server/handlers";
import type { ActionResult } from "@/components/workspace/forms";
import { choiceField, dateField, dollarsField, errorMessage, idField, InputError, staffFor, textField } from "@/components/workspace/crm/server";

/**
 * Opportunity workspace mutations. Each one: authenticate and authorize with
 * requireStaff (via staffFor), parse the form strictly, call the domain
 * service (which re-checks authority), then refresh the affected pages and,
 * where the service emitted events, drain them after the response.
 */

const OPP_PAGE = "/workspace/(app)/opportunities/[id]";

function refresh(oppId?: string) {
  if (oppId) revalidatePath(`/workspace/opportunities/${oppId}`);
  else revalidatePath(OPP_PAGE, "page");
  revalidatePath("/workspace/opportunities");
  revalidatePath("/workspace/pipeline");
}

const drainLater = (db: Db) =>
  after(async () => {
    try {
      await drainAll(db);
    } catch (e) {
      console.error("drainAll after opportunity action failed", e);
    }
  });

const STAGE_IDS = Object.keys(STAGES) as Stage[];
const ENGAGEMENT_IDS = Object.keys(PATHS) as EngagementType[];
const MODULE_IDS = Object.keys(MODULES) as ModuleId[];
const AGREEMENT_KINDS = Object.keys(AGREEMENT_LABEL) as AgreementKind[];
const PROVIDERS: Provider[] = ["manual", "test", "signpro"];

/* ---- Stage ------------------------------------------------------------------- */

export async function moveStageAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string;
  let target: Stage;
  try {
    oppId = idField(form, "opportunityId", "opp");
    target = choiceField(form, "target", STAGE_IDS, "Stage");
    if (target === "lost") throw new InputError("Use “Close (not pursued)” to close an opportunity.");
    const reason = textField(form, "reason", { label: "Exception reason", max: 1000 }) ?? undefined;
    const db = await requireDb();
    await moveStage(db, staff, oppId, target, { reason });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: `Moved to ${STAGES[target].name}.` };
}

export async function closeOpportunityAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string;
  try {
    oppId = idField(form, "opportunityId", "opp");
    const lostReason = textField(form, "lostReason", { label: "Reason for closing", max: 1000, required: true, min: 3 })!;
    const db = await requireDb();
    await moveStage(db, staff, oppId, "lost", { lostReason });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: "Closed — not pursued." };
}

/* ---- Edit -------------------------------------------------------------------- */

export async function updateOpportunityAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string;
  let changed: string[] = [];
  try {
    oppId = idField(form, "opportunityId", "opp");
    const db = await requireDb();
    const o = await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [oppId]);
    if (!o) throw new InputError("Opportunity not found.");

    const title = textField(form, "title", { label: "Title", max: 200, required: true, min: 3 })!;
    const ownerRaw = textField(form, "ownerId", { label: "Owner", max: 80 });
    let owner_id: string | null = null;
    if (ownerRaw) {
      owner_id = idField(form, "ownerId", "usr");
      const u = await db.get<{ id: string }>("SELECT id FROM users WHERE id = ? AND kind = 'staff' AND status = 'active'", [owner_id]);
      if (!u) throw new InputError("Choose an active staff member as owner.");
    }
    const engagement_type = choiceField(form, "engagementType", ENGAGEMENT_IDS, "Engagement type");
    const next_action = textField(form, "nextAction", { label: "Next action", max: 300 });
    const next_action_due = dateField(form, "nextActionDue", "Next action due");
    const value_low = dollarsField(form, "valueLow", "Estimate (low)");
    const value_high = dollarsField(form, "valueHigh", "Estimate (high)");
    const value_basis = textField(form, "valueBasis", { label: "Basis for the estimate", max: 1000 });
    if (value_low != null && value_high != null && value_low > value_high) throw new InputError("The low estimate is above the high estimate.");
    if ((value_low != null || value_high != null) && !value_basis) throw new InputError("Say what the value estimate is based on.");

    const patch: Parameters<typeof updateOpportunity>[3] = {};
    const sameDay = (a: string | null, b: string | null) => (a ?? "").slice(0, 10) === (b ?? "").slice(0, 10);
    if (title !== o.title) patch.title = title;
    if (owner_id !== (o.owner_id ?? null)) patch.owner_id = owner_id;
    if (engagement_type !== o.engagement_type) patch.engagement_type = engagement_type;
    if (next_action !== (o.next_action ?? null)) patch.next_action = next_action;
    if (!sameDay(next_action_due, o.next_action_due)) patch.next_action_due = next_action_due;
    const curLow = o.value_low == null ? null : Number(o.value_low);
    const curHigh = o.value_high == null ? null : Number(o.value_high);
    const valuesChanged = value_low !== curLow || value_high !== curHigh;
    if (valuesChanged) {
      patch.value_low = value_low;
      patch.value_high = value_high;
    }
    if (value_basis !== (o.value_basis ?? null) || (valuesChanged && value_basis)) patch.value_basis = value_basis;
    changed = Object.keys(patch);
    if (changed.length) await updateOpportunity(db, staff, oppId, patch);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: changed.length ? "Saved." : "No changes to save." };
}

/* ---- Qualification ------------------------------------------------------------ */

export async function rerunQualificationAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  // runQualification itself does not check authority; this action is the gate.
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string;
  let version: number;
  try {
    oppId = idField(form, "opportunityId", "opp");
    const db = await requireDb();
    ({ version } = await runQualification(db, staff, oppId));
    drainLater(db);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: `Qualification v${version} recorded (rules-v1).` };
}

/* ---- Audit -------------------------------------------------------------------- */

export async function requestAuditAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("audit.run");
  if (!staff) return { error };
  let oppId: string;
  try {
    oppId = idField(form, "opportunityId", "opp");
    const url = textField(form, "url", { label: "Website address", max: 300 }) ?? undefined;
    const db = await requireDb();
    await requestAudit(db, staff, oppId, url);
    // The audit runs as an event handler; drain after the response so it actually runs.
    drainLater(db);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: "Audit queued. It runs now in the background; reload in a few seconds to see the result." };
}

/* ---- Proposals ---------------------------------------------------------------- */

export async function draftProposalAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("proposal.write");
  if (!staff) return { error };
  let proposalId: string;
  let oppId: string;
  try {
    oppId = idField(form, "opportunityId", "opp");
    const moduleId = choiceField(form, "module", MODULE_IDS, "Proposal module");
    const db = await requireDb();
    proposalId = await createProposal(db, staff, oppId, moduleId);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  redirect(`/workspace/proposals/${proposalId}`);
}

/* ---- Agreements --------------------------------------------------------------- */

export async function prepareAgreementAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("agreement.write");
  if (!staff) return { error };
  let oppId: string;
  let kind: AgreementKind;
  try {
    oppId = idField(form, "opportunityId", "opp");
    kind = choiceField(form, "kind", AGREEMENT_KINDS, "Agreement type");
    const db = await requireDb();
    await prepareAgreement(db, staff, oppId, kind);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: `${AGREEMENT_LABEL[kind]} prepared from template. Not binding until executed.` };
}

export async function sendForSignatureAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("agreement.write");
  if (!staff) return { error };
  let provider: Provider;
  try {
    const agreementId = idField(form, "agreementId", "agr");
    provider = choiceField(form, "provider", PROVIDERS, "Signature provider");
    const name = textField(form, "signerName", { label: "Signer name", max: 160, required: true })!;
    const email = textField(form, "signerEmail", { label: "Signer email", max: 254, required: true })!;
    const db = await requireDb();
    await sendForSignature(db, staff, agreementId, provider, { name, email });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh();
  return { ok: true, message: provider === "test" ? "Out for signature via the TEST adapter." : "Marked out for signature. Send the document through the studio's own process." };
}

export async function testSignAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("agreement.write");
  if (!staff) return { error };
  try {
    const agreementId = idField(form, "agreementId", "agr");
    const db = await requireDb();
    await testAdapterSign(db, staff, agreementId);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh();
  return { ok: true, message: "TEST adapter recorded a simulated signature. Execution still needs an authorized person." };
}

export async function recordExecutionAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("agreement.execute");
  if (!staff) return { error };
  try {
    const agreementId = idField(form, "agreementId", "agr");
    const db = await requireDb();
    const a = await db.get<{ provider: string }>("SELECT provider FROM agreements WHERE id = ?", [agreementId]);
    if (!a) throw new InputError("Agreement not found.");
    let evidence: { signedBy: string; signedAt: string; method: string; reference: string } | undefined;
    if (a.provider !== "test") {
      const signedBy = textField(form, "signedBy", { label: "Signed by", max: 200, required: true })!;
      const signedAtRaw = textField(form, "signedAt", { label: "Signed at", max: 30, required: true })!;
      const t = Date.parse(signedAtRaw);
      if (Number.isNaN(t)) throw new InputError("Signed at: use a valid date and time.");
      if (t > Date.now() + 5 * 60_000) throw new InputError("Signed at cannot be in the future.");
      const method = textField(form, "method", { label: "Signature method", max: 120, required: true })!;
      const reference = textField(form, "reference", { label: "Reference", max: 200, required: true })!;
      evidence = { signedBy, signedAt: new Date(t).toISOString(), method, reference };
    }
    // Test agreements carry the test adapter's own evidence; recordExecution reads it.
    await recordExecution(db, staff, agreementId, evidence);
    drainLater(db);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh();
  revalidatePath("/workspace");
  return { ok: true, message: "Execution recorded. The opportunity is won; onboarding starts." };
}

export async function voidAgreementAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("agreement.write");
  if (!staff) return { error };
  try {
    const agreementId = idField(form, "agreementId", "agr");
    const reason = textField(form, "reason", { label: "Reason", max: 200, required: true, min: 3 })!;
    const db = await requireDb();
    await voidAgreement(db, staff, agreementId, reason);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh();
  return { ok: true, message: "Agreement voided." };
}

/* ---- Tasks and notes ------------------------------------------------------------ */

export async function addTaskAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string;
  try {
    oppId = idField(form, "opportunityId", "opp");
    const title = textField(form, "title", { label: "Task", max: 300, required: true })!;
    const dueAt = dateField(form, "dueAt", "Due date");
    const assigneeRaw = textField(form, "assigneeId", { label: "Assignee", max: 80 });
    const db = await requireDb();
    let assigneeId: string | null = null;
    if (assigneeRaw) {
      assigneeId = idField(form, "assigneeId", "usr");
      const u = await db.get<{ id: string }>("SELECT id FROM users WHERE id = ? AND kind = 'staff' AND status = 'active'", [assigneeId]);
      if (!u) throw new InputError("Choose an active staff member.");
    }
    const exists = await db.get<{ id: string }>("SELECT id FROM opportunities WHERE id = ?", [oppId]);
    if (!exists) throw new InputError("Opportunity not found.");
    await addTask(db, staff, { title, dueAt, assigneeId, opportunityId: oppId });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  revalidatePath("/workspace/tasks");
  return { ok: true, message: "Task added." };
}

export async function addNoteAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string;
  let kind: "note" | "discovery.notes";
  try {
    oppId = idField(form, "opportunityId", "opp");
    kind = choiceField(form, "kind", ["note", "discovery.notes"] as const, "Note type");
    const body = textField(form, "body", { label: "Note", max: 8000, required: true })!;
    const db = await requireDb();
    await addNote(db, staff, oppId, body, kind);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: kind === "discovery.notes" ? "Discovery notes recorded." : "Note added." };
}

/* ---- Qualification facts ------------------------------------------------------------ */

export async function editFactAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string;
  let version: number;
  try {
    oppId = idField(form, "opportunityId", "opp");
    const picked = textField(form, "fact", { label: "Fact", max: 80, required: true })!;
    const label = picked === "__new" ? textField(form, "newLabel", { label: "New fact name", max: 80, required: true, min: 2 })! : picked;
    const value = textField(form, "value", { label: "Value", max: 400, required: true })!;
    const provenance = choiceField(form, "provenance", ["provided", "verified", "unknown"] as const, "Source");
    const evidence = textField(form, "evidence", { label: "Evidence", max: 300 }) ?? "";
    ({ version } = await editQualificationFact(await requireDb(), staff, oppId, { label, value, provenance, evidence }));
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: `Recorded as qualification v${version}. The rules' output is kept in earlier versions.` };
}

/* ---- Contact ------------------------------------------------------------------------- */

export async function setContactAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string;
  try {
    oppId = idField(form, "opportunityId", "opp");
    const contactId = idField(form, "contactId", "ct");
    await updateOpportunity(await requireDb(), staff, oppId, { contact_id: contactId });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  refresh(oppId);
  return { ok: true, message: "Contact set." };
}

export async function addContactAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let oppId: string | null = null;
  let companyId: string;
  try {
    companyId = idField(form, "companyId", "co");
    oppId = form.get("opportunityId") ? idField(form, "opportunityId", "opp") : null;
    const name = textField(form, "name", { label: "Name", max: 160, required: true })!;
    const email = textField(form, "email", { label: "Email", max: 254, required: true })!;
    const roleTitle = textField(form, "roleTitle", { label: "Role", max: 120 });
    const phone = textField(form, "phone", { label: "Phone", max: 40 });
    await createContact(await requireDb(), staff, { companyId, name, email, roleTitle, phone, opportunityId: oppId });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  if (oppId) refresh(oppId);
  revalidatePath(`/workspace/companies/${companyId}`);
  revalidatePath("/workspace/contacts");
  return { ok: true, message: oppId ? "Contact added and set on this opportunity." : "Contact added." };
}

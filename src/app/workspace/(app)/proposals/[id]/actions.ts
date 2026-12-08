"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan, type StaffCapability } from "@/server/auth/roles";
import { drainAll } from "@/server/handlers";
import { approveProposal, getProposal, saveVersion, shareProposal, submitForReview, withdrawProposal } from "@/server/proposals";
import type { PriceLine, ProposalContent } from "@/server/proposals";
import type { ActionResult } from "@/components/workspace/forms";

/**
 * Proposal builder actions. Each checks the capability up front and returns
 * a readable refusal; the domain re-checks capability and policy itself.
 */

async function guard(cap: StaffCapability) {
  const staff = await requireStaff(); // redirects to sign-in when there is no session
  if (!staffCan(staff.role, cap)) return { error: `Your role (${staff.role}) does not include ${cap}.` } as const;
  return { staff } as const;
}

const fail = (e: unknown): ActionResult => ({ error: e instanceof Error && e.message ? e.message : "Something went wrong." });
const pid = (form: FormData) => String(form.get("id") ?? "").slice(0, 64);
const refresh = (id: string) => {
  revalidatePath(`/workspace/proposals/${id}`);
  revalidatePath(`/workspace/proposals/${id}/preview`);
};
const drainLater = () =>
  after(async () => {
    try {
      await drainAll(await requireDb());
    } catch {
      // The scheduled runner retries undelivered events.
    }
  });

/* ---- Parsing the editor ---------------------------------------------------- */

const text = (form: FormData, k: string, max = 8000) => String(form.get(k) ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);

/** One item per line; leading bullets pasted from documents are dropped. */
const lines = (form: FormData, k: string) =>
  text(form, k, 20000)
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*•–]|\d+[.)])\s+/, "").trim())
    .filter(Boolean)
    .slice(0, 60)
    .map((l) => l.slice(0, 600));

const CADENCES: PriceLine["cadence"][] = ["one_time", "monthly", "milestone"];

/** "12,500" / "$12,500.50" → cents. Empty → null (not yet priced). */
function toCents(raw: string): number | null | "invalid" {
  const v = raw.replace(/[\s,$€£]/g, "");
  if (!v) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return "invalid";
  const n = Math.round(Number(v) * 100);
  return Number.isFinite(n) && n <= 100_000_000_00 ? n : "invalid";
}

function parseContent(form: FormData, base: ProposalContent): ProposalContent | string {
  const names = form.getAll("phase_name").map(String);
  const details = form.getAll("phase_detail").map(String);
  const phases = names
    .map((n, i) => ({ name: n.trim().slice(0, 160), detail: (details[i] ?? "").trim().slice(0, 1200) }))
    .filter((p) => p.name || p.detail);
  if (phases.some((p) => !p.name)) return "Every phase needs a name.";

  const labels = form.getAll("line_label").map(String);
  const amounts = form.getAll("line_amount").map(String);
  const cadences = form.getAll("line_cadence").map(String);
  const priceLines: PriceLine[] = [];
  for (let i = 0; i < labels.length; i++) {
    const label = labels[i].trim().slice(0, 200);
    const rawAmount = (amounts[i] ?? "").trim();
    if (!label && !rawAmount) continue;
    if (!label) return `Price line ${i + 1} has an amount but no label.`;
    const cents = toCents(rawAmount);
    if (cents === "invalid") return `“${label}”: enter the amount as a plain number, e.g. 12500 or 12500.50.`;
    const cadence = CADENCES.includes(cadences[i] as PriceLine["cadence"]) ? (cadences[i] as PriceLine["cadence"]) : "one_time";
    priceLines.push({ label, amountCents: cents, cadence });
  }

  const currency = text(form, "currency", 3).toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) return "Choose a currency.";
  const validDays = Math.round(Number(text(form, "validDays", 4)));
  if (!Number.isFinite(validDays) || validDays < 1 || validDays > 90) return "Validity must be between 1 and 90 days.";
  const clientName = text(form, "clientName", 160);
  if (!clientName) return "The client name is required: it appears on the cover and in the acceptance statement.";

  return {
    ...base,
    clientName,
    contactName: text(form, "contactName", 160),
    executiveSummary: text(form, "executiveSummary"),
    understanding: text(form, "understanding"),
    challenges: lines(form, "challenges"),
    solution: text(form, "solution"),
    objectives: lines(form, "objectives"),
    scope: lines(form, "scope"),
    deliverables: lines(form, "deliverables"),
    approach: text(form, "approach"),
    phases,
    responsibilities: { studio: lines(form, "studio"), client: lines(form, "client") },
    dependencies: lines(form, "dependencies"),
    exclusions: lines(form, "exclusions"),
    investment: { currency, lines: priceLines, note: text(form, "investmentNote", 2000) },
    paymentSchedule: lines(form, "paymentSchedule"),
    acceptance: lines(form, "acceptance"),
    nextSteps: lines(form, "nextSteps"),
    validDays,
    drafting: "rules",
  };
}

/* ---- Actions ------------------------------------------------------------------ */

export async function saveDraft(_: ActionResult, form: FormData): Promise<ActionResult> {
  const g = await guard("proposal.write");
  if ("error" in g) return g;
  const id = pid(form);
  const note = text(form, "note", 300);
  if (note.length < 3) return { error: "Add a short change note (what changed and why)." };
  try {
    const db = await requireDb();
    const current = await getProposal(db, id);
    if (!current) return { error: "Proposal not found." };
    const base = current.versions[0]?.content;
    if (!base) return { error: "This proposal has no versions to build on." };
    const content = parseContent(form, base);
    if (typeof content === "string") return { error: content };
    const v = await saveVersion(db, g.staff, id, content, note);
    refresh(id);
    return { ok: true, message: `Saved as version ${v}. Approval was cleared; submit it for approval when ready.` };
  } catch (e) {
    return fail(e);
  }
}

export async function submitAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const g = await guard("proposal.write");
  if ("error" in g) return g;
  const id = pid(form);
  try {
    await submitForReview(await requireDb(), g.staff, id);
    refresh(id);
    return { ok: true, message: "Submitted. Someone with approval authority can now review it." };
  } catch (e) {
    return fail(e);
  }
}

export async function approveAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const g = await guard("proposal.approve");
  if ("error" in g) return g;
  const id = pid(form);
  try {
    await approveProposal(await requireDb(), g.staff, id);
    drainLater();
    refresh(id);
    return { ok: true, message: "Approved. This version can now be shared." };
  } catch (e) {
    return fail(e);
  }
}

async function absoluteUrl(path: string) {
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host")?.split(",")[0]?.trim() || h.get("host");
    if (!host || !/^[\w.-]+(:\d+)?$/.test(host)) return path;
    const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() || (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? "http" : "https");
    return `${proto === "http" ? "http" : "https"}://${host}${path}`;
  } catch {
    return path;
  }
}

export async function shareAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const g = await guard("proposal.share");
  if ("error" in g) return g;
  const id = pid(form);
  const days = Math.round(Number(form.get("days") ?? 30));
  if (!Number.isFinite(days) || days < 1 || days > 90) return { error: "Choose an expiry between 1 and 90 days." };
  try {
    const raw = await shareProposal(await requireDb(), g.staff, id, days);
    drainLater();
    refresh(id);
    return {
      ok: true,
      message: `Secure link generated, valid for ${days} day${days === 1 ? "" : "s"}. It was not emailed: copy it and send it to the client yourself. Any earlier link no longer works.`,
      secret: await absoluteUrl(`/p/${raw}`),
    };
  } catch (e) {
    return fail(e);
  }
}

export async function withdrawAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const g = await guard("proposal.write");
  if ("error" in g) return g;
  const id = pid(form);
  try {
    await withdrawProposal(await requireDb(), g.staff, id);
    refresh(id);
    return { ok: true, message: "Withdrawn. The client link no longer works." };
  } catch (e) {
    return fail(e);
  }
}

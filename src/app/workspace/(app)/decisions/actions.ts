"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { DECISIONS, IMPORT_MAX_BYTES, STATUSES, importDeskExport, recordDecision, resolveImport } from "@/server/commercial/decisions";
import type { ActionResult } from "@/components/workspace/forms";
import { choiceField, errorMessage, staffFor, textField } from "@/components/workspace/crm/server";

/**
 * Founder decisions register actions. `policy.write` is founder-only in the
 * role matrix; the domain checks the founder role again and refuses
 * everyone else. Nothing here activates anything: it records.
 */
const run = async (fn: (staff: NonNullable<Awaited<ReturnType<typeof staffFor>>["staff"]>) => Promise<string>): Promise<ActionResult> => {
  const { staff, error } = await staffFor("policy.write");
  if (!staff) return { error: error === "You don't have permission to do that." ? "Only a founder records decisions. Executives can read the register." : error };
  try {
    const message = await fn(staff);
    revalidatePath("/workspace/decisions");
    return { ok: true, message };
  } catch (e) {
    return { error: errorMessage(e) };
  }
};

const KEYS = DECISIONS.map((d) => d.key);

export async function recordDecisionAction(_: ActionResult, form: FormData) {
  return run(async (staff) => {
    const key = choiceField(form, "key", KEYS, "Decision");
    const status = choiceField(form, "status", STATUSES, "Status");
    await recordDecision(await requireDb(), staff, key, status, textField(form, "note", { label: "Note", max: 1000 }) ?? "");
    return "Recorded. Nothing was activated: the step that acts on it is done by a person where the entry says.";
  });
}

export async function importDecisionsAction(_: ActionResult, form: FormData) {
  return run(async (staff) => {
    const file = form.get("file");
    let raw = "";
    if (file && typeof file !== "string" && file.size > 0) {
      if (file.size > IMPORT_MAX_BYTES) throw new Error(`The export is larger than ${IMPORT_MAX_BYTES / 1024} KB.`);
      raw = await file.text();
    } else {
      const pasted = form.get("json");
      if (typeof pasted === "string") raw = pasted;
    }
    if (!raw.trim()) throw new Error("Choose the export file, or paste its contents.");
    const r = await importDeskExport(await requireDb(), staff, raw);
    return `Imported the desk export of ${r.exportedAt.slice(0, 10)}: ${r.proposals} proposal${r.proposals === 1 ? "" : "s"} to confirm or discard${r.ignored ? ` (${r.ignored} unrecorded entr${r.ignored === 1 ? "y" : "ies"} ignored)` : ""}. No status changed.`;
  });
}

export async function resolveImportAction(_: ActionResult, form: FormData) {
  return run(async (staff) => {
    const id = textField(form, "pending", { label: "Proposal", max: 80, required: true })!;
    const choice = choiceField(form, "choice", ["confirm", "discard"] as const, "Choice");
    const r = await resolveImport(await requireDb(), staff, id, choice);
    return r.status ? "Confirmed and recorded. Nothing was activated." : "Discarded. The status is unchanged.";
  });
}

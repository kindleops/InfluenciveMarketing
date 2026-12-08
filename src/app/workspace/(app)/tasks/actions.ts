"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { completeTask } from "@/server/crm";
import type { ActionResult } from "@/components/workspace/forms";
import { errorMessage, idField, InputError, staffFor } from "@/components/workspace/crm/server";

/** Mark a task done. Same authority as the domain service (crm.read), which re-checks it. */
export async function completeTaskAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.read");
  if (!staff) return { error };
  let oppId: string | null = null;
  let companyId: string | null = null;
  try {
    const taskId = idField(form, "taskId", "tsk");
    const db = await requireDb();
    const t = await db.get<{ status: string; opportunity_id: string | null; company_id: string | null }>("SELECT status, opportunity_id, company_id FROM tasks WHERE id = ?", [taskId]);
    if (!t) throw new InputError("Task not found.");
    if (t.status !== "open") throw new InputError("That task is already closed.");
    oppId = t.opportunity_id;
    companyId = t.company_id;
    await completeTask(db, staff, taskId);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  revalidatePath("/workspace/tasks");
  if (oppId) revalidatePath(`/workspace/opportunities/${oppId}`);
  if (companyId) revalidatePath(`/workspace/companies/${companyId}`);
  revalidatePath("/workspace");
  return { ok: true, message: "Done." };
}

"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { deleteView, saveView, VIEW_SCOPES } from "@/server/views";
import type { ViewScope } from "@/server/views";
import type { ActionResult } from "@/components/workspace/forms";
import { choiceField, errorMessage, idField, staffFor, textField } from "@/components/workspace/crm/server";

/** Saved views belong to the person saving them; the domain scopes every read and delete to them. */

const PATHS: Record<ViewScope, string> = {
  pipeline: "/workspace/pipeline",
  opportunities: "/workspace/opportunities",
  proposals: "/workspace/proposals",
  agreements: "/workspace/agreements",
};

export async function saveViewAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.read");
  if (!staff) return { error };
  let scope: ViewScope;
  try {
    scope = choiceField(form, "scope", VIEW_SCOPES, "View scope");
    const name = textField(form, "name", { label: "View name", max: 60, required: true, min: 2 })!;
    const query = textField(form, "query", { label: "Filters", max: 2000 }) ?? "";
    await saveView(await requireDb(), staff, { scope, name, query });
  } catch (e) {
    return { error: errorMessage(e) };
  }
  revalidatePath(PATHS[scope]);
  return { ok: true, message: "View saved. Only you can see it." };
}

export async function deleteViewAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.read");
  if (!staff) return { error };
  let scope: ViewScope;
  try {
    scope = choiceField(form, "scope", VIEW_SCOPES, "View scope");
    const viewId = idField(form, "viewId", "svw");
    await deleteView(await requireDb(), staff, viewId);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  revalidatePath(PATHS[scope]);
  return { ok: true, message: "View deleted." };
}

"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { markRead, markUnread, setPrefs, setResolved } from "@/server/notifications";
import type { ActionResult } from "@/components/workspace/forms";

/** Every action acts on the signed-in person's own notifications only (enforced in the domain). */
export async function markReadAction(ids: string[] | "all") {
  const staff = await requireStaff();
  const db = await requireDb();
  const list = ids === "all" ? "all" : (Array.isArray(ids) ? ids : []).map(String).slice(0, 100);
  const n = await markRead(db, staff, list);
  revalidatePath("/workspace/notifications");
  return n;
}

export async function markAllReadAction(_: ActionResult, __: FormData): Promise<ActionResult> {
  const staff = await requireStaff();
  const n = await markRead(await requireDb(), staff, "all");
  revalidatePath("/workspace/notifications");
  return { ok: true, message: n ? `Marked ${n} as read.` : "Nothing unread." };
}

export async function toggleReadAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff();
  const db = await requireDb();
  const id = String(form.get("id") ?? "");
  const n = form.get("read") === "1" ? await markRead(db, staff, [id]) : await markUnread(db, staff, id);
  revalidatePath("/workspace/notifications");
  return n ? { ok: true, message: "Updated." } : { error: "That notification was not found." };
}

export async function resolveAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff();
  const id = String(form.get("id") ?? "");
  const resolved = form.get("resolved") !== "0";
  const n = await setResolved(await requireDb(), staff, id, resolved);
  revalidatePath("/workspace/notifications");
  return n ? { ok: true, message: resolved ? "Resolved." : "Reopened." } : { error: "That notification was not found." };
}

export async function prefsAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff();
  const prefs: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (k.startsWith("pref:")) prefs[k.slice(5)] = String(v);
  const n = await setPrefs(await requireDb(), staff, prefs);
  revalidatePath("/workspace/notifications");
  return { ok: true, message: n ? "Preferences saved." : "Nothing to save." };
}

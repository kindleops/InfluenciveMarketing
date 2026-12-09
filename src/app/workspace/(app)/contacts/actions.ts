"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { updateContact } from "@/server/crm";
import type { ContactRow } from "@/server/crm";
import type { ActionResult } from "@/components/workspace/forms";
import { errorMessage, idField, InputError, staffFor, textField } from "@/components/workspace/crm/server";

/** Edit a contact's name, role and phone. Email is the matching key for inquiries and is not edited here. */
export async function updateContactAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { staff, error } = await staffFor("crm.write");
  if (!staff) return { error };
  let contactId: string;
  let changed = 0;
  try {
    contactId = idField(form, "contactId", "ct");
    const db = await requireDb();
    const c = await db.get<ContactRow>("SELECT * FROM contacts WHERE id = ?", [contactId]);
    if (!c) throw new InputError("Contact not found.");
    const name = textField(form, "name", { label: "Name", max: 160, required: true })!;
    const role_title = textField(form, "roleTitle", { label: "Role", max: 120 });
    const phone = textField(form, "phone", { label: "Phone", max: 40 });
    const patch: Parameters<typeof updateContact>[3] = {};
    if (name !== c.name) patch.name = name;
    if (role_title !== (c.role_title ?? null)) patch.role_title = role_title;
    if (phone !== (c.phone ?? null)) patch.phone = phone;
    changed = Object.keys(patch).length;
    if (changed) await updateContact(db, staff, contactId, patch);
  } catch (e) {
    return { error: errorMessage(e) };
  }
  revalidatePath(`/workspace/contacts/${contactId}`);
  revalidatePath("/workspace/contacts");
  return { ok: true, message: changed ? "Saved." : "No changes to save." };
}

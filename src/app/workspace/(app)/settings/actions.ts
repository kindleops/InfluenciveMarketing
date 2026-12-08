"use server";

import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { decide, DEFAULT_POLICIES, setPolicy, type Mode, type PolicyAction } from "@/server/policy";
import { STAFF_LABEL, type StaffRole } from "@/server/auth/roles";
import { createUser, findUserByEmail } from "@/server/auth/users";
import { passwordProblem } from "@/server/auth/password";
import { record } from "@/server/activity";
import type { ActionResult } from "@/components/workspace/forms";
import { denied, email as parseEmail, Invalid, oneOf, problem, text } from "@/components/workspace/delivery/parse";

/** Authority settings: founder only. Every change is recorded on the activity log. */

const ROLES = Object.keys(STAFF_LABEL) as StaffRole[];
const MODES: Mode[] = ["auto", "draft_only", "approval", "deny"];

export async function setPolicyAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("policy.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const action = oneOf(form, "action", DEFAULT_POLICIES.map((p) => p.action) as PolicyAction[], "Unknown policy.");
    const mode = oneOf(form, "mode", MODES, "Choose a mode.");
    const approvers = ROLES.filter((r) => form.get(`approver_${r}`) === "on");
    if (mode === "approval" && !approvers.length) throw new Invalid("An approval policy needs at least one approver role.");
    const db = await requireDb();
    const d = await decide(db, "policy.change", staff.role);
    if (!d.allowed) throw new Invalid(d.reason);
    await setPolicy(db, action, mode, mode === "approval" || mode === "draft_only" ? approvers : [], staff.id);
    const label = DEFAULT_POLICIES.find((p) => p.action === action)!.label;
    await record(db, staff, {
      kind: "policy.changed",
      summary: `Policy "${label}" set to ${mode.replace("_", " ")}${approvers.length && mode !== "auto" && mode !== "deny" ? ` (approvers: ${approvers.map((r) => STAFF_LABEL[r]).join(", ")})` : ""} by ${staff.name}.`,
      detail: { action, mode, approvers },
    });
    revalidatePath("/workspace/settings");
    revalidatePath("/workspace/billing");
    return { ok: true, message: "Policy saved." };
  } catch (e) {
    return problem(e);
  }
}

export async function addStaffAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("users.manage").catch(denied);
  if ("error" in staff) return staff;
  try {
    const name = text(form, "name", { max: 120, required: "Add their name." });
    const address = parseEmail(form, "email");
    const role = oneOf(form, "role", ROLES, "Choose a role.");
    const pw = form.get("password");
    const password = typeof pw === "string" ? pw : "";
    const pwProblem = passwordProblem(password);
    if (pwProblem) throw new Invalid(`Initial password: ${pwProblem}`);
    const db = await requireDb();
    if (await findUserByEmail(db, address)) throw new Invalid("An account with that email already exists.");
    const userId = await createUser(db, { email: address, name, kind: "staff", staffRole: role, password });
    await record(db, staff, { kind: "user.created", summary: `${name} added as ${STAFF_LABEL[role]} by ${staff.name}.`, entity: { kind: "user", id: userId } });
    revalidatePath("/workspace/settings");
    return { ok: true, message: `${name} can now sign in at /workspace/login. Share the initial password privately; nothing was emailed.` };
  } catch (e) {
    return problem(e);
  }
}

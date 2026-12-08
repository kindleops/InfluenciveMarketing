"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { drainAll } from "@/server/handlers";
import { addDeliverable, completeOnboardingItem, issueInvitation, postMessage, setMilestoneStatus, setProjectHealth, startThread, submitDeliverable } from "@/server/delivery";
import { adapterInUse, CAPABILITY_LABEL, createAssignment, testAdapterUpdate, type Capability } from "@/server/workforce";
import { emailProvider } from "@/server/comms";
import type { ActionResult } from "@/components/workspace/forms";
import { denied, httpsLink, email as parseEmail, Invalid, oneOf, optionalRecordId, problem, recordId, text } from "@/components/workspace/delivery/parse";
import { ASSIGNMENT_STATUSES } from "@/components/workspace/delivery/tones";

/**
 * Project operating actions. Each one: authority first, strict parsing, the
 * domain call, then a refresh. Actions that emit events drain them after
 * the response so handlers (escalations, notifications) run promptly.
 */

const refresh = (projectId: string) => {
  revalidatePath(`/workspace/projects/${projectId}`);
  revalidatePath("/workspace/projects");
};

async function projectRow(projectId: string) {
  const db = await requireDb();
  const p = await db.get<{ id: string; company_id: string; ref: string }>("SELECT id, company_id, ref FROM projects WHERE id = ?", [projectId]);
  if (!p) throw new Invalid("Project not found.");
  return { db, p };
}

export async function setHealthAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const h = oneOf(form, "health", ["on_track", "at_risk", "blocked"] as const, "Choose a health state.");
    const reason = text(form, "reason", { max: 300 });
    if (h !== "on_track" && !reason) throw new Invalid("Say why the project is at risk or blocked.");
    const db = await requireDb();
    await setProjectHealth(db, staff, projectId, h, reason);
    if (h === "blocked") after(() => drainAll(db));
    refresh(projectId);
    return { ok: true, message: h === "blocked" ? "Marked blocked. Founder and executives are notified." : "Health updated." };
  } catch (e) {
    return problem(e);
  }
}

export async function setMilestoneAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const milestoneId = recordId(form, "milestoneId", "mls");
    const status = oneOf(form, "status", ["pending", "active", "done"] as const);
    const db = await requireDb();
    const m = await db.get("SELECT id FROM milestones WHERE id = ? AND project_id = ?", [milestoneId, projectId]);
    if (!m) throw new Invalid("That milestone isn't on this project.");
    await setMilestoneStatus(db, staff, milestoneId, status);
    refresh(projectId);
    return { ok: true, message: "Saved." };
  } catch (e) {
    return problem(e);
  }
}

export async function addDeliverableAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const title = text(form, "title", { max: 200, required: "Give the deliverable a title." });
    const description = text(form, "description", { max: 4000 });
    const milestoneId = optionalRecordId(form, "milestoneId", "mls");
    const link = httpsLink(form, "link");
    const { db } = await projectRow(projectId);
    if (milestoneId && !(await db.get("SELECT id FROM milestones WHERE id = ? AND project_id = ?", [milestoneId, projectId]))) throw new Invalid("That milestone isn't on this project.");
    await addDeliverable(db, staff, projectId, { title, description: description || undefined, milestoneId, link });
    refresh(projectId);
    return { ok: true, message: "Deliverable added. Submit it when it's ready for the client." };
  } catch (e) {
    return problem(e);
  }
}

export async function submitDeliverableAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const deliverableId = recordId(form, "deliverableId", "dlv");
    const db = await requireDb();
    if (!(await db.get("SELECT id FROM deliverables WHERE id = ? AND project_id = ?", [deliverableId, projectId]))) throw new Invalid("That deliverable isn't on this project.");
    await submitDeliverable(db, staff, deliverableId);
    after(() => drainAll(db));
    refresh(projectId);
    return { ok: true, message: "Submitted. It now waits for the client's decision in the portal." };
  } catch (e) {
    return problem(e);
  }
}

export async function completeOnboardingAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const itemId = recordId(form, "itemId", "onb");
    const note = text(form, "text", { max: 4000 });
    const db = await requireDb();
    const item = await db.get<{ owner: string; status: string }>("SELECT owner, status FROM onboarding_items WHERE id = ? AND project_id = ?", [itemId, projectId]);
    if (!item) throw new Invalid("That item isn't on this project.");
    if (item.owner !== "studio") throw new Invalid("The client completes this item in their portal.");
    if (item.status !== "todo") throw new Invalid("This item is already complete.");
    await completeOnboardingItem(db, staff, itemId, note);
    after(() => drainAll(db));
    refresh(projectId);
    return { ok: true, message: "Marked done." };
  } catch (e) {
    return problem(e);
  }
}

export async function issueInvitationAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("client.invite").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const address = parseEmail(form, "email");
    const name = text(form, "name", { max: 120 });
    const role = oneOf(form, "role", ["owner", "admin", "member", "viewer"] as const, "Choose a portal role.");
    const { db, p } = await projectRow(projectId);
    const raw = await issueInvitation(db, staff, p.company_id, address, name, role);
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host");
    const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
    const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || (host ? `${proto}://${host}` : "");
    const mail = emailProvider();
    refresh(projectId);
    return {
      ok: true,
      message: mail.ready
        ? "Invitation created. It was not emailed: re-issued invitations are shown here only. Send the link to the person yourself; it expires in 14 days."
        : `Invitation created and not emailed. ${mail.reason} Send the link to the person yourself; it expires in 14 days.`,
      secret: `${site}/portal/invite/${raw}`,
    };
  } catch (e) {
    return problem(e);
  }
}

export async function postMessageAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const threadId = recordId(form, "threadId", "thr");
    const body = text(form, "body", { max: 8000, required: "Write a message first." });
    const { db, p } = await projectRow(projectId);
    const th = await db.get("SELECT id FROM threads WHERE id = ? AND (project_id = ? OR (company_id = ? AND project_id IS NULL))", [threadId, projectId, p.company_id]);
    if (!th) throw new Invalid("That thread isn't on this project.");
    await postMessage(db, staff, threadId, body);
    refresh(projectId);
    return { ok: true, message: "Posted. The client sees it in their portal." };
  } catch (e) {
    return problem(e);
  }
}

export async function startThreadAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const subject = text(form, "subject", { max: 200, required: "Add a subject." });
    const body = text(form, "body", { max: 8000, required: "Write a message first." });
    const { db, p } = await projectRow(projectId);
    await startThread(db, staff, p.company_id, subject, body, projectId);
    refresh(projectId);
    return { ok: true, message: "Thread started. The client sees it in their portal." };
  } catch (e) {
    return problem(e);
  }
}

export async function createAssignmentAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("workforce.assign").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const capability = oneOf(form, "capability", Object.keys(CAPABILITY_LABEL) as Capability[], "Choose a capability.");
    const title = text(form, "title", { max: 300, required: "Give the assignment a title." });
    const brief = text(form, "brief", { max: 4000, required: "Write a brief: what is needed, and what done looks like." });
    const { db, p } = await projectRow(projectId);
    const created = await createAssignment(db, staff, { key: `manual:${projectId}:${Date.now()}`, capability, title, brief, companyId: p.company_id, projectId });
    refresh(projectId);
    const adapter = adapterInUse();
    if (!created) return { ok: true, message: "That assignment already exists; nothing new was created." };
    return { ok: true, message: adapter.id === "test" ? "Recorded on the test adapter. No agents run; nothing is being worked on automatically." : "Queued for a person to pick up. No automated workforce is connected." };
  } catch (e) {
    return problem(e);
  }
}

/** TEST ADAPTER ONLY: simulate the status report a connected workforce would send. */
export async function testAssignmentAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("workforce.assign").catch(denied);
  if ("error" in staff) return staff;
  try {
    if (adapterInUse().id !== "test") throw new Invalid("The test adapter is not in use; assignment status comes from the people doing the work.");
    const projectId = recordId(form, "projectId", "prj");
    const assignmentId = recordId(form, "assignmentId", "asg");
    const status = oneOf(form, "status", ASSIGNMENT_STATUSES, "Choose a status.");
    const result = text(form, "result", { max: 1000 });
    const db = await requireDb();
    if (!(await db.get("SELECT id FROM assignments WHERE id = ? AND project_id = ?", [assignmentId, projectId]))) throw new Invalid("That assignment isn't on this project.");
    await testAdapterUpdate(db, assignmentId, status, result ? `${result} (test, set by ${staff.name})` : undefined);
    refresh(projectId);
    return { ok: true, message: "Test status recorded." };
  } catch (e) {
    return problem(e);
  }
}

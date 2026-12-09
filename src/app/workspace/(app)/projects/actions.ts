"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { drainAll } from "@/server/handlers";
import { addDeliverable, completeOnboardingItem, inviteClientUser, postMessage, setMilestoneStatus, setProjectHealth, startThread, submitDeliverable } from "@/server/delivery";
import { adapterInUse, CAPABILITY_LABEL, createAssignment, testAdapterComplete, testAdapterUpdate, type Capability } from "@/server/workforce";
import type { ActionResult } from "@/components/workspace/forms";
import { denied, httpsLink, email as parseEmail, Invalid, oneOf, optionalRecordId, problem, recordId, text } from "@/components/workspace/delivery/parse";
import { ASSIGNMENT_STATUSES } from "@/components/workspace/delivery/tones";
import { addMilestone, addProjectTask, addRisk, decideChange, decideInternalReview, postProjectUpdate, proposeChange, requestInternalReview, RISK_SEVERITIES, RISK_STATUSES, setProjectTaskStatus, updateMilestone, updateRisk, withdrawChange } from "@/server/projects";
import { deleteFile, FileRefused, rejectFile, releaseFile } from "@/server/files";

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
    const { raw, email: sent } = await inviteClientUser(db, staff, p.company_id, address, name, role);
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host");
    const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
    const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || (host ? `${proto}://${host}` : "");
    refresh(projectId);
    return {
      ok: true,
      message:
        sent.status === "sent"
          ? `Invitation created and submitted to the email provider (${sent.reason}). The link is also shown here once; it expires in 14 days.`
          : `Invitation created; the email was ${sent.status} (${sent.reason}). Send the link to the person yourself; it expires in 14 days.`,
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
    if (status === "completed") {
      // The deliverable return path: completion hands work back for internal review.
      const a = await db.get<{ title: string }>("SELECT title FROM assignments WHERE id = ?", [assignmentId]);
      await testAdapterComplete(db, assignmentId, { title: a?.title ?? "Assignment output", description: result ?? null, result: result ? `${result} (test, set by ${staff.name})` : null });
      refresh(projectId);
      return { ok: true, message: "Test completion recorded; the deliverable is waiting for internal review." };
    }
    await testAdapterUpdate(db, assignmentId, status, result ? `${result} (test, set by ${staff.name})` : undefined);
    refresh(projectId);
    return { ok: true, message: "Test status recorded." };
  } catch (e) {
    return problem(e);
  }
}

/* ---- Project OS: status updates, milestones, tasks, review, risks, scope, files ---- */


const refreshView = (projectId: string) => {
  refresh(projectId);
};

/** Money as typed ("1,250" or "1250.50") → cents; empty → null. */
function optionalCents(form: FormData, name: string): number | null {
  const raw = text(form, name, { max: 20 }).replace(/[$,\s]/g, "");
  if (!raw) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new Invalid("Enter the amount in dollars, e.g. 2500 or 2500.50.");
  const cents = Math.round(Number(raw) * 100);
  if (!Number.isSafeInteger(cents)) throw new Invalid("That amount is too large.");
  return cents || null;
}

function optionalDay(form: FormData, name: string): string | null {
  const s = text(form, name, { max: 10 });
  if (!s) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(`${s}T12:00:00.000Z`))) throw new Invalid("Use a valid date.");
  return `${s}T12:00:00.000Z`;
}

async function onProject(table: "milestones" | "tasks" | "deliverables" | "project_risks" | "change_requests", idValue: string, projectId: string) {
  const db = await requireDb();
  // Table names come from the fixed union above, never from input.
  const row = await db.get(`SELECT id FROM ${table} WHERE id = ? AND project_id = ?`, [idValue, projectId]);
  if (!row) throw new Invalid("That record isn't on this project.");
  return db;
}

const fileProblem = (e: unknown) => (e instanceof FileRefused ? { error: e.message } : problem(e));

export async function postUpdateAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const body = text(form, "body", { max: 4000, required: "Write the update first." });
    const { db } = await projectRow(projectId);
    await postProjectUpdate(db, staff, projectId, body);
    refreshView(projectId);
    return { ok: true, message: "Posted. The client sees it on their overview." };
  } catch (e) {
    return problem(e);
  }
}

export async function addMilestoneAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const name = text(form, "name", { max: 200, required: "Name the milestone." });
    const dependsOn = optionalRecordId(form, "dependsOn", "mls");
    const { db } = await projectRow(projectId);
    await addMilestone(db, staff, projectId, { name, dueAt: optionalDay(form, "dueAt"), workstream: text(form, "workstream", { max: 80 }) || null, description: text(form, "description", { max: 2000 }) || null, dependsOn });
    refreshView(projectId);
    return { ok: true, message: "Milestone added." };
  } catch (e) {
    return problem(e);
  }
}

export async function updateMilestoneAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const milestoneId = recordId(form, "milestoneId", "mls");
    const db = await onProject("milestones", milestoneId, projectId);
    await updateMilestone(db, staff, milestoneId, {
      dueAt: optionalDay(form, "dueAt"),
      workstream: text(form, "workstream", { max: 80 }) || null,
      description: text(form, "description", { max: 2000 }) || null,
      dependsOn: optionalRecordId(form, "dependsOn", "mls"),
    });
    refreshView(projectId);
    return { ok: true, message: "Saved." };
  } catch (e) {
    return problem(e);
  }
}

export async function addTaskAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const title = text(form, "title", { max: 300, required: "A task needs a title." });
    const { db } = await projectRow(projectId);
    await addProjectTask(db, staff, projectId, {
      title,
      detail: text(form, "detail", { max: 2000 }) || null,
      milestoneId: optionalRecordId(form, "milestoneId", "mls"),
      workstream: text(form, "workstream", { max: 80 }) || null,
      assigneeId: optionalRecordId(form, "assigneeId", "usr"),
      dueAt: optionalDay(form, "dueAt"),
    });
    refreshView(projectId);
    return { ok: true, message: "Task added." };
  } catch (e) {
    return problem(e);
  }
}

export async function setTaskStatusAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const taskId = recordId(form, "taskId", "tsk");
    const status = oneOf(form, "status", ["open", "done", "cancelled"] as const);
    const db = await onProject("tasks", taskId, projectId);
    await setProjectTaskStatus(db, staff, taskId, status);
    refreshView(projectId);
    return { ok: true, message: "Saved." };
  } catch (e) {
    return problem(e);
  }
}

export async function requestReviewAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const deliverableId = recordId(form, "deliverableId", "dlv");
    const db = await onProject("deliverables", deliverableId, projectId);
    await requestInternalReview(db, staff, deliverableId);
    refreshView(projectId);
    return { ok: true, message: "Sent for internal review. It can go to the client once the review is recorded." };
  } catch (e) {
    return problem(e);
  }
}

export async function decideReviewAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const deliverableId = recordId(form, "deliverableId", "dlv");
    const decision = oneOf(form, "decision", ["approved", "changes_requested"] as const, "Choose a review outcome.");
    const db = await onProject("deliverables", deliverableId, projectId);
    await decideInternalReview(db, staff, deliverableId, decision, text(form, "note", { max: 1000 }));
    refreshView(projectId);
    return { ok: true, message: decision === "approved" ? "Review recorded: ready for the client." : "Review recorded: changes needed." };
  } catch (e) {
    return problem(e);
  }
}

export async function addRiskAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const { db } = await projectRow(projectId);
    await addRisk(db, staff, projectId, {
      title: text(form, "title", { max: 200, required: "Name the risk." }),
      detail: text(form, "detail", { max: 2000 }) || null,
      severity: oneOf(form, "severity", RISK_SEVERITIES, "Choose a severity."),
      mitigation: text(form, "mitigation", { max: 2000 }) || null,
      ownerId: optionalRecordId(form, "ownerId", "usr"),
    });
    refreshView(projectId);
    return { ok: true, message: "Risk recorded." };
  } catch (e) {
    return problem(e);
  }
}

export async function updateRiskAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const riskId = recordId(form, "riskId", "rsk");
    const db = await onProject("project_risks", riskId, projectId);
    const mitigation = text(form, "mitigation", { max: 2000 });
    await updateRisk(db, staff, riskId, {
      severity: oneOf(form, "severity", RISK_SEVERITIES, "Choose a severity."),
      status: oneOf(form, "status", RISK_STATUSES, "Choose a status."),
      mitigation: mitigation || undefined,
      ownerId: optionalRecordId(form, "ownerId", "usr"),
    });
    refreshView(projectId);
    return { ok: true, message: "Saved." };
  } catch (e) {
    return problem(e);
  }
}

export async function proposeChangeAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const { db } = await projectRow(projectId);
    await proposeChange(db, staff, projectId, {
      title: text(form, "title", { max: 200, required: "Give the change a title." }),
      detail: text(form, "detail", { max: 4000 }) || null,
      impact: text(form, "impact", { max: 1000 }) || null,
      amountCents: optionalCents(form, "amount"),
    });
    refreshView(projectId);
    return { ok: true, message: "Proposed. The client decides in their portal (Approvals)." };
  } catch (e) {
    return problem(e);
  }
}

export async function decideChangeAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const changeId = recordId(form, "changeId", "chg");
    const decision = oneOf(form, "decision", ["approved", "rejected"] as const, "Choose approve or decline.");
    const db = await onProject("change_requests", changeId, projectId);
    await decideChange(db, staff, changeId, decision, text(form, "note", { max: 2000 }), { amountCents: decision === "approved" ? optionalCents(form, "amount") : null });
    refreshView(projectId);
    return { ok: true, message: decision === "approved" ? "Approved. The client sees the decision." : "Declined. The client sees the decision." };
  } catch (e) {
    return problem(e);
  }
}

export async function withdrawChangeAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("project.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const projectId = recordId(form, "projectId", "prj");
    const changeId = recordId(form, "changeId", "chg");
    const db = await onProject("change_requests", changeId, projectId);
    await withdrawChange(db, staff, changeId);
    refreshView(projectId);
    return { ok: true, message: "Withdrawn." };
  } catch (e) {
    return problem(e);
  }
}

async function fileOnProject(form: FormData) {
  const projectId = recordId(form, "projectId", "prj");
  const fileId = recordId(form, "fileId", "fil");
  const { db, p } = await projectRow(projectId);
  const f = await db.get("SELECT id FROM files WHERE id = ? AND company_id = ? AND (project_id = ? OR project_id IS NULL)", [fileId, p.company_id, projectId]);
  if (!f) throw new Invalid("That file isn't on this project.");
  return { db, projectId, fileId };
}

export async function releaseFileAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("files.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const { db, projectId, fileId } = await fileOnProject(form);
    await releaseFile(db, staff, fileId, text(form, "note", { max: 200 }));
    refreshView(projectId);
    return { ok: true, message: "Released. The file is available to the client and the team." };
  } catch (e) {
    return fileProblem(e);
  }
}

export async function rejectFileAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("files.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const { db, projectId, fileId } = await fileOnProject(form);
    await rejectFile(db, staff, fileId, text(form, "reason", { max: 300, required: "Say why; the client sees the reason." }));
    refreshView(projectId);
    return { ok: true, message: "Rejected. The stored bytes were removed and the client sees why." };
  } catch (e) {
    return fileProblem(e);
  }
}

export async function deleteFileAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("files.write").catch(denied);
  if ("error" in staff) return staff;
  try {
    const { db, projectId, fileId } = await fileOnProject(form);
    await deleteFile(db, staff, fileId);
    refreshView(projectId);
    return { ok: true, message: "Deleted. The record stays in the audit trail." };
  } catch (e) {
    return fileProblem(e);
  }
}

import type { Tone } from "@/portal/status";

/** Status → label and tone for delivery, billing and automation records. A tone never travels without its label. */
type Look = { label: string; tone: Tone };
const look = (map: Record<string, Look>, key: string): Look => map[key] ?? { label: key.replace(/_/g, " "), tone: "quiet" };

const PROJECT_STATUS: Record<string, Look> = {
  onboarding: { label: "Onboarding", tone: "progress" },
  active: { label: "Active", tone: "progress" },
  paused: { label: "Paused", tone: "quiet" },
  delivered: { label: "Delivered", tone: "done" },
  closed: { label: "Closed", tone: "quiet" },
};

const HEALTH: Record<string, Look> = {
  on_track: { label: "On track", tone: "positive" },
  at_risk: { label: "At risk", tone: "attention" },
  blocked: { label: "Blocked", tone: "blocked" },
};

const MILESTONE: Record<string, Look> = {
  pending: { label: "Not started", tone: "quiet" },
  active: { label: "In progress", tone: "progress" },
  done: { label: "Done", tone: "done" },
};

const DELIVERABLE: Record<string, Look> = {
  planned: { label: "Planned", tone: "quiet" },
  in_progress: { label: "In progress", tone: "progress" },
  submitted: { label: "Awaiting client", tone: "attention" },
  approved: { label: "Approved", tone: "positive" },
  changes_requested: { label: "Changes requested", tone: "blocked" },
};

const ASSIGNMENT: Record<string, Look> = {
  queued: { label: "Queued", tone: "quiet" },
  accepted: { label: "Accepted", tone: "progress" },
  in_progress: { label: "In progress", tone: "progress" },
  blocked: { label: "Blocked", tone: "blocked" },
  completed: { label: "Completed", tone: "done" },
  failed: { label: "Failed", tone: "blocked" },
  cancelled: { label: "Cancelled", tone: "quiet" },
};

const INVOICE: Record<string, Look> = {
  draft: { label: "Draft", tone: "quiet" },
  issued: { label: "Issued, unpaid", tone: "attention" },
  paid: { label: "Paid", tone: "positive" },
  void: { label: "Void", tone: "quiet" },
};

const EVENT: Record<string, Look> = {
  pending: { label: "Pending", tone: "quiet" },
  processing: { label: "Processing", tone: "progress" },
  done: { label: "Done", tone: "done" },
  failed: { label: "Failed, will retry", tone: "attention" },
  dead: { label: "Dead letter", tone: "blocked" },
};

const EXECUTION: Record<string, Look> = {
  ok: { label: "OK", tone: "done" },
  failed: { label: "Failed", tone: "blocked" },
  skipped: { label: "Skipped", tone: "quiet" },
};

export const projectStatus = (s: string) => look(PROJECT_STATUS, s);
export const health = (s: string) => look(HEALTH, s);
export const milestoneStatus = (s: string) => look(MILESTONE, s);
export const deliverableStatus = (s: string) => look(DELIVERABLE, s);
export const assignmentStatus = (s: string) => look(ASSIGNMENT, s);
export const invoiceStatus = (s: string) => look(INVOICE, s);
export const eventStatus = (s: string) => look(EVENT, s);
export const executionStatus = (s: string) => look(EXECUTION, s);

export const ASSIGNMENT_STATUSES = ["queued", "accepted", "in_progress", "blocked", "completed", "failed", "cancelled"] as const;

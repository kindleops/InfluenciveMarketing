import type { Tone } from "@/portal/status";

/** Status tones for commercial records that the shared format module doesn't cover. */
export const AUDIT_TONE: Record<string, Tone> = {
  queued: "quiet",
  running: "progress",
  completed: "positive",
  blocked: "attention",
  failed: "blocked",
};

export const AGREEMENT_TONE: Record<string, Tone> = {
  draft: "quiet",
  ready: "progress",
  out_for_signature: "live",
  executed: "positive",
  void: "quiet",
};

export const ASSIGNMENT_TONE: Record<string, Tone> = {
  queued: "quiet",
  accepted: "progress",
  in_progress: "progress",
  blocked: "blocked",
  completed: "done",
  failed: "blocked",
  cancelled: "quiet",
};

export const COMPANY_TONE: Record<string, Tone> = {
  prospect: "progress",
  client: "positive",
  former: "quiet",
  disqualified: "quiet",
};

export const PROJECT_TONE: Record<string, Tone> = {
  onboarding: "attention",
  active: "progress",
  paused: "quiet",
  delivered: "done",
  closed: "quiet",
};

export const SEVERITY_TONE: Record<string, Tone> = {
  high: "blocked",
  medium: "attention",
  low: "progress",
  info: "quiet",
};

/** "out_for_signature" → "Out for signature". */
export const words = (s: string | null | undefined) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/[_.]/g, " ") : "—");

/** The workforce adapter, labelled so a test run can never be mistaken for real work. */
export const ADAPTER_LABEL: Record<string, string> = {
  test: "TEST ADAPTER",
  none: "Manual queue",
  agntei: "AGNTEI (not connected)",
};

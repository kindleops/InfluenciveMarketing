import type { Tone } from "@/portal/status";
import type { Stage } from "@/server/lifecycle";

/** Shared formatting for the workspace. Amounts are integer cents. */
export const money = (cents: number | null | undefined, currency = "USD") =>
  cents == null ? "—" : new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);

export const day = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso)) : "—");

export const stamp = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso)) : "—";

export function ago(iso: string | null | undefined) {
  if (!iso) return "—";
  const s = Math.round((Date.now() - Date.parse(iso)) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return day(iso);
}

export const STAGE_TONE: Record<Stage, Tone> = {
  new: "attention",
  qualified: "progress",
  discovery: "progress",
  audit: "progress",
  architecture: "progress",
  proposal: "progress",
  negotiation: "live",
  agreement: "live",
  won: "positive",
  lost: "quiet",
};

export const PROPOSAL_TONE: Record<string, Tone> = {
  draft: "quiet",
  in_review: "attention",
  approved: "progress",
  shared: "live",
  viewed: "live",
  changes_requested: "attention",
  accepted: "positive",
  declined: "blocked",
  expired: "quiet",
  withdrawn: "quiet",
};

export const PROVENANCE_LABEL: Record<string, string> = {
  provided: "Provided by prospect",
  verified: "Verified (public source)",
  inferred: "Inference",
  unknown: "Unknown",
};

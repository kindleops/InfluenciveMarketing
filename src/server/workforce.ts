import { createHash } from "node:crypto";
import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { decide } from "./policy";
import { classify } from "./classification";
import { isProductionDeployment } from "./env-guard";
import { claimWebhook, finishWebhook, hmacSha256, verifyHmac, webhookStatus } from "./webhooks";
import { HARD_LIMITS } from "./commercial/authority";

/**
 * The workforce boundary.
 *
 * Ascervon is the commercial and client-facing system; the intended execution
 * layer is AGNTEI. Adapters:
 *
 *   none    (production default) assignments are recorded as `queued` for
 *           a person to pick up. Nothing claims to be working on them.
 *   test    a labelled adapter for tests and local runs: accepts
 *           assignments, lets a test move them through states, and returns
 *           a deliverable for internal review on completion.
 *   agntei  refuses honestly. As reviewed on 2026-12-09 (and again on
 *           2026-12-12), AGNTEI has no remote interface this system can
 *           call (see AGNTEI_MISSING; docs/phase-x/AGNTEI-WORKFORCE.md). An
 *           assignment routed to it is recorded as `failed` with the exact
 *           refusal, never silently dropped and never shown as in progress.
 *           Exception: the PULL QUEUE below, when explicitly configured.
 *           Then allowlisted assignments stay `queued` until AGNTEI claims
 *           them with a signed request. This system still never calls
 *           AGNTEI, and the adapter still reports `connected: false`, so no
 *           agent authority above level 0 can take effect.
 *
 * Interface every adapter implements, and what AGNTEI would need to provide:
 *   dispatch(assignment: capability, title, brief, context refs, idempotency key) → external id
 *   status updates (accepted, in_progress, blocked, completed, failed)
 *   deliverables / findings / review requirements attached to completion
 *   blockers and completion events delivered by a verified (signed) webhook
 */
export type Capability = "sales" | "strategy" | "engineering" | "design" | "automation" | "growth" | "quality" | "client_success" | "executive";
export type AssignmentStatus = "queued" | "accepted" | "in_progress" | "blocked" | "completed" | "failed" | "cancelled";

export const CAPABILITY_LABEL: Record<Capability, string> = {
  executive: "Executive leadership",
  sales: "Sales & business development",
  strategy: "Strategy & architecture",
  engineering: "Engineering",
  design: "Design",
  automation: "Automation",
  growth: "Growth",
  quality: "Quality assurance",
  client_success: "Client success",
};

export type AdapterId = "none" | "test" | "agntei";

/** What AGNTEI would have to expose before this adapter can dispatch anything (facts verified 2026-12-09). */
export const AGNTEI_MISSING = [
  "a hosted, network-reachable API endpoint",
  "scoped machine credentials per integration",
  "a task type for non-code work (assignments not tied to a source repository)",
  "an idempotency key and external-reference field on assignment creation",
  "signed outbound webhooks for status, blocker and completion events",
  "a deployed, authenticated control plane for remote execution",
] as const;

export const AGNTEI_REFUSAL = `AGNTEI cannot receive assignments yet. Missing: ${AGNTEI_MISSING.join("; ")}.`;

export function adapterInUse(): { id: AdapterId; label: string; connected: boolean; note: string } {
  const configured = process.env.WORKFORCE_ADAPTER?.trim() as AdapterId | undefined;
  // The test adapter can never run in a production deployment.
  const pick = configured === "test" && isProductionDeployment() ? "none" : (configured ?? (process.env.NODE_ENV === "production" ? "none" : "test"));
  if (pick === "agntei") {
    const pull = agnteiPullConfig();
    // Connected stays false even with the pull queue on: a configured queue is not a verified workforce.
    if (pull.enabled) return { id: "agntei", label: "AGNTEI (pull queue)", connected: false, note: `Pull queue on for: ${pull.capabilities.map((c) => CAPABILITY_LABEL[c]).join(", ")}${pull.scope === "test" ? " (test and fixture records only)" : ""}. Those assignments wait as queued until AGNTEI claims them with a signed request; nothing is sent from this system. Results return as drafts for internal review. Not verified as connected, so no agent authority above level 0 applies.` };
    return { id: "agntei", label: "AGNTEI", connected: false, note: `Not connected. ${AGNTEI_REFUSAL} Assignments routed here are recorded as failed with this reason.` };
  }
  if (pick === "test") return { id: "test", label: "Test adapter", connected: true, note: "TEST ADAPTER — assignments are recorded and moved by tests only. No agents run." };
  return { id: "none", label: "Manual queue", connected: true, note: "Assignments are queued for a person; no automated workforce is connected." };
}

/**
 * Dispatch to the adapter. Nothing here ever calls out. AGNTEI refuses with
 * the missing interfaces, unless the pull queue is configured and the
 * capability is on its allowlist: then the assignment simply stays queued.
 */
function dispatch(adapter: AdapterId, capability: Capability, isTest: boolean): { ok: true; pull?: boolean; held?: boolean; error?: undefined } | { ok: false; error: string } {
  if (adapter !== "agntei") return { ok: true };
  const pull = agnteiPullConfig();
  if (!pull.enabled) return { ok: false, error: AGNTEI_REFUSAL };
  if (!pull.capabilities.includes(capability)) return { ok: false, error: `${CAPABILITY_LABEL[capability]} is not on the AGNTEI pull allowlist (AGNTEI_PULL_CAPABILITIES); a person picks it up.` };
  // Test scope (the default): real prospects' and clients' work never becomes claimable; it stays queued for a person.
  if (pull.scope === "test" && !isTest) return { ok: true, held: true };
  return { ok: true, pull: true };
}

/**
 * Record an assignment (idempotent by `key`). Returns the new id, or null
 * when an assignment with that key already exists. With the AGNTEI adapter
 * the row is still written, as `failed` with the refusal, so the work is
 * visible and can be picked up by a person.
 */
export async function createAssignment(
  db: Db,
  actor: Actor,
  a: { key: string; capability: Capability; title: string; brief: string; companyId?: string | null; opportunityId?: string | null; projectId?: string | null; originEventId?: string | null; assignee?: string | null },
) {
  const d = await decide(db, "workforce.assign", actor.kind === "staff" ? actor.role : null);
  if (!d.allowed) throw new Error(d.reason);
  const adapter = adapterInUse();
  const assignmentId = id("asg");
  const t = now();
  const r = await db.run(
    "INSERT INTO assignments (id, idempotency_key, adapter, capability, title, brief, status, company_id, opportunity_id, project_id, origin_event_id, assignee, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?, 'queued', ?,?,?,?,?,?,?,?) ON CONFLICT (idempotency_key) DO NOTHING",
    [assignmentId, a.key, adapter.id, a.capability, a.title.slice(0, 300), a.brief.slice(0, 4000), a.companyId ?? null, a.opportunityId ?? null, a.projectId ?? null, a.originEventId ?? null, a.assignee?.slice(0, 200) ?? null, actor.id, t, t],
  );
  if (!r.changes) return null; // already created: idempotent
  const isTest = await classify(db, "assignments", assignmentId, { companyId: a.companyId, opportunityId: a.opportunityId, projectId: a.projectId });
  const sent = dispatch(adapter.id, a.capability, isTest);
  if (!sent.ok) await db.run("UPDATE assignments SET status = 'failed', error = ?, updated_at = ? WHERE id = ?", [sent.error, now(), assignmentId]);
  await record(db, actor, {
    kind: sent.ok ? "assignment.created" : "assignment.refused",
    summary: `${CAPABILITY_LABEL[a.capability]}: ${a.title} (${adapter.label}${adapter.id === "test" ? ", test" : ""})${sent.ok ? (sent.pull ? " — queued for AGNTEI to claim" : sent.held ? " — kept for a person (AGNTEI pull scope: test records only)" : "") : sent.error === AGNTEI_REFUSAL ? " — not dispatched: AGNTEI has no remote interface yet" : " — not dispatched: not on the AGNTEI allowlist"}`,
    companyId: a.companyId,
    opportunityId: a.opportunityId,
    projectId: a.projectId,
    entity: { kind: "assignment", id: assignmentId },
    detail: sent.ok ? undefined : { error: sent.error },
  });
  return assignmentId;
}

type AssignmentRow = { id: string; adapter: string; title: string; status: AssignmentStatus; company_id: string | null; opportunity_id: string | null; project_id: string | null };

/** Test adapter only: move an assignment, as a connected workforce would report. */
export async function testAdapterUpdate(db: Db, assignmentId: string, status: AssignmentStatus, result?: string, opts: { assignee?: string | null; error?: string | null } = {}) {
  const a = await db.get<AssignmentRow>("SELECT * FROM assignments WHERE id = ?", [assignmentId]);
  if (!a || a.adapter !== "test") throw new Error("Only test-adapter assignments can be moved this way.");
  const t = now();
  await db.run("UPDATE assignments SET status = ?, result = ?, assignee = COALESCE(?, assignee), error = ?, completed_at = ?, updated_at = ? WHERE id = ?", [
    status,
    result ?? null,
    opts.assignee ?? (status === "accepted" ? "Test adapter" : null),
    status === "failed" ? (opts.error ?? result ?? "Failed (test adapter).") : null,
    status === "completed" ? t : null,
    t,
    assignmentId,
  ]);
  await record(db, { kind: "workforce", id: null, name: "Test adapter" }, { kind: `assignment.${status}`, summary: `${a.title}: ${status.replace("_", " ")} (test adapter)`, companyId: a.company_id, opportunityId: a.opportunity_id, projectId: a.project_id, entity: { kind: "assignment", id: assignmentId } });
}

type DeliverableInput = { title: string; description?: string | null; link?: string | null; result?: string | null };

/**
 * The deliverable return path, shared by the test adapter and the AGNTEI pull
 * queue. Completes the assignment and creates a deliverable linked to it
 * (`deliverables.assignment_id`) in `in_progress` with `review_state =
 * 'pending'` (awaiting internal review): the studio reviews it before
 * anything reaches the client. Idempotent per assignment.
 */
async function returnDeliverable(db: Db, a: AssignmentRow, d: DeliverableInput, source: { name: string; titleSuffix: string; label: string }) {
  if (!a.project_id) throw new Error("A deliverable needs a project; this assignment has none.");
  if (d.link && !/^https:\/\//.test(d.link)) throw new Error("Links must be https.");
  const existing = await db.get<{ id: string }>("SELECT id FROM deliverables WHERE assignment_id = ?", [a.id]);
  if (existing) return { deliverableId: existing.id, created: false };
  const delId = id("dlv");
  const t = now();
  await db.tx(async (tx) => {
    await tx.run("INSERT INTO deliverables (id, project_id, title, description, link, status, review_state, assignment_id, created_at, updated_at) VALUES (?,?,?,?,?, 'in_progress', 'pending', ?, ?, ?)", [
      delId,
      a.project_id,
      `${d.title.trim().slice(0, 180)}${source.titleSuffix}`,
      d.description?.trim().slice(0, 4000) ?? null,
      d.link ?? null,
      a.id,
      t,
      t,
    ]);
    await tx.run("UPDATE assignments SET status = 'completed', result = ?, completed_at = ?, error = NULL, updated_at = ? WHERE id = ?", [d.result?.slice(0, 1000) ?? `Deliverable returned for internal review (${source.label}).`, t, t, a.id]);
    await record(tx, { kind: "workforce", id: null, name: source.name }, {
      kind: "assignment.completed",
      summary: `${a.title}: completed; deliverable "${d.title.trim().slice(0, 120)}" returned for internal review (${source.label})`,
      companyId: a.company_id,
      opportunityId: a.opportunity_id,
      projectId: a.project_id,
      entity: { kind: "deliverable", id: delId },
    });
  });
  return { deliverableId: delId, created: true };
}

/** Test adapter only: complete an assignment and return its deliverable for internal review. */
export async function testAdapterComplete(db: Db, assignmentId: string, d: DeliverableInput) {
  const a = await db.get<AssignmentRow>("SELECT * FROM assignments WHERE id = ?", [assignmentId]);
  if (!a || a.adapter !== "test") throw new Error("Only test-adapter assignments can be completed this way.");
  return returnDeliverable(db, a, d, { name: "Test adapter", titleSuffix: " (test adapter)", label: "test adapter" });
}

/* ==== AGNTEI pull queue (disabled unless configured) =========================
 *
 * AGNTEI runs on the founder's own computer, bound to 127.0.0.1, with no
 * hosted endpoint (docs/phase-x/AGNTEI-WORKFORCE.md §7). Rather than wait for
 * one, this system can expose a queue that AGNTEI PULLS from with outbound
 * HTTPS, so AGNTEI never needs to be reachable and this system never calls it.
 *
 * Off unless all of these hold:
 *   WORKFORCE_ADAPTER=agntei
 *   AGNTEI_API_KEY            shared signing secret, at least 32 characters
 *                             (generated here, given to AGNTEI; never logged)
 *   AGNTEI_PULL_CAPABILITIES  comma-separated allowlist of capabilities AGNTEI
 *                             may claim (empty = nothing; unknown = refused)
 *   AGNTEI_PULL_SCOPE         "test" (default): only test and fixture records
 *                             (companies.is_test) are claimable; real work
 *                             stays queued for a person. "all": later phases.
 * and a route forwards requests to `handleAgnteiPull`. No route does yet: the
 * transport is deliberately left for a reviewed change.
 *
 * Requests (POST, JSON body, at most 64 KB):
 *   x-agntei-timestamp  unix seconds, within 300 s of this server's clock
 *   x-agntei-nonce      16–64 of [A-Za-z0-9_-], never reused (replay ledger:
 *                       webhook_events, provider "agntei")
 *   x-agntei-signature  "v1=" + hex HMAC-SHA256(secret, signingString)
 *   signingString       "v1\n" + METHOD + "\n" + path + "\n" + timestamp +
 *                       "\n" + nonce + "\n" + hex SHA-256 of the raw body
 *
 *   POST …/claim   { claimId, limit? }  → { assignments: Packet[] }
 *       Moves up to `limit` (≤ 10) allowlisted `queued` AGNTEI assignments to
 *       `accepted`. Idempotent per claimId: a retry returns the same set.
 *   POST …/report  { claimId, assignmentId, status, ref?, note?, deliverable? }
 *       status: in_progress | blocked | completed | failed. Forward-only;
 *       repeating the current status is a no-op. `completed` with a
 *       deliverable on a project creates it awaiting INTERNAL review — never
 *       submitted to a client. Only the claimant (same claimId) may report.
 *
 * Scope is fixed by design: claim allowlisted assignments, report on them.
 * No endpoint reads the CRM, sends anything, prices, signs or publishes.
 */

export const AGNTEI_PULL_PATHS = { claim: "/api/workforce/agntei/claim", report: "/api/workforce/agntei/report" } as const;
export const AGNTEI_PULL_TOLERANCE_SECONDS = 300;
const PULL_PROVIDER = "agntei";
const PULL_MAX_BODY = 64_000;
const PULL_MAX_CLAIM = 10;
const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;
const REF_RE = /^[A-Za-z0-9_.:-]{1,100}$/;

/** What AGNTEI itself must add before the pull queue can be used (verified against AGNTEI on 2026-12-12). */
export const AGNTEI_PULL_REQUIRES = [
  "a pull client that signs requests with the shared secret (HMAC-SHA256 as specified here) and keeps the secret in its OS credential store",
  "mapping a claimed assignment to an AGNTEI work item (non-code) or task, carrying the assignment id as its external reference",
  "a person in AGNTEI starting each claimed item (its existing human gate), and the report call on completion, block or failure",
  "routing claimed work only to agents whose tools are read-only or draft-only for this integration",
] as const;

export type PullConfig = { enabled: true; secret: string; capabilities: Capability[]; scope: "test" | "all"; reason?: undefined } | { enabled: false; reason: string; secret?: undefined; capabilities?: undefined; scope?: undefined };

export function agnteiPullConfig(): PullConfig {
  if (process.env.WORKFORCE_ADAPTER?.trim() !== "agntei") return { enabled: false, reason: "WORKFORCE_ADAPTER is not agntei." };
  const secret = process.env.AGNTEI_API_KEY?.trim() ?? "";
  if (secret.length < 32) return { enabled: false, reason: "AGNTEI_API_KEY (the shared signing secret, at least 32 characters) is not set." };
  const caps = [...new Set((process.env.AGNTEI_PULL_CAPABILITIES ?? "").split(",").map((s) => s.trim()).filter(Boolean))];
  if (!caps.length) return { enabled: false, reason: "AGNTEI_PULL_CAPABILITIES is empty: nothing may be pulled." };
  const unknown = caps.filter((c) => !Object.hasOwn(CAPABILITY_LABEL, c));
  if (unknown.length) return { enabled: false, reason: `AGNTEI_PULL_CAPABILITIES names unknown capabilities: ${unknown.join(", ")}.` };
  // AGNTEI_PULL_SCOPE: "test" (default) = only test and fixture records (companies.is_test) can be claimed; "all" = a later, founder-approved phase.
  const scopeRaw = process.env.AGNTEI_PULL_SCOPE?.trim() || "test";
  if (scopeRaw !== "test" && scopeRaw !== "all") return { enabled: false, reason: `AGNTEI_PULL_SCOPE must be "test" or "all", not "${scopeRaw.slice(0, 20)}".` };
  return { enabled: true, secret, capabilities: caps as Capability[], scope: scopeRaw };
}

const sha256hex = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

export function agnteiSigningString(method: string, path: string, timestamp: string, nonce: string, body: string) {
  return ["v1", method.toUpperCase(), path, timestamp, nonce, sha256hex(body)].join("\n");
}

/** Sign a request as AGNTEI must (used by tests; the reference for AGNTEI's client). */
export function signAgnteiRequest(secret: string, r: { method: string; path: string; body: string; nonce: string; timestamp?: number }) {
  const ts = String(r.timestamp ?? Math.floor(Date.now() / 1000));
  const mac = hmacSha256(secret, agnteiSigningString(r.method, r.path, ts, r.nonce, r.body)).toString("hex");
  return { "x-agntei-timestamp": ts, "x-agntei-nonce": r.nonce, "x-agntei-signature": `v1=${mac}` };
}

export type PullRequest = { method: string; path: string; body: string; headers: Record<string, string | null | undefined> };
export type PullResponse = { status: number; body: Record<string, unknown> };

type PullVerify = { ok: true; timestamp: number; nonce: string; status?: undefined; reason?: undefined } | { ok: false; status: number; reason: string; timestamp?: undefined; nonce?: undefined };

/** Signature, freshness and shape. The nonce ledger is checked by the caller, inside the database. */
export function verifyAgnteiRequest(secret: string, r: PullRequest, nowSec = Math.floor(Date.now() / 1000)): PullVerify {
  const h = (k: string) => r.headers[k] ?? r.headers[k.toLowerCase()] ?? null;
  const ts = h("x-agntei-timestamp");
  const nonce = h("x-agntei-nonce");
  const sig = h("x-agntei-signature");
  if (!ts || !nonce || !sig) return { ok: false, status: 401, reason: "missing signature headers" };
  if (!/^\d{1,12}$/.test(ts) || !TOKEN_RE.test(nonce) || !/^v1=[0-9a-f]{64}$/i.test(sig)) return { ok: false, status: 401, reason: "malformed signature headers" };
  if (!verifyHmac(secret, agnteiSigningString(r.method, r.path, ts, nonce, r.body), [sig.slice(3)], "hex")) return { ok: false, status: 401, reason: "signature mismatch" };
  if (Math.abs(nowSec - Number(ts)) > AGNTEI_PULL_TOLERANCE_SECONDS) return { ok: false, status: 401, reason: "stale timestamp" };
  return { ok: true, timestamp: Number(ts), nonce };
}

/** Contact details never leave in a packet, even if someone typed them into a brief. */
export function redactBrief(s: string) {
  return s
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email withheld]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, (m) => {
      const digits = m.replace(/\D/g, "").length;
      return digits >= 9 && digits <= 15 ? "[phone withheld]" : m;
    });
}

type PullRow = AssignmentRow & { capability: Capability; brief: string | null; external_id: string | null; created_at: string };

function packet(a: PullRow) {
  return {
    id: a.id,
    capability: a.capability,
    capabilityLabel: CAPABILITY_LABEL[a.capability],
    title: a.title,
    brief: redactBrief(a.brief ?? ""),
    refs: { projectId: a.project_id, opportunityId: a.opportunity_id, companyId: a.company_id },
    createdAt: a.created_at,
    authority: {
      level: 0,
      mode: "draft_for_person",
      rule: "Return research, analysis and drafts only. Nothing returned here is sent, published, priced, signed or charged by this system without a person.",
      neverDelegated: HARD_LIMITS.map((l) => l.label),
    },
  };
}

const claimTag = (claimId: string) => `claim:${claimId}`;
const ownedBy = (a: { external_id: string | null }, claimId: string) => {
  const tag = claimTag(claimId);
  return a.external_id === tag || (a.external_id ?? "").startsWith(`${tag}|`);
};

async function pullClaim(db: Db, cfg: Extract<PullConfig, { enabled: true }>, b: Record<string, unknown>): Promise<PullResponse> {
  const claimId = typeof b.claimId === "string" && TOKEN_RE.test(b.claimId) ? b.claimId : null;
  if (!claimId) return { status: 400, body: { error: "claimId: 16–64 of [A-Za-z0-9_-]" } };
  const limit = Math.max(1, Math.min(PULL_MAX_CLAIM, Number.isInteger(b.limit) ? Number(b.limit) : 1));
  const tag = claimTag(claimId);
  const owned = (await db.all<PullRow>("SELECT * FROM assignments WHERE adapter = 'agntei' AND external_id IS NOT NULL AND substr(external_id, 1, ?) = ? ORDER BY created_at, id", [tag.length, tag])).filter((a) => ownedBy(a, claimId));
  if (owned.length) return { status: 200, body: { claimId, repeated: true, assignments: owned.map(packet) } };
  const marks = cfg.capabilities.map(() => "?").join(",");
  const candidates = await db.all<PullRow>(`SELECT * FROM assignments WHERE adapter = 'agntei' AND status = 'queued' AND capability IN (${marks})${cfg.scope === "test" ? " AND is_test = 1" : ""} ORDER BY created_at, id LIMIT ?`, [...cfg.capabilities, limit]);
  const claimed: PullRow[] = [];
  for (const a of candidates) {
    const t = now();
    const r = await db.run("UPDATE assignments SET status = 'accepted', assignee = 'AGNTEI', external_id = ?, updated_at = ? WHERE id = ? AND status = 'queued' AND adapter = 'agntei'", [tag, t, a.id]);
    if (!r.changes) continue; // someone else (a person, or a concurrent claim) took it
    claimed.push({ ...a, status: "accepted", external_id: tag });
    await record(db, { kind: "workforce", id: null, name: "AGNTEI" }, { kind: "assignment.accepted", summary: `${a.title}: claimed by AGNTEI (draft only)`, companyId: a.company_id, opportunityId: a.opportunity_id, projectId: a.project_id, entity: { kind: "assignment", id: a.id } });
  }
  return { status: 200, body: { claimId, repeated: false, assignments: claimed.map(packet) } };
}

const NEXT: Record<string, AssignmentStatus[]> = {
  accepted: ["in_progress", "blocked", "completed", "failed"],
  in_progress: ["blocked", "completed", "failed"],
  blocked: ["in_progress", "completed", "failed"],
};

async function pullReport(db: Db, b: Record<string, unknown>): Promise<PullResponse> {
  const claimId = typeof b.claimId === "string" && TOKEN_RE.test(b.claimId) ? b.claimId : null;
  const assignmentId = typeof b.assignmentId === "string" && /^asg_[A-Za-z0-9_-]{1,60}$/.test(b.assignmentId) ? b.assignmentId : null;
  const status = typeof b.status === "string" && ["in_progress", "blocked", "completed", "failed"].includes(b.status) ? (b.status as AssignmentStatus) : null;
  if (!claimId || !assignmentId || !status) return { status: 400, body: { error: "claimId, assignmentId and status (in_progress | blocked | completed | failed) are required" } };
  const ref = b.ref == null ? null : typeof b.ref === "string" && REF_RE.test(b.ref) ? b.ref : undefined;
  if (ref === undefined) return { status: 400, body: { error: "ref: 1–100 of [A-Za-z0-9_.:-]" } };
  const note = typeof b.note === "string" ? b.note.trim().slice(0, 1000) : null;
  const a = await db.get<PullRow>("SELECT * FROM assignments WHERE id = ? AND adapter = 'agntei'", [assignmentId]);
  // Same answer for "no such assignment" and "not yours": nothing to learn by probing.
  if (!a || !ownedBy(a, claimId)) return { status: 404, body: { error: "no such claimed assignment" } };
  if (a.status === status) return { status: 200, body: { assignmentId, status, unchanged: true } };
  if (!(NEXT[a.status] ?? []).includes(status)) return { status: 409, body: { error: `cannot move from ${a.status} to ${status}`, current: a.status } };
  const external = ref ? `${claimTag(claimId)}|ref:${ref}` : a.external_id;
  const actor = { kind: "workforce" as const, id: null, name: "AGNTEI" };
  const d = b.deliverable;
  if (status === "completed" && d && typeof d === "object") {
    const dv = d as Record<string, unknown>;
    if (typeof dv.title !== "string" || !dv.title.trim()) return { status: 400, body: { error: "deliverable.title is required" } };
    if (!a.project_id) return { status: 400, body: { error: "this assignment has no project; return the result as a note instead" } };
    if (dv.link != null && (typeof dv.link !== "string" || !/^https:\/\//.test(dv.link))) return { status: 400, body: { error: "deliverable.link must be https" } };
    await db.run("UPDATE assignments SET external_id = ?, updated_at = ? WHERE id = ?", [external, now(), a.id]);
    const r = await returnDeliverable(db, a, { title: dv.title, description: typeof dv.description === "string" ? redactBrief(dv.description) : null, link: (dv.link as string | null) ?? null, result: note }, { name: "AGNTEI", titleSuffix: "", label: "AGNTEI" });
    return { status: 200, body: { assignmentId, status, deliverableId: r.deliverableId, review: "pending internal review" } };
  }
  const t = now();
  await db.run("UPDATE assignments SET status = ?, external_id = ?, result = COALESCE(?, result), error = ?, completed_at = ?, updated_at = ? WHERE id = ?", [
    status,
    external,
    status === "failed" ? null : note,
    status === "failed" ? (note || "Failed (reported by AGNTEI).") : null,
    status === "completed" ? t : null,
    t,
    a.id,
  ]);
  await record(db, actor, { kind: `assignment.${status}`, summary: `${a.title}: ${status.replace("_", " ")} (AGNTEI)${note ? ` — ${note.slice(0, 200)}` : ""}`, companyId: a.company_id, opportunityId: a.opportunity_id, projectId: a.project_id, entity: { kind: "assignment", id: a.id } });
  return { status: 200, body: { assignmentId, status } };
}

/**
 * The whole inbound surface, transport-agnostic: a route passes the method,
 * path, raw body and headers and returns the result as JSON. Disabled
 * deployments answer 404 so the queue's existence is not advertised.
 */
export async function handleAgnteiPull(db: Db, req: PullRequest, opts: { nowSec?: number } = {}): Promise<PullResponse> {
  const cfg = agnteiPullConfig();
  if (!cfg.enabled) return { status: 404, body: { error: "not found" } };
  const kind = req.path === AGNTEI_PULL_PATHS.claim ? "claim" : req.path === AGNTEI_PULL_PATHS.report ? "report" : null;
  if (!kind) return { status: 404, body: { error: "not found" } };
  if (req.method.toUpperCase() !== "POST") return { status: 405, body: { error: "POST only" } };
  if (req.body.length > PULL_MAX_BODY) return { status: 413, body: { error: "body too large" } };
  const v = verifyAgnteiRequest(cfg.secret, req, opts.nowSec);
  if (!v.ok) return { status: v.status, body: { error: "unauthorized" } }; // the reason stays server-side
  let parsed: unknown;
  try {
    parsed = JSON.parse(req.body);
  } catch {
    return { status: 400, body: { error: "body must be JSON" } };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { status: 400, body: { error: "body must be a JSON object" } };
  const ledger = await claimWebhook(db, { provider: PULL_PROVIDER, externalId: `nonce:${v.nonce}`, type: kind, signedAt: v.timestamp });
  if (ledger.result === "duplicate") return { status: 409, body: { error: "nonce already used" } };
  try {
    const out = kind === "claim" ? await pullClaim(db, cfg, parsed as Record<string, unknown>) : await pullReport(db, parsed as Record<string, unknown>);
    await finishWebhook(db, ledger.ledgerId, out.status < 400 ? "processed" : "ignored", out.status < 400 ? null : String(out.body.error ?? out.status));
    return out;
  } catch (e) {
    await finishWebhook(db, ledger.ledgerId, "failed", (e as Error).message);
    return { status: 400, body: { error: (e as Error).message.slice(0, 200) } };
  }
}

/** For readiness views: whether the queue is on, what it allows, and AGNTEI's last signed call. */
export async function agnteiPullStatus(db: Db) {
  const cfg = agnteiPullConfig();
  const last = await webhookStatus(db, PULL_PROVIDER);
  return { enabled: cfg.enabled, reason: cfg.enabled ? null : cfg.reason, capabilities: cfg.enabled ? cfg.capabilities : [], lastCall: last.last, processed: last.processed, refused: last.ignored, failed: last.failed, requires: AGNTEI_PULL_REQUIRES };
}

/**
 * The founder decisions register: how a decision taken on the private desk
 * reaches this application, with an audit trail and without activating
 * anything.
 *
 * The catalogue below names each decision, its category and WHERE it is
 * activated. It holds no amounts: this file is in a PUBLIC repository.
 * Recording a decision changes only the register. Every activation (a
 * margin value, a band approval, a purchase, a deploy, a live key) is a
 * separate step, by a person, in the place named here.
 *
 *   founder_decisions        the current status per key (one row each)
 *   founder_decision_events  append-only: every change, every desk import
 *                            proposal ("pending:<status>"), every confirm,
 *                            discard and supersession. Nothing in the code
 *                            updates or deletes an event.
 */
import type { Db } from "../db";
import { id, json, now } from "../db";
import type { Actor } from "../auth/users";
import { Forbidden } from "../auth/roles";
import { record } from "../activity";

/* ---- Catalogue -------------------------------------------------------------------------- */

export type DecisionCategory = "architecture" | "commercial_policy" | "price" | "spending" | "activation" | "blocker";
export type DecisionStatus = "unrecorded" | "approved" | "approved_in_principle" | "changes_requested" | "deferred" | "rejected";
export type DecisionSource = "workspace" | "desk_import";

export const STATUSES: DecisionStatus[] = ["unrecorded", "approved", "approved_in_principle", "changes_requested", "deferred", "rejected"];
export const STATUS_LABEL: Record<DecisionStatus, string> = {
  unrecorded: "Not recorded",
  approved: "Approved",
  approved_in_principle: "Approved in principle",
  changes_requested: "Changes requested",
  deferred: "Deferred",
  rejected: "Rejected",
};
/** A note is required for these: the reason or the conditions. */
export const NOTE_REQUIRED: DecisionStatus[] = ["changes_requested", "rejected", "approved_in_principle"];
/** Individual prices: approved, deferred or sent back, one key at a time; never "in principle", never in bulk. */
export const PRICE_STATUSES: DecisionStatus[] = ["approved", "deferred", "changes_requested"];

const RUNBOOK = "Deployment runbook steps done by a person (docs/phase-x/DEPLOYMENT-RUNBOOK.md)";

export const CATEGORIES: Record<DecisionCategory, { label: string; about: string; activation: string }> = {
  architecture: { label: "Architecture", about: "How the platform is hosted, stored and connected.", activation: RUNBOOK },
  commercial_policy: { label: "Commercial policy", about: "The rules every quote, agreement and agent works within.", activation: "Workspace → Commercial model, agreement templates and policies, changed by a person" },
  price: { label: "Prices", about: "Individual prices. Each is decided on its own; nothing here approves prices in bulk.", activation: "Workspace → Commercial model band approvals and Catalog price approvals" },
  spending: { label: "Spending", about: "Purchases and subscriptions.", activation: "A person makes the purchase outside this application; nothing is bought from here" },
  activation: { label: "Activation", about: "Switching something on in production.", activation: RUNBOOK },
  blocker: { label: "Blockers", about: "Things that must be resolved before launch.", activation: "Resolved outside this application by a person; recorded here for the audit" },
};
export const CATEGORY_ORDER: DecisionCategory[] = ["architecture", "commercial_policy", "price", "spending", "activation", "blocker"];

export type DecisionDef = { key: string; title: string; category: DecisionCategory; activation: string };

const D = (category: DecisionCategory, key: string, title: string, activation?: string): DecisionDef => ({ key, title, category, activation: activation ?? CATEGORIES[category].activation });

export const DECISIONS: DecisionDef[] = [
  D("architecture", "arch.database", "Production database: an isolated project in the existing database organization, behind Cloudflare Hyperdrive", `${RUNBOOK}: create the database and the Hyperdrive binding`),
  D("architecture", "arch.staging", "A free staging database separate from production", `${RUNBOOK}: staging database`),
  D("architecture", "arch.cloudflare_standard", "Cloudflare Workers on the standard plan for hosting", `${RUNBOOK}: Workers plan`),
  D("architecture", "arch.cloudflare_account", "Dedicated resources and per-Worker scoped tokens in the existing Cloudflare account", `${RUNBOOK}: account and member setup`),
  D("architecture", "arch.email_workspace", "Company email on the existing Google Workspace: one mailbox with aliases", "Google Workspace admin console, by a person (docs/phase-x/NOTIFICATIONS-AND-EMAIL.md)"),
  D("architecture", "arch.transactional_email", "Transactional email through Resend with an authenticated sending identity", "DNS records and Resend domain verification by a person; OUTBOUND_EMAIL stays off until act.outbound_email"),
  D("architecture", "arch.inquiry_alerts", "How new inquiries alert the studio", "Inquiry alert configuration set by a person (docs/phase-x/NOTIFICATIONS-AND-EMAIL.md)"),

  D("commercial_policy", "policy.classifications", "The five engagement classifications and their scope", "Workspace → Commercial model → Engagement classifications"),
  D("commercial_policy", "policy.milestone_terms", "Milestone billing terms", "Agreement templates and the milestone billing policy in Catalog, changed by a person"),
  D("commercial_policy", "policy.retainer_allowances", "What a managed-service fee covers and its allowances", "Recurring agreement terms and Commercial model → Recurring services, changed by a person"),
  D("commercial_policy", "policy.managed_initial_term", "Initial term for managed services", "Recurring agreement template, changed by a person"),
  D("commercial_policy", "policy.advance_billing", "Billing managed services in advance", "Billing plans in Workspace → Billing, set up by a person"),
  D("commercial_policy", "policy.contract_execution", "Who executes contracts and how execution is evidenced", "Agreement execution authority (founder or executive) in the workspace"),
  D("commercial_policy", "policy.margin_minimum", "Minimum gross margin (floor) for any quote", "Workspace → Commercial model → Minimum gross margin (floor) field"),
  D("commercial_policy", "policy.margin_target", "Target gross margin that pricing aims for", "Workspace → Commercial model → Target gross margin field"),
  D("commercial_policy", "policy.authority_boundaries", "Authority boundaries for staff and agents", "Workspace → Commercial model → Agent authority, and the policy settings"),
  D("commercial_policy", "policy.support_hours", "Support hours and response windows", "Recurring agreement terms, changed by a person"),
  D("commercial_policy", "policy.discount_margin_guard", "Discounts may not take a quote below the minimum gross margin (floor) without a founder exception", "Proposal margin check against the Commercial model margin fields (enforced in the app once both are set)"),
  D("commercial_policy", "policy.ai_usage_allowance", "Included AI usage allowance on managed AI services", "Recurring service terms, changed by a person"),

  D("price", "price.bands", "Engagement classification bands", "Workspace → Commercial model → band approvals, one band at a time"),
  D("price", "price.service_ranges", "Per-service price ranges", "Workspace → Catalog → price approval per service"),
  D("price", "price.discovery_fees", "Paid discovery and audit fees", "Workspace → Catalog → price approval per service"),
  D("price", "price.entry_offers", "Entry offers (first engagements)", "Workspace → Catalog → price approval per service"),
  D("price", "price.recurring_fees", "Managed-service recurring fees", "Workspace → Commercial model → Managed band approval and Catalog price approvals"),
  D("price", "price.ai_usage_rate", "Rate for AI usage above the included allowance", "Recurring service terms and Catalog, approved by a person"),

  D("spending", "spend.workers_paid", "Paid Cloudflare Workers plan (the existing subscription; no new charge)"),
  D("spending", "spend.database", "Production database compute (new project in the existing paid organization)"),
  D("spending", "spend.workspace_seat", "Additional Google Workspace seat"),
  D("spending", "spend.trademark", "Trademark filing"),
  D("spending", "spend.counsel", "Legal counsel engagement"),
  D("spending", "spend.pilot_tools", "Tools for the first client pilot"),
  D("spending", "spend.model_eval", "AI model evaluation runs"),

  D("activation", "act.provision_staging", "Provision the staging environment", `${RUNBOOK}: staging`),
  D("activation", "act.provision_production", "Provision the production environment", `${RUNBOOK}: production`),
  D("activation", "act.dns_email_records", "Publish DNS and email authentication records", `${RUNBOOK}: DNS`),
  D("activation", "act.enable_r2", "Enable object storage and create the private backup bucket", `${RUNBOOK}: backups and recovery`),
  D("activation", "act.deploy_production", "Deploy to production", `${RUNBOOK}: deploy`),
  D("activation", "act.stripe_live", "Take live card payments through Stripe", "PAYMENTS_LIVE and live keys set by a person (docs/phase-x/PAYMENTS.md)"),
  D("activation", "act.outbound_email", "Send email to clients from the application", "OUTBOUND_EMAIL set by a person (docs/phase-x/NOTIFICATIONS-AND-EMAIL.md)"),
  D("activation", "act.promotional_email", "Send marketing email to people who confirmed their consent", "MARKETING_EMAIL, the communication.marketing policy and a reviewed release, each by a person (see src/server/consent.ts)"),
  D("activation", "act.consultant_model", "Let the website consultant phrase answers with a model", "CONSULTANT_AI and the model key set by a person"),
  D("activation", "act.agntei_phase1", "Start AGNTEI phase 1 (draft-only agents on fixtures)", "AGNTEI phase 1 plan steps by a person (docs/phase-x/AGNTEI-PHASE-1.md)"),
  D("activation", "act.portfolio_release", "Publish the portfolio", "Portfolio release steps by a person (docs/phase-x/PORTFOLIO.md)"),

  D("blocker", "blk.credentials", "Production credentials issued and stored safely"),
  D("blocker", "blk.github_hardening", "Repository and organisation access hardened"),
  D("blocker", "blk.trademark_clearance", "Trademark clearance for the brand name"),
  D("blocker", "blk.legal_entity", "Legal entity in place to contract and invoice"),
  D("blocker", "blk.counsel_review", "Counsel review of agreement templates"),
  D("blocker", "blk.brand_identity", "Final brand identity"),
];

export const decisionByKey = (k: string) => DECISIONS.find((d) => d.key === k);

/** Statuses a founder may record for a key (never "unrecorded"). */
export function allowedStatuses(key: string): DecisionStatus[] {
  const d = decisionByKey(key);
  if (!d) return [];
  return d.category === "price" ? PRICE_STATUSES : STATUSES.filter((s) => s !== "unrecorded");
}

/** Problems with the catalogue itself. Tests assert an empty result. */
export function catalogueProblems(): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const prefix: Record<DecisionCategory, string> = { architecture: "arch.", commercial_policy: "policy.", price: "price.", spending: "spend.", activation: "act.", blocker: "blk." };
  for (const d of DECISIONS) {
    if (seen.has(d.key)) out.push(`duplicate key ${d.key}`);
    seen.add(d.key);
    if (!(d.category in CATEGORIES)) out.push(`${d.key}: unknown category ${d.category}`);
    else if (!d.key.startsWith(prefix[d.category])) out.push(`${d.key}: key does not match category ${d.category}`);
    if (!/^[a-z]+\.[a-z0-9_]+$/.test(d.key)) out.push(`${d.key}: malformed key`);
    if (!d.title.trim() || !d.activation.trim()) out.push(`${d.key}: missing title or activation`);
    if (/[$€£]\s?\d|\d\s?%|\d{2,}/.test(`${d.title} ${d.activation}`)) out.push(`${d.key}: holds a number`);
  }
  for (const c of CATEGORY_ORDER) if (!DECISIONS.some((d) => d.category === c)) out.push(`category ${c} has no decisions`);
  return out;
}

/* ---- Who may see and record ------------------------------------------------------------- */

const isFounder = (a: Actor) => a.kind === "staff" && a.role === "founder";
/** Founders record; executives read; everyone else is refused. */
export function assertCanRead(a: Actor) {
  if (a.kind !== "staff" || (a.role !== "founder" && a.role !== "executive")) throw new Forbidden("The founder decisions register is open to founders and executives.");
}
function assertFounder(a: Actor, what = "Recording a founder decision") {
  if (!isFounder(a)) throw new Forbidden(`${what} is for a founder only.`);
}

/* ---- Reading ---------------------------------------------------------------------------- */

export type DecisionEvent = { id: string; key: string; fromStatus: string | null; toStatus: string; note: string | null; actor: string | null; actorName: string | null; source: DecisionSource; ref: string | null; detail: Record<string, unknown> | null; createdAt: string };
export type PendingImport = { id: string; key: string; status: DecisionStatus; note: string | null; exportedAt: string | null; decidedAt: string | null; importedAt: string; importedBy: string | null };
export type DecisionState = DecisionDef & {
  status: DecisionStatus;
  note: string | null;
  decidedBy: string | null;
  decidedByName: string | null;
  decidedAt: string | null;
  source: DecisionSource | null;
  allowed: DecisionStatus[];
  pending: PendingImport | null;
  events: DecisionEvent[];
};

type EventRow = { id: string; key: string; from_status: string | null; to_status: string; note: string | null; actor: string | null; actor_name: string | null; source: DecisionSource; ref: string | null; detail: string | null; created_at: string };
const toEvent = (r: EventRow): DecisionEvent => ({ id: r.id, key: r.key, fromStatus: r.from_status, toStatus: r.to_status, note: r.note, actor: r.actor, actorName: r.actor_name, source: r.source, ref: r.ref, detail: json<Record<string, unknown> | null>(r.detail, null), createdAt: r.created_at });

async function allEvents(db: Db): Promise<DecisionEvent[]> {
  const rows = await db.all<EventRow>("SELECT e.id, e.key, e.from_status, e.to_status, e.note, e.actor, u.name AS actor_name, e.source, e.ref, e.detail, e.created_at FROM founder_decision_events e LEFT JOIN users u ON u.id = e.actor ORDER BY e.created_at DESC, e.id DESC");
  return rows.map(toEvent);
}

/** Unresolved desk-import proposals: "pending:" events that no later event names in its ref. */
function pendingFrom(events: DecisionEvent[]): Map<string, PendingImport> {
  const resolved = new Set(events.map((e) => e.ref).filter((r): r is string => !!r));
  const out = new Map<string, PendingImport>();
  for (const e of events) {
    if (!e.toStatus.startsWith("pending:") || resolved.has(e.id) || out.has(e.key)) continue;
    out.set(e.key, { id: e.id, key: e.key, status: e.toStatus.slice("pending:".length) as DecisionStatus, note: e.note, exportedAt: (e.detail?.exportedAt as string) ?? null, decidedAt: (e.detail?.decidedAt as string) ?? null, importedAt: e.createdAt, importedBy: e.actorName });
  }
  return out;
}

export async function listDecisions(db: Db, actor: Actor): Promise<DecisionState[]> {
  assertCanRead(actor);
  const rows = await db.all<{ key: string; status: DecisionStatus; note: string | null; decided_by: string | null; decided_by_name: string | null; decided_at: string | null; source: DecisionSource }>(
    "SELECT d.key, d.status, d.note, d.decided_by, u.name AS decided_by_name, d.decided_at, d.source FROM founder_decisions d LEFT JOIN users u ON u.id = d.decided_by",
  );
  const events = await allEvents(db);
  const pending = pendingFrom(events);
  return DECISIONS.map((d) => {
    const r = rows.find((x) => x.key === d.key);
    return {
      ...d,
      status: r?.status ?? "unrecorded",
      note: r?.note ?? null,
      decidedBy: r?.decided_by ?? null,
      decidedByName: r?.decided_by_name ?? null,
      decidedAt: r?.decided_at ?? null,
      source: r?.source ?? null,
      allowed: allowedStatuses(d.key),
      pending: pending.get(d.key) ?? null,
      events: events.filter((e) => e.key === d.key),
    };
  });
}

/* ---- Recording -------------------------------------------------------------------------- */

const NOTE_MAX = 1000;

function checkTransition(key: string, status: string, note: string) {
  const d = decisionByKey(key);
  if (!d) throw new Error("Unknown decision.");
  if (!STATUSES.includes(status as DecisionStatus) || status === "unrecorded") throw new Error("Choose a status to record.");
  if (!allowedStatuses(key).includes(status as DecisionStatus))
    throw new Error(`${d.title}: a price is recorded one at a time as approved, deferred or changes requested; it cannot be ${STATUS_LABEL[status as DecisionStatus].toLowerCase()}.`);
  if (note.length > NOTE_MAX) throw new Error(`The note is too long (at most ${NOTE_MAX} characters).`);
  if (NOTE_REQUIRED.includes(status as DecisionStatus) && !note) throw new Error(`${STATUS_LABEL[status as DecisionStatus]} needs a note: say why, or on what conditions.`);
  return d;
}

/** Writes the decision row, an event and a timeline entry in one transaction. Activates nothing. */
async function apply(tx: Db, actor: Actor, key: string, status: DecisionStatus, note: string, source: DecisionSource, ref: string | null, detail: Record<string, unknown> | null) {
  const d = checkTransition(key, status, note);
  const t = now();
  const cur = await tx.get<{ status: DecisionStatus }>("SELECT status FROM founder_decisions WHERE key = ?", [key]);
  const from = cur?.status ?? "unrecorded";
  if (cur) await tx.run("UPDATE founder_decisions SET status = ?, note = ?, decided_by = ?, decided_at = ?, source = ?, updated_at = ? WHERE key = ?", [status, note || null, actor.id, t, source, t, key]);
  else await tx.run("INSERT INTO founder_decisions (key, status, note, decided_by, decided_at, source, updated_at) VALUES (?,?,?,?,?,?,?)", [key, status, note || null, actor.id, t, source, t]);
  const eid = id("fde");
  await tx.run("INSERT INTO founder_decision_events (id, key, from_status, to_status, note, actor, source, ref, detail, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)", [eid, key, from, status, note || null, actor.id, source, ref, detail ? JSON.stringify(detail) : null, t]);
  await record(tx, actor, {
    kind: "decision.recorded",
    summary: `Founder decision — ${d.title}: ${STATUS_LABEL[from]} → ${STATUS_LABEL[status]}${source === "desk_import" ? " (confirmed from a desk export)" : ""}. Nothing was activated.`,
    detail: { key, from, to: status, source, note: note || null },
    entity: { kind: "founder_decision", id: key },
  });
  return eid;
}

/** A founder records one decision. There is no bulk form of this, by design. */
export async function recordDecision(db: Db, actor: Actor, key: string, status: string, note: string) {
  assertFounder(actor);
  const clean = (note ?? "").trim();
  checkTransition(key, status, clean);
  return db.tx((tx) => apply(tx, actor, key, status as DecisionStatus, clean, "workspace", null, null));
}

/* ---- Desk import ------------------------------------------------------------------------- */

export const DESK_FORMAT = "founder-decisions/1";
export const IMPORT_MAX_BYTES = 64 * 1024;
export type DeskEntry = { key: string; status: DecisionStatus; note: string | null; decidedAt: string | null };
export type DeskExport = { format: typeof DESK_FORMAT; exportedAt: string; decisions: DeskEntry[] };

export class ImportError extends Error {}

const ISO = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
const isIso = (v: unknown): v is string => typeof v === "string" && v.length <= 40 && ISO.test(v) && !Number.isNaN(Date.parse(v));
const isPlainObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
const onlyKeys = (o: Record<string, unknown>, allowed: string[], where: string) => {
  const extra = Object.keys(o).filter((k) => !allowed.includes(k));
  if (extra.length) throw new ImportError(`${where}: unexpected field${extra.length === 1 ? "" : "s"} ${extra.map((k) => `“${k.slice(0, 40)}”`).join(", ")}.`);
};

/**
 * Strict validation of a desk export. Anything not exactly in the format is
 * refused with the reason: oversize, not JSON, wrong format tag, unknown
 * fields, unknown keys, unknown statuses, duplicate keys, a status the
 * register would refuse (for example a price "in principle"), a missing
 * required note, or a note over the limit.
 */
export function parseDeskExport(raw: string): DeskExport {
  if (typeof raw !== "string" || !raw.trim()) throw new ImportError("The export is empty.");
  if (new TextEncoder().encode(raw).length > IMPORT_MAX_BYTES) throw new ImportError(`The export is larger than ${IMPORT_MAX_BYTES / 1024} KB.`);
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new ImportError("The export is not valid JSON.");
  }
  if (!isPlainObject(data)) throw new ImportError("The export must be a JSON object.");
  onlyKeys(data, ["format", "exportedAt", "decisions"], "The export");
  if (data.format !== DESK_FORMAT) throw new ImportError(`Unknown format: expected “${DESK_FORMAT}”.`);
  if (!isIso(data.exportedAt)) throw new ImportError("exportedAt must be an ISO 8601 date and time.");
  if (!Array.isArray(data.decisions)) throw new ImportError("decisions must be a list.");
  if (!data.decisions.length) throw new ImportError("The export contains no decisions.");
  if (data.decisions.length > DECISIONS.length) throw new ImportError(`The export lists more decisions than the register has (${DECISIONS.length}).`);
  const seen = new Set<string>();
  const decisions: DeskEntry[] = data.decisions.map((e: unknown, i: number) => {
    const where = `Decision ${i + 1}`;
    if (!isPlainObject(e)) throw new ImportError(`${where} must be an object.`);
    onlyKeys(e, ["key", "status", "note", "decidedAt"], where);
    if (typeof e.key !== "string" || !decisionByKey(e.key)) throw new ImportError(`${where}: unknown decision key “${String(e.key).slice(0, 60)}”.`);
    if (seen.has(e.key)) throw new ImportError(`${where}: “${e.key}” appears twice.`);
    seen.add(e.key);
    if (typeof e.status !== "string" || !STATUSES.includes(e.status as DecisionStatus)) throw new ImportError(`${where} (${e.key}): unknown status “${String(e.status).slice(0, 40)}”.`);
    if (e.note !== undefined && e.note !== null && typeof e.note !== "string") throw new ImportError(`${where} (${e.key}): note must be text.`);
    const note = typeof e.note === "string" ? e.note.trim() : "";
    if (note.length > NOTE_MAX) throw new ImportError(`${where} (${e.key}): the note is longer than ${NOTE_MAX} characters.`);
    if (e.decidedAt !== undefined && e.decidedAt !== null && !isIso(e.decidedAt)) throw new ImportError(`${where} (${e.key}): decidedAt must be an ISO 8601 date and time.`);
    const status = e.status as DecisionStatus;
    if (status !== "unrecorded") {
      try {
        checkTransition(e.key, status, note);
      } catch (err) {
        throw new ImportError(`${where} (${e.key}): ${(err as Error).message}`);
      }
    }
    return { key: e.key, status, note: note || null, decidedAt: (e.decidedAt as string | null | undefined) ?? null };
  });
  return { format: DESK_FORMAT, exportedAt: data.exportedAt, decisions };
}

/**
 * Founder only. A desk export changes no status: each entry becomes a
 * pending proposal ("pending:<status>" event) for the founder to confirm or
 * discard here, one key at a time. A newer import supersedes an unresolved
 * older proposal for the same key (recorded as its own event).
 */
export async function importDeskExport(db: Db, actor: Actor, raw: string) {
  assertFounder(actor, "Importing desk decisions");
  const exp = parseDeskExport(raw);
  const entries = exp.decisions.filter((d) => d.status !== "unrecorded");
  const t = now();
  return db.tx(async (tx) => {
    const pending = pendingFrom(await allEvents(tx));
    for (const e of entries) {
      const old = pending.get(e.key);
      if (old)
        await tx.run("INSERT INTO founder_decision_events (id, key, from_status, to_status, note, actor, source, ref, detail, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)", [
          id("fde"), e.key, null, `superseded:${old.status}`, "Replaced by a newer desk export.", actor.id, "desk_import", old.id, null, t,
        ]);
      await tx.run("INSERT INTO founder_decision_events (id, key, from_status, to_status, note, actor, source, ref, detail, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)", [
        id("fde"), e.key, null, `pending:${e.status}`, e.note, actor.id, "desk_import", null, JSON.stringify({ exportedAt: exp.exportedAt, decidedAt: e.decidedAt }), t,
      ]);
    }
    await record(tx, actor, {
      kind: "decision.import_received",
      summary: `Desk export of ${exp.exportedAt.slice(0, 10)} imported: ${entries.length} proposal${entries.length === 1 ? "" : "s"} waiting for confirmation${exp.decisions.length > entries.length ? `, ${exp.decisions.length - entries.length} unrecorded entr${exp.decisions.length - entries.length === 1 ? "y" : "ies"} ignored` : ""}. No status changed.`,
      detail: { exportedAt: exp.exportedAt, keys: entries.map((e) => e.key) },
      entity: { kind: "founder_decision", id: "desk_import" },
    });
    return { proposals: entries.length, ignored: exp.decisions.length - entries.length, exportedAt: exp.exportedAt };
  });
}

/** Confirm one pending proposal: writes the real status with source desk_import. Discard: an event, no status change. */
export async function resolveImport(db: Db, actor: Actor, pendingId: string, choice: "confirm" | "discard") {
  assertFounder(actor, "Confirming or discarding a desk import");
  if (choice !== "confirm" && choice !== "discard") throw new Error("Choose confirm or discard.");
  return db.tx(async (tx) => {
    const p = pendingFrom(await allEvents(tx));
    const item = [...p.values()].find((x) => x.id === pendingId);
    if (!item) throw new Error("That desk proposal is not pending (already confirmed, discarded or replaced).");
    const d = decisionByKey(item.key)!;
    if (choice === "confirm") {
      await apply(tx, actor, item.key, item.status, item.note ?? "", "desk_import", item.id, { exportedAt: item.exportedAt, decidedAt: item.decidedAt });
      return { key: item.key, status: item.status };
    }
    await tx.run("INSERT INTO founder_decision_events (id, key, from_status, to_status, note, actor, source, ref, detail, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)", [
      id("fde"), item.key, null, `discarded:${item.status}`, null, actor.id, "desk_import", item.id, null, now(),
    ]);
    await record(tx, actor, {
      kind: "decision.import_discarded",
      summary: `Desk proposal for ${d.title} (${STATUS_LABEL[item.status]}) discarded. No status changed.`,
      detail: { key: item.key, proposed: item.status },
      entity: { kind: "founder_decision", id: item.key },
    });
    return { key: item.key, status: null };
  });
}

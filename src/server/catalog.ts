import type { Db } from "./db";
import { id, json, now } from "./db";
import type { Actor } from "./auth/users";
import type { StaffRole } from "./auth/roles";
import { Forbidden } from "./auth/roles";
import { record } from "./activity";
import { assertStaff } from "./crm";
import type { EngagementType } from "./lifecycle";
import { ENGAGEMENT_LABEL } from "./lifecycle";
import type { ModuleId, PriceLine, ProposalContent } from "./proposals";
import { PILLARS } from "../content/pillars";
import type { PillarId } from "../content/pillars";
import { servicePages } from "../content/commercial/services";

/**
 * Service catalog and commercial policy.
 *
 * The catalog lists what the studio sells under BUILD / AUTOMATE / GROW,
 * seeded from the services the public site already describes (names,
 * descriptions, what is included, how the work runs, who it is not for, and
 * the engagement model in the site's own words). It holds no prices until a
 * person enters them, and entered prices count only once a founder or
 * executive approves them.
 *
 * Commercial policies hold approved ranges per pricing model and the
 * delegation boundary: which roles may quote inside the range, up to what
 * amount, without escalating.
 *
 * Enforcement (`commercialReview`, called when a proposal is submitted and
 * approved): a priced line linked to a service whose pricing is not approved,
 * or priced outside an approved range, blocks approval. Only a founder or
 * executive can approve anyway, and only with a written exception that is
 * recorded on the timeline. Nothing here invents a price.
 */

export const PRICE_APPROVERS: StaffRole[] = ["founder", "executive"];
export const isPriceApprover = (role: StaffRole) => PRICE_APPROVERS.includes(role);

export type PolicyKey = "fixed_price" | "milestone_billing" | "monthly_retainer" | "managed_automation" | "maintenance" | "seo" | "consulting" | "enterprise";

export const POLICIES: Record<PolicyKey, { label: string; cadence: PriceLine["cadence"]; detail: string }> = {
  fixed_price: { label: "Fixed price", cadence: "one_time", detail: "One price for a defined scope." },
  milestone_billing: { label: "Milestone billing", cadence: "milestone", detail: "A fixed scope invoiced as milestones are accepted." },
  monthly_retainer: { label: "Monthly retainer", cadence: "monthly", detail: "A monthly fee for agreed capacity or scope." },
  managed_automation: { label: "Managed automation", cadence: "monthly", detail: "Monthly operation, monitoring and tuning of delivered automations." },
  maintenance: { label: "Maintenance", cadence: "monthly", detail: "Monthly care of delivered software: updates, fixes, monitoring." },
  seo: { label: "SEO program", cadence: "monthly", detail: "A monthly search program after a fixed-scope audit." },
  consulting: { label: "Consulting", cadence: "one_time", detail: "Advisory work, scoped and priced per engagement." },
  enterprise: { label: "Enterprise program", cadence: "milestone", detail: "Phased programs priced per wave in statements of work." },
};
export const POLICY_KEYS = Object.keys(POLICIES) as PolicyKey[];

/**
 * The three commercial categories, derived from the pricing model so no
 * service needs re-entering: discovery and strategy (advisory, assessments),
 * implementation (fixed or milestone scope), recurring managed services
 * (monthly). Either path leads to implementation: discovery → paid
 * assessment → implementation, or discovery → approved proposal → implementation.
 */
export type CommercialCategory = "discovery" | "implementation" | "recurring";
export const CATEGORY_LABEL: Record<CommercialCategory, string> = {
  discovery: "Discovery and strategy",
  implementation: "Implementation",
  recurring: "Recurring managed services",
};
export function commercialCategory(method: PolicyKey): CommercialCategory {
  if (method === "consulting") return "discovery";
  return POLICIES[method]?.cadence === "monthly" ? "recurring" : "implementation";
}

export type PolicyConfig = { minCents: number | null; maxCents: number | null; delegateRoles: StaffRole[]; delegateMaxCents: number | null; notes: string };
export type PolicyRow = { key: PolicyKey; config: PolicyConfig; status: "unapproved" | "approved"; approved_by: string | null; approved_at: string | null; updated_by: string | null; updated_at: string };

export type ServiceRow = {
  id: string;
  key: string;
  pillar: PillarId;
  name: string;
  description: string;
  engagement_type: EngagementType;
  deliverables: string[];
  discovery: string[];
  dependencies: string[];
  boundaries: string[];
  pricing_method: PolicyKey;
  cost_notes: string | null;
  template: ModuleId | null;
  approval: string | null;
  price_low_cents: number | null;
  price_high_cents: number | null;
  pricing_status: "unapproved" | "approved";
  approved_by: string | null;
  approved_at: string | null;
  active: boolean;
  position: number;
  updated_by: string | null;
  updated_at: string;
};

type RawService = Omit<ServiceRow, "deliverables" | "discovery" | "dependencies" | "boundaries" | "active" | "price_low_cents" | "price_high_cents" | "position"> & {
  deliverables: string | null;
  discovery: string | null;
  dependencies: string | null;
  boundaries: string | null;
  active: number | string;
  position: number | string;
  price_low_cents: number | string | null;
  price_high_cents: number | string | null;
};

const list = (v: string | null) => json<string[]>(v, []).filter((x) => typeof x === "string");
const cents = (v: number | string | null) => (v == null || v === "" ? null : Number(v));
const toService = (r: RawService): ServiceRow => ({
  ...r,
  deliverables: list(r.deliverables),
  discovery: list(r.discovery),
  dependencies: list(r.dependencies),
  boundaries: list(r.boundaries),
  active: Number(r.active) === 1,
  position: Number(r.position),
  price_low_cents: cents(r.price_low_cents),
  price_high_cents: cents(r.price_high_cents),
});

/* ---- Starter catalog from the public site ------------------------------------------ */

/**
 * How each public service maps onto the operating system: the lifecycle
 * path it follows, the pricing model its engagement description implies, and
 * the proposal module that drafts it. Descriptions come from the site.
 */
const SEED_MAP: Record<string, { engagement: EngagementType; method: PolicyKey; template: ModuleId }> = {
  "web-app-development": { engagement: "software", method: "milestone_billing", template: "custom_software" },
  "frontend-development": { engagement: "software", method: "milestone_billing", template: "custom_software" },
  "backend-development": { engagement: "software", method: "milestone_billing", template: "custom_software" },
  "web-design": { engagement: "website", method: "fixed_price", template: "website" },
  "ai-automation": { engagement: "ai_automation", method: "milestone_billing", template: "automation" },
  "ai-agent-development": { engagement: "ai_automation", method: "milestone_billing", template: "ai_agent" },
  "workflow-automation": { engagement: "ai_automation", method: "fixed_price", template: "automation" },
  "custom-ai-development": { engagement: "ai_automation", method: "milestone_billing", template: "ai_agent" },
  seo: { engagement: "seo_growth", method: "seo", template: "seo" },
  "paid-media": { engagement: "seo_growth", method: "monthly_retainer", template: "growth" },
  cro: { engagement: "seo_growth", method: "monthly_retainer", template: "growth" },
  "marketing-automation": { engagement: "seo_growth", method: "fixed_price", template: "growth" },
  "marketing-analytics": { engagement: "seo_growth", method: "fixed_price", template: "growth" },
  "local-seo": { engagement: "seo_growth", method: "seo", template: "seo" },
};

export function starterCatalog() {
  const out: Omit<ServiceRow, "id" | "approved_by" | "approved_at" | "updated_by" | "updated_at">[] = [];
  let position = 0;
  for (const p of PILLARS) {
    for (const ref of p.services) {
      const slug = ref.href.replace(/^\/services\//, "");
      const page = servicePages.find((s) => s.slug === slug);
      const map = SEED_MAP[slug];
      if (!page || !map) continue;
      out.push({
        key: slug,
        pillar: p.id,
        name: page.name,
        description: page.metaDescription,
        engagement_type: map.engagement,
        deliverables: page.included.map((i) => i.title),
        discovery: page.approach.map((a) => `${a.title}: ${a.detail}`.slice(0, 400)),
        dependencies: [],
        boundaries: page.fit.notFor.slice(0, 8),
        pricing_method: map.method,
        cost_notes: `Engagement model (from the public site): ${page.engagement.model}. Duration: ${page.engagement.duration}.`.slice(0, 600),
        template: map.template,
        approval: "Founder or executive approves pricing",
        price_low_cents: null,
        price_high_cents: null,
        pricing_status: "unapproved",
        active: true,
        position: position++,
      });
    }
  }
  return out;
}

const EMPTY_POLICY: PolicyConfig = { minCents: null, maxCents: null, delegateRoles: [], delegateMaxCents: null, notes: "" };

/** Insert the starter services and empty, unapproved policies if they are missing. Idempotent. */
export async function ensureCatalog(db: Db) {
  const have = Number((await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM services"))?.n ?? 0);
  const havePolicies = Number((await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM commercial_policies"))?.n ?? 0);
  if (have > 0 && havePolicies >= POLICY_KEYS.length) return { seeded: false };
  await db.tx(async (tx) => {
    const t = now();
    if (have === 0) {
      for (const s of starterCatalog()) {
        await tx.run(
          `INSERT INTO services (id, key, pillar, name, description, engagement_type, deliverables, discovery, dependencies, boundaries, pricing_method, cost_notes, template, approval, price_low_cents, price_high_cents, pricing_status, active, position, updated_by, updated_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,NULL,NULL,'unapproved',1,?,NULL,?) ON CONFLICT (key) DO NOTHING`,
          [id("svc"), s.key, s.pillar, s.name, s.description, s.engagement_type, JSON.stringify(s.deliverables), JSON.stringify(s.discovery), JSON.stringify(s.dependencies), JSON.stringify(s.boundaries), s.pricing_method, s.cost_notes, s.template, s.approval, s.position, t],
        );
      }
    }
    for (const k of POLICY_KEYS) {
      await tx.run("INSERT INTO commercial_policies (key, config, status, updated_at) VALUES (?,?, 'unapproved', ?) ON CONFLICT (key) DO NOTHING", [k, JSON.stringify(EMPTY_POLICY), t]);
    }
  });
  return { seeded: true };
}

/* ---- Reads ---------------------------------------------------------------------- */

export async function listServices(db: Db, opts: { activeOnly?: boolean } = {}): Promise<ServiceRow[]> {
  const rows = await db.all<RawService>(`SELECT * FROM services ${opts.activeOnly ? "WHERE active = 1" : ""} ORDER BY pillar, position, lower(name)`);
  return rows.map(toService);
}

export async function getService(db: Db, key: string): Promise<ServiceRow | null> {
  const r = await db.get<RawService>("SELECT * FROM services WHERE key = ? OR id = ?", [key, key]);
  return r ? toService(r) : null;
}

export async function listPolicies(db: Db): Promise<PolicyRow[]> {
  const rows = await db.all<Omit<PolicyRow, "config"> & { config: string }>("SELECT * FROM commercial_policies");
  const by = new Map(rows.map((r) => [r.key, r]));
  return POLICY_KEYS.map((k) => {
    const r = by.get(k);
    const config = { ...EMPTY_POLICY, ...json<Partial<PolicyConfig>>(r?.config ?? null, {}) };
    return r ? { ...r, key: k, config } : { key: k, config, status: "unapproved" as const, approved_by: null, approved_at: null, updated_by: null, updated_at: "" };
  });
}

/* ---- Writes --------------------------------------------------------------------- */

export type ServiceInput = {
  name: string;
  pillar: PillarId;
  description: string;
  engagement_type: EngagementType;
  deliverables: string[];
  discovery: string[];
  dependencies: string[];
  boundaries: string[];
  pricing_method: PolicyKey;
  cost_notes: string | null;
  template: ModuleId | null;
  approval: string | null;
  price_low_cents: number | null;
  price_high_cents: number | null;
  active: boolean;
  position: number;
};

function checkInput(s: ServiceInput) {
  if (!s.name.trim() || s.name.length > 160) throw new Error("A service needs a name (at most 160 characters).");
  if (!s.description.trim()) throw new Error("Describe the service.");
  if (!["build", "automate", "grow"].includes(s.pillar)) throw new Error("Choose BUILD, AUTOMATE or GROW.");
  if (!(s.engagement_type in ENGAGEMENT_LABEL)) throw new Error("Choose an engagement type.");
  if (!(s.pricing_method in POLICIES)) throw new Error("Choose a pricing model.");
  for (const v of [s.price_low_cents, s.price_high_cents]) if (v != null && (!Number.isInteger(v) || v < 0)) throw new Error("Prices are non-negative amounts.");
  if (s.price_low_cents != null && s.price_high_cents != null && s.price_low_cents > s.price_high_cents) throw new Error("The low price is above the high price.");
}

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "service";

export async function createService(db: Db, actor: Actor, s: ServiceInput) {
  assertStaff(actor, "catalog.write");
  checkInput(s);
  let key = slug(s.name);
  if (await db.get("SELECT id FROM services WHERE key = ?", [key])) key = `${key}-${Math.random().toString(36).slice(2, 6)}`;
  const serviceId = id("svc");
  await db.tx(async (tx) => {
    await tx.run(
      `INSERT INTO services (id, key, pillar, name, description, engagement_type, deliverables, discovery, dependencies, boundaries, pricing_method, cost_notes, template, approval, price_low_cents, price_high_cents, pricing_status, active, position, updated_by, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'unapproved',?,?,?,?)`,
      [serviceId, key, s.pillar, s.name.trim(), s.description.trim(), s.engagement_type, JSON.stringify(s.deliverables), JSON.stringify(s.discovery), JSON.stringify(s.dependencies), JSON.stringify(s.boundaries), s.pricing_method, s.cost_notes, s.template, s.approval, s.price_low_cents, s.price_high_cents, s.active ? 1 : 0, s.position, actor.id, now()],
    );
    await record(tx, actor, { kind: "catalog.service_created", summary: `Service added to the catalog: ${s.name.trim()} (${s.pillar.toUpperCase()}). Pricing unapproved.`, entity: { kind: "service", id: serviceId } });
  });
  return serviceId;
}

/** Edit a service. Any change to its prices clears their approval. */
export async function updateService(db: Db, actor: Actor, serviceId: string, s: ServiceInput) {
  assertStaff(actor, "catalog.write");
  checkInput(s);
  const cur = await db.get<RawService>("SELECT * FROM services WHERE id = ?", [serviceId]);
  if (!cur) throw new Error("Service not found.");
  const priceChanged = cents(cur.price_low_cents) !== s.price_low_cents || cents(cur.price_high_cents) !== s.price_high_cents || cur.pricing_method !== s.pricing_method;
  const status = priceChanged ? "unapproved" : cur.pricing_status;
  await db.tx(async (tx) => {
    await tx.run(
      `UPDATE services SET name = ?, pillar = ?, description = ?, engagement_type = ?, deliverables = ?, discovery = ?, dependencies = ?, boundaries = ?, pricing_method = ?, cost_notes = ?, template = ?, approval = ?,
         price_low_cents = ?, price_high_cents = ?, pricing_status = ?, approved_by = ?, approved_at = ?, active = ?, position = ?, updated_by = ?, updated_at = ? WHERE id = ?`,
      [
        s.name.trim(), s.pillar, s.description.trim(), s.engagement_type, JSON.stringify(s.deliverables), JSON.stringify(s.discovery), JSON.stringify(s.dependencies), JSON.stringify(s.boundaries), s.pricing_method, s.cost_notes, s.template, s.approval,
        s.price_low_cents, s.price_high_cents, status, priceChanged ? null : cur.approved_by, priceChanged ? null : cur.approved_at, s.active ? 1 : 0, s.position, actor.id, now(), serviceId,
      ],
    );
    await record(tx, actor, { kind: "catalog.service_updated", summary: `Catalog: ${s.name.trim()} updated${priceChanged && cur.pricing_status === "approved" ? "; price change cleared pricing approval" : ""}.`, entity: { kind: "service", id: serviceId } });
  });
  return { approvalCleared: priceChanged && cur.pricing_status === "approved" };
}

/** Approve a service's price range. Founder or executive only, and only with a complete range. */
export async function approveServicePricing(db: Db, actor: Actor, serviceId: string) {
  assertStaff(actor, "catalog.write");
  if (actor.kind !== "staff" || !isPriceApprover(actor.role)) throw new Forbidden("Approving prices needs founder or executive authority.");
  const s = await getService(db, serviceId);
  if (!s) throw new Error("Service not found.");
  const lo = s.price_low_cents;
  const hi = s.price_high_cents;
  if (lo == null || hi == null) throw new Error("Enter both a low and a high price before approving.");
  await db.tx(async (tx) => {
    await tx.run("UPDATE services SET pricing_status = 'approved', approved_by = ?, approved_at = ? WHERE id = ?", [actor.id, now(), s.id]);
    await record(tx, actor, { kind: "catalog.pricing_approved", summary: `Pricing approved for ${s.name}: ${fmt(lo, "USD")}–${fmt(hi, "USD")} (${POLICIES[s.pricing_method].label}).`, entity: { kind: "service", id: s.id } });
  });
}

export async function revokeServicePricing(db: Db, actor: Actor, serviceId: string) {
  assertStaff(actor, "catalog.write");
  if (actor.kind !== "staff" || !isPriceApprover(actor.role)) throw new Forbidden("Changing price approval needs founder or executive authority.");
  const s = await getService(db, serviceId);
  if (!s) throw new Error("Service not found.");
  await db.tx(async (tx) => {
    await tx.run("UPDATE services SET pricing_status = 'unapproved', approved_by = NULL, approved_at = NULL WHERE id = ?", [s.id]);
    await record(tx, actor, { kind: "catalog.pricing_revoked", summary: `Pricing approval withdrawn for ${s.name}.`, entity: { kind: "service", id: s.id } });
  });
}

const ROLES: StaffRole[] = ["founder", "executive", "operator", "sales", "engineer", "designer"];

/** Edit a policy's range and delegation. Any edit clears approval. */
export async function updatePolicy(db: Db, actor: Actor, key: PolicyKey, config: PolicyConfig) {
  assertStaff(actor, "catalog.write");
  if (!(key in POLICIES)) throw new Error("Unknown policy.");
  for (const v of [config.minCents, config.maxCents, config.delegateMaxCents]) if (v != null && (!Number.isInteger(v) || v < 0)) throw new Error("Amounts are non-negative.");
  if (config.minCents != null && config.maxCents != null && config.minCents > config.maxCents) throw new Error("The minimum is above the maximum.");
  if (config.delegateMaxCents != null && config.maxCents != null && config.delegateMaxCents > config.maxCents) throw new Error("The delegated limit cannot exceed the approved maximum.");
  const clean: PolicyConfig = { ...config, delegateRoles: config.delegateRoles.filter((r) => ROLES.includes(r) && !PRICE_APPROVERS.includes(r)), notes: config.notes.trim().slice(0, 1000) };
  await db.tx(async (tx) => {
    await tx.run(
      "INSERT INTO commercial_policies (key, config, status, updated_by, updated_at) VALUES (?,?, 'unapproved', ?, ?) ON CONFLICT (key) DO UPDATE SET config = excluded.config, status = 'unapproved', approved_by = NULL, approved_at = NULL, updated_by = excluded.updated_by, updated_at = excluded.updated_at",
      [key, JSON.stringify(clean), actor.id, now()],
    );
    await record(tx, actor, { kind: "catalog.policy_updated", summary: `Commercial policy “${POLICIES[key].label}” updated; awaiting approval.`, entity: { kind: "policy", id: key } });
  });
}

export async function approvePolicy(db: Db, actor: Actor, key: PolicyKey) {
  assertStaff(actor, "catalog.write");
  if (actor.kind !== "staff" || !isPriceApprover(actor.role)) throw new Forbidden("Approving commercial policy needs founder or executive authority.");
  const p = (await listPolicies(db)).find((x) => x.key === key);
  if (!p) throw new Error("Unknown policy.");
  if (p.config.minCents == null || p.config.maxCents == null) throw new Error("Set both a minimum and a maximum before approving.");
  await db.tx(async (tx) => {
    await tx.run("UPDATE commercial_policies SET status = 'approved', approved_by = ?, approved_at = ? WHERE key = ?", [actor.id, now(), key]);
    await record(tx, actor, { kind: "catalog.policy_approved", summary: `Commercial policy “${POLICIES[key].label}” approved.`, entity: { kind: "policy", id: key } });
  });
}

/* ---- Enforcement ---------------------------------------------------------------- */

export type CommercialIssue = {
  line: number;
  label: string;
  code: "unknown_service" | "service_inactive" | "service_unapproved" | "service_range" | "policy_range" | "escalation";
  message: string;
};

const fmt = (c: number, cur: string) => {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(c / 100);
  } catch {
    return `${cur} ${(c / 100).toFixed(0)}`;
  }
};

/**
 * Check a proposal's priced lines against the catalog and policies.
 *
 *   issues       pricing that is unapproved or outside an approved range.
 *                Block approval; only a founder/executive may override,
 *                with a recorded exception.
 *   escalations  the acting role quoting outside its delegated authority.
 *                Inform at submission; block approval by anyone who is not
 *                a founder/executive.
 *
 * Lines not linked to a catalog service are checked only against an
 * approved policy for their cadence, if one exists. Ranges are compared in
 * the proposal's currency as entered; the catalog holds one range per service.
 */
export async function commercialReview(db: Db, c: ProposalContent, role: StaffRole | null): Promise<{ issues: CommercialIssue[]; escalations: CommercialIssue[] }> {
  const priced = c.investment.lines.map((l, i) => ({ l, i })).filter(({ l }) => l.amountCents != null);
  const issues: CommercialIssue[] = [];
  const escalations: CommercialIssue[] = [];
  if (!priced.length) return { issues, escalations };
  const keys = [...new Set(priced.map(({ l }) => l.serviceKey).filter((k): k is string => !!k))];
  const services = keys.length ? (await db.all<RawService>(`SELECT * FROM services WHERE key IN (${keys.map(() => "?").join(",")})`, keys)).map(toService) : [];
  const byKey = new Map(services.map((s) => [s.key, s]));
  const policies = new Map((await listPolicies(db)).map((p) => [p.key, p]));
  const cur = c.investment.currency || "USD";
  const cadenceDefault: Record<PriceLine["cadence"], PolicyKey> = { one_time: "fixed_price", milestone: "milestone_billing", monthly: "monthly_retainer" };
  const exec = role ? isPriceApprover(role) : false;

  for (const { l, i } of priced) {
    const amt = l.amountCents!;
    const label = l.label || `Line ${i + 1}`;
    const svc = l.serviceKey ? byKey.get(l.serviceKey) : undefined;
    if (l.serviceKey && !svc) issues.push({ line: i, label, code: "unknown_service", message: `“${label}” refers to a service that is not in the catalog.` });
    if (svc) {
      if (!svc.active) issues.push({ line: i, label, code: "service_inactive", message: `“${label}”: ${svc.name} is inactive in the catalog.` });
      if (svc.pricing_status !== "approved") issues.push({ line: i, label, code: "service_unapproved", message: `“${label}”: pricing for ${svc.name} is not approved in the catalog.` });
      else if ((svc.price_low_cents != null && amt < svc.price_low_cents) || (svc.price_high_cents != null && amt > svc.price_high_cents))
        issues.push({ line: i, label, code: "service_range", message: `“${label}”: ${fmt(amt, cur)} is outside the approved range for ${svc.name} (${fmt(svc.price_low_cents ?? 0, cur)}–${fmt(svc.price_high_cents ?? 0, cur)}).` });
    }
    const pk: PolicyKey = svc ? svc.pricing_method : cadenceDefault[l.cadence];
    const pol = policies.get(pk);
    if (pol?.status === "approved" && ((pol.config.minCents != null && amt < pol.config.minCents) || (pol.config.maxCents != null && amt > pol.config.maxCents)))
      issues.push({ line: i, label, code: "policy_range", message: `“${label}”: ${fmt(amt, cur)} is outside the approved ${POLICIES[pk].label.toLowerCase()} range (${fmt(pol.config.minCents ?? 0, cur)}–${fmt(pol.config.maxCents ?? 0, cur)}).` });
    if (!exec) {
      const why =
        !pol || pol.status !== "approved"
          ? `no approved ${POLICIES[pk].label.toLowerCase()} policy delegates this`
          : !role || !pol.config.delegateRoles.includes(role)
            ? `${role ?? "this role"} has no delegated authority under the ${POLICIES[pk].label.toLowerCase()} policy`
            : pol.config.delegateMaxCents != null && amt > pol.config.delegateMaxCents
              ? `above the delegated limit of ${fmt(pol.config.delegateMaxCents, cur)}`
              : null;
      if (why) escalations.push({ line: i, label, code: "escalation", message: `“${label}”: ${why}; a founder or executive must approve.` });
    }
  }
  return { issues, escalations };
}

/** Which policy governs a line (for display). */
export function policyFor(line: PriceLine, svc: ServiceRow | null | undefined): PolicyKey {
  if (svc) return svc.pricing_method;
  return line.cadence === "monthly" ? "monthly_retainer" : line.cadence === "milestone" ? "milestone_billing" : "fixed_price";
}

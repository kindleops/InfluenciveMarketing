#!/usr/bin/env node
/**
 * AGNTEI commercial knowledge pack.
 *
 * Exports, from the existing source of truth, the structured knowledge the
 * workforce works from: service specifications, delivery workflows (stages,
 * phases, gates, artifacts, approvers), escalation boundaries and authority
 * rules. It holds NO prices or amounts: approved bands and prices live only
 * in the database, and the script refuses to write a pack in which any
 * amount or currency figure appears.
 *
 *   node scripts/agntei-knowledge.mjs           write docs/phase-x/agntei-knowledge.json
 *   node scripts/agntei-knowledge.mjs --check   fail if the committed pack is out of date
 *   node scripts/agntei-knowledge.mjs --stdout  print instead of writing
 *
 * Sources (bundled with esbuild, which resolves the "@/" alias; nothing is
 * duplicated here): src/server/commercial/register.ts, authority.ts,
 * src/server/catalog.ts, src/server/policy.ts, src/server/lifecycle.ts,
 * src/server/auth/roles.ts, src/server/workforce.ts,
 * src/content/commercial/services.ts, src/content/offerings.ts, and the
 * AUTHORITY rules in src/server/next/capabilities.ts (read with the
 * TypeScript parser, because that module imports UI code).
 *
 * Deterministic: no timestamps, stable order (the order of the sources), and
 * a content hash as the version.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const OUT = join(root, "docs", "phase-x", "agntei-knowledge.json");
const args = new Set(process.argv.slice(2));

/* ---- The amount / currency guard (exported for tests) ------------------------ */

const MONEY_TEXT = [
  /[$€£¥₹₩]\s?\d/,
  /\b\d[\d,.]*\s?(?:k|m|bn)?\s?(?:usd|eur|gbp|cad|aud|nzd|chf|jpy|inr|dollars?|euros?|pounds sterling|bucks)\b/i,
  /\b(?:usd|eur|gbp|cad|aud|nzd|chf|jpy|inr)\s?\d/i,
  /\b\d[\d,.]*\s?(?:k|m)\s?(?:\/|per|a)\s?(?:mo|month|yr|year|hour|hr|day)\b/i,
  /\b\d[\d,.]*\s?cents?\b/i,
];
const MONEY_KEY = /(cents|amount|price|cost|fee|rate|budget|spend|revenue|discount|total|currency)/i;

/** Every place in `value` that looks like an amount or a currency figure. Empty means clean. */
export function findAmounts(value, path = "$") {
  const out = [];
  const walk = (v, p, key) => {
    if (typeof v === "string") {
      for (const re of MONEY_TEXT) {
        const m = v.match(re);
        if (m) out.push(`${p}: "${m[0]}"`);
      }
    } else if (typeof v === "number") {
      if (key && MONEY_KEY.test(key)) out.push(`${p}: numeric ${key}`);
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${p}[${i}]`, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${p}.${k}`, k);
  };
  walk(value, path, null);
  return out;
}

/* ---- Load the sources ------------------------------------------------------- */

async function loadSources() {
  const { build } = await import("esbuild");
  const entry = `
export * as register from "./src/server/commercial/register";
export * as authority from "./src/server/commercial/authority";
export * as lifecycle from "./src/server/lifecycle";
export { DEFAULT_POLICIES } from "./src/server/policy";
export { POLICIES, PRICE_APPROVERS, CATEGORY_LABEL, commercialCategory, starterCatalog } from "./src/server/catalog";
export { servicePages } from "./src/content/commercial/services";
export { SYSTEMS, MANAGED, READINESS_LABEL } from "./src/content/offerings";
export { CAPABILITY_LABEL, AGNTEI_MISSING, AGNTEI_PULL_REQUIRES, AGNTEI_PULL_PATHS } from "./src/server/workforce";
export { STAFF_MATRIX, STAFF_LABEL } from "./src/server/auth/roles";
`;
  const r = await build({
    stdin: { contents: entry, resolveDir: root, loader: "ts", sourcefile: "agntei-knowledge-entry.ts" },
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node20",
    write: false,
    packages: "external",
    tsconfig: join(root, "tsconfig.json"),
    logLevel: "silent",
  });
  // Written inside the repository (.data is ignored) so external packages resolve from node_modules.
  const dir = join(root, ".data");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `agntei-knowledge-${process.pid}.mjs`);
  writeFileSync(file, r.outputFiles[0].text);
  try {
    return await import(pathToFileURL(file).href);
  } finally {
    rmSync(file, { force: true });
  }
}

/** The AUTHORITY rules object in capabilities.ts: string literals only, read with the TypeScript parser. */
async function authorityRules() {
  const ts = (await import("typescript")).default;
  const file = join(root, "src", "server", "next", "capabilities.ts");
  const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.ES2022, true);
  let found = null;
  const visit = (n) => {
    if (ts.isVariableDeclaration(n) && n.name.getText(sf) === "AUTHORITY" && n.initializer) {
      let init = n.initializer;
      while (ts.isAsExpression(init) || ts.isParenthesizedExpression(init) || (ts.isSatisfiesExpression && ts.isSatisfiesExpression(init))) init = init.expression;
      if (ts.isObjectLiteralExpression(init)) {
        found = {};
        for (const p of init.properties) {
          if (!ts.isPropertyAssignment(p) || !ts.isStringLiteralLike(p.initializer)) throw new Error("AUTHORITY must hold string literals only");
          found[p.name.getText(sf).replace(/^["']|["']$/g, "")] = p.initializer.text;
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (!found) throw new Error("AUTHORITY not found in src/server/next/capabilities.ts");
  return found;
}

/* ---- Build the pack ----------------------------------------------------------- */

/** Conditions written into a register entry's evidence ("Condition: …", "Conditions: …"). */
function conditionsOf(basis) {
  const m = basis.match(/Conditions?:\s*([^]*)$/);
  if (!m) return [];
  return m[1]
    .split(/;\s*|\.\s+(?=[A-Z])/)
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter(Boolean);
}

const PILLAR_ENGAGEMENT = { build: "software", automate: "ai_automation", grow: "seo_growth" };

/**
 * The gates a delivery passes, in order, each tied to the system that
 * enforces it and the policy (and so the approvers) that governs it.
 */
const GATES = [
  { key: "qualification", stage: "qualified", gate: "Qualification analysis exists and an owner is assigned", enforcedBy: "src/server/lifecycle.ts (STAGES.qualified.entry), src/server/crm.ts moveStage", policy: "qualification.run", artifacts: ["Qualification analysis", "Assigned owner"] },
  { key: "discovery", stage: "discovery", gate: "Discovery notes recorded", enforcedBy: "src/server/lifecycle.ts (STAGES.architecture.entry)", policy: null, artifacts: ["Discovery notes", "Confirmed objectives", "Systems in use", "Decision process and timing"] },
  { key: "audit", stage: "audit", gate: "Public website audit completed (public pages only)", enforcedBy: "src/server/audit.ts", policy: "audit.run", artifacts: ["Audit with findings and unknowns"] },
  { key: "architecture", stage: "architecture", gate: "Blueprint attached", enforcedBy: "src/server/intelligence.ts linkArchitectBlueprint", policy: "blueprint.attach", artifacts: ["Blueprint (components, integrations, approvals, data, phases)"] },
  { key: "proposal_review", stage: "proposal", gate: "Proposal approved internally; every priced line inside an approved range, or a written founder/executive exception", enforcedBy: "src/server/proposals.ts approveProposal + src/server/catalog.ts commercialReview", policy: "proposal.share", artifacts: ["Proposal version", "Commercial review result"] },
  { key: "proposal_share", stage: "proposal", gate: "Approved proposal shared through a secure link by a person", enforcedBy: "src/server/proposals.ts shareProposal", policy: "proposal.share", artifacts: ["Secure proposal link", "Client view record"] },
  { key: "acceptance", stage: "negotiation", gate: "Client accepts the shared proposal (acceptance is not a signature)", enforcedBy: "src/server/proposals.ts acceptProposal", policy: null, artifacts: ["Acceptance record", "Client feedback"] },
  { key: "agreement", stage: "agreement", gate: "Agreement executed with signature evidence", enforcedBy: "src/server/agreements.ts recordExecution", policy: "agreement.execute", artifacts: ["Agreement from an approved template", "Signature evidence"] },
  { key: "onboarding", stage: "won", gate: "Onboarding starts only after a verified executed agreement", enforcedBy: "src/server/delivery.ts startEngagement", policy: "onboarding.start", artifacts: ["Project", "Milestones from the delivery template", "Onboarding checklist", "Client invitation"] },
  { key: "internal_review", stage: null, gate: "Every deliverable passes internal review before the client sees it", enforcedBy: "src/server/projects.ts requestInternalReview / decideInternalReview; src/server/delivery.ts submitDeliverable refuses pending reviews", policy: null, approvers: "staff with project.write (not the author's agent)", artifacts: ["Deliverable", "Review decision"] },
  { key: "client_approval", stage: null, gate: "The client approves each submitted deliverable; a milestone completes when all its deliverables are approved", enforcedBy: "src/server/delivery.ts decideDeliverable", policy: null, approvers: "client owner, admin or member (approve capability)", artifacts: ["Client decision", "Milestone completion"] },
  { key: "scope_change", stage: null, gate: "Any change to contracted scope is proposed, then approved", enforcedBy: "src/server/projects.ts proposeChange / decideChange", policy: "scope.change", artifacts: ["Change request", "Decision"] },
  { key: "invoice", stage: null, gate: "Invoices are issued and payments recorded only by approvers; charges and refunds are not enabled", enforcedBy: "src/server/billing.ts", policy: "invoice.issue", artifacts: ["Invoice", "Payment record"] },
];

/** Never automated without a person, whatever the level or adapter. */
const NEVER_AUTOMATED = [
  { key: "external_communication", rule: "Sending any external communication: email, message, call, post, comment, follow-up or sequence to a prospect, client, partner or the public. Agents draft; a person sends.", enforcedBy: "policy communication.sales_followup = draft_only; authority HARD_LIMITS.external_communication" },
  { key: "pricing", rule: "Setting, quoting outside an approved range, discounting or making an exception to any price.", enforcedBy: "catalog commercialReview; authority HARD_LIMITS pricing_exception, material_discount" },
  { key: "signing", rule: "Signing, executing, voiding or sending an agreement for signature, and any binding commitment (timelines, results, guarantees).", enforcedBy: "policy agreement.execute (founder/executive); HARD_LIMITS contract_execution, binding_commitment" },
  { key: "payments", rule: "Issuing invoices, recording payments, charging, refunding or crediting.", enforcedBy: "policies invoice.issue, invoice.record_payment (approval); payment.charge, payment.refund (deny); HARD_LIMITS financial_transaction" },
  { key: "publishing", rule: "Publishing or changing anything public: site pages, content, listings, social posts, review responses, ads, DNS or deployments.", enforcedBy: "content programmes require client approval before publishing (register boundaries); no agent holds deploy or publish tools" },
  { key: "client_delivery", rule: "Submitting a deliverable or update to a client.", enforcedBy: "internal review before submitDeliverable; client updates posted by staff" },
  { key: "unverified_service", rule: "Offering a service whose deliverability a founder has not verified.", enforcedBy: "HARD_LIMITS unapproved_service; commercial state listDeliverability" },
  { key: "sensitive_data", rule: "Accessing sensitive customer data or credentials, or moving client data to a new system.", enforcedBy: "HARD_LIMITS sensitive_data; pull packets withhold contact details" },
];

function buildPack(src, authorityText) {
  const { register: R, authority: A, lifecycle: L } = src;
  const policyBy = Object.fromEntries(src.DEFAULT_POLICIES.map((p) => [p.action, p]));
  const pageBy = Object.fromEntries(src.servicePages.map((p) => [p.slug, p]));
  const engagementBy = Object.fromEntries(src.starterCatalog().map((s) => [s.key, s.engagement_type]));
  const pricingModel = (key) => ({ key, label: src.POLICIES[key].label, cadence: src.POLICIES[key].cadence, basis: src.POLICIES[key].detail, category: src.commercialCategory(key) });
  const deliverability = (d, basis) => ({ proposed: d, label: R.DELIVERABILITY_LABEL[d], basis, status: "proposed from repository evidence; counts only once a founder verifies it in Workspace → Commercial model" });
  const approversOf = (action) => {
    const p = policyBy[action];
    return p ? { policy: action, mode: p.mode, approvers: p.approvers } : null;
  };

  const pageSpec = (slug) => {
    const p = pageBy[slug];
    if (!p) return null;
    return {
      slug,
      name: p.name,
      problem: p.problem.heading,
      includes: p.included.map((i) => ({ title: i.title, detail: i.detail })),
      approach: p.approach.map((a) => ({ title: a.title, detail: a.detail })),
      measures: p.measures,
      goodFit: p.fit.for,
      notFor: p.fit.notFor,
      engagement: { model: p.engagement.model, duration: p.engagement.duration, team: p.engagement.team },
    };
  };

  const services = R.SERVICES.map((s) => {
    const pages = s.pages.map(pageSpec).filter(Boolean);
    const engagementType = s.pages.map((p) => engagementBy[p]).find(Boolean) ?? PILLAR_ENGAGEMENT[s.pillar];
    const template = L.TEMPLATES[engagementType];
    const systems = src.SYSTEMS.filter((x) => s.pages.some((p) => x.services.includes(p)));
    const risks = [];
    if (s.deliverability === "arrangement") risks.push("By arrangement only: needs a partner, specialist or capability not yet in place; scoped case by case and never offered as ready.");
    if (s.deliverability === "not_ready") risks.push("Not offered.");
    if (s.deliverability === "conditional") risks.push("Deliverable only while its stated conditions hold; confirm each before proposing.");
    for (const p of pages) for (const n of p.notFor) risks.push(`Poor fit: ${n}`);
    return {
      key: s.key,
      name: s.name,
      pillar: s.pillar,
      classifications: s.classes.map((c) => ({ key: c, label: R.CLASSIFICATIONS[c].label, cadence: R.CLASSIFICATIONS[c].cadence })),
      pricingModel: pricingModel(s.method),
      engagementModel: { type: engagementType, label: L.ENGAGEMENT_LABEL[engagementType], source: s.pages.some((p) => engagementBy[p]) ? "public page" : "pillar default" },
      pathways: s.pathways.map((p) => ({ key: p, label: R.PATHWAYS[p].label, paid: R.PATHWAYS[p].paid, when: R.PATHWAYS[p].when })),
      starterEngagement: s.starter,
      deliverability: deliverability(s.deliverability, s.basis),
      publicPages: pages.map((p) => p.slug),
      deliverables: [...new Set(pages.flatMap((p) => p.includes.map((i) => i.title)))],
      prerequisites: {
        conditions: conditionsOf(s.basis),
        fromClient: template.onboarding.filter((o) => o.owner === "client").map((o) => `${o.label}: ${o.detail}`),
      },
      risks: [...new Set(risks)],
      deliveryPhases: template.phases,
      leadsInto: s.recurring.map((k) => ({ key: k, name: R.recurringByKey(k)?.name ?? k })),
      businessSystems: systems.map((x) => x.slug),
      citableEvidence: { demos: [...new Set(systems.flatMap((x) => x.demos))], rule: authorityText.evidence },
    };
  });

  const managedBy = Object.fromEntries(src.MANAGED.map((m) => [m.slug, m]));
  const recurringServices = R.RECURRING.map((r) => {
    const card = r.offering ? managedBy[r.offering] : null;
    return {
      key: r.key,
      name: r.name,
      pillar: r.pillar,
      pricingModel: pricingModel(r.method),
      publicCard: card ? { slug: card.slug, name: card.name, summary: card.summary, includes: card.includes, cadence: card.cadence, watch: card.watch, readiness: src.READINESS_LABEL[card.readiness] } : null,
      howCharged: { structureOnly: true, setup: r.setup, recurring: r.recurring, usage: r.usage, note: "Structure only. Amounts are founder-approved in the database and are never part of this pack." },
      boundary: r.boundary,
      commitments: { text: r.commitments, status: "proposed; written into each agreement; never a public promise" },
      escalation: r.escalation,
      leadsFrom: r.from,
      deliverability: deliverability(r.deliverability, "From the register; verified per service by a founder."),
    };
  });

  const businessSystems = src.SYSTEMS.map((x) => ({
    slug: x.slug,
    name: x.name,
    pillar: x.pillar,
    problem: x.problem,
    outcome: x.outcome,
    parts: x.parts,
    servicePages: x.services,
    qualify: x.qualify,
    readiness: src.READINESS_LABEL[x.readiness],
    dependsOn: x.dependsOn ?? null,
    pricingModel: pricingModel(x.policy),
    followOn: x.followOn,
    demos: x.demos,
  }));

  const stages = Object.values(L.STAGES).map((s) => ({ id: s.id, name: s.name, purpose: s.purpose, owners: s.owner, entryChecks: s.entry.map((c) => ({ check: c.label, remedy: c.remedy ?? null })), artifacts: s.required, actions: s.actions, completion: s.completion, terminal: Boolean(s.terminal) }));
  const gates = GATES.map((g) => ({ ...g, approval: g.policy ? approversOf(g.policy) : null }));
  const engagements = Object.keys(L.PATHS).map((type) => ({
    type,
    label: L.ENGAGEMENT_LABEL[type],
    salesPath: L.PATHS[type],
    deliveryPhases: L.TEMPLATES[type].phases,
    onboarding: L.TEMPLATES[type].onboarding.map((o) => ({ key: o.key, item: o.label, owner: o.owner, detail: o.detail })),
    gates: gates.filter((g) => !g.stage || L.PATHS[type].includes(g.stage)).map((g) => g.key),
  }));

  const pack = {
    schema: "ascervon.agntei-knowledge/1",
    version: null,
    notice: "Generated by scripts/agntei-knowledge.mjs from the commercial source of truth. No prices or amounts: approved bands and prices exist only in the database, visible to staff, and are quoted only by delegate roles inside approved ranges. Everything an agent produces from this pack is a draft for a person.",
    sources: [
      "src/server/commercial/register.ts",
      "src/server/commercial/authority.ts",
      "src/server/catalog.ts",
      "src/server/policy.ts",
      "src/server/lifecycle.ts",
      "src/server/auth/roles.ts",
      "src/server/workforce.ts",
      "src/server/next/capabilities.ts (AUTHORITY)",
      "src/content/commercial/services.ts",
      "src/content/offerings.ts",
    ],
    authority: {
      rules: authorityText,
      levels: Object.entries(A.LEVELS).map(([level, l]) => ({ level: Number(level), name: l.name, may: l.may, requires: l.requires })),
      actions: Object.entries(A.ACTION_LEVEL).map(([action, level]) => ({ action, minimumLevel: level, founderOnly: level === null })),
      hardLimits: A.HARD_LIMITS.map((h) => ({ key: h.key, label: h.label, decidedBy: "founder" })),
      divisions: Object.entries(A.DIVISIONS).map(([key, label]) => ({ key, label })),
      roles: A.ROLES.map((r) => ({ key: r.key, name: r.name, division: r.division, ceiling: r.ceiling })),
      effectiveToday: {
        level: 0,
        why: "A level takes effect only with a verified capability, founder approval, monitoring and a connected workforce adapter. The AGNTEI adapter is not connected.",
        agnteiMissing: src.AGNTEI_MISSING,
        pullQueue: { paths: src.AGNTEI_PULL_PATHS, agnteiMustAdd: src.AGNTEI_PULL_REQUIRES, default: "off" },
      },
      neverAutomatedWithoutAPerson: NEVER_AUTOMATED,
    },
    policies: src.DEFAULT_POLICIES.map((p) => ({ action: p.action, label: p.label, class: p.class, mode: p.mode, approvers: p.approvers, why: p.why })),
    staffRoles: Object.entries(src.STAFF_LABEL).map(([key, label]) => ({ key, label, capabilities: src.STAFF_MATRIX[key] })),
    workforceCapabilities: Object.entries(src.CAPABILITY_LABEL).map(([key, label]) => ({ key, label })),
    commercialModel: {
      classifications: Object.entries(R.CLASSIFICATIONS).map(([key, c]) => ({ key, label: c.label, cadence: c.cadence, scope: c.scope })),
      pricingModels: Object.keys(src.POLICIES).map(pricingModel),
      categories: Object.entries(src.CATEGORY_LABEL).map(([key, label]) => ({ key, label })),
      priceApprovers: src.PRICE_APPROVERS,
      pricingRule: authorityText.pricing,
      pathways: Object.entries(R.PATHWAYS).map(([key, p]) => ({ key, label: p.label, paid: p.paid, when: p.when, system: p.system, status: p.status, gap: p.gap ?? null })),
    },
    services,
    publicPages: src.servicePages.map((p) => pageSpec(p.slug)),
    recurringServices,
    businessSystems,
    deliveryWorkflows: { stages, gates, engagements },
    escalation: {
      founderOnly: A.HARD_LIMITS.map((h) => h.label),
      approvalPolicies: src.DEFAULT_POLICIES.filter((p) => p.mode === "approval").map((p) => ({ action: p.action, label: p.label, approvers: p.approvers })),
      draftOnly: src.DEFAULT_POLICIES.filter((p) => p.mode === "draft_only").map((p) => ({ action: p.action, label: p.label, sendBy: p.approvers })),
      notEnabled: src.DEFAULT_POLICIES.filter((p) => p.mode === "deny").map((p) => ({ action: p.action, label: p.label, why: p.why })),
      managedServiceChain: [...new Set(R.RECURRING.map((r) => r.escalation))],
      agentRule: "Anything outside the assignment's brief, any client complaint, legal question, identity conflict, request for a commitment, or missing evidence: stop and return it to a person with what is known and unknown.",
    },
  };
  const body = JSON.stringify(pack);
  pack.version = createHash("sha256").update(body).digest("hex").slice(0, 16);
  return pack;
}

/* ---- Main ----------------------------------------------------------------------- */

async function main() {
  const [src, rules] = await Promise.all([loadSources(), authorityRules()]);
  const pack = buildPack(src, rules);
  const problems = findAmounts(pack);
  if (problems.length) {
    console.error(`Refusing to write: amount or currency figures found:\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  const text = `${JSON.stringify(pack, null, 2)}\n`;
  if (args.has("--stdout")) return void process.stdout.write(text);
  if (args.has("--check")) {
    let current = "";
    try {
      current = readFileSync(OUT, "utf8");
    } catch {}
    if (current !== text) {
      console.error(`${OUT} is out of date. Run: node scripts/agntei-knowledge.mjs`);
      process.exit(1);
    }
    console.log(`agntei-knowledge.json is current (version ${pack.version}); no amounts found.`);
    return;
  }
  mkdirSync(join(root, "docs", "phase-x"), { recursive: true });
  writeFileSync(OUT, text);
  console.log(`Wrote ${OUT} (version ${pack.version}): ${pack.services.length} services, ${pack.recurringServices.length} recurring, ${pack.businessSystems.length} systems, ${pack.deliveryWorkflows.engagements.length} delivery workflows; no amounts found.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();

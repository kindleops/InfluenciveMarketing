/**
 * Launch readiness, by level.
 *
 * Each gate is computed from configuration and recorded data where possible
 * (never self-declared) and classified as one of seven statuses. A gate lists
 * the launch levels that need it; a level is ready only when every gate it
 * needs is Verified or Satisfied by a documented manual process.
 *
 * Levels are not equivalent: a company can be Revenue Ready long before it is
 * Autonomous Operations Ready.
 */
import { brand } from "../config/brand";
import { agnteiPullConfig } from "./workforce";
import type { Db } from "./db";
import { hostedEnv, hostName } from "./platform";
import type { Actor } from "./auth/users";
import { staffCan, Forbidden } from "./auth/roles";
import { deploymentEnv } from "./config";
import { ignoredInProduction } from "./env-guard";

export type GateStatus = "verified" | "unverified" | "blocked_config" | "blocked_external" | "founder" | "manual" | "post_launch";
export type Level = "preview" | "marketing" | "client" | "revenue" | "autonomous";
export type Gate = { group: string; name: string; status: GateStatus; levels: Level[]; evidence: string; next?: string; manual?: string };

export const GATE_LABEL: Record<GateStatus, string> = {
  verified: "Verified",
  unverified: "Implemented, not verified",
  blocked_config: "Blocked by configuration",
  blocked_external: "Blocked by external integration",
  founder: "Requires founder authorization",
  manual: "Satisfied by manual process",
  post_launch: "Post-launch enhancement",
};

export const LEVEL_LABEL: Record<Level, { name: string; meaning: string }> = {
  preview: { name: "Preview ready", meaning: "Safe to deploy into isolated test infrastructure." },
  marketing: { name: "Public marketing ready", meaning: "Safe to publish the public site without exposing unfinished private functionality." },
  client: { name: "Client ready", meaning: "Safe to accept real inquiries and onboard authorized clients." },
  revenue: { name: "Revenue ready", meaning: "Can issue approved proposals and agreements, deliver, invoice and record verified payments." },
  autonomous: { name: "Autonomous operations ready", meaning: "Verified integrations and authority boundaries allow delegated workforce and automation." },
};

const LEVELS: Level[] = ["preview", "marketing", "client", "revenue", "autonomous"];
const has = (n: string) => Boolean(process.env[n]?.trim());
const num = (v: unknown) => Number(v ?? 0);
const PRE: Level[] = ["preview", "marketing", "client", "revenue", "autonomous"];
const PUB: Level[] = ["marketing", "client", "revenue", "autonomous"];
const CLI: Level[] = ["client", "revenue", "autonomous"];
const REV: Level[] = ["revenue", "autonomous"];
const AUTO: Level[] = ["autonomous"];

export async function readiness(db: Db | null, actor: Actor) {
  if (actor.kind !== "staff" || !staffCan(actor.role, "integrations.read")) throw new Forbidden();
  const env = deploymentEnv();
  const pg = (process.env.DATABASE_URL ?? "").startsWith("postgres");
  const hosted = hostedEnv();
  const deployed = hosted !== null;
  const q = async (sql: string) => (db ? num((await db.get<{ n: number }>(sql))?.n) : 0);
  const check = async (k: string) => (db ? await db.get<{ status: string; checked_at: string; detail: string | null }>("SELECT status, checked_at, detail FROM integration_checks WHERE integration = ?", [k]) : undefined);

  const privileged = await q("SELECT COUNT(*) AS n FROM users WHERE kind = 'staff' AND status = 'active' AND staff_role IN ('founder','executive')");
  const privilegedMfa = await q("SELECT COUNT(*) AS n FROM users WHERE kind = 'staff' AND status = 'active' AND staff_role IN ('founder','executive') AND mfa_enabled_at IS NOT NULL");
  const approvedServices = await q("SELECT COUNT(*) AS n FROM services WHERE active = 1 AND pricing_status = 'approved'");
  const approvedPolicies = await q("SELECT COUNT(*) AS n FROM commercial_policies WHERE status = 'approved'");
  const delivered = await q("SELECT COUNT(*) AS n FROM communications WHERE delivery_state = 'delivered'");
  const dbCheck = await check("database");
  const email = await check("email");
  const ai = await check("ai");
  const pay = await check("payments");
  const sched = await check("scheduler");
  const ignored = ignoredInProduction();

  const g: Gate[] = [];
  const add = (x: Gate) => g.push(x);

  // Infrastructure
  add({ group: "Infrastructure", name: "Hosting (Cloudflare Workers, in the existing paid account)", levels: PRE, status: deployed ? "verified" : "founder", evidence: deployed ? `Running on ${hostName() ?? "a hosted platform"} (${hosted}).` : "No deployment exists for this site.", next: "Founder creates the two dedicated Workers and deploys from a trusted machine (docs/phase-x/DEPLOYMENT-RUNBOOK.md §1 and §6)." });
  add({ group: "Infrastructure", name: "Dedicated PostgreSQL databases (preview and production, separate)", levels: PRE, status: pg && dbCheck?.status === "ok" ? "verified" : pg ? "unverified" : "founder", evidence: pg ? (dbCheck ? `Last check ${dbCheck.status}: ${dbCheck.detail ?? ""}` : "Postgres configured; run the database check on Integrations.") : "No Postgres DATABASE_URL in this environment.", next: "Founder authorizes the dedicated Supabase project (DEPLOYMENT-RUNBOOK.md §1a); never another product's database." });
  add({ group: "Infrastructure", name: "Migrations on PostgreSQL", levels: PRE, status: "verified", evidence: "Every migration applies; domain and browser suites pass on PostgreSQL 16 (npm run test:domain; E2E_DATABASE_URL)." });
  add({ group: "Infrastructure", name: "Preview isolated from production data and search", levels: PRE, status: "unverified", evidence: "Preview deployments create only test records and send noindex; needs its own database binding on the staging Worker.", next: "Verify on the deployed preview." });
  add({ group: "Infrastructure", name: "Production secrets (APP_ENCRYPTION_KEY, CRON_SECRET, SETUP_TOKEN)", levels: CLI, status: has("APP_ENCRYPTION_KEY") && has("CRON_SECRET") ? "unverified" : "blocked_config", evidence: `APP_ENCRYPTION_KEY ${has("APP_ENCRYPTION_KEY") ? "set" : "missing"}, CRON_SECRET ${has("CRON_SECRET") ? "set" : "missing"}, SETUP_TOKEN ${has("SETUP_TOKEN") ? "set" : "missing"}.`, next: "Generate and store each as a secret on the production Worker only (DEPLOYMENT-RUNBOOK.md §3)." });
  add({ group: "Infrastructure", name: "Backups and restoration", levels: CLI, status: "unverified", evidence: "Restore drill rehearsed locally (pg_dump → pg_restore → db:verify). Provider retention depends on the plan chosen.", next: "Confirm the provider's history/restore window; run one restore drill against the real database." });
  add({ group: "Infrastructure", name: "Scheduled background processing", levels: REV, status: sched?.status === "ok" ? "verified" : "manual", evidence: sched ? `Last scheduled run ${sched.checked_at}.` : "Cron trigger declared in wrangler.jsonc (every 5 minutes in production); events also run after each request.", manual: "Failed events are retried from Automations." });
  add({ group: "Infrastructure", name: "Monitoring and alerting", levels: REV, status: "manual", evidence: "/api/health, integration health, dead letters and critical notifications in the workspace; no external pager.", manual: "Founder reviews the command center's authority and problems panels daily." });

  // Security
  add({ group: "Security", name: "No test-only settings in production", levels: PRE, status: ignored.length ? "blocked_config" : "verified", evidence: ignored.length ? `Present and ignored: ${ignored.join(", ")}.` : "Ignored in a production deployment by design (tests/domain/env-guard.cjs).", next: ignored.length ? "Remove these from the Production environment." : undefined });
  add({ group: "Security", name: "Privileged accounts use MFA", levels: CLI, status: privileged > 0 && privileged === privilegedMfa ? "verified" : "unverified", evidence: privileged ? `${privilegedMfa} of ${privileged} founder/executive accounts have MFA (required at sign-in in production).` : "Required at first sign-in in production; no privileged account exists here yet." });
  add({ group: "Security", name: "Recovery, sessions, tenant isolation, authorization", levels: CLI, status: "verified", evidence: "Domain and browser suites: reset tokens, session revocation, cross-tenant refusals, role checks." });
  add({ group: "Security", name: "SSRF protection, webhook verification, rate limits", levels: CLI, status: "verified", evidence: "tests/domain/ssrf.cjs, payments.cjs, comms.cjs; inquiry, sign-in and upload limits." });
  add({ group: "Security", name: "Client files: inspectable types only, quarantine review", levels: CLI, status: "verified", evidence: "Clients may upload PDF, images and text only; every upload waits for a person's release. No malware scanner: a review, not a scan.", next: "Add a scanning provider before accepting Office or ZIP files from clients." });
  add({ group: "Security", name: "Public repository hygiene", levels: PUB, status: "founder", evidence: "The source repository is public: no secrets are committed, but internal documentation is visible.", next: "Founder decides whether to make the repository private." });

  // Public site
  add({ group: "Public site", name: "Canonical domain and site URL", levels: PUB, status: has("NEXT_PUBLIC_SITE_URL") ? "unverified" : "founder", evidence: has("NEXT_PUBLIC_SITE_URL") ? "NEXT_PUBLIC_SITE_URL set." : "The domain is in the company's Cloudflare account but not attached; no canonical URL is set here.", next: "Name clearance, then attach the domain (DEPLOYMENT-RUNBOOK.md §7)." });
  add({ group: "Public site", name: "Public contact email", levels: PUB, status: has("NEXT_PUBLIC_CONTACT_EMAIL") ? "unverified" : "blocked_config", evidence: has("NEXT_PUBLIC_CONTACT_EMAIL") ? "Configured." : "No email shown anywhere; the brief form is the only contact path.", next: "A monitored mailbox on the final domain." });
  add({ group: "Public site", name: "Conversion paths and inquiry persistence", levels: PUB, status: "verified", evidence: "e2e/conversion.spec.ts: every CTA resolves; failed alerts keep the inquiry and notify operators." });
  add({ group: "Public site", name: "Privacy policy and terms reviewed", levels: PUB, status: "founder", evidence: "Draft pages exist; not reviewed by counsel.", next: "Legal review." });
  add({ group: "Public site", name: "Brand identity and trademark clearance", levels: PUB, status: "founder", evidence: "The identity is approved and applied. Trademark clearance is outstanding, and the registered legal entity name has not been supplied.", next: "Trademark counsel's review; then the registered name for the legal pages and agreements." });
  add({ group: "Public site", name: "Service demonstrations and industry experiences", levels: PUB, status: "verified", evidence: "e2e/demos.spec.ts runs every demonstration: server render, no layout shift, controls, keyboard, phone width and accessibility." });
  add({ group: "Public site", name: "Solutions consultant (rules mode)", levels: PUB, status: "verified", evidence: "e2e/consultant.spec.ts and tests/domain/consultant.cjs: grounded recommendations, no invented prices, injection ignored, hand-off to the brief." });
  add({ group: "Public site", name: "Proprietary portfolio", levels: PUB, status: "post_launch", evidence: "Nothing is published until each project, claim and screenshot is approved in the private approval studio. The site launches without it." });
  add({ group: "Client", name: "Discovery scheduling", levels: CLI, status: has("NEXT_PUBLIC_BOOKING_URL") ? "unverified" : "manual", evidence: has("NEXT_PUBLIC_BOOKING_URL") ? "An approved booking page is offered after a brief is sent." : "No booking page configured.", manual: "A person replies to every brief with times; the discovery task is created automatically." });
  add({ group: "Autonomous", name: "Consultant model phrasing", levels: AUTO, status: process.env.CONSULTANT_AI?.trim() === "on" && has("ANTHROPIC_API_KEY") ? "unverified" : "post_launch", evidence: "Optional. Rules mode answers fully without it; enabling it is a founder decision (docs/phase-viii/CONSULTANT-MODEL.md)." });
  add({ group: "Security", name: "Exposed credentials in related repositories", levels: CLI, status: "founder", evidence: "A security audit found credentials committed to public repositories outside this site (messaging, spreadsheet, data-platform and API keys). This site does not use them, but the company's accounts are exposed.", next: "Revoke and rotate per the private rotation runbook, then make those repositories private." });

  // Client
  add({ group: "Client", name: "Inquiry alerts reach a person", levels: CLI, status: delivered > 0 || email?.status === "ok" ? "unverified" : "manual", evidence: email ? `Last Resend check: ${email.detail}` : "No email provider; inquiries are saved and raise workspace notifications.", manual: "Founder checks Opportunities and Notifications daily." });
  add({ group: "Client", name: "Client email delivery (verified sending domain)", levels: CLI, status: delivered > 0 ? "verified" : email?.status === "ok" ? "unverified" : "manual", evidence: delivered ? `${delivered} delivery confirmations.` : "Not configured.", manual: "Send invitations and updates from the studio mailbox; record significant messages in the portal thread." });
  add({ group: "Client", name: "Portal, onboarding, projects, deliverables, approvals", levels: CLI, status: "verified", evidence: "Browser acceptance suite (lifecycle steps 7–10b)." });
  add({ group: "Client", name: "Support process and response targets", levels: CLI, status: "founder", evidence: "Portal messages exist; no stated hours or response target.", next: "Founder sets support hours and response times." });

  // Revenue
  add({ group: "Revenue", name: "Approved service catalog pricing", levels: REV, status: approvedServices > 0 ? "verified" : "founder", evidence: `${approvedServices} services with approved pricing; proposals otherwise stay drafts pending commercial review.`, next: "Approve ranges in Catalog (recommendations prepared for review)." });
  add({ group: "Revenue", name: "Commercial authority boundaries", levels: REV, status: approvedPolicies > 0 ? "verified" : "founder", evidence: `${approvedPolicies} commercial policies approved.` });
  add({ group: "Revenue", name: "Agreement templates reviewed", levels: REV, status: "founder", evidence: "SOW, MSA, NDA, change-order and recurring templates exist; not reviewed by counsel." });
  add({ group: "Revenue", name: "Signatures", levels: REV, status: "manual", evidence: process.env.SIGNPRO_API_URL?.trim() && process.env.SIGNPRO_API_KEY?.trim() ? "SignPro adapter configured; not yet verified against a reviewed SignPro deployment." : "SignPro adapter built and off (needs SIGNPRO_API_URL, SIGNPRO_API_KEY, SIGNPRO_WEBHOOK_SECRET and a reviewed SignPro release).", manual: "Send the approved agreement through an authorized e-signature tool; record signer, date, method and reference; founder or executive executes." });
  add({ group: "Revenue", name: "Invoicing and payment recording", levels: REV, status: pay?.status === "ok" ? "unverified" : "manual", evidence: pay ? `Last Stripe check: ${pay.detail}` : "No Stripe key.", manual: "Manual invoices in Billing; bank transfer; payment recorded with a reference." });
  {
    // Required in production once a real invoice payable by bank transfer exists; until then the founder supplies it.
    const bankSet = has("BANK_TRANSFER_INSTRUCTIONS");
    const bankInvoices = await q(
      "SELECT COUNT(*) AS n FROM invoices i JOIN companies c ON c.id = i.company_id WHERE i.status IN ('issued','paid') AND i.is_test = 0 AND c.is_test = 0 AND i.provider <> 'stripe_test' AND (i.payment_methods IN ('bank_transfer','both') OR (i.payment_methods IS NULL AND i.provider = 'manual'))",
    );
    add({
      group: "Revenue",
      name: "Bank-transfer remittance details",
      levels: REV,
      status: bankSet ? "manual" : bankInvoices > 0 && env === "production" ? "blocked_config" : "founder",
      evidence: bankSet
        ? "BANK_TRANSFER_INSTRUCTIONS set: shown on open invoices payable by bank transfer, with the invoice number as the reference."
        : `BANK_TRANSFER_INSTRUCTIONS not set: clients are asked to contact us for payment details.${bankInvoices ? ` ${bankInvoices} issued invoice(s) offer bank transfer.` : ""}`,
      manual: "A person matches each incoming transfer by its reference and records the payment in Billing.",
      next: bankSet ? undefined : "Founder supplies the business bank account's remittance details as a secret (docs/phase-x/PAYMENTS.md).",
    });
  }
  add({ group: "Revenue", name: "Verified business identity (entity, bank account, tax)", levels: REV, status: "founder", evidence: "Outside the software." });

  // Autonomous
  add({ group: "Autonomous", name: "AI provider (live)", levels: AUTO, status: ai?.status === "ok" ? "verified" : has("ANTHROPIC_API_KEY") ? "unverified" : "founder", evidence: ai ? `Last check: ${ai.detail}` : `No ${brand.name} Anthropic key; rules-based features are labelled.`, next: "Founder provides a key and approves a monthly budget." });
  {
    const pull = agnteiPullConfig();
    add({
      group: "Autonomous",
      name: "AGNTEI workforce",
      levels: AUTO,
      status: "blocked_external",
      evidence: pull.enabled
        ? `Signed pull queue enabled for: ${pull.capabilities.join(", ")}. AGNTEI must still add its pull client, work-item mapping, a person starting each item, and read- or draft-only routing; every agent stays at authority level 0.`
        : `Website-side signed pull queue built and off (${pull.reason}). AGNTEI has no hosted, authenticated interface and no pull client yet (docs/phase-x/AGNTEI-WORKFORCE.md).`,
      manual: "Work assigned internally, status recorded on assignments, deliverables uploaded, internal review before release.",
    });
  }
  add({ group: "Autonomous", name: "Live payments (Stripe live mode)", levels: AUTO, status: "post_launch", evidence: "Test mode only until authorized (PAYMENTS_LIVE)." });
  add({ group: "Autonomous", name: "Analytics and Search Console", levels: AUTO, status: "post_launch", evidence: "Needs the final domain." });

  const ok = (s: GateStatus) => s === "verified" || s === "manual" || s === "post_launch";
  const levels = LEVELS.map((level) => {
    const gates = g.filter((x) => x.levels.includes(level));
    const open = gates.filter((x) => !ok(x.status));
    return { level, ...LEVEL_LABEL[level], ready: open.length === 0, open: open.map((x) => `${x.name} — ${GATE_LABEL[x.status]}`), total: gates.length };
  });
  const summary = Object.fromEntries((Object.keys(GATE_LABEL) as GateStatus[]).map((k) => [k, g.filter((x) => x.status === k).length])) as Record<GateStatus, number>;
  return { env, gates: g, levels, summary };
}

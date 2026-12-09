/**
 * Launch-readiness gates for taking a first paying client.
 *
 * Each gate is computed from configuration and recorded data where possible
 * (never asserted): Verified (evidence exists), Implemented but unverified,
 * Blocked (needs something outside the codebase), or Not required for the
 * initial launch. `essential` marks first-customer requirements; a missing
 * automation can be satisfied by a documented manual process (`manual`).
 */
import type { Db } from "./db";
import type { Actor } from "./auth/users";
import { staffCan, Forbidden } from "./auth/roles";
import { deploymentEnv } from "./config";
import { ignoredInProduction } from "./env-guard";

export type GateStatus = "verified" | "unverified" | "blocked" | "not_required";
export type Gate = { group: string; name: string; status: GateStatus; essential: boolean; evidence: string; next?: string; manual?: string };

export const GATE_LABEL: Record<GateStatus, string> = {
  verified: "Verified",
  unverified: "Implemented, unverified",
  blocked: "Blocked",
  not_required: "Not required for launch",
};

const has = (n: string) => Boolean(process.env[n]?.trim());
const n = (v: unknown) => Number(v ?? 0);

export async function readiness(db: Db | null, actor: Actor): Promise<{ env: string; gates: Gate[]; summary: Record<GateStatus, number>; essentialOpen: number }> {
  if (actor.kind !== "staff" || !staffCan(actor.role, "integrations.read")) throw new Forbidden();
  const env = deploymentEnv();
  const pg = (process.env.DATABASE_URL ?? "").startsWith("postgres");
  const q = async (sql: string, p: unknown[] = []) => (db ? n((await db.get<{ n: number }>(sql, p as never[]))?.n) : 0);
  const check = async (k: string) => (db ? await db.get<{ status: string; checked_at: string; detail: string | null }>("SELECT status, checked_at, detail FROM integration_checks WHERE integration = ?", [k]) : undefined);

  const privileged = await q("SELECT COUNT(*) AS n FROM users WHERE kind = 'staff' AND status = 'active' AND staff_role IN ('founder','executive')");
  const privilegedMfa = await q("SELECT COUNT(*) AS n FROM users WHERE kind = 'staff' AND status = 'active' AND staff_role IN ('founder','executive') AND mfa_enabled_at IS NOT NULL");
  const realInquiries = await q("SELECT COUNT(*) AS n FROM inquiries WHERE is_test = 0");
  const services = await q("SELECT COUNT(*) AS n FROM services WHERE active = 1");
  const approvedServices = await q("SELECT COUNT(*) AS n FROM services WHERE active = 1 AND pricing_status = 'approved'");
  const approvedPolicies = await q("SELECT COUNT(*) AS n FROM commercial_policies WHERE status = 'approved'");
  const delivered = await q("SELECT COUNT(*) AS n FROM communications WHERE delivery_state = 'delivered'");
  const sched = await check("scheduler");
  const dbCheck = await check("database");
  const email = await check("email");
  const ai = await check("ai");
  const pay = await check("payments");

  const g: Gate[] = [];
  const add = (x: Gate) => g.push(x);

  // Infrastructure
  add({ group: "Infrastructure", name: "Dedicated production deployment", essential: true, status: process.env.VERCEL_ENV === "production" ? "verified" : "blocked", evidence: process.env.VERCEL_ENV === "production" ? "Running on a Vercel production deployment." : "No production deployment exists for this site.", next: "Create a dedicated Vercel project (founder decision: which team/account) and connect this repository." });
  add({ group: "Infrastructure", name: "Dedicated production database (PostgreSQL)", essential: true, status: pg && dbCheck?.status === "ok" ? "verified" : pg ? "unverified" : "blocked", evidence: pg ? (dbCheck ? `Last check ${dbCheck.status}: ${dbCheck.detail ?? ""}` : "DATABASE_URL is Postgres; run the database check on Integrations.") : "No Postgres DATABASE_URL in this environment.", next: "Provision a dedicated Postgres database (never the real-estate Supabase project) and set DATABASE_URL in production only." });
  add({ group: "Infrastructure", name: "Migrations verified on Postgres", essential: true, status: "verified", evidence: "Migrations 0001–0004 applied and the domain suite passes on PostgreSQL 16 and SQLite (npm run test:domain)." });
  add({ group: "Infrastructure", name: "Preview isolated from production data", essential: true, status: "unverified", evidence: "Preview deployments create only test records (forcesTestData) and send noindex. Requires a separate preview DATABASE_URL in Vercel's Preview scope.", next: "Set DATABASE_URL separately for Preview and Production scopes." });
  add({ group: "Infrastructure", name: "Secrets configured per environment", essential: true, status: has("CRON_SECRET") && has("APP_ENCRYPTION_KEY") ? "unverified" : "blocked", evidence: `CRON_SECRET ${has("CRON_SECRET") ? "set" : "missing"}, APP_ENCRYPTION_KEY ${has("APP_ENCRYPTION_KEY") ? "set" : "missing"}, SETUP_TOKEN ${has("SETUP_TOKEN") ? "set" : "missing"}.` });
  add({ group: "Infrastructure", name: "Backups and restoration", essential: true, status: "unverified", evidence: "Restore procedure documented and rehearsed locally (pg_dump → pg_restore → domain checks). Provider backups depend on the chosen database plan.", next: "Confirm the provider's point-in-time recovery and run one restore drill against a copy." });
  add({ group: "Infrastructure", name: "Scheduled background processing", essential: false, status: sched?.status === "ok" ? "verified" : has("CRON_SECRET") ? "unverified" : "blocked", evidence: sched ? `Last scheduled run: ${sched.checked_at}.` : "vercel.json declares a daily cron; events also run inline after each request.", manual: "Events run inline after requests; failed events can be retried from Automations." });
  add({ group: "Infrastructure", name: "Monitoring", essential: false, status: "unverified", evidence: "Automation failures, dead letters and integration health are visible in the workspace; Vercel runtime logs once deployed. No external alerting configured.", manual: "Founder reviews the command center's Executive Authority panel daily." });

  // Security
  add({ group: "Security", name: "Privileged accounts use MFA", essential: true, status: privileged > 0 && privileged === privilegedMfa ? "verified" : privileged === 0 ? "unverified" : "blocked", evidence: privileged ? `${privilegedMfa} of ${privileged} founder/executive accounts have MFA.` : "No privileged accounts yet; MFA is enforced at first sign-in in production." });
  const ignored = ignoredInProduction();
  add({ group: "Security", name: "No test-only settings in production", essential: true, status: ignored.length ? "blocked" : "verified", evidence: ignored.length ? `Present and ignored: ${ignored.join(", ")}.` : "Test switches (seed, test adapters, test AI provider, insecure cookies, MFA off) are ignored in a production deployment (tests/domain/env-guard.cjs).", next: ignored.length ? "Remove these variables from the Production environment." : undefined });
  add({ group: "Security", name: "Account recovery", essential: true, status: "verified", evidence: "Single-use 30-minute reset tokens, no account enumeration, sessions ended on reset (tests/domain/account-security.cjs)." });
  add({ group: "Security", name: "Tenant isolation & authorization tests", essential: true, status: "verified", evidence: "Cross-tenant and role refusals covered by domain and end-to-end suites." });
  add({ group: "Security", name: "Secure file management", essential: true, status: has("FILE_STORAGE") || pg ? "unverified" : "unverified", evidence: "Private database storage, authorized downloads, quarantine for client uploads (no malware scanner available).", next: "Decide whether quarantine + manual release is acceptable until a scanning provider is added." });
  add({ group: "Security", name: "SSRF protection (website audit)", essential: true, status: "verified", evidence: "Connect-time DNS checks, IPv4/IPv6 private ranges, metadata endpoints, redirects, size and time limits (tests/domain/ssrf.cjs)." });
  add({ group: "Security", name: "Webhook verification", essential: false, status: "unverified", evidence: "Stripe and Resend signatures verified with replay protection; untested against live providers." });

  // Commercial
  add({ group: "Commercial", name: "Inquiry persistence", essential: true, status: realInquiries > 0 ? "verified" : "unverified", evidence: realInquiries ? `${realInquiries} real inquiries recorded.` : "Verified in tests; no real inquiry recorded in this environment yet." });
  add({ group: "Commercial", name: "Real contact information", essential: true, status: has("NEXT_PUBLIC_CONTACT_EMAIL") ? "unverified" : "blocked", evidence: has("NEXT_PUBLIC_CONTACT_EMAIL") ? "Contact email configured." : "No public contact email.", next: "Choose a monitored mailbox on the final domain." });
  add({ group: "Commercial", name: "Verified email delivery", essential: true, status: delivered > 0 ? "verified" : email?.status === "ok" ? "unverified" : "blocked", evidence: delivered ? `${delivered} delivery confirmations received.` : email ? `Last Resend check: ${email.detail}` : "Resend not configured; no sending domain verified.", next: "Verify a sending domain in Resend (SPF/DKIM), set RESEND_API_KEY, OUTBOUND_FROM_EMAIL, RESEND_WEBHOOK_SECRET.", manual: "Until then, the studio emails clients from its own mailbox; the portal shows invitations to copy." });
  add({ group: "Commercial", name: "Opportunity management & proposal approval", essential: true, status: "verified", evidence: "End-to-end acceptance suite." });
  add({ group: "Commercial", name: "Agreement workflow", essential: true, status: "verified", evidence: "Manual evidence workflow with founder/executive authority (SignPro has no API).", manual: "Agreements are signed outside the system (e.g. PDF + any e-signature tool) and the evidence recorded." });
  add({ group: "Commercial", name: "Client onboarding", essential: true, status: "verified", evidence: "End-to-end acceptance suite." });

  // Delivery
  for (const name of ["Client portal", "Project management", "Deliverables and approvals"]) add({ group: "Delivery", name, essential: true, status: "verified", evidence: "End-to-end acceptance suite." });
  add({ group: "Delivery", name: "Exception management", essential: false, status: "unverified", evidence: "Dead letters, risks, change requests and authority requests surface in the command center." });

  // Integrations
  add({ group: "Integrations", name: "AI provider", essential: false, status: ai?.status === "ok" ? "verified" : has("ANTHROPIC_API_KEY") ? "unverified" : "blocked", evidence: ai ? `Last check: ${ai.detail}` : "No ASCNDIX AI key configured; rules-based fallbacks are labelled.", manual: "Rules-based planning and drafting." });
  add({ group: "Integrations", name: "AGNTEI workforce", essential: false, status: "blocked", evidence: "AGNTEI has no hosted, authenticated interface for assignments yet (no machine credentials, idempotency keys or signed webhooks). Requirements contract prepared for the AGNTEI team.", manual: "Assignments are recorded and picked up by people." });
  add({ group: "Integrations", name: "SignPro", essential: false, status: "blocked", evidence: "SignPro has no supported signature API yet.", manual: "Manual agreement evidence." });
  add({ group: "Integrations", name: "Payments", essential: false, status: pay?.status === "ok" ? "verified" : has("STRIPE_SECRET_KEY") ? "unverified" : "blocked", evidence: pay ? `Last check: ${pay.detail}` : "No Stripe key.", manual: "Manual invoices recorded in Billing; payment by bank transfer." });
  add({ group: "Integrations", name: "File storage", essential: true, status: pg ? "unverified" : "blocked", evidence: "Database storage driver (4 MB per file)." });
  add({ group: "Integrations", name: "Analytics & Search Console", essential: false, status: "not_required", evidence: "Needs the final domain first." });

  // Business
  add({ group: "Business", name: "Approved service catalog", essential: true, status: services > 0 && approvedServices > 0 ? "verified" : services > 0 ? "blocked" : "blocked", evidence: `${services} services listed, ${approvedServices} with approved pricing.`, next: "Founder approves pricing ranges per service in Catalog." });
  add({ group: "Business", name: "Commercial authority boundaries", essential: true, status: approvedPolicies > 0 ? "verified" : "blocked", evidence: `${approvedPolicies} commercial policies approved.`, next: "Approve commercial policies (ranges and who may quote within them)." });
  add({ group: "Business", name: "Legal documents (terms, privacy, agreement templates)", essential: true, status: "blocked", evidence: "Terms and privacy pages exist as drafts; agreement templates exist. Neither has been reviewed by counsel.", next: "Legal review of terms, privacy policy and SOW/MSA templates." });
  add({ group: "Business", name: "Privacy disclosures", essential: true, status: "blocked", evidence: "Privacy page lists processors only once providers are chosen.", next: "Finalize after choosing database, email and AI providers." });
  add({ group: "Business", name: "Support process", essential: true, status: "blocked", evidence: "Portal messages exist; no documented response-time commitment.", next: "Decide support hours and response targets." });
  add({ group: "Business", name: "Verified business identity & final name", essential: true, status: "blocked", evidence: "Working name only, pending branding clearance; no domain.", next: "Complete name clearance, register the entity name and domain." });

  const summary = { verified: 0, unverified: 0, blocked: 0, not_required: 0 } as Record<GateStatus, number>;
  for (const x of g) summary[x.status]++;
  const essentialOpen = g.filter((x) => x.essential && x.status === "blocked" && !x.manual).length;
  return { env, gates: g, summary, essentialOpen };
}

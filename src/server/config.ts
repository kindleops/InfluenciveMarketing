/**
 * Environment manifest and integration health.
 *
 * Every variable the application reads is listed here with its purpose, the
 * environments that need it, whether it is secret, its format and what
 * happens without it. `integrationHealth()` turns the manifest into an
 * honest status per integration. A configured key is never reported as
 * "connected" until a probe against the provider has succeeded.
 *
 * Values are never returned — only whether a variable is set and, for
 * non-secret formats, whether it looks valid.
 */
import type { Db } from "./db";
import { hostedEnv } from "./platform";
import { now } from "./db";
import { staffCan, Forbidden } from "./auth/roles";
import { ignoredInProduction } from "./env-guard";
import { MAX_LINES as BANK_MAX_LINES, validInstructions } from "./payments/bank-transfer";
import { WEBHOOK_TARGET_LABEL, webhookTarget } from "./inquiry-alert";
import type { Actor } from "./auth/users";

export type EnvScope = "production" | "preview" | "development" | "test";
export type EnvVar = {
  name: string;
  integration: IntegrationKey;
  purpose: string;
  environments: EnvScope[];
  required: "always" | "production" | "optional" | "test-only";
  sensitive: boolean;
  format: string;
  valid?: (v: string) => boolean;
  absent: string;
};

export type IntegrationKey =
  | "database"
  | "site"
  | "security"
  | "scheduler"
  | "email"
  | "inquiry"
  | "ai"
  | "workforce"
  | "signature"
  | "payments"
  | "storage"
  | "analytics"
  | "testing";

const ALL: EnvScope[] = ["production", "preview", "development"];
const DEPLOYED: EnvScope[] = ["production", "preview"];
const minLen = (n: number) => (v: string) => v.trim().length >= n;
const email = (v: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v.trim()) || /^.+<[^\s@]+@[^\s@]+>$/.test(v.trim());

export const ENV: EnvVar[] = [
  // Database
  { name: "DATABASE_URL", integration: "database", purpose: "Primary database. postgres:// in deployed environments; file: for local SQLite.", environments: ALL, required: "production", sensitive: true, format: "postgres://user:pass@host:5432/db?sslmode=require (pooled URL on serverless) or file:./path.sqlite", valid: (v) => /^(postgres(ql)?:\/\/|file:)/.test(v), absent: "Local: SQLite at .data/ascndix.sqlite. On Cloudflare Workers a HYPERDRIVE binding is used instead when present; with neither (or on Vercel without it): no database, so inquiries cannot be saved and the workspace is unavailable." },
  { name: "DEPLOY_ENV", integration: "site", purpose: "Deployment environment on hosts that don't set one (Cloudflare Workers): production, preview or development. Previews create only test data and are noindexed. Also set it as a Workers Builds build variable.", environments: DEPLOYED, required: "optional", sensitive: false, format: "production | preview | development", valid: (v) => ["production", "preview", "development"].includes(v.trim()), absent: "On Cloudflare Workers the deployment counts as production (test switches stay off); a Workers Builds build without it is noindexed." },
  { name: "DATABASE_AUTO_MIGRATE", integration: "database", purpose: "Whether the application applies pending migrations itself on first connection. Set off in production so the runtime database role needs no schema privileges; migrations then run with npm run db:migrate under the owner role, and the application refuses to run on a schema that is behind.", environments: ALL, required: "optional", sensitive: false, format: "on | off (default on)", valid: (v) => ["on", "off"].includes(v.trim().toLowerCase()), absent: "on: the application migrates on first connection (needs a role that can change the schema)." },
  { name: "DATABASE_POOL_MAX", integration: "database", purpose: "Connections per server instance.", environments: ALL, required: "optional", sensitive: false, format: "integer, default 5 (use 1–3 with a transaction pooler)", valid: (v) => /^\d+$/.test(v), absent: "5 connections per instance." },

  // Site identity
  { name: "NEXT_PUBLIC_SITE_URL", integration: "site", purpose: "Canonical URL for metadata, sitemap, proposal and invitation links.", environments: DEPLOYED, required: "production", sensitive: false, format: "https://domain (no trailing slash)", valid: (v) => /^https:\/\/[^/]+$/.test(v.trim()), absent: "Falls back to a placeholder origin: canonical URLs and emailed links are wrong. Blocks launch." },
  { name: "NEXT_PUBLIC_CONTACT_EMAIL", integration: "site", purpose: "Public contact address shown on the site.", environments: DEPLOYED, required: "production", sensitive: false, format: "name@domain", valid: email, absent: "No email address is shown anywhere; the brief form is the only contact path." },
  { name: "SEO_LIVE_CHECK", integration: "site", purpose: "Turns on the public \"Check your own site\" on /services/seo: an anonymous visitor's address gets the read-only public audit (robots.txt, homepage, sitemap) through /api/seo-check, rate-limited per address and site-wide, with nothing stored and no AI or paid calls.", environments: ALL, required: "optional", sensitive: false, format: "on | off (default off)", valid: (v) => ["on", "off"].includes(v.trim()), absent: "Off (the default): the section shows a Check your site link to /start; /api/seo-check refuses." },

  // Security
  { name: "SETUP_TOKEN", integration: "security", purpose: "One-time token that unlocks /workspace/setup to create the founder account.", environments: DEPLOYED, required: "optional", sensitive: true, format: "random string, at least 24 characters", valid: minLen(24), absent: "Setup page stays closed (correct once the founder exists)." },
  { name: "APP_ENCRYPTION_KEY", integration: "security", purpose: "Encrypts MFA secrets at rest (AES-256-GCM).", environments: ALL, required: "production", sensitive: true, format: "32 random bytes, base64 or hex (openssl rand -base64 32)", valid: (v) => keyBytes(v) === 32, absent: "Production: MFA enrolment is refused, so privileged accounts cannot reach protected areas. Development: a fixed development key is used." },
  { name: "MFA_ENFORCEMENT", integration: "security", purpose: "Whether founder and executive accounts must use MFA.", environments: ALL, required: "optional", sensitive: false, format: "required | off (default: required in production builds)", valid: (v) => ["required", "off"].includes(v), absent: "Required in production builds, off in development." },
  { name: "INSECURE_COOKIES", integration: "testing", purpose: "Allows session cookies over plain http for local end-to-end tests.", environments: ["test"], required: "test-only", sensitive: false, format: "1", absent: "Cookies are Secure in production builds (correct)." },

  // Scheduler
  { name: "CRON_SECRET", integration: "scheduler", purpose: "Bearer token the scheduler sends to /api/internal/events/run.", environments: DEPLOYED, required: "production", sensitive: true, format: "random string, at least 24 characters", valid: minLen(24), absent: "Background events only run inline after requests; retries and delayed work wait for the next request." },

  // Inquiry delivery (studio-facing)
  { name: "INQUIRY_WEBHOOK_URL", integration: "inquiry", purpose: "Optional webhook that receives each new inquiry. Slack, Discord, Microsoft Teams (Workflows) and Google Chat webhook URLs are recognised and get a chat message with the name, company and a workspace link only; any other https URL gets the full inquiry as JSON.", environments: DEPLOYED, required: "optional", sensitive: true, format: "https URL", valid: (v) => /^https:\/\//.test(v), absent: "Inquiries are saved and visible in the workspace; no webhook delivery." },
  { name: "INQUIRY_TO_EMAIL", integration: "inquiry", purpose: "Studio inbox for new-inquiry alerts (via Resend).", environments: DEPLOYED, required: "optional", sensitive: false, format: "name@domain", valid: email, absent: "No inquiry alert email." },
  { name: "INQUIRY_FROM_EMAIL", integration: "inquiry", purpose: "Sender for inquiry alerts.", environments: DEPLOYED, required: "optional", sensitive: false, format: "Name <name@verified-domain>", valid: email, absent: "No inquiry alert email." },

  // Email
  { name: "RESEND_API_KEY", integration: "email", purpose: "Resend API key for transactional email.", environments: DEPLOYED, required: "optional", sensitive: true, format: "re_…", valid: (v) => v.startsWith("re_"), absent: "No email is sent; messages are recorded as drafted or skipped." },
  { name: "OUTBOUND_FROM_EMAIL", integration: "email", purpose: "Sender identity for client email.", environments: DEPLOYED, required: "optional", sensitive: false, format: "Name <name@verified-domain>", valid: email, absent: "Client email stays drafted." },
  { name: "OUTBOUND_EMAIL", integration: "email", purpose: "Explicit switch for client-facing email.", environments: DEPLOYED, required: "optional", sensitive: false, format: "on | off", valid: (v) => ["on", "off"].includes(v), absent: "Off: client email is drafted, never sent." },
  { name: "RESEND_WEBHOOK_SECRET", integration: "email", purpose: "Verifies Resend delivery webhooks (delivered, bounced, complained).", environments: DEPLOYED, required: "optional", sensitive: true, format: "whsec_…", valid: (v) => v.startsWith("whsec_"), absent: "Delivery state stays 'submitted to provider'; bounces are not recorded." },

  // AI
  { name: "AI_PROVIDER", integration: "ai", purpose: "Which model provider the intelligence layer uses.", environments: ALL, required: "optional", sensitive: false, format: "anthropic | test | none (default: anthropic when ANTHROPIC_API_KEY is set, else none)", valid: (v) => ["anthropic", "test", "none"].includes(v), absent: "Rules-based planning and drafting only, labelled as such." },
  { name: "ANTHROPIC_API_KEY", integration: "ai", purpose: "Anthropic API key for the intelligence layer (Ascervon's own key, not another product's).", environments: DEPLOYED, required: "optional", sensitive: true, format: "sk-ant-…", valid: (v) => v.startsWith("sk-ant-"), absent: "AI features show as unavailable; rules-based fallbacks remain." },
  { name: "AI_MODEL_FAST", integration: "ai", purpose: "Model for routine classification and summaries.", environments: ALL, required: "optional", sensitive: false, format: "model id", absent: "claude-haiku-5-5." },
  { name: "AI_MODEL_REASONING", integration: "ai", purpose: "Model for solution architecture and proposal drafting.", environments: ALL, required: "optional", sensitive: false, format: "model id", absent: "claude-sonnet-5-5." },
  { name: "AI_MONTHLY_BUDGET_USD", integration: "ai", purpose: "Application-level monthly ceiling on AI spend: calls are refused when their worst case would pass it. Not a provider-side limit; set one in the provider console too.", environments: ALL, required: "optional", sensitive: false, format: "number, default 50", valid: (v) => /^\d+(\.\d+)?$/.test(v), absent: "50 USD per month." },
  { name: "AI_PUBLIC_DAILY_LIMIT", integration: "ai", purpose: "Maximum public Project Architect generations per day across all visitors.", environments: ALL, required: "optional", sensitive: false, format: "integer, default 20", valid: (v) => /^\d+$/.test(v), absent: "20 per day." },
  { name: "CONSULTANT_AI", integration: "ai", purpose: "Lets the public solutions consultant phrase replies with the model. Recommendations, pricing rules and limits stay in the rules engine either way.", environments: ALL, required: "optional", sensitive: false, format: "on | off (default off)", valid: (v) => ["on", "off"].includes(v), absent: "Guided (rules-only) replies, labelled as such." },
  { name: "CONSULTANT_DAILY_LIMIT", integration: "ai", purpose: "Maximum model-phrased consultant replies per day across all visitors; beyond it replies fall back to the rules engine.", environments: ALL, required: "optional", sensitive: false, format: "integer, default 300", valid: (v) => /^\d+$/.test(v), absent: "300 per day." },
  { name: "CONSULTANT_VISITOR_DAILY_LIMIT", integration: "ai", purpose: "Maximum model-phrased consultant replies per visitor per day (by hashed address), checked before the site-wide daily limit.", environments: ALL, required: "optional", sensitive: false, format: "integer, default 20", valid: (v) => /^\d+$/.test(v), absent: "20 per visitor per day." },
  { name: "CONSULTANT_MODEL", integration: "ai", purpose: "Model for consultant replies only. Must be a model in the pricing table (src/server/ai/pricing.ts); anything else falls back to AI_MODEL_FAST.", environments: ALL, required: "optional", sensitive: false, format: "model id, e.g. claude-haiku-5-5 | claude-sonnet-5-5 | claude-opus-5-5", absent: "AI_MODEL_FAST (claude-haiku-5-5)." },
  { name: "NEXT_PUBLIC_BOOKING_URL", integration: "inquiry", purpose: "An approved booking page (https) offered after a brief is sent, for the first conversation. Build-time variable.", environments: ALL, required: "optional", sensitive: false, format: "https URL of an approved scheduling page", valid: (v) => /^https:\/\//.test(v), absent: "No booking link; the confirmation says we reply with times (manual scheduling)." },

  // Workforce
  { name: "WORKFORCE_ADAPTER", integration: "workforce", purpose: "Where assignments go.", environments: ALL, required: "optional", sensitive: false, format: "none | test | agntei (default none)", valid: (v) => ["none", "test", "agntei"].includes(v), absent: "Assignments are recorded for people to pick up; nothing is dispatched." },
  { name: "AGNTEI_API_URL", integration: "workforce", purpose: "AGNTEI endpoint (requires a hosted, authenticated AGNTEI API that does not exist yet).", environments: DEPLOYED, required: "optional", sensitive: false, format: "https URL", valid: (v) => /^https:\/\//.test(v), absent: "AGNTEI adapter unavailable." },
  { name: "AGNTEI_API_KEY", integration: "workforce", purpose: "Shared signing secret for the AGNTEI pull queue (HMAC-SHA256; AGNTEI signs, the website verifies).", environments: DEPLOYED, required: "optional", sensitive: true, format: "random string, at least 32 characters", absent: "AGNTEI adapter unavailable." },
  { name: "AGNTEI_PULL_CAPABILITIES", integration: "workforce", purpose: "Allowlist of capabilities AGNTEI may claim from the pull queue (comma-separated). Empty means nothing may be pulled.", environments: DEPLOYED, required: "optional", sensitive: false, format: "comma-separated capability keys, e.g. research,content", absent: "Pull queue off." },
  { name: "AGNTEI_PULL_SCOPE", integration: "workforce", purpose: "Which assignments AGNTEI may claim: test (fixture/test assignments only; the draft-only phase) or all (a later phase, by founder decision). Any other value turns the queue off.", environments: DEPLOYED, required: "optional", sensitive: false, format: "test | all (default test)", valid: (v) => ["test", "all"].includes(v), absent: "test: only fixture assignments are claimable." },

  // E-signature (SignPro). The adapter stays off unless the URL and the key are both set.
  { name: "SIGNPRO_API_URL", integration: "signature", purpose: "Origin of the SignPro deployment whose public API (/api/v1) sends agreements for signature.", environments: DEPLOYED, required: "optional", sensitive: false, format: "https://origin (no path)", valid: (v) => /^https:\/\/[^/\s]+\/?$/.test(v.trim()), absent: "SignPro adapter off; agreements use the manual evidence workflow." },
  { name: "SIGNPRO_API_KEY", integration: "signature", purpose: "SignPro API key with agreements:write, parties:write and signing:write (sk_test_ = sandbox: never executes a real agreement).", environments: DEPLOYED, required: "optional", sensitive: true, format: "sk_live_… or sk_test_…", valid: (v) => /^sk_(live|test)_/.test(v.trim()), absent: "SignPro adapter off." },
  { name: "SIGNPRO_WEBHOOK_SECRET", integration: "signature", purpose: "Verifies SignPro webhook signatures (SignPro-Signature) at /api/webhooks/signpro.", environments: DEPLOYED, required: "optional", sensitive: true, format: "whsec_…", valid: (v) => v.trim().startsWith("whsec_"), absent: "Sending through SignPro is refused: signatures could not be verified back." },

  // Payments
  { name: "STRIPE_SECRET_KEY", integration: "payments", purpose: "Stripe API key. Test keys (sk_test_) by default.", environments: DEPLOYED, required: "optional", sensitive: true, format: "sk_test_… (sk_live_ only with PAYMENTS_LIVE=on)", valid: (v) => /^(sk|rk)_(test|live)_/.test(v), absent: "Manual invoices only." },
  { name: "STRIPE_WEBHOOK_SECRET", integration: "payments", purpose: "Verifies Stripe webhook signatures.", environments: DEPLOYED, required: "optional", sensitive: true, format: "whsec_…", valid: (v) => v.startsWith("whsec_"), absent: "Payment status is not synchronized; webhooks are rejected." },
  { name: "PAYMENTS_LIVE", integration: "payments", purpose: "Explicit authorization to use a live Stripe key.", environments: ["production"], required: "optional", sensitive: false, format: "on | off", valid: (v) => ["on", "off"].includes(v), absent: "Live keys are refused; only test mode runs." },
  { name: "BANK_TRANSFER_INSTRUCTIONS", integration: "payments", purpose: "Bank-transfer remittance details shown to the client's billing roles on an open invoice payable by bank transfer (portal and invoice email), with the invoice number as the payment reference. Required in production once manual (bank-transfer) invoices are issued; the readiness screen flags it then. Never shown on test records.", environments: DEPLOYED, required: "optional", sensitive: true, format: `2–${BANK_MAX_LINES} short lines (newlines or a literal \\n between them): account holder, bank name, routing and account number or IBAN and SWIFT/BIC`, valid: validInstructions, absent: "No bank details are shown: invoices payable by bank transfer say \"Contact us for payment details.\"" },

  // Storage
  { name: "FILE_STORAGE", integration: "storage", purpose: "Where uploaded files are kept.", environments: ALL, required: "optional", sensitive: false, format: "database | none (default database when a database is configured)", valid: (v) => ["database", "none"].includes(v), absent: "Files are stored privately in the database (up to FILE_MAX_MB each)." },
  { name: "FILE_MAX_MB", integration: "storage", purpose: "Maximum upload size.", environments: ALL, required: "optional", sensitive: false, format: "integer MB, default 4 (Vercel request bodies are limited to 4.5 MB)", valid: (v) => /^\d+$/.test(v), absent: "4 MB." },

  // Test and development switches — must be absent in production
  { name: "ALLOW_DEV_SEED", integration: "testing", purpose: "Enables /api/internal/dev/seed (development accounts). On a preview deployment it also needs SEED_TOKEN; ignored in production.", environments: ["development", "test", "preview"], required: "test-only", sensitive: false, format: "1", absent: "Seed endpoint refused (correct for production)." },
  { name: "SEED_TOKEN", integration: "testing", purpose: "Header token required to seed test accounts on a preview deployment.", environments: ["preview"], required: "test-only", sensitive: true, format: "random string, at least 24 characters", valid: minLen(24), absent: "Seeding refused on previews." },
  { name: "E2E_RUN_ID", integration: "testing", purpose: "Nonce echoed by /api/health so an acceptance run can prove which server it is testing.", environments: ["test", "preview"], required: "test-only", sensitive: false, format: "any string", absent: "Acceptance runs refuse to start." },
  { name: "PORTAL_DATA", integration: "testing", purpose: "Serves illustrative portal fixtures for the public demo.", environments: ["development", "test"], required: "test-only", sensitive: false, format: "fixtures", absent: "Portal demo uses fixtures only when no client session exists." },
  { name: "AUDIT_TEST_MODE", integration: "testing", purpose: "Lets the website audit reach the local fixture site.", environments: ["test"], required: "test-only", sensitive: false, format: "1", absent: "Correct for production." },
  { name: "SEO_CHECK_E2E_HOSTS", integration: "testing", purpose: "Loopback host:port pairs the public live check on /services/seo may read, for the end-to-end fixture site. Honoured only in a local process started by the suite (E2E_RUN_ID set), never on Workers or in a hosted environment.", environments: ["test"], required: "test-only", sensitive: false, format: "127.0.0.1:3199", absent: "Correct for production: the live check reads public sites only." },
  { name: "AUDIT_ALLOW_PRIVATE_HOSTS", integration: "testing", purpose: "host:port pairs the audit may reach despite being private (tests only).", environments: ["test"], required: "test-only", sensitive: false, format: "127.0.0.1:3199", absent: "Correct for production." },
  { name: "AGREEMENT_TEST_ADAPTER", integration: "testing", purpose: "Enables the labelled test signature adapter.", environments: ["test"], required: "test-only", sensitive: false, format: "1", absent: "Correct for production." },
];

/** Integrations with no implemented interface yet: listed so the screen is complete, never as connected. */
export const UNIMPLEMENTED: { key: IntegrationKey; label: string; reason: string }[] = [
  { key: "analytics", label: "Analytics & Search Console", reason: "Needs the final domain, a verified Search Console property and an analytics account. No variables are defined until the integration is built." },
];

export function keyBytes(v: string): number {
  const s = v.trim();
  if (/^[0-9a-f]{64}$/i.test(s)) return 32;
  try {
    return Buffer.from(s, "base64").length;
  } catch {
    return 0;
  }
}

export function deploymentEnv(): EnvScope {
  const hosted = hostedEnv();
  if (hosted) return hosted;
  if (process.env.INSECURE_COOKIES === "1" || process.env.ALLOW_DEV_SEED === "1") return "test";
  return process.env.NODE_ENV === "production" ? "production" : "development";
}

/** Preview deployments and local development may only ever hold test data. */
export function forcesTestData() {
  const e = deploymentEnv();
  return e === "preview";
}

export type VarState = { name: string; set: boolean; valid: boolean | null; required: EnvVar["required"]; sensitive: boolean };

export function varStates(): VarState[] {
  return ENV.map((v) => {
    const raw = process.env[v.name];
    const set = typeof raw === "string" && raw.trim() !== "";
    return { name: v.name, set, valid: set ? (v.valid ? v.valid(raw!) : null) : null, required: v.required, sensitive: v.sensitive };
  });
}

export type HealthStatus = "connected" | "configured_disabled" | "missing" | "degraded" | "unavailable" | "awaiting_verification";
export const HEALTH_LABEL: Record<HealthStatus, string> = {
  connected: "Connected",
  configured_disabled: "Configured, disabled",
  missing: "Missing configuration",
  degraded: "Degraded",
  unavailable: "Unavailable",
  awaiting_verification: "Awaiting verification",
};
export const HEALTH_MEANING: Record<HealthStatus, string> = {
  connected: "A live check against the provider succeeded.",
  configured_disabled: "Credentials are present but an explicit switch keeps it off.",
  missing: "Required configuration is absent.",
  degraded: "Partly working: a check failed or a value is malformed.",
  unavailable: "No interface exists to connect to yet.",
  awaiting_verification: "Configured, but no successful live check has been recorded.",
};

export type Integration = {
  key: IntegrationKey;
  label: string;
  status: HealthStatus;
  summary: string;
  vars: VarState[];
  lastCheck: { status: string; detail: string | null; checkedAt: string } | null;
  probe: boolean;
};

const has = (n: string) => Boolean(process.env[n]?.trim());

export async function integrationHealth(db: Db | null, actor: Actor): Promise<{ env: EnvScope; integrations: Integration[] }> {
  if (actor.kind !== "staff" || !staffCan(actor.role, "integrations.read")) throw new Forbidden("Only leadership can view integration health.");
  const states = varStates();
  const checks = new Map<string, { status: string; detail: string | null; checked_at: string }>();
  if (db) for (const c of await db.all<{ integration: string; status: string; detail: string | null; checked_at: string }>("SELECT integration, status, detail, checked_at FROM integration_checks")) checks.set(c.integration, c);
  const varsFor = (k: IntegrationKey) => states.filter((s) => ENV.find((e) => e.name === s.name)!.integration === k);
  const bad = (k: IntegrationKey) => varsFor(k).some((s) => s.set && s.valid === false);
  const last = (k: string) => {
    const c = checks.get(k);
    return c ? { status: c.status, detail: c.detail, checkedAt: c.checked_at } : null;
  };
  const probed = (k: string, fallback: HealthStatus): HealthStatus => {
    const c = checks.get(k);
    if (!c) return fallback;
    return c.status === "ok" ? "connected" : "degraded";
  };
  const env = deploymentEnv();
  const list: Integration[] = [];
  const push = (key: IntegrationKey, label: string, status: HealthStatus, summary: string, probe = false) =>
    list.push({ key, label, status: bad(key) && status !== "missing" ? "degraded" : status, summary, vars: varsFor(key), lastCheck: last(key), probe });

  const dbUrl = process.env.DATABASE_URL?.trim() ?? "";
  push(
    "database",
    "Database",
    !db ? "missing" : probed("database", "awaiting_verification"),
    !db ? "No database configured." : dbUrl.startsWith("postgres") ? "PostgreSQL." : "SQLite (local development and tests only).",
    Boolean(db),
  );
  push("site", "Site identity", has("NEXT_PUBLIC_SITE_URL") && has("NEXT_PUBLIC_CONTACT_EMAIL") ? "connected" : "missing", has("NEXT_PUBLIC_SITE_URL") ? "Canonical URL set." : "No canonical URL: the final domain has not been chosen.");
  const ignored = ignoredInProduction();
  push(
    "security",
    "Account security",
    ignored.length ? "degraded" : has("APP_ENCRYPTION_KEY") ? "connected" : env === "production" ? "missing" : "configured_disabled",
    ignored.length
      ? `Test-only settings are present in production and are being ignored: ${ignored.join(", ")}. Remove them.`
      : has("APP_ENCRYPTION_KEY")
        ? "MFA secrets encrypted with a deployment key."
        : "No encryption key: MFA enrolment is refused in production.",
  );
  push("scheduler", "Background scheduler", has("CRON_SECRET") ? probed("scheduler", "awaiting_verification") : "missing", has("CRON_SECRET") ? "Runner protected by CRON_SECRET; status reflects the last scheduled run." : "No scheduler secret: events only run inline after requests.");
  const emailKey = has("RESEND_API_KEY");
  push(
    "email",
    "Email (Resend)",
    !emailKey ? "missing" : process.env.OUTBOUND_EMAIL !== "on" ? (checks.get("email")?.status === "ok" ? "configured_disabled" : "awaiting_verification") : probed("email", "awaiting_verification"),
    !emailKey ? "No Resend key: nothing is sent." : process.env.OUTBOUND_EMAIL !== "on" ? "Key present; client email switched off (OUTBOUND_EMAIL)." : "Client email enabled under the authority policy.",
    emailKey,
  );
  push("inquiry", "Inquiry alerts", has("INQUIRY_WEBHOOK_URL") || (emailKey && has("INQUIRY_TO_EMAIL")) ? "awaiting_verification" : "configured_disabled", `Inquiries are always saved first; alerts are optional.${has("INQUIRY_WEBHOOK_URL") ? ` Webhook format: ${WEBHOOK_TARGET_LABEL[webhookTarget(process.env.INQUIRY_WEBHOOK_URL!.trim())]}.` : ""}`);
  const aiProvider = process.env.AI_PROVIDER?.trim() || (has("ANTHROPIC_API_KEY") ? "anthropic" : "none");
  push(
    "ai",
    "AI provider",
    aiProvider === "none" ? "missing" : aiProvider === "test" ? "configured_disabled" : !has("ANTHROPIC_API_KEY") ? "missing" : probed("ai", "awaiting_verification"),
    aiProvider === "test" ? "Deterministic test provider (labelled; never shown as AI output to clients)." : aiProvider === "none" ? "No provider: rules-based fallbacks only." : "Anthropic.",
    aiProvider === "anthropic" && has("ANTHROPIC_API_KEY"),
  );
  const wf = process.env.WORKFORCE_ADAPTER?.trim() || "none";
  push(
    "workforce",
    "AGNTEI workforce",
    wf === "agntei" ? (has("AGNTEI_API_KEY") && has("AGNTEI_PULL_CAPABILITIES") ? "awaiting_verification" : "missing") : wf === "test" ? "configured_disabled" : "unavailable",
    "The website exposes a signed pull queue (/api/workforce/agntei/claim and /report), off unless configured. AGNTEI has no pull client yet; assignments are recorded for people until it does. Every agent stays at authority level 0.",
    wf === "agntei",
  );
  const signpro = has("SIGNPRO_API_URL") && has("SIGNPRO_API_KEY");
  push(
    "signature",
    "E-signature (SignPro)",
    !signpro ? "missing" : !has("SIGNPRO_WEBHOOK_SECRET") ? "degraded" : "awaiting_verification",
    !signpro ? "Manual signature evidence: a person records signer, date, method and reference; a founder or executive executes." : (process.env.SIGNPRO_API_KEY ?? "").trim().startsWith("sk_test_") ? "Sandbox key: evidence never executes a real agreement." : "SignPro API configured; a person still records execution.",
    signpro,
  );
  const sk = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  push(
    "payments",
    "Payments (Stripe)",
    !sk ? "missing" : sk.includes("_live_") && process.env.PAYMENTS_LIVE !== "on" ? "configured_disabled" : !has("STRIPE_WEBHOOK_SECRET") ? "degraded" : probed("payments", "awaiting_verification"),
    `${!sk ? "Manual invoices only." : sk.includes("_test_") ? "Test mode." : process.env.PAYMENTS_LIVE === "on" ? "Live mode (authorized)." : "Live key present but not authorized (PAYMENTS_LIVE)."} ${has("BANK_TRANSFER_INSTRUCTIONS") ? "Bank-transfer details configured." : "No bank-transfer details: clients are asked to contact us for payment details."}`,
    Boolean(sk),
  );
  const storage = process.env.FILE_STORAGE?.trim() || (db ? "database" : "none");
  push("storage", "File storage", storage === "database" && db ? "connected" : "missing", storage === "database" ? "Private files in the database, served only through authorized downloads." : "No file storage.");
  for (const u of UNIMPLEMENTED) list.push({ key: u.key, label: u.label, status: "unavailable", summary: u.reason, vars: [], lastCheck: null, probe: false });
  return { env, integrations: list };
}

/* ---- Live probes (read-only calls; no messages, charges or writes) ------ */

async function timed(url: string, init: RequestInit, ms = 8000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctl.signal, cache: "no-store" });
  } finally {
    clearTimeout(t);
  }
}

export async function probeIntegration(db: Db, actor: Actor, key: IntegrationKey): Promise<{ ok: boolean; detail: string }> {
  if (actor.kind !== "staff" || !staffCan(actor.role, "integrations.read")) throw new Forbidden("Only leadership can run integration checks.");
  let result: { ok: boolean; detail: string };
  try {
    result = await runProbe(db, key);
  } catch (e) {
    result = { ok: false, detail: e instanceof Error ? e.message.slice(0, 200) : "Check failed." };
  }
  await recordCheck(db, key, result.ok ? "ok" : "failed", result.detail, actor.kind === "staff" ? actor.id : null);
  return result;
}

export async function recordCheck(db: Db, key: string, status: "ok" | "failed", detail: string, by: string | null) {
  await db.run(
    "INSERT INTO integration_checks (integration, status, detail, checked_at, checked_by) VALUES (?,?,?,?,?) ON CONFLICT (integration) DO UPDATE SET status = excluded.status, detail = excluded.detail, checked_at = excluded.checked_at, checked_by = excluded.checked_by",
    [key, status, detail, now(), by],
  );
}

async function runProbe(db: Db, key: IntegrationKey): Promise<{ ok: boolean; detail: string }> {
  switch (key) {
    case "database": {
      const m = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM schema_migrations");
      return { ok: true, detail: `${db.dialect}; ${Number(m?.n ?? 0)} migrations applied.` };
    }
    case "email": {
      const key = process.env.RESEND_API_KEY?.trim();
      if (!key) return { ok: false, detail: "RESEND_API_KEY is not set." };
      const r = await timed("https://api.resend.com/domains", { headers: { authorization: `Bearer ${key}` } });
      if (!r.ok) return { ok: false, detail: `Resend answered ${r.status}.` };
      const body = (await r.json()) as { data?: { name: string; status: string }[] };
      const domains = body.data ?? [];
      const from = (process.env.OUTBOUND_FROM_EMAIL ?? "").match(/@([^>\s]+)/)?.[1]?.toLowerCase();
      const d = from ? domains.find((x) => x.name.toLowerCase() === from) : undefined;
      if (!from) return { ok: false, detail: `Key valid (${domains.length} domain(s)); OUTBOUND_FROM_EMAIL not set.` };
      if (!d) return { ok: false, detail: `Key valid, but the sender domain ${from} is not registered in Resend.` };
      return { ok: d.status === "verified", detail: `Sender domain ${from}: ${d.status}.` };
    }
    case "ai": {
      const key = process.env.ANTHROPIC_API_KEY?.trim();
      if (!key) return { ok: false, detail: "ANTHROPIC_API_KEY is not set." };
      const r = await timed("https://api.anthropic.com/v1/models?limit=1", { headers: { "x-api-key": key, "anthropic-version": "2023-06-01" } });
      return r.ok ? { ok: true, detail: "Key accepted (model list read; no tokens used)." } : { ok: false, detail: `Anthropic answered ${r.status}.` };
    }
    case "payments": {
      const key = process.env.STRIPE_SECRET_KEY?.trim();
      if (!key) return { ok: false, detail: "STRIPE_SECRET_KEY is not set." };
      const r = await timed("https://api.stripe.com/v1/balance", { headers: { authorization: `Bearer ${key}` } });
      return r.ok ? { ok: true, detail: `Key accepted (${key.includes("_test_") ? "test" : "live"} mode; balance read only).` } : { ok: false, detail: `Stripe answered ${r.status}.` };
    }
    case "workforce":
      return { ok: false, detail: "AGNTEI exposes no hosted, authenticated API to check." };
    default:
      return { ok: false, detail: "No live check exists for this integration." };
  }
}

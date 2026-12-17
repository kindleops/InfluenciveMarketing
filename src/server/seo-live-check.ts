import { assertPublicUrl, auditWebsite, type AuditRead } from "./audit";
import { CATEGORY_LABEL, type FindingCategory } from "./audit-findings";
import { checkUrl } from "./net/safeFetch";

/**
 * "Check your own site" on /services/seo: the public, read-only audit
 * (src/server/audit.ts) run for an anonymous visitor.
 *
 * What it does: the same three reads as the staff audit (robots.txt, the
 * homepage, the sitemap) behind the same SSRF guard, with tighter limits
 * (5 s and 1.5 MB per read, 14 s in all), and returns what it observed.
 *
 * What it never does: store the address or the result (no database, no
 * log line with the address), call a model or any paid API, or run when
 * SEO_LIVE_CHECK is not "on". Each visitor address and the whole site have
 * a fixed-window limit, and only a few checks run at once.
 *
 * The limiter is an interface: the in-memory one below holds per server
 * instance (on serverless hosts, per instance or isolate), so the site-wide
 * limit is a ceiling per instance, not a global one. A shared store can
 * implement the same interface (src/server/ratelimit.ts has a database one).
 */

export const liveCheckEnabled = () => process.env.SEO_LIVE_CHECK?.trim() === "on";

export interface RateLimiter {
  /** Counts one hit for `key`; false when the key is already at `max` in the current window. */
  hit(key: string, max: number, windowMs: number): Promise<boolean>;
}

/** Fixed windows in a Map, swept as it grows. */
export class MemoryRateLimiter implements RateLimiter {
  private windows = new Map<string, { start: number; count: number }>();
  constructor(private clock: () => number = Date.now) {}
  async hit(key: string, max: number, windowMs: number) {
    const now = this.clock();
    if (this.windows.size > 5000) for (const [k, w] of this.windows) if (now - w.start >= windowMs) this.windows.delete(k);
    const w = this.windows.get(key);
    if (!w || now - w.start >= windowMs) {
      this.windows.set(key, { start: now, count: 1 });
      return true;
    }
    if (w.count >= max) return false;
    w.count++;
    return true;
  }
}

export const LIMITS = {
  /** Checks one visitor address may start in a window. */
  perAddress: 5,
  /** Checks the whole site may start in a window (per instance; see above). */
  site: 120,
  windowMs: 10 * 60_000,
  /** Checks running at the same moment. */
  concurrent: 4,
  readTimeoutMs: 5_000,
  readMaxBytes: 1_500_000,
  deadlineMs: 14_000,
  maxUrlLength: 300,
};

let running = 0;
const shared = new MemoryRateLimiter();

export type CheckError = "disabled" | "invalid_url" | "not_public" | "rate_limited" | "busy" | "unreachable" | "timeout";
export const ERROR_TEXT: Record<CheckError, string> = {
  disabled: "The live check is not available right now.",
  invalid_url: "That does not look like a website address. Try something like yourcompany.com.",
  not_public: "That address is not a public website, so it was not read.",
  rate_limited: "You have run a few checks in a short time. Try again in a few minutes.",
  busy: "A lot of checks are running right now. Try again in a moment.",
  unreachable: "The site could not be read from here.",
  timeout: "The site took too long to answer, so the check stopped.",
};
const STATUS: Record<CheckError, number> = { disabled: 404, invalid_url: 422, not_public: 422, rate_limited: 429, busy: 503, unreachable: 502, timeout: 504 };

/** What the visitor sees: the reads, then the findings and what passed. Nothing else leaves the server. */
export type LiveCheckResult = {
  site: string;
  finalUrl: string;
  checkedAt: string;
  blocked: string | null;
  read: {
    robots: { found: boolean; allowsCrawling: boolean; sitemapsDeclared: number };
    homepage: { status: number; ms: number; kb: number; https: boolean; title: string | null; description: string | null } | null;
    sitemap: { found: boolean; urls: number | null };
  };
  findings: { id: string; area: string; title: string; severity: "high" | "medium" | "low" | "info"; evidence: string; action: string; basis: "fact" | "estimate" }[];
  passed: { area: string; check: string; evidence: string }[];
  unknown: string[];
};

export type CheckEvent = { type: "read"; read: AuditRead } | { type: "result"; result: LiveCheckResult } | { type: "error"; error: CheckError; message: string };

/** Validates and normalizes the address, or names why not. Throws nothing. */
export async function validateTarget(raw: unknown): Promise<{ ok: true; url: URL } | { ok: false; error: CheckError }> {
  if (typeof raw !== "string") return { ok: false, error: "invalid_url" };
  const text = raw.trim();
  if (!text || text.length > LIMITS.maxUrlLength || /\s/.test(text)) return { ok: false, error: "invalid_url" };
  let url: URL;
  try {
    url = checkUrl(text);
  } catch (e) {
    return { ok: false, error: /not public|ports/i.test(String(e)) ? "not_public" : "invalid_url" };
  }
  try {
    url = await assertPublicUrl(url.toString());
  } catch (e) {
    return { ok: false, error: /not public|ports/i.test(String(e)) ? "not_public" : "unreachable" };
  }
  return { ok: true, url };
}

/** The gates before any read: flag, per-address limit, site limit, concurrency. */
export async function admit(addressKey: string, limiter: RateLimiter = shared): Promise<CheckError | null> {
  if (!liveCheckEnabled()) return "disabled";
  if (!(await limiter.hit(`seo-check:addr:${addressKey}`, LIMITS.perAddress, LIMITS.windowMs))) return "rate_limited";
  if (!(await limiter.hit("seo-check:site", LIMITS.site, LIMITS.windowMs))) return "busy";
  if (running >= LIMITS.concurrent) return "busy";
  return null;
}

export const statusFor = (e: CheckError) => STATUS[e];

/**
 * Runs the check, reporting each read as it finishes. Resolves with the
 * result or a named error; never throws.
 */
export async function runLiveCheck(url: URL, onRead: (r: AuditRead) => void = () => {}): Promise<{ ok: true; result: LiveCheckResult } | { ok: false; error: CheckError }> {
  running++;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("deadline")), LIMITS.deadlineMs);
    });
    const audit = await Promise.race([auditWebsite(url.toString(), { timeoutMs: LIMITS.readTimeoutMs, maxBytes: LIMITS.readMaxBytes, onRead }), deadline]);
    const label = (c: FindingCategory) => CATEGORY_LABEL[c] ?? c;
    const result: LiveCheckResult = {
      site: new URL(audit.finalUrl).host,
      finalUrl: audit.finalUrl,
      checkedAt: audit.fetchedAt,
      blocked: audit.blocked ?? null,
      read: {
        robots: { found: audit.robots.found, allowsCrawling: !audit.robots.disallowAll, sitemapsDeclared: audit.robots.sitemaps.length },
        homepage: audit.blocked ? null : { status: audit.http.status, ms: audit.http.ms, kb: Math.round(audit.http.bytes / 1024), https: audit.http.https, title: audit.page.title, description: audit.page.description },
        sitemap: { found: audit.sitemap.found, urls: audit.sitemap.urls },
      },
      findings: (audit.detailed ?? []).map((f) => ({ id: f.id, area: label(f.category), title: f.title, severity: f.severity, evidence: f.evidence.snippet.slice(0, 220), action: f.action, basis: f.basis })),
      passed: (audit.passed ?? []).map((p) => ({ area: label(p.category), check: p.check, evidence: p.evidence })),
      unknown: [
        "Where the site ranks, and for which searches (needs Search Console).",
        "Traffic, leads and sales from search (need analytics).",
        "Whether AI answers cite the site (needs tracked queries over time).",
        "Speed for real visitors (needs field data; this was one request).",
        "Every page but the homepage (one page was read).",
      ],
    };
    return { ok: true, result };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg === "deadline" || /too long|timed? ?out/i.test(msg)) return { ok: false, error: "timeout" };
    if (/not public|ports/i.test(msg)) return { ok: false, error: "not_public" };
    return { ok: false, error: "unreachable" };
  } finally {
    clearTimeout(timer);
    running--;
  }
}

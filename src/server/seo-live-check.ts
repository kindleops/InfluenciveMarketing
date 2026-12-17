import { assertPublicUrl, auditWebsite, type AuditRead } from "./audit";
import { CATEGORY_LABEL, type FindingCategory } from "./audit-findings";
import { checkUrl } from "./net/safeFetch";
import { hostedEnv, isWorkersRuntime } from "./platform";

/**
 * "Check your own site" on /services/seo: the public, read-only audit
 * (src/server/audit.ts) run for an anonymous visitor.
 *
 * What it does: reduces the address to its site (scheme, host and port) and
 * reads robots.txt, the homepage ("/") and the sitemap, behind the same
 * guarded fetch as the staff audit, with tighter limits: 5 s and 1.5 MB per
 * read, a handful of requests in all (redirects included), 14 s overall. A
 * sitemap declared in robots.txt is read only when it is on the same site.
 * The work stops when the visitor goes away or the deadline passes.
 *
 * What it never does: store the address or the result (no database, no log
 * line with the address), call a model or any paid API, read a private
 * address (the staff audit's test allowlist does not apply here), or run
 * when SEO_LIVE_CHECK is not "on".
 *
 * Limits: a fixed window per visitor address and one for the whole site,
 * and a few checks at once. The limiter is an interface. The in-memory one
 * below lives in one server process; on Cloudflare Workers that is one
 * isolate, so its counts are per isolate, not global. A shared store (a
 * Durable Object, or the database limiter in src/server/ratelimit.ts) can
 * implement the same interface, and an edge rate-limiting rule in front of
 * the route is the global ceiling.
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
  /** Outbound requests for one check, redirects included. */
  maxRequests: 8,
  maxUrlLength: 300,
};

let running = 0;
const shared = new MemoryRateLimiter();

export type CheckError = "disabled" | "invalid_url" | "cannot_check" | "rate_limited" | "busy" | "unreachable" | "timeout" | "stopped";
export const ERROR_TEXT: Record<CheckError, string> = {
  disabled: "The live check is not available right now.",
  invalid_url: "That doesn't look like a website address. Try something like yourcompany.com.",
  cannot_check: "We can't check that address. Make sure it's a public website and try again.",
  rate_limited: "You've run a few checks in a short time. Try again in a few minutes.",
  busy: "A lot of checks are running right now. Try again in a moment.",
  unreachable: "We couldn't reach that site. Check the address and try again.",
  timeout: "The site took too long to answer, so the check stopped.",
  stopped: "The check was stopped.",
};
const STATUS: Record<CheckError, number> = { disabled: 404, invalid_url: 422, cannot_check: 422, rate_limited: 429, busy: 503, unreachable: 502, timeout: 504, stopped: 499 };

/**
 * Private hosts the public check may read: none, except in the end-to-end
 * suite, which points it at a fixture site on loopback. That needs
 * SEO_CHECK_E2E_HOSTS (127.0.0.1:port entries only) in a plain local process
 * started by the suite (E2E_RUN_ID set), and is ignored on Workers and in any
 * hosted environment, production or preview.
 */
export function liveCheckPrivateHosts(): string[] {
  if (isWorkersRuntime() || hostedEnv() !== null || !process.env.E2E_RUN_ID?.trim()) return [];
  return (process.env.SEO_CHECK_E2E_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter((h) => /^127\.0\.0\.1:\d{2,5}$/.test(h));
}

/**
 * The visitor address used for the limits. On Workers only Cloudflare's
 * cf-connecting-ip, which the client cannot set. Elsewhere (local and other
 * Node hosts) cf-connecting-ip or x-real-ip when a proxy sets them, else the
 * last x-forwarded-for hop, the one the nearest proxy appended; never the
 * first hop, which the client chooses.
 */
export function clientAddress(headers: Headers): string {
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  if (isWorkersRuntime()) return "unknown";
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const hops = (headers.get("x-forwarded-for") ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  return hops.at(-1) ?? "unknown";
}

/** What the visitor sees: the reads, then the findings and what passed. Nothing else leaves the server. */
export type LiveCheckResult = {
  site: string;
  finalUrl: string;
  checkedAt: string;
  blocked: string | null;
  read: {
    robots: { found: boolean; allowsCrawling: boolean; sitemapsDeclared: number };
    homepage: { status: number; ms: number; kb: number; https: boolean; title: string | null; description: string | null } | null;
    sitemap: { found: boolean; urls: number | null; kind: "urlset" | "index" | null; sitemaps: number | null; status: number | null; declared: boolean };
  };
  findings: { id: string; area: string; title: string; severity: "high" | "medium" | "low" | "info"; evidence: string; action: string; basis: "fact" | "estimate" }[];
  passed: { area: string; check: string; evidence: string }[];
  unknown: string[];
};

export type CheckEvent = { type: "read"; read: AuditRead } | { type: "result"; result: LiveCheckResult } | { type: "error"; error: CheckError; message: string };

/**
 * Validates the address and reduces it to its site: scheme, host and port,
 * read at "/". An address that is private, does not resolve or uses another
 * port gets the same answer. Throws nothing.
 */
export async function validateTarget(raw: unknown): Promise<{ ok: true; url: URL } | { ok: false; error: CheckError }> {
  if (typeof raw !== "string") return { ok: false, error: "invalid_url" };
  const text = raw.trim();
  if (!text || text.length > LIMITS.maxUrlLength || /\s/.test(text)) return { ok: false, error: "invalid_url" };
  const priv = liveCheckPrivateHosts();
  let url: URL;
  try {
    url = checkUrl(text, priv);
  } catch (e) {
    return { ok: false, error: /valid web address|http and https/i.test(String(e)) ? "invalid_url" : "cannot_check" };
  }
  try {
    url = await assertPublicUrl(new URL("/", url.origin).toString(), priv);
  } catch {
    return { ok: false, error: "cannot_check" };
  }
  return { ok: true, url: new URL("/", url.origin) };
}

export type Admission = { ok: true; release: () => void } | { ok: false; error: CheckError };

/**
 * The gates before any read: the flag, then a running slot (taken before
 * anything is awaited, so simultaneous requests cannot all slip under the
 * cap), then the per-address and site-wide windows. The caller must call
 * release() once the check's requests have stopped.
 */
export async function admit(addressKey: string, limiter: RateLimiter = shared): Promise<Admission> {
  if (!liveCheckEnabled()) return { ok: false, error: "disabled" };
  if (running >= LIMITS.concurrent) return { ok: false, error: "busy" };
  running++;
  let released = false;
  const release = () => {
    if (!released) running--;
    released = true;
  };
  try {
    if (!(await limiter.hit(`seo-check:addr:${addressKey}`, LIMITS.perAddress, LIMITS.windowMs))) {
      release();
      return { ok: false, error: "rate_limited" };
    }
    if (!(await limiter.hit("seo-check:site", LIMITS.site, LIMITS.windowMs))) {
      release();
      return { ok: false, error: "busy" };
    }
  } catch {
    release();
    return { ok: false, error: "busy" };
  }
  return { ok: true, release };
}

/** Checks running now (for tests). */
export const runningChecks = () => running;

export const statusFor = (e: CheckError) => STATUS[e];

/**
 * Runs the check, reporting each read as it finishes. Resolves with the
 * result or a named error; never throws.
 */
export async function runLiveCheck(url: URL, onRead: (r: AuditRead) => void = () => {}, signal?: AbortSignal): Promise<{ ok: true; result: LiveCheckResult } | { ok: false; error: CheckError }> {
  // One controller stops every read: the visitor leaving, or the deadline. The
  // promise below settles only once the reads have actually stopped.
  const stop = new AbortController();
  let timedOut = false;
  const onLeave = () => stop.abort();
  if (signal?.aborted) return { ok: false, error: "stopped" };
  signal?.addEventListener("abort", onLeave, { once: true });
  const timer = setTimeout(() => {
    timedOut = true;
    stop.abort();
  }, LIMITS.deadlineMs);
  try {
    const audit = await auditWebsite(url.toString(), {
      timeoutMs: LIMITS.readTimeoutMs,
      maxBytes: LIMITS.readMaxBytes,
      maxRequests: LIMITS.maxRequests,
      privateHosts: liveCheckPrivateHosts(),
      sameSiteOnly: true,
      signal: stop.signal,
      onRead: (r) => {
        if (!stop.signal.aborted) onRead(r);
      },
    });
    if (stop.signal.aborted) return { ok: false, error: timedOut ? "timeout" : "stopped" };
    const label = (c: FindingCategory) => CATEGORY_LABEL[c] ?? c;
    const result: LiveCheckResult = {
      site: new URL(audit.finalUrl).host,
      finalUrl: audit.finalUrl,
      checkedAt: audit.fetchedAt,
      blocked: audit.blocked ?? null,
      read: {
        robots: { found: audit.robots.found, allowsCrawling: !audit.robots.disallowAll, sitemapsDeclared: audit.robots.sitemaps.length },
        homepage: audit.blocked ? null : { status: audit.http.status, ms: audit.http.ms, kb: Math.round(audit.http.bytes / 1024), https: audit.http.https, title: audit.page.title, description: audit.page.description },
        sitemap: { found: audit.sitemap.found, urls: audit.sitemap.urls, kind: audit.sitemap.kind ?? null, sitemaps: audit.sitemap.sitemaps ?? null, status: audit.sitemap.status ?? null, declared: audit.sitemap.declared ?? false },
      },
      findings: (audit.detailed ?? []).map((f) => ({ id: f.id, area: label(f.category), title: f.title, severity: f.severity, evidence: f.evidence.snippet.slice(0, 220), action: f.action, basis: f.basis })),
      passed: (audit.passed ?? []).map((p) => ({ area: label(p.category), check: p.check, evidence: p.evidence })),
      unknown: [
        "Where the site ranks, and for which searches (needs Search Console).",
        "Traffic, inquiries and sales from search (need analytics).",
        "Whether AI answers cite the site (needs tracked queries over time).",
        "Speed for real visitors (needs field data; this was one request).",
        "Every page but the homepage (one page was read).",
      ],
    };
    return { ok: true, result };
  } catch (e) {
    if (timedOut) return { ok: false, error: "timeout" };
    if (stop.signal.aborted) return { ok: false, error: "stopped" };
    const msg = e instanceof Error ? e.message : String(e);
    if (/too long|timed? ?out/i.test(msg)) return { ok: false, error: "timeout" };
    if (/not public|ports|does not resolve/i.test(msg)) return { ok: false, error: "cannot_check" };
    return { ok: false, error: "unreachable" };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onLeave);
  }
}

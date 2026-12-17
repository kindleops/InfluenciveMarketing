/**
 * Server-side fetch for untrusted, prospect-supplied URLs.
 *
 * Guards (every one applies on every redirect hop):
 *   - http/https only; no credentials in the URL; ports 80/443 only
 *   - hostnames like localhost, *.local, *.internal refused outright
 *   - DNS answers checked against a block list covering private, loopback,
 *     link-local (incl. 169.254.169.254 cloud metadata), CGNAT, multicast,
 *     reserved, documentation and benchmarking ranges for IPv4 and IPv6, and
 *     IPv4 embedded in IPv6 (mapped ::ffff:, NAT64 64:ff9b::, 6to4 2002::)
 *   - total deadline (connect + headers + body), decompressed-size cap,
 *     limited redirects, text content types only; optionally an abort signal
 *     and a request budget shared by several calls
 *
 * Two transports. The syntactic and DNS checks are the same; what binds the
 * checked address to the connection differs:
 *   - Node (local, tests, any Node host): node:http, resolving inside the
 *     socket's lookup hook, so the address that was checked is the address
 *     connected to.
 *   - Cloudflare Workers: there is no lookup hook. Names are resolved over
 *     DNS-over-HTTPS and every answer is checked, then fetch() resolves the
 *     name again, so this module alone does not bind the two. What keeps a
 *     changed answer from reaching a private address is the platform:
 *     global_fetch_strictly_public (wrangler.jsonc) and Workers egress having
 *     no route to private, loopback or metadata addresses. Adding VPC, Tunnel
 *     or other private egress to the worker would need this guard revisited.
 *
 * Retrieved content is data. Callers must never execute it or pass it to a
 * model as instructions.
 */
import type { LookupFunction } from "node:net";
import { testOnly, deployEnv } from "../env-guard";
import { isWorkersRuntime } from "../platform";

/* ---- Address classification (pure, runs on every runtime) ---------------- */

const OCTET = "(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";
const V4 = new RegExp(`^${OCTET}(\\.${OCTET}){3}$`);

/** 4 for IPv4, 6 for IPv6, 0 otherwise (same contract as node:net isIP). */
export function isIP(s: string): 0 | 4 | 6 {
  if (V4.test(s)) return 4;
  if (s.includes(":") && isV6(s)) return 6;
  return 0;
}

function isV6(s: string): boolean {
  const zone = s.split("%");
  if (zone.length > 2 || !zone[0] || (zone.length === 2 && !zone[1])) return false;
  const halves = zone[0].split("::");
  if (halves.length > 2) return false;
  const parts = (x: string) => (x === "" ? [] : x.split(":"));
  const all = [...parts(halves[0]), ...(halves.length === 2 ? parts(halves[1]) : [])];
  let groups = 0;
  for (let i = 0; i < all.length; i++) {
    if (i === all.length - 1 && V4.test(all[i])) groups += 2;
    else if (/^[0-9a-f]{1,4}$/i.test(all[i])) groups += 1;
    else return false;
  }
  return halves.length === 2 ? groups < 8 : groups === 8;
}

const v4num = (ip: string) => ip.split(".").reduce((a, o) => a * 256 + Number(o), 0);
const V4_BLOCKED = ([
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const).map(([n, p]) => ({ base: v4num(n), size: 2 ** (32 - p) }));
const V6_BLOCKED = ([
  ["::", 128], ["::1", 128], ["100::", 64], ["2001::", 23], ["2001:db8::", 32], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8], ["64:ff9b:1::", 48],
] as const).map(([n, p]) => ({ g: v6groups(n)!, p }));

function v4blocked(ip: string) {
  const n = v4num(ip);
  return V4_BLOCKED.some((r) => n >= r.base - (r.base % r.size) && n < r.base - (r.base % r.size) + r.size);
}
function v6inPrefix(g: number[], net: number[], prefix: number) {
  for (let bit = 0; bit < prefix; bit++) {
    const i = bit >> 4;
    const mask = 0x8000 >> (bit & 15);
    if ((g[i] & mask) !== (net[i] & mask)) return false;
  }
  return true;
}

/** Expand an IPv6 address to 8 groups of 16 bits. */
function v6groups(ip: string): number[] | null {
  let s = ip.toLowerCase().split("%")[0];
  const v4 = s.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) {
    const p = v4[1].split(".").map(Number);
    s = s.slice(0, -v4[1].length) + `${((p[0] << 8) | p[1]).toString(16)}:${((p[2] << 8) | p[3]).toString(16)}`;
  }
  const [head, tail] = s.split("::");
  const h = head ? head.split(":") : [];
  const t = tail !== undefined ? (tail ? tail.split(":") : []) : null;
  const groups = t === null ? h : [...h, ...Array(8 - h.length - t.length).fill("0"), ...t];
  if (groups.length !== 8) return null;
  return groups.map((g) => parseInt(g || "0", 16));
}

const v4of = (hi: number, lo: number) => `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;

/** True when the address must never be fetched. */
export function isBlockedAddress(ip: string): boolean {
  const fam = isIP(ip);
  if (fam === 4) return v4blocked(ip);
  if (fam !== 6) return true;
  const g = v6groups(ip);
  if (!g) return true;
  // IPv4-mapped ::ffff:a.b.c.d and IPv4-compatible ::a.b.c.d
  if (g.slice(0, 5).every((x) => x === 0) && (g[5] === 0xffff || g[5] === 0)) return isBlockedAddress(v4of(g[6], g[7]));
  // NAT64 64:ff9b::/96
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return isBlockedAddress(v4of(g[6], g[7]));
  // 6to4 2002:AABB:CCDD::/48
  if (g[0] === 0x2002) return isBlockedAddress(v4of(g[1], g[2]));
  return V6_BLOCKED.some((r) => v6inPrefix(g, r.g, r.p));
}

const BLOCKED_NAMES = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain)$/i;

/** host:port pairs reachable despite being private — test and development only. */
export function allowedPrivateHosts(): string[] {
  if (process.env.NODE_ENV === "production" && !testOnly("AUDIT_TEST_MODE")) return [];
  if (deployEnv() === "production") return [];
  return (process.env.AUDIT_ALLOW_PRIVATE_HOSTS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

export class UnsafeUrl extends Error {}

/** Syntactic checks; DNS checks happen at connect time. */
export function checkUrl(raw: string | URL, privateHosts: string[] = allowedPrivateHosts()): URL {
  let url: URL;
  try {
    url = raw instanceof URL ? new URL(raw.toString()) : new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new UnsafeUrl("That is not a valid web address.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new UnsafeUrl("Only http and https addresses can be audited.");
  if (url.username || url.password) throw new UnsafeUrl("Addresses with credentials are not audited.");
  const allowed = privateHosts.includes(url.host);
  if (url.port && !["80", "443"].includes(url.port) && !allowed) throw new UnsafeUrl("Only standard web ports are audited.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (!allowed) {
    if (BLOCKED_NAMES.test(host) || !host.includes(".") && !isIP(host)) throw new UnsafeUrl("That address is not public.");
    if (isIP(host) && isBlockedAddress(host)) throw new UnsafeUrl("That address is not public.");
  }
  return url;
}

/** A lookup that refuses if ANY answer is a blocked address, and connects only to checked answers. */
function guardedLookup(dnsLookup: typeof import("node:dns").lookup, allowPrivate: boolean): LookupFunction {
  return ((hostname: string, options: { all?: boolean; family?: number }, cb: (err: Error | null, address: unknown, family?: number) => void) => {
    dnsLookup(hostname, { all: true, family: options?.family as 0 | 4 | 6 | undefined }, (err, addrs) => {
      if (err) return cb(err, undefined as never);
      if (!addrs.length) return cb(new UnsafeUrl("That domain does not resolve."), undefined as never);
      if (!allowPrivate && addrs.some((a) => isBlockedAddress(a.address))) return cb(new UnsafeUrl("That address is not public."), undefined as never);
      if (options?.all) return cb(null, addrs);
      cb(null, addrs[0].address, addrs[0].family);
    });
  }) as unknown as LookupFunction;
}

export type SafeResponse = { status: number; headers: Record<string, string>; body: string; url: URL; ms: number; bytes: number; truncated: boolean };

export type SafeFetchOptions = {
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  accept?: string;
  userAgent?: string;
  /** Stops the request (and any redirect still to follow) when aborted. */
  signal?: AbortSignal;
  /** Requests left, shared across calls: every hop takes one, and none is made at zero. */
  budget?: { left: number };
  /** host:port pairs allowed despite being private. Defaults to allowedPrivateHosts(); pass [] to allow none. */
  privateHosts?: string[];
};

const TEXT_TYPES = /^(text\/|application\/(xhtml\+xml|xml|rss\+xml|atom\+xml|ld\+json|json))/i;

export async function safeFetch(raw: string | URL, opts: SafeFetchOptions = {}): Promise<SafeResponse> {
  const deadline = Date.now() + (opts.timeoutMs ?? 10_000);
  const maxBytes = opts.maxBytes ?? 2 * 1024 * 1024;
  const maxRedirects = opts.maxRedirects ?? 3;
  const started = Date.now();
  const priv = opts.privateHosts ?? allowedPrivateHosts();
  let url = checkUrl(raw, priv);
  for (let hop = 0; ; hop++) {
    if (opts.signal?.aborted) throw new UnsafeUrl("The request was stopped.");
    if (opts.budget) {
      if (opts.budget.left <= 0) throw new UnsafeUrl("No requests left for this check.");
      opts.budget.left--;
    }
    const r = isWorkersRuntime() ? await onceFetch(url, deadline, maxBytes, opts, priv) : await once(url, deadline, maxBytes, opts, priv);
    if (r.status >= 300 && r.status < 400 && r.location) {
      if (hop >= maxRedirects) throw new UnsafeUrl("Too many redirects.");
      url = checkUrl(new URL(r.location, url), priv);
      continue;
    }
    return { status: r.status, headers: r.headers, body: r.body, url, ms: Date.now() - started, bytes: r.bytes, truncated: r.truncated };
  }
}

type Hop = { status: number; headers: Record<string, string>; body: string; location: string | null; bytes: number; truncated: boolean };


/** Every address a name resolves to. Node: the system resolver. Workers: DNS over HTTPS. */
export async function resolveAll(host: string): Promise<string[]> {
  if (!isWorkersRuntime()) {
    const { lookup } = await import("node:dns/promises");
    return (await lookup(host, { all: true }).catch(() => [])).map((a) => a.address);
  }
  const out: string[] = [];
  for (const type of ["A", "AAAA"]) {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${type}`, { headers: { accept: "application/dns-json" } }).catch(() => null);
    if (!r?.ok) continue;
    const j = (await r.json().catch(() => null)) as { Answer?: { type: number; data: string }[] } | null;
    for (const a of j?.Answer ?? []) if (a.type === 1 || a.type === 28) out.push(a.data);
  }
  return out;
}

async function onceFetch(url: URL, deadline: number, maxBytes: number, opts: SafeFetchOptions, priv: string[]): Promise<Hop> {
  const remaining = deadline - Date.now();
  if (remaining <= 0) throw new UnsafeUrl("The site took too long to respond.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (!priv.includes(url.host) && !isIP(host)) {
    const addrs = await resolveAll(host);
    if (!addrs.length) throw new UnsafeUrl("That domain does not resolve.");
    if (addrs.some(isBlockedAddress)) throw new UnsafeUrl("That address is not public.");
  }
  let res: Response;
  try {
    res = await fetch(url, {
      method: "GET",
      redirect: "manual",
      signal: opts.signal ? AbortSignal.any([AbortSignal.timeout(remaining), opts.signal]) : AbortSignal.timeout(remaining),
      headers: {
        "user-agent": opts.userAgent ?? "Mozilla/5.0 (compatible; PublicSiteAudit/1.0; read-only)",
        accept: opts.accept ?? "text/html,application/xhtml+xml,text/plain,application/xml;q=0.9",
      },
    });
  } catch (e) {
    throw new UnsafeUrl(e instanceof Error && e.name === "TimeoutError" ? "The site took too long to respond." : "The site could not be reached.");
  }
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => (headers[k] = v));
  if (res.status >= 300 && res.status < 400) {
    await res.body?.cancel();
    return { status: res.status, headers, body: "", location: headers.location ?? null, bytes: 0, truncated: false };
  }
  if (!TEXT_TYPES.test(headers["content-type"] ?? "text/html")) {
    await res.body?.cancel();
    return { status: res.status, headers, body: "", location: null, bytes: 0, truncated: true };
  }
  const reader = res.body?.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  let truncated = false;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > maxBytes) {
      truncated = true;
      chunks.push(value.subarray(0, value.length - (bytes - maxBytes)));
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let off = 0;
  for (const c of chunks) {
    all.set(c, off);
    off += c.length;
  }
  return { status: res.status, headers, body: new TextDecoder().decode(all), location: null, bytes: Math.min(bytes, maxBytes), truncated };
}

async function once(url: URL, deadline: number, maxBytes: number, opts: SafeFetchOptions, priv: string[]): Promise<Hop> {
  const [{ lookup: dnsLookup }, http, https, zlib] = await Promise.all([import("node:dns"), import("node:http"), import("node:https"), import("node:zlib")]);
  return new Promise((resolve, reject) => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return reject(new UnsafeUrl("The site took too long to respond."));
    const allowPrivate = priv.includes(url.host);
    const mod = url.protocol === "https:" ? https : http;
    const req = mod.request(
      url,
      {
        method: "GET",
        lookup: guardedLookup(dnsLookup, allowPrivate),
        headers: {
          "user-agent": opts.userAgent ?? "Mozilla/5.0 (compatible; PublicSiteAudit/1.0; read-only)",
          accept: opts.accept ?? "text/html,application/xhtml+xml,text/plain,application/xml;q=0.9",
          "accept-encoding": "gzip, deflate, br",
        },
        agent: false,
      },
      (res) => {
        const headers: Record<string, string> = {};
        for (const [k, v] of Object.entries(res.headers)) if (v !== undefined) headers[k] = Array.isArray(v) ? v.join(", ") : v;
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400) {
          res.resume();
          return resolve({ status, headers, body: "", location: headers.location ?? null, bytes: 0, truncated: false });
        }
        const type = headers["content-type"] ?? "text/html";
        if (!TEXT_TYPES.test(type)) {
          res.destroy();
          return resolve({ status, headers, body: "", location: null, bytes: 0, truncated: true });
        }
        const enc = (headers["content-encoding"] ?? "").toLowerCase();
        const stream = enc.includes("br") ? res.pipe(zlib.createBrotliDecompress()) : enc.includes("gzip") ? res.pipe(zlib.createGunzip()) : enc.includes("deflate") ? res.pipe(zlib.createInflate()) : res;
        const chunks: Buffer[] = [];
        let bytes = 0;
        let truncated = false;
        stream.on("data", (c: Buffer) => {
          if (truncated) return;
          bytes += c.length;
          if (bytes > maxBytes) {
            truncated = true;
            chunks.push(c.subarray(0, c.length - (bytes - maxBytes)));
            res.destroy();
            finish();
            return;
          }
          chunks.push(c);
        });
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          opts.signal?.removeEventListener("abort", onAbort);
          resolve({ status, headers, body: Buffer.concat(chunks).toString("utf8"), location: null, bytes: Math.min(bytes, maxBytes), truncated });
        };
        stream.on("end", finish);
        stream.on("error", (e) => (truncated ? finish() : fail(e)));
      },
    );
    const fail = (e: Error) => {
      clearTimeout(timer);
      opts.signal?.removeEventListener("abort", onAbort);
      req.destroy();
      reject(e instanceof UnsafeUrl ? e : new UnsafeUrl(/ENOTFOUND|EAI_AGAIN/.test(String((e as NodeJS.ErrnoException).code)) ? "That domain does not resolve." : e.message.slice(0, 160)));
    };
    const timer = setTimeout(() => fail(new UnsafeUrl("The site took too long to respond.")), remaining);
    const onAbort = () => fail(new UnsafeUrl("The request was stopped."));
    if (opts.signal?.aborted) return onAbort();
    opts.signal?.addEventListener("abort", onAbort, { once: true });
    req.on("error", fail);
    req.end();
  });
}

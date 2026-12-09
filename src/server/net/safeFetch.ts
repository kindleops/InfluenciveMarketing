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
 *   - DNS rebinding: the address that was checked is the address connected
 *     to — resolution happens inside the socket's lookup hook, so there is no
 *     second, unchecked resolution between the check and the connection
 *   - total deadline (connect + headers + body), decompressed-size cap,
 *     limited redirects, text content types only
 *
 * Retrieved content is data. Callers must never execute it or pass it to a
 * model as instructions.
 */
import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP } from "node:net";
import zlib from "node:zlib";
import type { LookupFunction } from "node:net";
import { testOnly } from "../env-guard";

const blocked = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, prefix, "ipv4");
for (const [net, prefix] of [
  ["::", 128], ["::1", 128], ["100::", 64], ["2001::", 23], ["2001:db8::", 32], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8], ["64:ff9b:1::", 48],
] as const) blocked.addSubnet(net, prefix, "ipv6");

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
  if (fam === 4) return blocked.check(ip, "ipv4");
  if (fam !== 6) return true;
  const g = v6groups(ip);
  if (!g) return true;
  // IPv4-mapped ::ffff:a.b.c.d and IPv4-compatible ::a.b.c.d
  if (g.slice(0, 5).every((x) => x === 0) && (g[5] === 0xffff || g[5] === 0)) return isBlockedAddress(v4of(g[6], g[7]));
  // NAT64 64:ff9b::/96
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return isBlockedAddress(v4of(g[6], g[7]));
  // 6to4 2002:AABB:CCDD::/48
  if (g[0] === 0x2002) return isBlockedAddress(v4of(g[1], g[2]));
  return blocked.check(ip, "ipv6");
}

const BLOCKED_NAMES = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain)$/i;

/** host:port pairs reachable despite being private — test and development only. */
export function allowedPrivateHosts(): string[] {
  if (process.env.NODE_ENV === "production" && !testOnly("AUDIT_TEST_MODE")) return [];
  if (process.env.VERCEL_ENV === "production") return [];
  return (process.env.AUDIT_ALLOW_PRIVATE_HOSTS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

export class UnsafeUrl extends Error {}

/** Syntactic checks; DNS checks happen at connect time. */
export function checkUrl(raw: string | URL): URL {
  let url: URL;
  try {
    url = raw instanceof URL ? new URL(raw.toString()) : new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new UnsafeUrl("That is not a valid web address.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new UnsafeUrl("Only http and https addresses can be audited.");
  if (url.username || url.password) throw new UnsafeUrl("Addresses with credentials are not audited.");
  const allowed = allowedPrivateHosts().includes(url.host);
  if (url.port && !["80", "443"].includes(url.port) && !allowed) throw new UnsafeUrl("Only standard web ports are audited.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (!allowed) {
    if (BLOCKED_NAMES.test(host) || !host.includes(".") && !isIP(host)) throw new UnsafeUrl("That address is not public.");
    if (isIP(host) && isBlockedAddress(host)) throw new UnsafeUrl("That address is not public.");
  }
  return url;
}

/** A lookup that refuses if ANY answer is a blocked address, and connects only to checked answers. */
function guardedLookup(allowPrivate: boolean): LookupFunction {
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

export type SafeFetchOptions = { timeoutMs?: number; maxBytes?: number; maxRedirects?: number; accept?: string; userAgent?: string };

const TEXT_TYPES = /^(text\/|application\/(xhtml\+xml|xml|rss\+xml|atom\+xml|ld\+json|json))/i;

export async function safeFetch(raw: string | URL, opts: SafeFetchOptions = {}): Promise<SafeResponse> {
  const deadline = Date.now() + (opts.timeoutMs ?? 10_000);
  const maxBytes = opts.maxBytes ?? 2 * 1024 * 1024;
  const maxRedirects = opts.maxRedirects ?? 3;
  const started = Date.now();
  let url = checkUrl(raw);
  for (let hop = 0; ; hop++) {
    const r = await once(url, deadline, maxBytes, opts);
    if (r.status >= 300 && r.status < 400 && r.location) {
      if (hop >= maxRedirects) throw new UnsafeUrl("Too many redirects.");
      url = checkUrl(new URL(r.location, url));
      continue;
    }
    return { status: r.status, headers: r.headers, body: r.body, url, ms: Date.now() - started, bytes: r.bytes, truncated: r.truncated };
  }
}

function once(url: URL, deadline: number, maxBytes: number, opts: SafeFetchOptions): Promise<{ status: number; headers: Record<string, string>; body: string; location: string | null; bytes: number; truncated: boolean }> {
  return new Promise((resolve, reject) => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return reject(new UnsafeUrl("The site took too long to respond."));
    const allowPrivate = allowedPrivateHosts().includes(url.host);
    const mod = url.protocol === "https:" ? https : http;
    const req = mod.request(
      url,
      {
        method: "GET",
        lookup: guardedLookup(allowPrivate),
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
          resolve({ status, headers, body: Buffer.concat(chunks).toString("utf8"), location: null, bytes: Math.min(bytes, maxBytes), truncated });
        };
        stream.on("end", finish);
        stream.on("error", (e) => (truncated ? finish() : fail(e)));
      },
    );
    const fail = (e: Error) => {
      clearTimeout(timer);
      req.destroy();
      reject(e instanceof UnsafeUrl ? e : new UnsafeUrl(/ENOTFOUND|EAI_AGAIN/.test(String((e as NodeJS.ErrnoException).code)) ? "That domain does not resolve." : e.message.slice(0, 160)));
    };
    const timer = setTimeout(() => fail(new UnsafeUrl("The site took too long to respond.")), remaining);
    req.on("error", fail);
    req.end();
  });
}

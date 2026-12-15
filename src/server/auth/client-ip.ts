/**
 * The visitor's IP address from request headers, for rate limits and
 * evidence hashes. Which header is trustworthy depends on where the app
 * runs, so the platform picks exactly one source:
 *
 *   Cloudflare Workers   cf-connecting-ip (set by Cloudflare; a value sent by
 *                        the client is replaced). Nothing else is read.
 *   Vercel (VERCEL=1)    x-vercel-forwarded-for, then x-real-ip (both set by
 *                        Vercel's edge).
 *   anything else        the RIGHTMOST x-forwarded-for hop (added by the
 *                        nearest proxy; hops to its left are whatever the
 *                        client wrote).
 *
 * Only a well-formed IPv4 or IPv6 literal is accepted. IPv6 is put in one
 * canonical form (zone id dropped, lower case, RFC 5952 compression) and an
 * IPv4-mapped IPv6 address becomes plain IPv4. Null when nothing usable is
 * present: callers then skip per-IP limits rather than share one "unknown"
 * bucket that would let one visitor lock out everyone.
 *
 * Rate limits key on ipBucket() (an IPv4 address, or the IPv6 /64, since one
 * host usually holds a whole /64) and ipNetwork() (IPv4 /24, IPv6 /48).
 */
import { isWorkersRuntime } from "../platform";

export type IpPlatform = "workers" | "vercel" | "other";

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const HEXGROUP = /^[0-9a-f]{1,4}$/;

/** The eight 16-bit groups of an IPv6 literal (zone id ignored), or null. */
function ipv6Groups(raw: string): number[] | null {
  let v = raw.toLowerCase();
  const zone = v.indexOf("%");
  if (zone !== -1) v = v.slice(0, zone);
  if (!v || v.length > 45 || !/^[0-9a-f:.]+$/.test(v)) return null;
  const halves = v.split("::");
  if (halves.length > 2) return null;
  const parse = (part: string): number[] | null => {
    if (part === "") return [];
    const out: number[] = [];
    const bits = part.split(":");
    for (let i = 0; i < bits.length; i++) {
      const b = bits[i];
      if (i === bits.length - 1 && b.includes(".")) {
        if (!IPV4.test(b)) return null;
        const o = b.split(".").map(Number);
        out.push((o[0] << 8) | o[1], (o[2] << 8) | o[3]);
      } else if (HEXGROUP.test(b)) out.push(parseInt(b, 16));
      else return null;
    }
    return out;
  };
  const head = parse(halves[0]);
  const tail = halves.length === 2 ? parse(halves[1]) : [];
  if (!head || !tail) return null;
  if (halves.length === 1) return head.length === 8 ? head : null;
  const missing = 8 - head.length - tail.length;
  if (missing < 1) return null;
  return [...head, ...new Array<number>(missing).fill(0), ...tail];
}

/** RFC 5952 text for eight groups: lower case, no leading zeros, the longest run of two or more zero groups as "::". */
function ipv6Text(g: number[]): string {
  let best = -1;
  let bestLen = 0;
  for (let i = 0; i < 8; ) {
    if (g[i] !== 0) {
      i++;
      continue;
    }
    let j = i;
    while (j < 8 && g[j] === 0) j++;
    if (j - i > bestLen && j - i >= 2) {
      best = i;
      bestLen = j - i;
    }
    i = j;
  }
  const hex = g.map((n) => n.toString(16));
  if (best === -1) return hex.join(":");
  return `${hex.slice(0, best).join(":")}::${hex.slice(best + bestLen).join(":")}`;
}

/** A canonical IP literal, or null. */
export function cleanIp(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v || v.length > 64) return null;
  if (IPV4.test(v)) return v;
  if (!v.includes(":")) return null;
  const g = ipv6Groups(v);
  if (!g) return null;
  // IPv4-mapped (::ffff:a.b.c.d): the same visitor as a.b.c.d.
  if (g.slice(0, 5).every((n) => n === 0) && g[5] === 0xffff) return `${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`;
  return ipv6Text(g);
}

const prefix = (ip: string, ipv4Octets: number, ipv6Groups_: number) => {
  if (!ip.includes(":")) return `${ip.split(".").slice(0, ipv4Octets).join(".")}${ipv4Octets < 4 ? `.0/${ipv4Octets * 8}` : ""}`;
  const g = ipv6Groups(ip)!;
  return `${ipv6Text([...g.slice(0, ipv6Groups_), ...new Array<number>(8 - ipv6Groups_).fill(0)])}/${ipv6Groups_ * 16}`;
};

/** Per-visitor rate-limit bucket: the IPv4 address, or the IPv6 /64. Null for anything that isn't an IP. */
export function ipBucket(raw: string | null | undefined): string | null {
  const ip = cleanIp(raw);
  return ip ? prefix(ip, 4, 4) : null;
}

/** Per-network rate-limit bucket: IPv4 /24, IPv6 /48. */
export function ipNetwork(raw: string | null | undefined): string | null {
  const ip = cleanIp(raw);
  return ip ? prefix(ip, 3, 3) : null;
}

export function currentPlatform(): IpPlatform {
  if (isWorkersRuntime()) return "workers";
  if (process.env.VERCEL === "1") return "vercel";
  return "other";
}

export function ipFromHeaders(h: { get(name: string): string | null }, platform: IpPlatform = currentPlatform()): string | null {
  if (platform === "workers") return cleanIp(h.get("cf-connecting-ip"));
  if (platform === "vercel") return cleanIp(h.get("x-vercel-forwarded-for")?.split(",")[0]) ?? cleanIp(h.get("x-real-ip"));
  const hops = (h.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return cleanIp(hops[hops.length - 1]);
}

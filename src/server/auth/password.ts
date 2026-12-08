import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number, opts: { N: number; r: number; p: number; maxmem: number }) => Promise<Buffer>;
const N = 16384;
const R = 8;
const P = 1;
const LEN = 64;

/** scrypt$N$r$p$salt$hash — self-describing so parameters can rise later. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password.normalize("NFKC"), salt, LEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export async function verifyPassword(password: string, stored: string | null | undefined) {
  // Always spend the same work, even for unknown users.
  const parts = (stored ?? "").split("$");
  const ok = parts.length === 6 && parts[0] === "scrypt";
  const [n, r, p] = ok ? parts.slice(1, 4).map(Number) : [N, R, P];
  const salt = ok ? Buffer.from(parts[4], "base64url") : randomBytes(16);
  const want = ok ? Buffer.from(parts[5], "base64url") : randomBytes(LEN);
  const got = await scrypt(password.normalize("NFKC"), salt, want.length, { N: n, r, p, maxmem: 64 * 1024 * 1024 });
  return ok && got.length === want.length && timingSafeEqual(got, want);
}

/** Passwords: long enough to matter, no composition theatre. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 12) return "Use at least 12 characters.";
  if (pw.length > 200) return "Use at most 200 characters.";
  return null;
}

export const sha256 = (s: string) => createHash("sha256").update(s).digest("base64url");
export const token = (bytes = 32) => randomBytes(bytes).toString("base64url");

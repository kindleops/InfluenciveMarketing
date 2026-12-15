/**
 * Multifactor authentication: TOTP (RFC 6238, SHA-1, 6 digits, 30 s), secrets
 * encrypted at rest with AES-256-GCM under APP_ENCRYPTION_KEY, single-use
 * recovery codes stored as hashes, and replay protection (a code's time step
 * can be used once).
 *
 * Privileged staff (founder, executive) must enrol before reaching the
 * workspace when enforcement is on — the default in production builds.
 */
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Db } from "../db";
import { now } from "../db";
import type { StaffRole } from "./roles";
import { sha256 } from "./password";
import { insecureCookies, isProductionDeployment } from "../env-guard";

export const PRIVILEGED: StaffRole[] = ["founder", "executive"];
const STEP = 30;
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function mfaRequiredFor(role: StaffRole) {
  const mode = process.env.MFA_ENFORCEMENT?.trim();
  // "off" is a test switch: ignored in a production deployment.
  if (mode === "off" && !isProductionDeployment()) return false;
  if (isProductionDeployment()) return PRIVILEGED.includes(role);
  if (mode !== "required" && process.env.NODE_ENV !== "production") return false;
  return PRIVILEGED.includes(role);
}

export function base32(buf: Buffer) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function fromBase32(s: string) {
  const clean = s.replace(/[\s=-]/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const c of clean) {
    const i = B32.indexOf(c);
    if (i < 0) throw new Error("Invalid base32.");
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function totp(secretB32: string, step = Math.floor(Date.now() / 1000 / STEP)) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", fromBase32(secretB32)).update(msg).digest();
  const off = h[h.length - 1] & 15;
  const n = ((h[off] & 0x7f) << 24) | (h[off + 1] << 16) | (h[off + 2] << 8) | h[off + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

/* ---- Secret encryption ---------------------------------------------------- */

export class MfaUnavailable extends Error {}

/** The application key (APP_ENCRYPTION_KEY); a fixed development key outside production. Other modules derive their own subkeys from it. */
export function appEncryptionKey(): Buffer {
  return key();
}

function key(): Buffer {
  const raw = process.env.APP_ENCRYPTION_KEY?.trim();
  if (raw) {
    const k = /^[0-9a-f]{64}$/i.test(raw) ? Buffer.from(raw, "hex") : Buffer.from(raw, "base64");
    if (k.length !== 32) throw new MfaUnavailable("APP_ENCRYPTION_KEY must be 32 bytes (base64 or hex).");
    return k;
  }
  if (process.env.NODE_ENV === "production" && !insecureCookies()) throw new MfaUnavailable("MFA needs APP_ENCRYPTION_KEY to be configured for this deployment.");
  return createHash("sha256").update("ascndix-development-only-mfa-key").digest();
}

export function seal(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `v1.${iv.toString("base64url")}.${c.getAuthTag().toString("base64url")}.${body.toString("base64url")}`;
}

export function unseal(sealed: string) {
  const [v, iv, tag, body] = sealed.split(".");
  if (v !== "v1") throw new Error("Unknown secret format.");
  const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(body, "base64url")), d.final()]).toString("utf8");
}

/* ---- Enrolment and verification ----------------------------------------- */

type MfaState = { codes: string[]; lastStep: number };
const state = (raw: string | null): MfaState => {
  try {
    const s = JSON.parse(raw ?? "") as MfaState;
    return { codes: Array.isArray(s.codes) ? s.codes : [], lastStep: Number(s.lastStep) || 0 };
  } catch {
    return { codes: [], lastStep: 0 };
  }
};

/** Start (or restart) enrolment. Returns the secret to show once; not active until confirmed. */
export async function beginEnrolment(db: Db, userId: string, label: string, issuer: string) {
  const u = await db.get<{ mfa_enabled_at: string | null }>("SELECT mfa_enabled_at FROM users WHERE id = ?", [userId]);
  if (u?.mfa_enabled_at) throw new Error("MFA is already on. Turn it off first to enrol a new device.");
  const secret = base32(randomBytes(20));
  await db.run("UPDATE users SET mfa_secret = ? WHERE id = ?", [seal(secret), userId]);
  const uri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(label)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
  return { secret, uri };
}

function stepFor(secret: string, code: string, at = Date.now()): number | null {
  const c = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return null;
  const cur = Math.floor(at / 1000 / STEP);
  for (const s of [cur - 1, cur, cur + 1]) {
    const want = Buffer.from(totp(secret, s));
    if (timingSafeEqual(want, Buffer.from(c))) return s;
  }
  return null;
}

/** Confirm enrolment with a code from the device. Returns recovery codes (shown once). */
export async function confirmEnrolment(db: Db, userId: string, code: string): Promise<string[]> {
  const u = await db.get<{ mfa_secret: string | null; mfa_enabled_at: string | null }>("SELECT mfa_secret, mfa_enabled_at FROM users WHERE id = ?", [userId]);
  if (!u?.mfa_secret || u.mfa_enabled_at) throw new Error("Start enrolment first.");
  const step = stepFor(unseal(u.mfa_secret), code);
  if (step === null) throw new Error("That code didn't match. Check the time on your device and try the next code.");
  const codes = Array.from({ length: 8 }, () => base32(randomBytes(7)).slice(0, 10).replace(/(.{5})/, "$1-"));
  await db.run("UPDATE users SET mfa_enabled_at = ?, mfa_recovery = ? WHERE id = ?", [now(), JSON.stringify({ codes: codes.map((c) => sha256(c.replace("-", ""))), lastStep: step } satisfies MfaState), userId]);
  return codes;
}

/** Verify a TOTP or recovery code for sign-in. Each code works once. */
export async function verifySecondFactor(db: Db, userId: string, input: string): Promise<{ ok: boolean; usedRecovery?: boolean; remainingRecovery?: number }> {
  const u = await db.get<{ mfa_secret: string | null; mfa_enabled_at: string | null; mfa_recovery: string | null }>("SELECT mfa_secret, mfa_enabled_at, mfa_recovery FROM users WHERE id = ?", [userId]);
  if (!u?.mfa_secret || !u.mfa_enabled_at) return { ok: false };
  const st = state(u.mfa_recovery);
  const code = input.trim();
  if (/^\d{3}\s?\d{3}$/.test(code)) {
    const step = stepFor(unseal(u.mfa_secret), code);
    if (step === null || step <= st.lastStep) return { ok: false };
    // Conditional update: two concurrent submissions of the same code can't both win.
    const r = await db.run("UPDATE users SET mfa_recovery = ? WHERE id = ? AND mfa_recovery = ?", [JSON.stringify({ ...st, lastStep: step }), userId, u.mfa_recovery]);
    return { ok: r.changes === 1 };
  }
  const h = sha256(code.replace(/[\s-]/g, "").toUpperCase());
  if (!st.codes.includes(h)) return { ok: false };
  const next = { ...st, codes: st.codes.filter((c) => c !== h) };
  const r = await db.run("UPDATE users SET mfa_recovery = ? WHERE id = ? AND mfa_recovery = ?", [JSON.stringify(next), userId, u.mfa_recovery]);
  return { ok: r.changes === 1, usedRecovery: true, remainingRecovery: next.codes.length };
}

export async function disableMfa(db: Db, userId: string) {
  await db.run("UPDATE users SET mfa_secret = NULL, mfa_enabled_at = NULL, mfa_recovery = NULL WHERE id = ?", [userId]);
}

export async function mfaStatus(db: Db, userId: string) {
  const u = await db.get<{ mfa_enabled_at: string | null; mfa_secret: string | null; mfa_recovery: string | null }>("SELECT mfa_enabled_at, mfa_secret, mfa_recovery FROM users WHERE id = ?", [userId]);
  return { enabled: Boolean(u?.mfa_enabled_at), enabledAt: u?.mfa_enabled_at ?? null, pending: Boolean(u?.mfa_secret && !u?.mfa_enabled_at), recoveryLeft: state(u?.mfa_recovery ?? null).codes.length };
}

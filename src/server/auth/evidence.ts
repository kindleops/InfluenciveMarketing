/**
 * Keyed hashes for evidence that must not be reversible by guessing: IP
 * addresses and user agents stored with email tokens and consent rows.
 * HMAC-SHA256 under a subkey derived (HKDF) from APP_ENCRYPTION_KEY, so a
 * copy of the database alone cannot be matched against a list of addresses.
 * Rows written before this change keep their plain SHA-256 values.
 */
import { createHmac, hkdfSync } from "node:crypto";
import { appEncryptionKey } from "./mfa";

function evidenceKey(): Buffer {
  return Buffer.from(hkdfSync("sha256", appEncryptionKey(), Buffer.alloc(0), Buffer.from("evidence-hash:v1"), 32));
}

export function evidenceHash(value: string | null | undefined): string | null {
  if (!value) return null;
  return createHmac("sha256", evidenceKey()).update(value).digest("base64url");
}

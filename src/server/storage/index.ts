import type { Db } from "../db";
import { databaseDriver } from "./database";

/**
 * Private file storage.
 *
 * A driver stores and returns bytes by key. It never decides who may read
 * them: every read goes through `src/server/files.ts`, which re-checks the
 * tenant, the file's status and the actor's role on each request.
 *
 *   database  base64 in `file_blobs` (the default whenever a database is
 *             configured). Bytes leave only through the authorized download
 *             route.
 *
 * An object-storage driver can be added behind the same interface: it
 * implements `put/get/delete` and, optionally, `signedUrl` to hand back an
 * expiring signed URL (at most a few minutes) instead of streaming bytes
 * through the app. The download route already asks for one first and falls
 * back to streaming. No such driver exists yet, so no variables for one are
 * defined.
 */
export type StorageId = "database";

export interface StorageDriver {
  readonly id: StorageId;
  /** Store bytes under `key`. Called inside the transaction that inserts the file row. */
  put(db: Db, key: string, data: Buffer): Promise<void>;
  /** The bytes, or null when they are gone. */
  get(db: Db, key: string): Promise<Buffer | null>;
  /** Remove the bytes. Idempotent. */
  delete(db: Db, key: string): Promise<void>;
  /**
   * Optional: a short-lived URL the browser can fetch directly. Must expire
   * within `expiresInSeconds` (callers pass at most 300) and must force a
   * download (`Content-Disposition: attachment`). Null when unsupported.
   */
  signedUrl?(key: string, opts: { expiresInSeconds: number; filename: string; contentType: string }): Promise<string | null>;
}

export type StorageConfig = { driver: StorageId; maxBytes: number } | { driver: "none"; maxBytes: number; reason: string };

const DEFAULT_MB = 4;
const MAX_MB = 50;

/** Upper bound for one upload, from FILE_MAX_MB (default 4 MB: Vercel request bodies cap at 4.5 MB). */
export function maxUploadBytes(): number {
  const raw = process.env.FILE_MAX_MB?.trim();
  const mb = raw && /^\d+$/.test(raw) ? Math.min(MAX_MB, Math.max(1, Number(raw))) : DEFAULT_MB;
  return mb * 1024 * 1024;
}

/** Which driver this deployment uses. `hasDb` is whether a database is configured. */
export function storageConfig(hasDb: boolean): StorageConfig {
  const maxBytes = maxUploadBytes();
  const flag = process.env.FILE_STORAGE?.trim();
  if (flag === "none") return { driver: "none", maxBytes, reason: "File storage is turned off for this deployment (FILE_STORAGE=none)." };
  if (flag && flag !== "database") return { driver: "none", maxBytes, reason: `FILE_STORAGE=${flag.slice(0, 20)} is not a supported storage driver.` };
  if (!hasDb) return { driver: "none", maxBytes, reason: "No database is configured, so there is nowhere private to keep files." };
  return { driver: "database", maxBytes };
}

export function driverFor(id: string): StorageDriver {
  if (id === "database") return databaseDriver;
  throw new Error(`Unknown storage driver: ${id.slice(0, 20)}`);
}

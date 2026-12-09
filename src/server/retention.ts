/**
 * Data retention. Run by the scheduled event runner.
 *
 *   sessions            deleted 1 day after expiry
 *   password_resets     deleted 7 days after creation (used or not)
 *   rate_limits         deleted when the window is older than 1 day
 *   notifications       resolved/read informational ones deleted after 180 days
 *   webhook_events      ledger kept 90 days (replay protection needs minutes)
 *   file_blobs          bytes of soft-deleted files purged after 30 days
 *
 * Commercial records, activities (audit trail), agreements, invoices and
 * communications are kept: they are business records. Deletion of a client's
 * personal data on request is a manual, founder-approved process.
 */
import type { Db } from "./db";

const ago = (days: number) => new Date(Date.now() - days * 864e5).toISOString();

export async function purgeExpired(db: Db): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  out.sessions = (await db.run("DELETE FROM sessions WHERE expires_at < ?", [ago(1)])).changes;
  out.password_resets = (await db.run("DELETE FROM password_resets WHERE created_at < ?", [ago(7)])).changes;
  out.rate_limits = (await db.run("DELETE FROM rate_limits WHERE window_start < ?", [ago(1)])).changes;
  out.notifications = (await db.run("DELETE FROM notifications WHERE category IN ('info','routine') AND (read_at IS NOT NULL OR resolved_at IS NOT NULL) AND created_at < ?", [ago(180)])).changes;
  out.webhook_events = (await db.run("DELETE FROM webhook_events WHERE received_at < ?", [ago(90)])).changes;
  out.file_blobs = (await db.run("DELETE FROM file_blobs WHERE file_id IN (SELECT id FROM files WHERE status = 'deleted' AND deleted_at < ?)", [ago(30)])).changes;
  return out;
}

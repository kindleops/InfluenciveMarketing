import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/server/db";
import { drainAll } from "@/server/handlers";
import { stalledCount } from "@/server/events";
import { recordCheck } from "@/server/config";
import { purgeExpired } from "@/server/retention";
import { sha256 } from "@/server/auth/password";

/**
 * The scheduled event runner: retries failed events, re-claims stalled ones
 * (a claim whose lock expired) and runs anything a request didn't finish.
 * Call it from a scheduler with `Authorization: Bearer $CRON_SECRET`.
 * Vercel Cron sends exactly that header when CRON_SECRET is set; see
 * vercel.json (daily on Hobby; on Pro use `*\/5 * * * *`). Refuses without a
 * configured secret of at least 24 characters.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET ?? "";
  if (secret.length < 24) return false;
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  return timingSafeEqual(Buffer.from(sha256(given)), Buffer.from(sha256(secret)));
}

async function run(req: Request) {
  if (!authorized(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ ok: false, error: "no_database" }, { status: 503 });
  const stalled = await stalledCount(db);
  const results = await drainAll(db);
  const count = (s: string) => results.filter((r) => r.status === s).length;
  const summary = { processed: results.length, done: count("done"), failed: count("failed"), dead: count("dead"), stalledReclaimed: stalled };
  let retention: Record<string, number> | { error: string };
  try {
    retention = await purgeExpired(db);
  } catch (e) {
    retention = { error: e instanceof Error ? e.message.slice(0, 200) : "purge failed" };
  }
  const purged = "error" in retention ? `retention purge failed: ${retention.error}` : `${Object.values(retention).reduce((a, b) => a + Number(b), 0)} expired rows purged`;
  await recordCheck(db, "scheduler", "ok", `Scheduled run: ${summary.processed} events processed (${summary.done} done, ${summary.failed} failed, ${summary.dead} dead-lettered); ${purged}.`, null).catch(() => undefined);
  return NextResponse.json({ ok: true, ...summary, retention, results });
}

export const GET = run;
export const POST = run;

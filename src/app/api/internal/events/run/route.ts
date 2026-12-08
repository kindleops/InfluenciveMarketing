import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/server/db";
import { drainAll } from "@/server/handlers";
import { sha256 } from "@/server/auth/password";

/**
 * The scheduled event runner: retries failed events and runs anything a
 * request didn't finish. Call it from a scheduler (e.g. Vercel Cron) with
 * `Authorization: Bearer $CRON_SECRET`. Refuses without a configured secret.
 */
export const dynamic = "force-dynamic";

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
  const results = await drainAll(db);
  return NextResponse.json({ ok: true, processed: results.length, results });
}

export const GET = run;
export const POST = run;

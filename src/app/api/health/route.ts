import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { databaseConfig, getDb } from "@/server/db";
import { deploymentEnv } from "@/server/config";
import { testOnly } from "@/server/env-guard";

export const dynamic = "force-dynamic";

/** The commit this build came from: inlined at build (next.config.ts), else the one recorded by `npm run build`. */
function commit(): string | null {
  const v = process.env.BUILD_COMMIT?.trim() || process.env.VERCEL_GIT_COMMIT_SHA?.trim();
  if (v) return v.slice(0, 12);
  try {
    return readFileSync(join(process.cwd(), ".next", "COMMIT"), "utf8").trim().slice(0, 12) || null;
  } catch {
    return null;
  }
}

/**
 * Liveness and identity, for monitoring and for test runs that must prove
 * which server and database they are talking to. Never returns secrets,
 * connection strings or hostnames.
 */
export async function GET() {
  const cfg = databaseConfig();
  let db: { reachable: boolean; migrations: number | null; latest: string | null } = { reachable: false, migrations: null, latest: null };
  try {
    const d = await getDb();
    if (d) {
      const rows = await d.all<{ id: string }>("SELECT id FROM schema_migrations ORDER BY id");
      db = { reachable: true, migrations: rows.length, latest: rows.at(-1)?.id ?? null };
    }
  } catch {
    db = { reachable: false, migrations: null, latest: null };
  }
  const body = {
    ok: cfg.driver !== "none" && db.reachable,
    commit: commit(),
    environment: deploymentEnv(),
    database: { driver: cfg.driver, ...db },
    // Test runs pass a nonce to the server they start, and check it here.
    testRun: testOnly("E2E_RUN_ID") ?? null,
  };
  return NextResponse.json(body, { status: body.ok ? 200 : 503, headers: { "cache-control": "no-store" } });
}

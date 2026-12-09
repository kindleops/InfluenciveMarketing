#!/usr/bin/env node
/**
 * Database operations (Postgres or SQLite via DATABASE_URL).
 *
 *   node scripts/db.mjs status     applied vs pending migrations, table count
 *   node scripts/db.mjs migrate    apply pending migrations (advisory-locked; safe to run concurrently)
 *   node scripts/db.mjs verify     integrity checks: orphan rows, test-flag consistency, constraints
 *
 * Production: run `migrate` from a trusted machine or CI with the production
 * DATABASE_URL before (or right after) deploying; the app also migrates on
 * first connection, under the same lock.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const root = resolve(import.meta.dirname, "..");
const cmd = process.argv[2] ?? "status";
if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL first.");
  process.exit(2);
}
const out = join(root, ".data", `db-build-${process.pid}`);
mkdirSync(out, { recursive: true });
const files = ["db/index.ts", "db/schema.ts", "db/driver.ts", "db/sqlite.ts", "db/postgres.ts"].map((f) => join(root, "src", "server", f));
try {
  execFileSync(join(root, "node_modules", ".bin", "tsc"), [...files, "--outDir", out, "--rootDir", join(root, "src"), "--module", "commonjs", "--moduleResolution", "node", "--target", "es2022", "--esModuleInterop", "--skipLibCheck", "--types", "node"], { stdio: "inherit" });
} catch {}
const require = createRequire(import.meta.url);
const dbmod = require(join(out, "server", "db", "index.js"));
const { MIGRATIONS } = require(join(out, "server", "db", "schema.js"));
const cfg = dbmod.databaseConfig();
const redacted = cfg.driver === "postgres" ? cfg.url.replace(/\/\/[^@]*@/, "//***@") : cfg.driver === "sqlite" ? cfg.file : "none";

async function open(migrateToo) {
  if (cfg.driver === "postgres") return (await import(join(out, "server", "db", "postgres.js"))).openPostgres(cfg.url).then(async (db) => (migrateToo && (await dbmod.migrate(db)), db));
  if (cfg.driver === "sqlite") return (await import(join(out, "server", "db", "sqlite.js"))).openSqlite(cfg.file).then(async (db) => (migrateToo && (await dbmod.migrate(db)), db));
  throw new Error(cfg.reason);
}

let code = 0;
const db = await open(cmd === "migrate");
try {
  await db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)");
  const done = await db.all("SELECT id, applied_at FROM schema_migrations ORDER BY id");
  const pending = MIGRATIONS.filter((m) => !done.some((d) => d.id === m.id)).map((m) => m.id);
  console.log(`database: ${cfg.driver} ${redacted}`);
  for (const d of done) console.log(`  applied  ${d.id}  ${d.applied_at}`);
  for (const p of pending) console.log(`  PENDING  ${p}`);
  if (cmd === "status" && pending.length) code = 1;
  if (cmd === "verify") {
    const checks = [
      ["opportunities without company", "SELECT COUNT(*) AS n FROM opportunities o LEFT JOIN companies c ON c.id = o.company_id WHERE c.id IS NULL"],
      ["proposals of test companies not flagged", "SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id WHERE c.is_test = 1 AND p.is_test = 0"],
      ["projects of test companies not flagged", "SELECT COUNT(*) AS n FROM projects p JOIN companies c ON c.id = p.company_id WHERE c.is_test = 1 AND p.is_test = 0"],
      ["invoices of test companies not flagged", "SELECT COUNT(*) AS n FROM invoices i JOIN companies c ON c.id = i.company_id WHERE c.is_test = 1 AND i.is_test = 0"],
      ["projects per agreement > 1", "SELECT COUNT(*) AS n FROM (SELECT agreement_id FROM projects WHERE agreement_id IS NOT NULL GROUP BY agreement_id HAVING COUNT(*) > 1) x"],
      ["memberships to non-client companies", "SELECT COUNT(*) AS n FROM memberships m JOIN companies c ON c.id = m.company_id WHERE c.status NOT IN ('client','former')"],
      ["expired sessions", "SELECT COUNT(*) AS n FROM sessions WHERE expires_at < ?", [new Date().toISOString()]],
      ["dead-lettered events", "SELECT COUNT(*) AS n FROM events WHERE status = 'dead'"],
    ];
    for (const [label, sql, params] of checks) {
      const r = await db.get(sql, params ?? []);
      const n = Number(r?.n ?? 0);
      console.log(`  ${n ? "!" : "ok"} ${label}: ${n}`);
      if (n && !/expired|dead/.test(label)) code = 1;
    }
  }
} finally {
  await db.close();
  rmSync(out, { recursive: true, force: true });
}
process.exit(code);

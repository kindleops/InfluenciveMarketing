import { randomBytes } from "node:crypto";
import { join } from "node:path";
import type { Db } from "./driver";
import { cloudflareContext, hyperdriveUrl, isWorkersRuntime } from "../platform";
import { MIGRATIONS, type Migration } from "./schema";

export type { Db } from "./driver";

/**
 * Which database this process uses.
 *
 *   DATABASE_URL=postgres://…   Postgres (production)
 *   DATABASE_URL=file:./x.db    SQLite at that path
 *   HYPERDRIVE binding          Postgres through Cloudflare Hyperdrive (Workers)
 *   unset                       SQLite at .data/ascndix.sqlite — except on a
 *                               Vercel or Workers deployment, where there is
 *                               no durable disk: there the answer is "none",
 *                               and callers must say so instead of pretending.
 */
export function databaseConfig(): { driver: "postgres"; url: string } | { driver: "sqlite"; file: string } | { driver: "none"; reason: string } {
  const url = hyperdriveUrl() ?? process.env.DATABASE_URL?.trim();
  if (url && /^postgres(ql)?:\/\//.test(url)) return { driver: "postgres", url };
  if (isWorkersRuntime()) return { driver: "none", reason: "No HYPERDRIVE binding or DATABASE_URL secret is set on this worker, and Workers have no disk for SQLite." };
  if (url && url.startsWith("file:")) return { driver: "sqlite", file: url.slice(5) };
  if (process.env.VERCEL) return { driver: "none", reason: "DATABASE_URL is not set, and a Vercel deployment has no durable disk for SQLite." };
  return { driver: "sqlite", file: join(process.cwd(), ".data", "ascndix.sqlite") };
}

const g = globalThis as unknown as { __asxDb?: Promise<Db | null>; __asxMigrated?: boolean };

/**
 * Workers cannot share a socket between requests, so there each request gets
 * its own client (keyed by the request's ExecutionContext). Migrations run
 * once per isolate.
 */
const perRequest = new WeakMap<object, Promise<Db | null>>();
function workersDb(ctx: object): Promise<Db | null> {
  let p = perRequest.get(ctx);
  if (!p) {
    p = (async () => {
      const cfg = databaseConfig();
      if (cfg.driver !== "postgres") return null;
      const db = await (await import("./postgres")).openPostgres(cfg.url, { viaHyperdrive: Boolean(hyperdriveUrl()), perRequest: true });
      if (!g.__asxMigrated) {
        await ensureSchema(db);
        g.__asxMigrated = true;
      }
      return db;
    })();
    perRequest.set(ctx, p);
    p.catch(() => perRequest.delete(ctx));
  }
  return p;
}

/** The process-wide database, migrated. Null when none is configured. */
export function getDb(): Promise<Db | null> {
  const ctx = isWorkersRuntime() ? cloudflareContext()?.ctx : undefined;
  if (ctx) return workersDb(ctx);
  if (!g.__asxDb) {
    g.__asxDb = (async () => {
      const cfg = databaseConfig();
      if (cfg.driver === "none") return null;
      const db = cfg.driver === "postgres" ? await (await import("./postgres")).openPostgres(cfg.url) : await (await import("./sqlite")).openSqlite(cfg.file);
      await ensureSchema(db);
      return db;
    })().catch((e) => {
      g.__asxDb = undefined;
      throw e;
    });
  }
  return g.__asxDb;
}

/** For code paths that cannot run without a database. */
export async function requireDb(): Promise<Db> {
  const db = await getDb();
  if (!db) throw new DatabaseUnavailable();
  return db;
}

export class DatabaseUnavailable extends Error {
  constructor() {
    super("No database is configured for this deployment.");
  }
}

/**
 * Runtime migrations are on by default. Production can turn them off
 * (DATABASE_AUTO_MIGRATE=off) so the application's database role needs no
 * schema privileges: migrations then run separately under an owner role
 * (`npm run db:migrate`), and the application refuses to run on a schema that
 * is behind instead of altering it.
 */
export const autoMigrate = () => (process.env.DATABASE_AUTO_MIGRATE ?? "").trim().toLowerCase() !== "off";

export class SchemaBehind extends Error {
  constructor(readonly pending: string[]) {
    super(`The database schema is behind this release (${pending.length} pending migration(s): ${pending.join(", ")}). Run npm run db:migrate with the owner role.`);
  }
}

/** Pending migration ids, read-only. */
export async function pendingMigrations(db: Db): Promise<string[]> {
  let done: Set<string>;
  try {
    done = new Set((await db.all<{ id: string }>("SELECT id FROM schema_migrations")).map((r) => r.id));
  } catch {
    done = new Set();
  }
  return MIGRATIONS.map((m) => m.id).filter((id) => !done.has(id));
}

async function ensureSchema(db: Db) {
  if (autoMigrate()) return migrate(db);
  const pending = await pendingMigrations(db);
  if (pending.length) throw new SchemaBehind(pending);
}

/**
 * A migration. `sql` is portable SQL for both dialects; a migration that
 * needs different statements per dialect carries `sqlite` and `postgres`
 * instead (each falls back to `sql`).
 *
 * `sqliteForeignKeysOff` is for SQLite's twelve-step table rebuild
 * (https://sqlite.org/lang_altertable.html#otheralter): dropping a parent
 * table with foreign keys on would cascade into its children, and SQLite
 * ignores `PRAGMA foreign_keys` inside a transaction. For such a migration,
 * and only that migration, the runner switches foreign keys off before its
 * own transaction, runs `PRAGMA foreign_key_check` inside it (any violation
 * aborts and rolls back), and switches them back on in `finally`, whether
 * the migration committed or threw. Postgres needs no pragma.
 *
 * Supported adapters are exactly the two in this folder: `sqlite.ts`
 * (node:sqlite, local and tests) and `postgres.ts` (production, directly or
 * through Hyperdrive). Cloudflare D1 is not an adapter here. A flagged or
 * dialect-specific migration on any other dialect is refused before anything
 * runs, never half-applied.
 */
export type { Migration };

const SUPPORTED_DIALECTS: readonly string[] = ["sqlite", "postgres"];

export class MigrationRefused extends Error {}

function migrationSql(m: Migration, dialect: string): string {
  const sql = dialect === "sqlite" ? (m.sqlite ?? m.sql) : dialect === "postgres" ? (m.postgres ?? m.sql) : m.sql;
  if (!sql) throw new MigrationRefused(`Migration ${m.id} has no SQL for the ${dialect} dialect.`);
  return sql;
}

async function doneIds(db: Db) {
  return new Set((await db.all<{ id: string }>("SELECT id FROM schema_migrations")).map((r) => r.id));
}

async function applyOne(t: Db, m: Migration) {
  await t.exec(migrationSql(m, t.dialect));
  await t.run("INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)", [m.id, now()]);
}

export async function migrate(db: Db, list: readonly Migration[] = MIGRATIONS) {
  await db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)");
  if (!SUPPORTED_DIALECTS.includes(db.dialect)) {
    const done = await doneIds(db);
    const special = list.filter((m) => !done.has(m.id) && (m.sqliteForeignKeysOff || m.sqlite !== undefined || m.postgres !== undefined));
    if (special.length) throw new MigrationRefused(`The ${db.dialect} adapter is not supported for ${special.map((m) => m.id).join(", ")}; nothing was applied.`);
  }
  if (db.dialect !== "sqlite") {
    // Postgres: every pending migration in one transaction, one migrator at a
    // time across serverless instances.
    await db.tx(async (t) => {
      if (t.dialect === "postgres") await t.get("SELECT pg_advisory_xact_lock(7311001)");
      const done = await doneIds(t);
      for (const m of list) if (!done.has(m.id)) await applyOne(t, m);
    });
    return;
  }
  // SQLite: consecutive ordinary migrations share one transaction; a flagged
  // migration gets its own, with foreign keys off for it alone.
  for (;;) {
    const done = await doneIds(db);
    const pending = list.filter((m) => !done.has(m.id));
    if (!pending.length) return;
    const head = pending[0];
    if (head.sqliteForeignKeysOff) {
      await db.exec("PRAGMA foreign_keys = OFF");
      try {
        const fk = await db.get<{ foreign_keys: number | string }>("PRAGMA foreign_keys");
        if (Number(fk?.foreign_keys) !== 0) throw new MigrationRefused(`Could not switch foreign keys off for ${head.id} (is a transaction open?); nothing was applied.`);
        await db.tx(async (t) => {
          if ((await doneIds(t)).has(head.id)) return;
          await t.exec(migrationSql(head, "sqlite"));
          const bad = await t.all<Record<string, unknown>>("PRAGMA foreign_key_check");
          if (bad.length) throw new MigrationRefused(`Migration ${head.id} would leave ${bad.length} foreign key violation(s) (first: ${JSON.stringify(bad[0])}); rolled back.`);
          await t.run("INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)", [head.id, now()]);
        });
      } finally {
        await db.exec("PRAGMA foreign_keys = ON");
      }
      continue;
    }
    const batch: Migration[] = [];
    for (const m of pending) {
      if (m.sqliteForeignKeysOff) break;
      batch.push(m);
    }
    await db.tx(async (t) => {
      const doneNow = await doneIds(t);
      for (const m of batch) if (!doneNow.has(m.id)) await applyOne(t, m);
    });
  }
}

/* ---- Small shared helpers ---------------------------------------------- */

export const now = () => new Date().toISOString();

/** Prefixed, URL-safe, unguessable ids: `opp_7k2…`. */
export function id(prefix: string) {
  return `${prefix}_${randomBytes(12).toString("base64url")}`;
}

export function json<T>(value: unknown, fallback: T): T {
  if (typeof value !== "string" || !value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export const str = (v: unknown) => (v === undefined ? null : JSON.stringify(v));

/** Human references (OPP-0007, PRO-0003) from a counter, inside the caller's transaction. */
export async function nextRef(db: Db, name: string, prefix: string) {
  await db.run("INSERT INTO counters (name, value) VALUES (?, 0) ON CONFLICT (name) DO NOTHING", [name]);
  await db.run("UPDATE counters SET value = value + 1 WHERE name = ?", [name]);
  const row = await db.get<{ value: number | string }>("SELECT value FROM counters WHERE name = ?", [name]);
  return `${prefix}-${String(Number(row?.value ?? 1)).padStart(4, "0")}`;
}

import { randomBytes } from "node:crypto";
import { join } from "node:path";
import type { Db } from "./driver";
import { MIGRATIONS } from "./schema";

export type { Db } from "./driver";

/**
 * Which database this process uses.
 *
 *   DATABASE_URL=postgres://…   Postgres (production)
 *   DATABASE_URL=file:./x.db    SQLite at that path
 *   unset                       SQLite at .data/ascndix.sqlite — except on a
 *                               Vercel deployment, where the filesystem is
 *                               not durable: there the answer is "none", and
 *                               callers must say so instead of pretending.
 */
export function databaseConfig(): { driver: "postgres"; url: string } | { driver: "sqlite"; file: string } | { driver: "none"; reason: string } {
  const url = process.env.DATABASE_URL?.trim();
  if (url && /^postgres(ql)?:\/\//.test(url)) return { driver: "postgres", url };
  if (url && url.startsWith("file:")) return { driver: "sqlite", file: url.slice(5) };
  if (process.env.VERCEL) return { driver: "none", reason: "DATABASE_URL is not set, and a Vercel deployment has no durable disk for SQLite." };
  return { driver: "sqlite", file: join(process.cwd(), ".data", "ascndix.sqlite") };
}

const g = globalThis as unknown as { __asxDb?: Promise<Db | null> };

/** The process-wide database, migrated. Null when none is configured. */
export function getDb(): Promise<Db | null> {
  if (!g.__asxDb) {
    g.__asxDb = (async () => {
      const cfg = databaseConfig();
      if (cfg.driver === "none") return null;
      const db = cfg.driver === "postgres" ? await (await import("./postgres")).openPostgres(cfg.url) : await (await import("./sqlite")).openSqlite(cfg.file);
      await migrate(db);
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

export async function migrate(db: Db) {
  await db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)");
  await db.tx(async (t) => {
    // One migrator at a time across serverless instances.
    if (t.dialect === "postgres") await t.get("SELECT pg_advisory_xact_lock(7311001)");
    const done = new Set((await t.all<{ id: string }>("SELECT id FROM schema_migrations")).map((r) => r.id));
    for (const m of MIGRATIONS) {
      if (done.has(m.id)) continue;
      await t.exec(m.sql);
      await t.run("INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)", [m.id, now()]);
    }
  });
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

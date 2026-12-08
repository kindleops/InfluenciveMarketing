import { AsyncLocalStorage } from "node:async_hooks";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { Db } from "./driver";
import { normalize } from "./driver";

/**
 * SQLite on node:sqlite. One connection per process, so every statement goes
 * through a lock: a transaction holds it for its whole duration and other
 * requests wait instead of interleaving inside it.
 */
export async function openSqlite(file: string): Promise<Db> {
  const { DatabaseSync } = await import("node:sqlite");
  if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
  const raw = new DatabaseSync(file);
  raw.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");

  const held = new AsyncLocalStorage<boolean>();
  let chain: Promise<unknown> = Promise.resolve();
  const lock = <T,>(fn: () => Promise<T> | T): Promise<T> => {
    if (held.getStore()) return Promise.resolve(fn());
    const next = chain.then(() => held.run(true, fn));
    chain = next.catch(() => undefined);
    return next;
  };
  const args = (p?: Parameters<Db["all"]>[1]) => normalize(p) as never[];

  const db: Db = {
    dialect: "sqlite",
    all: (sql, params) => lock(() => raw.prepare(sql).all(...args(params)) as never),
    get: (sql, params) => lock(() => raw.prepare(sql).get(...args(params)) as never),
    run: (sql, params) =>
      lock(() => {
        const r = raw.prepare(sql).run(...args(params));
        return { changes: Number(r.changes) };
      }),
    exec: (sql) => lock(() => void raw.exec(sql)),
    tx: (fn) => {
      if (held.getStore()) return fn(db);
      return lock(async () => {
        raw.exec("BEGIN IMMEDIATE");
        try {
          const out = await fn(db);
          raw.exec("COMMIT");
          return out;
        } catch (e) {
          raw.exec("ROLLBACK");
          throw e;
        }
      });
    },
    close: async () => raw.close(),
  };
  return db;
}

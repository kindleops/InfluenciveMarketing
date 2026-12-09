import type { Db } from "./driver";
import { normalize, toPg } from "./driver";

type Sql = import("postgres").Sql;
type Tx = import("postgres").TransactionSql;

function wrap(sql: Sql | Tx, root: Sql, inTx: boolean): Db {
  const q = (text: string, params?: Parameters<Db["all"]>[1]) => sql.unsafe(toPg(text), normalize(params) as never[]);
  const db: Db = {
    dialect: "postgres",
    all: async (text, params) => (await q(text, params)) as never,
    get: async (text, params) => ((await q(text, params))[0] as never) ?? undefined,
    run: async (text, params) => ({ changes: (await q(text, params)).count }),
    exec: async (text) => void (await sql.unsafe(text)),
    tx: (fn) => (inTx ? fn(db) : (root.begin((t) => fn(wrap(t, root, true))) as Promise<never>)),
    close: () => root.end(),
  };
  return db;
}

export async function openPostgres(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  const host = (() => {
    try {
      return new URL(url).hostname;
    } catch {
      return "";
    }
  })();
  const local = ["localhost", "127.0.0.1", "::1", ""].includes(host);
  const root = postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    // Transaction poolers (Supabase/Neon/PgBouncer) can't hold prepared statements.
    prepare: false,
    // Remote databases always use TLS unless the URL says otherwise.
    ...(!local && !/sslmode=/.test(url) ? { ssl: "require" as const } : {}),
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => undefined,
    // BIGINT (int8) comes back as a JS number; amounts are cents and fit.
    types: { bigint: { to: 20, from: [20], serialize: (x: number) => String(x), parse: (x: string) => Number(x) } },
  });
  return wrap(root, root, false);
}

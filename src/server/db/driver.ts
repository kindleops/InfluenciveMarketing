/**
 * The database boundary. Two drivers, one portable SQL subset:
 *
 *   postgres  production: DATABASE_URL=postgres://… (the `postgres` package)
 *   sqlite    local development and tests: Node's built-in node:sqlite,
 *             a single file under .data/ (zero setup, real persistence)
 *
 * Portable rules every query follows: `?` placeholders (rewritten to $n for
 * Postgres), TEXT ids generated in code, TEXT ISO timestamps, JSON stored as
 * TEXT, booleans as INTEGER 0/1, no RETURNING, lower() for case-insensitive
 * matching.
 */
export type Dialect = "sqlite" | "postgres";
export type Param = string | number | bigint | null | boolean | undefined;
export type Row = Record<string, unknown>;

export interface Db {
  readonly dialect: Dialect;
  all<T = Row>(sql: string, params?: Param[]): Promise<T[]>;
  get<T = Row>(sql: string, params?: Param[]): Promise<T | undefined>;
  run(sql: string, params?: Param[]): Promise<{ changes: number }>;
  /** Multi-statement DDL. */
  exec(sql: string): Promise<void>;
  /** All-or-nothing. Nested calls join the outer transaction. */
  tx<T>(fn: (db: Db) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export const normalize = (p: Param[] = []) => p.map((v) => (v === undefined ? null : typeof v === "boolean" ? (v ? 1 : 0) : v));

/** `?` becomes `$1, $2…` for Postgres. Our SQL never contains a literal question mark. */
export function toPg(sql: string) {
  let i = 0;
  return sql.replace(/\?/g, () => "$" + String(++i));
}

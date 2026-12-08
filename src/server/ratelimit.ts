import type { Db } from "./db";

/**
 * Fixed-window rate limiting in the database, so it holds across serverless
 * instances. Returns whether this hit is allowed.
 */
export async function hit(db: Db, key: string, max: number, windowSeconds: number): Promise<boolean> {
  const nowMs = Date.now();
  return db.tx(async (t) => {
    const row = await t.get<{ window_start: string; count: number | string }>("SELECT window_start, count FROM rate_limits WHERE key = ?", [key]);
    if (!row || nowMs - Date.parse(row.window_start) > windowSeconds * 1000) {
      await t.run(
        "INSERT INTO rate_limits (key, window_start, count) VALUES (?,?,1) ON CONFLICT (key) DO UPDATE SET window_start = excluded.window_start, count = 1",
        [key, new Date(nowMs).toISOString()],
      );
      return true;
    }
    if (Number(row.count) >= max) return false;
    await t.run("UPDATE rate_limits SET count = count + 1 WHERE key = ?", [key]);
    return true;
  });
}

/** Read-only: is this key already over its limit? (Pair with `hit` on failure.) */
export async function limited(db: Db, key: string, max: number, windowSeconds: number): Promise<boolean> {
  const row = await db.get<{ window_start: string; count: number | string }>("SELECT window_start, count FROM rate_limits WHERE key = ?", [key]);
  if (!row || Date.now() - Date.parse(row.window_start) > windowSeconds * 1000) return false;
  return Number(row.count) >= max;
}

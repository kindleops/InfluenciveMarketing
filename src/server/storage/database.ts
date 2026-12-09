import type { Db } from "../db";
import type { StorageDriver } from "./index";

/**
 * Files kept in the database as base64 text (`file_blobs`). Portable across
 * SQLite and Postgres without driver-specific binary types. The table is
 * never read by anything except this driver.
 */
export const databaseDriver: StorageDriver = {
  id: "database",
  async put(db: Db, key: string, data: Buffer) {
    await db.run("INSERT INTO file_blobs (file_id, data) VALUES (?, ?) ON CONFLICT (file_id) DO UPDATE SET data = excluded.data", [key, data.toString("base64")]);
  },
  async get(db: Db, key: string) {
    const row = await db.get<{ data: string }>("SELECT data FROM file_blobs WHERE file_id = ?", [key]);
    return row ? Buffer.from(row.data, "base64") : null;
  },
  async delete(db: Db, key: string) {
    await db.run("DELETE FROM file_blobs WHERE file_id = ?", [key]);
  },
};

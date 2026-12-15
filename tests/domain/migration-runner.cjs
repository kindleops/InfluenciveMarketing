/* The migration runner (src/server/db/index.ts): dialect-specific SQL and the
 * SQLite foreign-keys-off flag for table rebuilds, on synthetic migrations. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

async function open(url, suffix) {
  if (url.startsWith("postgres")) return S("db/postgres").openPostgres(url);
  return S("db/sqlite").openSqlite(url.slice(5).replace(/\.sqlite$/, `-${suffix}.sqlite`));
}

const fkOn = async (db) => (db.dialect === "sqlite" ? Number((await db.get("PRAGMA foreign_keys")).foreign_keys) : 1);
const applied = async (db, id) => Boolean(await db.get("SELECT 1 AS x FROM schema_migrations WHERE id = ?", [id]));
const tableExists = async (db, name) =>
  db.dialect === "sqlite"
    ? Boolean(await db.get("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = ?", [name]))
    : Boolean(await db.get("SELECT 1 AS x FROM information_schema.tables WHERE table_name = ?", [name]));

module.exports = async function migrationRunner(url) {
  const { migrate, MigrationRefused } = S("db/index");
  const db = await open(url, "runner");
  try {
    const base = [
      { id: "t001_parent", sql: "CREATE TABLE rp (id TEXT PRIMARY KEY, tag TEXT NOT NULL CHECK (tag IN ('a','b'))); CREATE TABLE rc (id TEXT PRIMARY KEY, p TEXT NOT NULL REFERENCES rp(id) ON DELETE CASCADE);" },
      { id: "t002_rows", sql: "INSERT INTO rp (id, tag) VALUES ('p1','a'), ('p2','b'); INSERT INTO rc (id, p) VALUES ('c1','p1'), ('c2','p1'), ('c3','p2');" },
    ];
    await migrate(db, base);
    assert.ok((await applied(db, "t001_parent")) && (await applied(db, "t002_rows")));
    assert.equal(await fkOn(db), 1);

    // Dialect-specific SQL: each dialect runs its own text.
    await migrate(db, [...base, { id: "t003_dialect", sqlite: "CREATE TABLE only_sqlite (x TEXT);", postgres: "CREATE TABLE only_postgres (x TEXT);" }]);
    assert.equal(await tableExists(db, db.dialect === "sqlite" ? "only_sqlite" : "only_postgres"), true);
    assert.equal(await tableExists(db, db.dialect === "sqlite" ? "only_postgres" : "only_sqlite"), false);

    // A flagged rebuild of the parent keeps its children (foreign keys off for it alone).
    const rebuild = {
      id: "t004_rebuild",
      sqliteForeignKeysOff: true,
      sqlite: "CREATE TABLE rp_new (id TEXT PRIMARY KEY, tag TEXT NOT NULL CHECK (tag IN ('a','b','c'))); INSERT INTO rp_new (id, tag) SELECT id, tag FROM rp; DROP TABLE rp; ALTER TABLE rp_new RENAME TO rp;",
      postgres: "ALTER TABLE rp DROP CONSTRAINT IF EXISTS rp_tag_check; ALTER TABLE rp ADD CONSTRAINT rp_tag_check CHECK (tag IN ('a','b','c'));",
    };
    let list = [...base, { id: "t003_dialect", sqlite: "SELECT 1;", postgres: "SELECT 1;" }, rebuild];
    await migrate(db, list);
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM rc")).n), 3, "children survive the parent rebuild");
    await db.run("INSERT INTO rp (id, tag) VALUES ('p3','c')");
    await assert.rejects(db.run("INSERT INTO rp (id, tag) VALUES ('p4','z')"), "the new CHECK holds");
    assert.equal(await fkOn(db), 1, "foreign keys back on after a committed flagged migration");
    await db.run("DELETE FROM rp WHERE id = 'p1'");
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM rc")).n), 1, "cascade still works after the rebuild");
    await assert.rejects(db.run("INSERT INTO rc (id, p) VALUES ('cx','nobody')"), "foreign keys enforced after the rebuild");

    // A flagged migration that throws part-way: rolled back, foreign keys restored.
    list = [...list, { id: "t005_throws", sqliteForeignKeysOff: true, sql: "CREATE TABLE half_done (x TEXT); INSERT INTO no_such_table VALUES (1);" }];
    await assert.rejects(migrate(db, list));
    assert.equal(await fkOn(db), 1, "foreign keys back on after a throwing flagged migration");
    assert.equal(await applied(db, "t005_throws"), false);
    assert.equal(await tableExists(db, "half_done"), false, "nothing of the failed migration remains");
    list = list.slice(0, -1);

    if (db.dialect === "sqlite") {
      // A flagged migration that would leave a dangling reference: foreign_key_check aborts and rolls back.
      const dangling = { id: "t006_dangling", sqliteForeignKeysOff: true, sql: "CREATE TABLE marker (x TEXT); INSERT INTO rc (id, p) VALUES ('orphan','missing');" };
      await assert.rejects(migrate(db, [...list, dangling]), (e) => e instanceof MigrationRefused && /foreign key violation/.test(e.message));
      assert.equal(await fkOn(db), 1);
      assert.equal(await applied(db, "t006_dangling"), false);
      assert.equal(await tableExists(db, "marker"), false);
      assert.equal(await db.get("SELECT id FROM rc WHERE id = 'orphan'"), undefined, "the dangling row was rolled back");

      // The flag applies only to the migration that carries it: an ordinary
      // migration next to it still runs with foreign keys enforced.
      const before = { id: "t007_unflagged_dangling", sql: "INSERT INTO rc (id, p) VALUES ('orphan2','missing');" };
      await assert.rejects(migrate(db, [...list, before, { id: "t008_flagged_ok", sqliteForeignKeysOff: true, sql: "CREATE TABLE fine (x TEXT);" }]));
      assert.equal(await applied(db, "t007_unflagged_dangling"), false);
      assert.equal(await applied(db, "t008_flagged_ok"), false, "nothing after the failed batch ran");
      assert.equal(await fkOn(db), 1);
      const after = { id: "t009_after_flagged", sql: "INSERT INTO rc (id, p) VALUES ('orphan3','missing');" };
      await assert.rejects(migrate(db, [...list, { id: "t008_flagged_ok", sqliteForeignKeysOff: true, sql: "CREATE TABLE fine (x TEXT);" }, after]));
      assert.equal(await applied(db, "t008_flagged_ok"), true, "the flagged migration committed on its own");
      assert.equal(await applied(db, "t009_after_flagged"), false, "the next ordinary migration enforced foreign keys");
      list = [...list, { id: "t008_flagged_ok", sqliteForeignKeysOff: true, sql: "CREATE TABLE fine (x TEXT);" }];

      // Control: the same rebuild without the flag cascades into the children, which is why the flag exists.
      const control = { id: "t013_control_unflagged_rebuild", sql: "CREATE TABLE qp (id TEXT PRIMARY KEY); CREATE TABLE qc (id TEXT PRIMARY KEY, p TEXT NOT NULL REFERENCES qp(id) ON DELETE CASCADE); INSERT INTO qp VALUES ('q1'); INSERT INTO qc VALUES ('k1','q1'); CREATE TABLE qp_new (id TEXT PRIMARY KEY); INSERT INTO qp_new SELECT id FROM qp; DROP TABLE qp; ALTER TABLE qp_new RENAME TO qp;" };
      list = [...list, control];
      await migrate(db, list);
      assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM qc")).n), 0, "without the flag the drop cascades");
    }

    // Any other dialect: a flagged or dialect-specific pending migration is refused before anything runs.
    const other = { ...db, dialect: "d1" };
    const plain = { id: "t010_plain", sql: "CREATE TABLE should_not_exist (x TEXT);" };
    await assert.rejects(migrate(other, [...list, plain, { id: "t011_flagged", sqliteForeignKeysOff: true, sql: "SELECT 1;" }]), (e) => e instanceof MigrationRefused && /not supported/.test(e.message));
    assert.equal(await tableExists(db, "should_not_exist"), false, "nothing was half-applied");
    await assert.rejects(migrate(other, [...list, { id: "t012_specific", sqlite: "SELECT 1;", postgres: "SELECT 1;" }]), MigrationRefused);
    assert.equal(await fkOn(db), 1);
  } finally {
    await db.close();
  }
};

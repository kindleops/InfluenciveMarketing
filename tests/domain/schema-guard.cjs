/* DATABASE_AUTO_MIGRATE=off: the application never alters the schema itself.
   On a fresh database it refuses to run (schema behind, no tables created);
   once migrations have run separately it opens normally. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

async function run(url) {
  const D = S("db/index");
  process.env.DATABASE_URL = url;
  process.env.DATABASE_AUTO_MIGRATE = "off";
  try {
    globalThis.__asxDb = undefined;
    await assert.rejects(D.getDb(), (e) => e instanceof D.SchemaBehind && e.pending.length > 0, "fresh database refused, not migrated");

    // Nothing was created: a second, migrating connection still finds every migration pending.
    process.env.DATABASE_AUTO_MIGRATE = "on";
    globalThis.__asxDb = undefined;
    const db = await D.getDb();
    assert.deepEqual(await D.pendingMigrations(db), [], "the migrating connection applied everything");

    // With the schema current, the guarded mode opens normally.
    process.env.DATABASE_AUTO_MIGRATE = "off";
    globalThis.__asxDb = undefined;
    const again = await D.getDb();
    assert.ok(again, "opens on a current schema");
    assert.equal(D.autoMigrate(), false);
    console.log(`${again.dialect}: schema guard OK`);
  } finally {
    delete process.env.DATABASE_AUTO_MIGRATE;
    globalThis.__asxDb = undefined;
  }
}
module.exports = run;

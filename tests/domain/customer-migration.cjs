/* Migration 0010_customer_identity: existing users, sessions, memberships and
 * reset tokens survive byte for byte, foreign keys still cascade, and the kind
 * CHECK admits 'customer' and nothing else new. Both databases. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

async function open(url) {
  if (url.startsWith("postgres")) return S("db/postgres").openPostgres(url);
  return S("db/sqlite").openSqlite(url.slice(5).replace(/\.sqlite$/, "-0010.sqlite"));
}

const T = "2026-12-01T10:00:00.000Z";
const USER_COLS = ["id", "email", "name", "kind", "staff_role", "password_hash", "status", "created_at", "last_login_at", "mfa_secret", "mfa_enabled_at", "mfa_recovery", "password_changed_at"];

async function snapshot(db) {
  const q = async (sql) => JSON.stringify(await db.all(sql));
  return {
    users: await q(`SELECT ${USER_COLS.join(", ")} FROM users ORDER BY id`),
    sessions: await q("SELECT * FROM sessions ORDER BY id"),
    memberships: await q("SELECT * FROM memberships ORDER BY user_id, company_id"),
    resets: await q("SELECT * FROM password_resets ORDER BY id"),
    companies: await q("SELECT id, name, status, is_test, created_at, updated_at FROM companies ORDER BY id"),
    notifications: await q("SELECT id, user_id, kind, title FROM notifications ORDER BY id"),
  };
}

async function indexes(db) {
  if (db.dialect === "sqlite") {
    const rows = await db.all("PRAGMA index_list(users)");
    const out = [];
    for (const r of rows) out.push(`${r.unique}:${r.origin}:${(await db.all(`PRAGMA index_info('${r.name}')`)).map((c) => c.name).join(",")}`);
    return out.sort();
  }
  return (await db.all("SELECT indexdef FROM pg_indexes WHERE tablename = 'users' ORDER BY indexname")).map((r) => r.indexdef);
}

module.exports = async function customerMigration(url) {
  const { migrate } = S("db/index");
  const { MIGRATIONS } = S("db/schema");
  const db = await open(url);
  try {
    const at = MIGRATIONS.findIndex((m) => m.id === "0010_customer_identity");
    assert.ok(at > 0, "0010 exists");
    assert.deepEqual(MIGRATIONS.slice(0, at).map((m) => m.id).at(-1), "0009_founder_decisions", "0010 follows 0009");
    await migrate(db, MIGRATIONS.slice(0, at));

    // Seed: staff with MFA fields, a client, sessions, memberships, reset tokens, a notification.
    const ins = (sql, p) => db.run(sql, p);
    await ins("INSERT INTO users (id, email, name, kind, staff_role, password_hash, status, created_at, last_login_at, mfa_secret, mfa_enabled_at, mfa_recovery, password_changed_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)", [
      "usr_staff", "staff@migration-test.invalid", "Staff Person", "staff", "founder", "scrypt$16384$8$1$c2FsdA$aGFzaA", "active", T, T, "v1.sealed-secret", T, "[\"h1\",\"h2\"]", T,
    ]);
    await ins("INSERT INTO users (id, email, name, kind, staff_role, password_hash, status, created_at) VALUES (?,?,?,?,?,?,?,?)", ["usr_client", "client@migration-test.invalid", "Client Person", "client", null, null, "invited", T]);
    await ins("INSERT INTO users (id, email, name, kind, staff_role, password_hash, status, created_at) VALUES (?,?,?,?,?,?,?,?)", ["usr_client2", "client2@migration-test.invalid", "Ünïcode Näme", "client", null, "scrypt$x", "disabled", T]);
    await assert.rejects(ins("INSERT INTO users (id, email, name, kind, status, created_at) VALUES ('usr_early','early@migration-test.invalid','Early','customer','active',?)", [T]), "before 0010 the CHECK refuses customer");
    await ins("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES ('co_one','Example Co (fictional)','client',1,?,?)", [T, T]);
    await ins("INSERT INTO memberships (user_id, company_id, role, title, created_at) VALUES ('usr_client','co_one','owner','Owner',?), ('usr_client2','co_one','viewer',NULL,?)", [T, T]);
    for (const [sid, uid] of [["ses_a", "usr_staff"], ["ses_b", "usr_client"], ["ses_c", "usr_client"], ["ses_d", "usr_client2"]])
      await ins("INSERT INTO sessions (id, user_id, created_at, expires_at, last_seen_at, ip_hash, user_agent, mfa_at) VALUES (?,?,?,?,?,?,?,?)", [sid, uid, T, "2027-01-01T00:00:00.000Z", T, "iphash", "Agent/1.0", uid === "usr_staff" ? T : null]);
    await ins("INSERT INTO password_resets (id, user_id, token_hash, created_at, expires_at, used_at, ip_hash) VALUES ('pwr_1','usr_client','hash-one',?,?,NULL,NULL), ('pwr_2','usr_staff','hash-two',?,?,?, 'ip')", [T, T, T, T, T]);
    await ins("INSERT INTO notifications (id, user_id, kind, title, created_at) VALUES ('ntf_1','usr_client','info','Hello',?)", [T]);

    const before = await snapshot(db);
    const idxBefore = await indexes(db);

    await migrate(db);

    // Every existing row survives unchanged; the new columns are empty.
    const after = await snapshot(db);
    for (const k of Object.keys(before)) assert.equal(after[k], before[k], `${k} unchanged by 0010`);
    for (const r of await db.all("SELECT email_verified_at, signup_source, signup_detail FROM users")) assert.deepEqual([r.email_verified_at, r.signup_source, r.signup_detail], [null, null, null]);
    assert.deepEqual(await indexes(db), idxBefore, "users keeps its indexes (primary key and unique email)");
    const cols = db.dialect === "sqlite" ? (await db.all("PRAGMA table_info(users)")).map((c) => c.name) : (await db.all("SELECT column_name AS name FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position")).map((c) => c.name);
    assert.deepEqual(cols, [...USER_COLS, "email_verified_at", "signup_source", "signup_detail"]);
    if (db.dialect === "sqlite") {
      assert.equal(Number((await db.get("PRAGMA foreign_keys")).foreign_keys), 1, "foreign keys back on");
      assert.deepEqual(await db.all("PRAGMA foreign_key_check"), []);
      assert.equal(await db.get("SELECT name FROM sqlite_master WHERE name = 'users_new'"), undefined);
    } else {
      const checks = await db.all("SELECT conname, pg_get_constraintdef(oid) AS def FROM pg_constraint WHERE conrelid = 'users'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) ~ '\\mkind\\M'");
      assert.equal(checks.length, 1, "exactly one CHECK on kind");
      assert.equal(checks[0].conname, "users_kind_check");
    }

    // The kind CHECK: staff, client and customer pass; anything else fails.
    for (const k of ["staff", "client", "customer"]) await ins("INSERT INTO users (id, email, name, kind, status, created_at) VALUES (?,?,?,?, 'active', ?)", [`usr_k_${k}`, `${k}@kind-test.invalid`, k, k, T]);
    for (const k of ["admin", "Customer", ""]) await assert.rejects(ins("INSERT INTO users (id, email, name, kind, status, created_at) VALUES (?,?,?,?, 'active', ?)", [`usr_bad_${k}`, `bad${k}@kind-test.invalid`, k, k, T]), `kind '${k}' refused`);
    await assert.rejects(ins("INSERT INTO users (id, email, name, kind, status, created_at) VALUES ('usr_dup','staff@migration-test.invalid','x','staff','active',?)", [T]), "unique email kept");

    // companies.origin: existing rows are 'crm'; only crm and self_serve are allowed.
    assert.equal((await db.get("SELECT origin FROM companies WHERE id = 'co_one'")).origin, "crm");
    await ins("INSERT INTO companies (id, name, origin, created_at, updated_at) VALUES ('co_self','Self',  'self_serve', ?, ?)", [T, T]);
    await assert.rejects(ins("INSERT INTO companies (id, name, origin, created_at, updated_at) VALUES ('co_bad','Bad','partner', ?, ?)", [T, T]));

    // email_tokens: hash unique, one live token per user and purpose, cascade with the user.
    const tok = (id, uid, purpose, hash, consumed = null) => ins("INSERT INTO email_tokens (id, user_id, purpose, token_hash, email, created_at, expires_at, consumed_at) VALUES (?,?,?,?,?,?,?,?)", [id, uid, purpose, hash, "x@kind-test.invalid", T, T, consumed]);
    await tok("et_1", "usr_k_customer", "verify_email", "h1");
    await assert.rejects(tok("et_2", "usr_k_customer", "verify_email", "h2"), "a second live token for the same purpose is refused");
    await tok("et_3", "usr_k_customer", "change_email", "h3");
    await tok("et_4", "usr_k_customer", "verify_email", "h4", T);
    await assert.rejects(tok("et_5", "usr_k_customer", "verify_email", "h1", T), "hash unique");
    await assert.rejects(tok("et_6", "usr_k_customer", "reset", "h6"), "purpose CHECK");

    // Foreign keys still cascade from the rebuilt users table.
    await db.run("DELETE FROM users WHERE id = 'usr_client'");
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM sessions WHERE user_id = 'usr_client'")).n), 0);
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM memberships WHERE user_id = 'usr_client'")).n), 0);
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM password_resets WHERE user_id = 'usr_client'")).n), 0);
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM notifications WHERE user_id = 'usr_client'")).n), 0);
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM sessions")).n), 2, "other users' sessions untouched");
    await db.run("DELETE FROM users WHERE id = 'usr_k_customer'");
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM email_tokens")).n), 0, "email tokens cascade");
    await assert.rejects(ins("INSERT INTO sessions (id, user_id, created_at, expires_at, last_seen_at) VALUES ('ses_x','usr_nobody',?,?,?)", [T, T, T]), "references to users enforced");
    // Running again is a no-op.
    await migrate(db);
    assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM schema_migrations WHERE id = '0010_customer_identity'")).n), 1);
  } finally {
    await db.close();
  }
};

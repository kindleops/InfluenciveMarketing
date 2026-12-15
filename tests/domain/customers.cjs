/* Customer identity (src/server/customers.ts): self-signup creates only a
 * customer with its self-serve organisation, answers never reveal whether an
 * email exists, tokens are hashed, single use, expiring and one per purpose,
 * every step is rate limited. Both databases. */
const assert = require("assert/strict");
const { readFileSync, readdirSync } = require("fs");
const { join, resolve } = require("path");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function customersTest(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const devSeed = process.env.ALLOW_DEV_SEED;
  delete process.env.ALLOW_DEV_SEED;
  const { getDb } = S("db/index");
  const db = await getDb();
  const c = S("customers");
  const users = S("auth/users");
  const { sha256 } = S("auth/password");
  const count = async (sql, p = []) => Number((await db.get(sql, p)).n);
  const lastMail = (to) => db.get("SELECT subject, body, status, purpose, company_id FROM communications WHERE to_address = ? ORDER BY created_at DESC, id DESC", [to]);
  const PW = "correct horse battery";

  // Input hygiene.
  assert.equal(c.normaliseEmail("  Buyer@Example.INVALID "), "buyer@example.invalid");
  for (const bad of ["", "no-at-sign", "a@b", "two@@x.invalid", "x y@z.invalid", "a@b.c", `${"x".repeat(65)}@z.invalid`, "line\nbreak@z.invalid", 42]) assert.equal(c.normaliseEmail(bad), null, `refuses ${JSON.stringify(bad)}`);
  assert.equal(c.cleanName("  Ada   Lovelace "), "Ada Lovelace");
  for (const bad of ["", "   ", "x".repeat(121), "<script>", "tab\u0007bell"]) assert.equal(c.cleanName(bad), null);
  assert.equal(c.cleanSignupSource("labs"), "labs");
  assert.equal(c.cleanSignupSource("Labs!"), "direct");
  assert.deepEqual(c.cleanSignupDetail({ path: "/labs/ui/caustic-field", referrer: "https://news.example.invalid/some/path?q=1", utm_source: "newsletter", utm_campaign: "x".repeat(101), evil: "<b>", resource: "ui/caustic-field" }), {
    path: "/labs/ui/caustic-field",
    referrer: "news.example.invalid",
    resource: "ui/caustic-field",
    utm_source: "newsletter",
  });
  assert.equal(c.cleanSignupDetail({ path: "//evil.invalid/x" }), null, "protocol-relative path dropped");
  assert.equal(c.cleanSignupDetail({ path: "javascript:alert(1)" }), null);
  assert.equal(c.cleanSignupDetail("{not json"), null);
  assert.equal(c.cleanSignupDetail("x".repeat(2001)), null);
  assert.equal(c.cleanSignupDetail([1, 2]), null);

  // Validation errors are specific (they reveal nothing about existing accounts).
  assert.match((await c.signUp(db, { email: "bad", name: "A", password: PW, ip: "198.51.100.1" })).error, /valid email/);
  assert.match((await c.signUp(db, { email: "ok@customers-test.invalid", name: "", password: PW, ip: "198.51.100.1" })).error, /name/);
  assert.match((await c.signUp(db, { email: "ok@customers-test.invalid", name: "A", password: "short", ip: "198.51.100.1" })).error, /12 characters/, "password rules reused from auth/password");

  // A new signup: only a customer, its self-serve organisation and an owner membership.
  const staffId = await users.createUser(db, { email: "staff@customers-test.invalid", name: "Staff", kind: "staff", staffRole: "operator", password: PW });
  const kinds = async () => db.all("SELECT kind, COUNT(*) AS n FROM users GROUP BY kind ORDER BY kind");
  const crmBefore = [await count("SELECT COUNT(*) AS n FROM contacts"), await count("SELECT COUNT(*) AS n FROM opportunities"), await count("SELECT COUNT(*) AS n FROM inquiries")];
  const created = await c.signUp(db, { email: "Ada@Customers-Test.invalid", name: "Ada Example", password: PW, ip: "198.51.100.2", source: "labs", detail: JSON.stringify({ path: "/labs", utm_medium: "email" }) });
  assert.equal(created.ok, true);
  assert.equal(created.internal, "created");
  const ada = await db.get("SELECT * FROM users WHERE email = 'ada@customers-test.invalid'");
  assert.equal(ada.kind, "customer");
  assert.equal(ada.staff_role, null);
  assert.equal(ada.status, "active");
  assert.equal(ada.email_verified_at, null);
  assert.equal(ada.signup_source, "labs");
  assert.deepEqual(JSON.parse(ada.signup_detail), { path: "/labs", utm_medium: "email" });
  assert.ok(ada.password_hash.startsWith("scrypt$") && !ada.password_hash.includes(PW));
  const orgs = await db.all("SELECT c.id, c.origin, c.status, c.is_test, m.role FROM memberships m JOIN companies c ON c.id = m.company_id WHERE m.user_id = ?", [ada.id]);
  assert.equal(orgs.length, 1);
  assert.deepEqual([orgs[0].origin, orgs[0].status, Number(orgs[0].is_test), orgs[0].role], ["self_serve", "prospect", 1, "owner"]);
  assert.deepEqual(
    (await kinds()).map((r) => [r.kind, Number(r.n)]),
    [
      ["customer", 1],
      ["staff", 1],
    ],
  );
  assert.deepEqual([await count("SELECT COUNT(*) AS n FROM contacts"), await count("SELECT COUNT(*) AS n FROM opportunities"), await count("SELECT COUNT(*) AS n FROM inquiries")], crmBefore, "a registration is not a lead");
  const verifyMail = await lastMail("ada@customers-test.invalid");
  assert.match(verifyMail.subject, /Confirm your email/);
  assert.notEqual(verifyMail.status, "sent", "no provider in tests: recorded, never sent");
  assert.equal(verifyMail.purpose, "transactional");
  assert.match(verifyMail.body, /\/account\/verify\/\[withheld\]/, "the link token is withheld from the recorded copy");
  const tok = await db.get("SELECT * FROM email_tokens WHERE user_id = ?", [ada.id]);
  assert.equal(tok.purpose, "verify_email");
  assert.equal(tok.consumed_at, null);
  assert.ok(Date.parse(tok.expires_at) - Date.now() > 23 * 3600e3 && Date.parse(tok.expires_at) - Date.now() <= 24 * 3600e3);
  assert.ok(await db.get("SELECT 1 AS x FROM activities WHERE kind = 'customer.signed_up' AND entity_id = ?", [ada.id]));

  // The same address again: the same answer, no new account, an "already have an account" email, no token.
  const again = await c.signUp(db, { email: "ada@customers-test.invalid", name: "Someone Else", password: "another long password", ip: "198.51.100.3" });
  assert.deepEqual({ ok: again.ok, message: again.message }, { ok: created.ok, message: created.message }, "identical answer");
  assert.equal(again.internal, "exists");
  assert.equal(await count("SELECT COUNT(*) AS n FROM users WHERE email = 'ada@customers-test.invalid'"), 1);
  assert.equal((await db.get("SELECT name FROM users WHERE id = ?", [ada.id])).name, "Ada Example", "nothing about the existing account changes");
  assert.match((await lastMail("ada@customers-test.invalid")).subject, /already have/);
  assert.equal(await count("SELECT COUNT(*) AS n FROM email_tokens WHERE user_id = ?", [ada.id]), 1);
  // A staff address: same answer; the staff account is untouched and never becomes a customer.
  const staffHash = (await db.get("SELECT password_hash FROM users WHERE id = ?", [staffId])).password_hash;
  const onStaff = await c.signUp(db, { email: "staff@customers-test.invalid", name: "Intruder", password: "another long password", ip: "198.51.100.4" });
  assert.deepEqual({ ok: onStaff.ok, message: onStaff.message }, { ok: created.ok, message: created.message });
  const staffAfter = await db.get("SELECT kind, staff_role, password_hash, name FROM users WHERE id = ?", [staffId]);
  assert.deepEqual([staffAfter.kind, staffAfter.staff_role, staffAfter.password_hash, staffAfter.name], ["staff", "operator", staffHash, "Staff"]);

  // Per-email limit: over it, the same answer and nothing sent. Per-address limit: refused.
  for (let i = 0; i < 2; i++) await c.signUp(db, { email: "limit@customers-test.invalid", name: "Limit", password: PW, ip: `198.51.100.${10 + i}` });
  const mailsBefore = await count("SELECT COUNT(*) AS n FROM communications WHERE to_address = 'limit@customers-test.invalid'");
  await c.signUp(db, { email: "limit@customers-test.invalid", name: "Limit", password: PW, ip: "198.51.100.12" });
  const limited = await c.signUp(db, { email: "limit@customers-test.invalid", name: "Limit", password: PW, ip: "198.51.100.13" });
  assert.deepEqual({ ok: limited.ok, message: limited.message }, { ok: created.ok, message: created.message });
  assert.equal(limited.internal, "limited");
  assert.equal(await count("SELECT COUNT(*) AS n FROM communications WHERE to_address = 'limit@customers-test.invalid'"), mailsBefore + 1, "the limited attempt sends nothing");
  for (let i = 0; i < 10; i++) await c.signUp(db, { email: `ip${i}@customers-test.invalid`, name: "Ip", password: PW, ip: "192.0.2.77" });
  const ipLimited = await c.signUp(db, { email: "ip-over@customers-test.invalid", name: "Ip", password: PW, ip: "192.0.2.77" });
  assert.equal(ipLimited.ok, false);
  assert.match(ipLimited.error, /Too many/);
  assert.equal(await users.findUserByEmail(db, "ip-over@customers-test.invalid"), undefined);

  // Tokens: only the hash is stored; single use; expiry; one live per purpose; issuing rate limited.
  const raw1 = await c.issueEmailToken(db, ada.id, "verify_email", "ada@customers-test.invalid");
  assert.ok(raw1 && raw1.length >= 40);
  for (const table of ["email_tokens", "communications", "activities", "users"]) {
    const rows = JSON.stringify(await db.all(`SELECT * FROM ${table}`));
    assert.ok(!rows.includes(raw1), `the raw token appears nowhere in ${table}`);
  }
  assert.ok(await db.get("SELECT 1 AS x FROM email_tokens WHERE token_hash = ?", [sha256(raw1)]));
  assert.equal(await count("SELECT COUNT(*) AS n FROM email_tokens WHERE user_id = ? AND purpose = 'verify_email' AND consumed_at IS NULL", [ada.id]), 1, "the earlier token was invalidated");
  const raw2 = await c.issueEmailToken(db, ada.id, "verify_email", "ada@customers-test.invalid");
  assert.equal((await c.confirmEmailToken(db, raw1)).ok, false, "a superseded token no longer works");
  assert.deepEqual(await c.peekEmailToken(db, raw2), { purpose: "verify_email", email: "ada@customers-test.invalid", userId: ada.id });
  await db.run("UPDATE email_tokens SET expires_at = ? WHERE token_hash = ?", [new Date(Date.now() - 1000).toISOString(), sha256(raw2)]);
  assert.equal(await c.peekEmailToken(db, raw2), null);
  assert.equal((await c.confirmEmailToken(db, raw2)).ok, false, "an expired token no longer works");
  for (const junk of ["", "short", "x".repeat(101), "../../etc", null, 5]) assert.equal((await c.confirmEmailToken(db, junk)).ok, false);
  const raw3 = await c.issueEmailToken(db, ada.id, "verify_email", "ada@customers-test.invalid");
  const done = await c.confirmEmailToken(db, raw3);
  assert.deepEqual(done, { ok: true, purpose: "verify_email", email: "ada@customers-test.invalid" });
  assert.equal((await c.confirmEmailToken(db, raw3)).ok, false, "single use");
  assert.ok((await db.get("SELECT email_verified_at FROM users WHERE id = ?", [ada.id])).email_verified_at);
  // Issuing is limited (five per user, purpose and hour; this user has had four).
  assert.ok(await c.issueEmailToken(db, ada.id, "verify_email", "ada@customers-test.invalid"));
  assert.equal(await c.issueEmailToken(db, ada.id, "verify_email", "ada@customers-test.invalid"), null, "the sixth in an hour is refused");
  // Tokens never verify a staff or client account.
  const staffRaw = await c.issueEmailToken(db, staffId, "verify_email", "staff@customers-test.invalid");
  assert.equal((await c.confirmEmailToken(db, staffRaw)).ok, false);

  // Sign-in: customers only, same failure for everything else.
  assert.ok(await c.authenticateCustomer(db, "ADA@customers-test.invalid", PW));
  assert.equal(await c.authenticateCustomer(db, "ada@customers-test.invalid", "wrong password here"), null);
  assert.equal(await c.authenticateCustomer(db, "staff@customers-test.invalid", PW), null, "a staff password never opens a customer session");
  assert.equal(await c.authenticateCustomer(db, "nobody@customers-test.invalid", PW), null);

  // Actor and verification flag; resend.
  const s = await users.createSession(db, ada.id);
  let actor = await users.actorFromSession(db, s);
  assert.deepEqual([actor.kind, actor.verified, actor.companyId], ["customer", true, orgs[0].id]);
  assert.match((await c.resendVerification(db, actor)).message, /already confirmed/);
  await c.signUp(db, { email: "bo@customers-test.invalid", name: "Bo", password: PW, ip: "198.51.100.30" });
  const bo = await users.findUserByEmail(db, "bo@customers-test.invalid");
  const boActor = await users.actorFromSession(db, await users.createSession(db, bo.id));
  assert.equal(boActor.verified, false, "unverified customers may sign in, flagged");
  assert.throws(() => c.assertVerified(boActor), /Confirm your email/);
  for (let i = 0; i < 3; i++) assert.equal((await c.resendVerification(db, boActor)).internal, "sent");
  const over = await c.resendVerification(db, boActor);
  assert.deepEqual([over.message, over.internal], [c.RESEND_MESSAGE, "limited"], "the same answer when limited");

  // Profile: name only.
  await assert.rejects(c.updateProfile(db, actor, { name: "" }), /name/);
  await c.updateProfile(db, actor, { name: "Ada Renamed" });
  assert.equal((await db.get("SELECT name FROM users WHERE id = ?", [ada.id])).name, "Ada Renamed");
  assert.equal((await db.get("SELECT name FROM companies WHERE id = ?", [actor.companyId])).name, "Ada Renamed");
  await assert.rejects(c.updateProfile(db, { kind: "staff", id: staffId, name: "Staff", email: "staff@customers-test.invalid", role: "operator" }, { name: "X" }), /customer accounts/);

  // Email change: password required, uniform answer, confirmation through a change_email token.
  actor = await users.actorFromSession(db, s);
  await assert.rejects(c.requestEmailChange(db, actor, { email: "new@customers-test.invalid", password: "wrong password here" }), /password/);
  const taken = await c.requestEmailChange(db, actor, { email: "bo@customers-test.invalid", password: PW });
  const free = await c.requestEmailChange(db, actor, { email: "ada.new@customers-test.invalid", password: PW });
  assert.equal(taken.message, free.message, "same answer for a taken and a free address");
  assert.equal(await count("SELECT COUNT(*) AS n FROM email_tokens WHERE user_id = ? AND purpose = 'change_email'", [ada.id]), 1, "a taken address gets no token");
  assert.match((await lastMail("ada@customers-test.invalid")).subject, /email change was requested/);
  const changeRaw = await c.issueEmailToken(db, ada.id, "change_email", "ada.new@customers-test.invalid");
  await db.run("DELETE FROM rate_limits WHERE key = ?", [`email-token:verify_email:${ada.id}`]);
  const oldVerify = await c.issueEmailToken(db, ada.id, "verify_email", "ada@customers-test.invalid");
  assert.ok(oldVerify);
  const otherSession = await users.createSession(db, ada.id);
  assert.equal((await c.confirmEmailToken(db, changeRaw)).error, c.SIGN_IN_TO_CHANGE, "signed out, an email change does not complete");
  assert.equal((await c.confirmEmailToken(db, changeRaw, { actor: boActor })).error, c.SIGN_IN_TO_CHANGE, "nor in another account's session");
  const changed = await c.confirmEmailToken(db, changeRaw, { actor, raw: s });
  assert.deepEqual(changed, { ok: true, purpose: "change_email", email: "ada.new@customers-test.invalid" });
  const moved = await db.get("SELECT email, email_verified_at, kind FROM users WHERE id = ?", [ada.id]);
  assert.deepEqual([moved.email, Boolean(moved.email_verified_at), moved.kind], ["ada.new@customers-test.invalid", true, "customer"]);
  assert.equal((await c.confirmEmailToken(db, oldVerify)).ok, false, "a verification link for the old address dies");
  assert.match((await lastMail("ada@customers-test.invalid")).subject, /was changed/);
  assert.ok(await users.actorFromSession(db, s), "the session that confirmed stays");
  assert.equal(await users.actorFromSession(db, otherSession), null, "other sessions end when the address changes");

  // In a development deployment the recorded copy keeps the link (nothing is sent there).
  process.env.ALLOW_DEV_SEED = "1";
  await c.signUp(db, { email: "dev@customers-test.invalid", name: "Dev", password: PW, ip: "198.51.100.40" });
  const devMail = await lastMail("dev@customers-test.invalid");
  const link = devMail.body.match(/\/account\/verify\/([A-Za-z0-9_-]{40,})/);
  assert.ok(link, "dev copy keeps the link");
  assert.equal((await c.confirmEmailToken(db, link[1])).ok, true);
  delete process.env.ALLOW_DEV_SEED;
  if (devSeed !== undefined) process.env.ALLOW_DEV_SEED = devSeed;

  // No code path but customers.ts creates a customer, none creates staff or
  // client from a self-serve path, and nothing changes a user's kind.
  const root = resolve(__dirname, "..", "..");
  const files = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const f = join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (/\.(ts|tsx)$/.test(e.name)) files.push(f);
    }
  };
  walk(join(root, "src"));
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    const rel = f.slice(root.length + 1);
    assert.ok(!/SET\s+kind\s*=/i.test(src) && !/kind\s*=\s*'(staff|client|customer)'\s*,?\s*(WHERE|$)/i.test(src.replace(/WHERE kind = '\w+'/gi, "")), `${rel}: nothing updates a user's kind`);
    if (rel !== "src/server/customers.ts") assert.ok(!/'customer',\s*NULL/.test(src) && !/kind:\s*"customer"[^;]*createUser/.test(src), `${rel}: only customers.ts creates customers`);
  }
  const cs = readFileSync(join(root, "src/server/customers.ts"), "utf8");
  assert.ok(!/'staff'|'client'|"staff"|createUser\(/.test(cs.replace(/u\.kind === "client"/g, "")), "customers.ts never creates staff or client accounts");
  assert.match(readFileSync(join(root, "src/server/auth/users.ts"), "utf8"), /input: \{ email: string; name: string; kind: "staff" \| "client";/, "createUser cannot create a customer");
};

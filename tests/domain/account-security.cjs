/* Password recovery, MFA and session invalidation (src/server/auth). */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function accountSecurity(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const mfa = S("auth/mfa");
  const recovery = S("auth/recovery");
  const { sha256 } = S("auth/password");

  const founderId = await users.createUser(db, { email: "founder@sec-test.invalid", name: "Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const s1 = await users.createSession(db, founderId);
  const s2 = await users.createSession(db, founderId);
  assert.ok(await users.actorFromSession(db, s1));

  // Enforcement policy: privileged roles only, on in production unless switched off.
  const env = { ...process.env };
  process.env.MFA_ENFORCEMENT = "required";
  assert.equal(mfa.mfaRequiredFor("founder"), true);
  assert.equal(mfa.mfaRequiredFor("executive"), true);
  assert.equal(mfa.mfaRequiredFor("sales"), false);
  process.env.MFA_ENFORCEMENT = "off";
  assert.equal(mfa.mfaRequiredFor("founder"), false);
  process.env.MFA_ENFORCEMENT = env.MFA_ENFORCEMENT ?? "";
  if (!env.MFA_ENFORCEMENT) delete process.env.MFA_ENFORCEMENT;

  // TOTP matches the RFC 6238 SHA-1 test vector (secret "12345678901234567890", T=59 → 94287082 → 287082).
  assert.equal(mfa.totp(mfa.base32(Buffer.from("12345678901234567890")), 1), "287082");

  // Enrolment: secret sealed at rest, confirm with a code, recovery codes hashed.
  const { secret } = await mfa.beginEnrolment(db, founderId, "founder@sec-test.invalid", "Test");
  const row = await db.get("SELECT mfa_secret FROM users WHERE id = ?", [founderId]);
  assert.ok(row.mfa_secret.startsWith("v1.") && !row.mfa_secret.includes(secret), "secret is encrypted at rest");
  await assert.rejects(mfa.confirmEnrolment(db, founderId, "000000"), /didn't match/);
  const step = Math.floor(Date.now() / 30000);
  const codes = await mfa.confirmEnrolment(db, founderId, mfa.totp(secret, step));
  assert.equal(codes.length, 8);
  const stored = await db.get("SELECT mfa_recovery FROM users WHERE id = ?", [founderId]);
  assert.ok(!stored.mfa_recovery.includes(codes[0]), "recovery codes stored hashed");

  // Existing sessions now grant nothing until the second factor passes.
  assert.equal(await users.actorFromSession(db, s1), null);
  assert.ok(await users.pendingMfaUser(db, s1));
  // The enrolment code (same step) cannot be replayed; the next step's code works once.
  assert.equal((await mfa.verifySecondFactor(db, founderId, mfa.totp(secret, step))).ok, false, "replayed code refused");
  const next = mfa.totp(secret, step + 1);
  assert.equal((await mfa.verifySecondFactor(db, founderId, next)).ok, true);
  assert.equal((await mfa.verifySecondFactor(db, founderId, next)).ok, false, "a code works once");
  await users.markSessionMfa(db, s1);
  const actor = await users.actorFromSession(db, s1);
  assert.equal(actor.kind, "staff");
  assert.equal(actor.mfa, true);
  // Recovery code: single use.
  assert.equal((await mfa.verifySecondFactor(db, founderId, codes[0])).ok, true);
  assert.equal((await mfa.verifySecondFactor(db, founderId, codes[0])).ok, false);

  // Recovery: same answer for unknown accounts; token single use; reset ends sessions; MFA stays on.
  const unknown = await recovery.requestPasswordReset(db, "nobody@sec-test.invalid");
  assert.equal(unknown.sent, false);
  const before = Number((await db.get("SELECT COUNT(*) AS n FROM password_resets")).n);
  await recovery.requestPasswordReset(db, "founder@sec-test.invalid");
  assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM password_resets")).n), before + 1);
  const comm = await db.get("SELECT status, is_test FROM communications ORDER BY created_at DESC");
  assert.notEqual(comm.status, "sent", "no provider in tests: never recorded as sent");
  const founderActor = { kind: "staff", id: founderId, name: "Founder", email: "founder@sec-test.invalid", role: "founder" };
  const link = await recovery.issueResetLink(db, founderActor, founderId);
  const raw = link.split("/").pop();
  assert.ok(!(await db.get("SELECT 1 AS x FROM password_resets WHERE token_hash = ?", [raw])), "raw token never stored");
  assert.ok(await db.get("SELECT 1 AS x FROM password_resets WHERE token_hash = ?", [sha256(raw)]));
  await assert.rejects(recovery.resetPassword(db, raw, "short"), /12 characters/);
  await recovery.resetPassword(db, raw, "a brand new passphrase");
  await assert.rejects(recovery.resetPassword(db, raw, "another new passphrase"), /expired or was already used/);
  assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?", [founderId])).n), 0, "every session ended");
  assert.equal(await users.actorFromSession(db, s2), null);
  assert.equal((await db.get("SELECT COUNT(*) AS n FROM password_resets WHERE user_id = ? AND used_at IS NULL", [founderId])).n * 1, 0, "outstanding tokens invalidated");
  assert.equal((await mfa.mfaStatus(db, founderId)).enabled, true, "reset never removes MFA");
  assert.ok(await users.authenticate(db, "founder@sec-test.invalid", "a brand new passphrase"));

  // Expired tokens refused.
  const t2 = (await recovery.issueResetLink(db, founderActor, founderId)).split("/").pop();
  await db.run("UPDATE password_resets SET expires_at = ? WHERE token_hash = ?", [new Date(Date.now() - 1000).toISOString(), sha256(t2)]);
  await assert.rejects(recovery.resetPassword(db, t2, "yet another passphrase"), /expired/);

  // Only users.manage can issue links.
  await assert.rejects(recovery.issueResetLink(db, { ...founderActor, role: "sales" }, founderId), /permission/i);
  await db.close();
};

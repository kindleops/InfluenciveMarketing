/* Consent and suppression (src/server/consent.ts, migration 0011): double
 * opt-in, signed links, withdrawal signed out and by RFC 8058 one-click,
 * suppression from the verified Resend webhook, and a marketing send that
 * refuses when any lock is missing. Sending stays off. Both databases. */
const assert = require("assert/strict");
const crypto = require("crypto");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);
const ENV = ["RESEND_API_KEY", "OUTBOUND_FROM_EMAIL", "OUTBOUND_EMAIL", "RESEND_WEBHOOK_SECRET", "MARKETING_EMAIL", "DEPLOY_ENV", "ALLOW_DEV_SEED"];

module.exports = async function consentTest(url) {
  const saved = Object.fromEntries(ENV.map((k) => [k, process.env[k]]));
  for (const k of ENV) delete process.env[k];
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const comms = S("comms");
  const realFetch = comms.emailTransport.fetch;
  try {
    await run(url, comms);
  } finally {
    comms.emailTransport.fetch = realFetch;
    for (const k of ENV) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
};

async function run(url, comms) {
  const { getDb, now } = S("db/index");
  const db = await getDb();
  const C = S("consent");
  const users = S("auth/users");
  const customers = S("customers");
  const policy = S("policy");
  const D = S("commercial/decisions");
  const wh = S("webhooks");
  const count = async (sql, p = []) => Number((await db.get(sql, p)).n);
  const mail = (to) => db.get("SELECT subject, body, status, purpose FROM communications WHERE to_address = ? ORDER BY created_at DESC, id DESC", [to]);

  /* ---- Request: double opt-in, evidence as hashes, uniform answers ---- */
  assert.equal((await C.requestConsent(db, { email: "nope", scope: "labs", method: "form", source: "test" })).ok, false);
  assert.equal((await C.requestConsent(db, { email: "a@consent-test.invalid", scope: "everything", method: "form", source: "test" })).ok, false);
  const r1 = await C.requestConsent(db, { email: "Reader@Consent-Test.invalid", scope: "labs", method: "form", source: "page:/labs", ip: "203.0.113.9", userAgent: "Agent/1" });
  assert.deepEqual([r1.ok, r1.internal], [true, "pending"]);
  const row1 = await C.currentConsent(db, "reader@consent-test.invalid", "labs");
  assert.equal(row1.status, "pending");
  assert.equal(row1.purpose, "marketing");
  assert.equal(row1.wording_version, C.WORDING_VERSION);
  assert.equal(row1.wording_hash, C.wordingHash("labs"));
  assert.equal(row1.method, "form");
  assert.equal(row1.source, "page:/labs");
  assert.ok(!row1.evidence.includes("203.0.113.9") && !row1.evidence.includes("Agent/1"), "evidence holds hashes only");
  assert.equal(C.consentEvidence(row1).ipHash, S("auth/evidence").evidenceHash("203.0.113.9"), "a keyed hash (HMAC), not plain SHA-256");
  assert.notEqual(C.consentEvidence(row1).ipHash, S("auth/password").sha256("203.0.113.9"));
  const m1 = await mail("reader@consent-test.invalid");
  assert.equal(m1.purpose, "transactional", "the confirmation is a reply to a request, not marketing");
  assert.notEqual(m1.status, "sent");
  assert.match(m1.body, /email\/confirm\/\[withheld\]/);
  assert.ok(m1.body.includes(C.consentWording("labs")), "the email repeats the exact wording");

  /* ---- Signed links ---- */
  const tokenC = C.linkToken("c", row1.id, 60_000);
  assert.equal(C.readLinkToken(tokenC, "c"), row1.id);
  assert.equal(C.readLinkToken(tokenC, "u"), null, "a confirm link is not an unsubscribe link");
  assert.equal(C.readLinkToken(tokenC.slice(0, -2) + (tokenC.endsWith("AA") ? "BB" : "AA"), "c"), null, "tampered signature refused");
  assert.equal(C.readLinkToken(tokenC.replace(row1.id, "cns_AAAAAAAAAAAAAAAA"), "c"), null, "another id refused");
  assert.equal(C.readLinkToken(C.linkToken("c", row1.id, -1000), "c"), null, "expired");
  for (const junk of [null, 5, "", "c.x.0.y", "x".repeat(300)]) assert.equal(C.readLinkToken(junk, "c"), null);

  // A newer request supersedes the pending one: only the latest link works.
  const r2 = await C.requestConsent(db, { email: "reader@consent-test.invalid", scope: "labs", method: "form", source: "page:/labs" });
  assert.equal(r2.message, r1.message);
  const row2 = await C.currentConsent(db, "reader@consent-test.invalid", "labs");
  assert.notEqual(row2.id, row1.id);
  assert.equal((await C.confirmConsent(db, tokenC)).ok, false, "the superseded request can't be confirmed");
  assert.equal((await C.confirmConsent(db, C.linkToken("c", row2.id, -1000))).ok, false, "an expired link can't confirm");
  const ok = await C.confirmConsent(db, C.linkToken("c", row2.id, 60_000));
  assert.deepEqual(ok, { ok: true, scope: "labs" });
  assert.equal((await C.confirmConsent(db, C.linkToken("c", row2.id, 60_000))).ok, false, "single use");
  const granted = await C.currentConsent(db, "reader@consent-test.invalid", "labs");
  assert.equal(granted.status, "granted");
  assert.ok(granted.confirmed_at);
  assert.equal((await C.requestConsent(db, { email: "reader@consent-test.invalid", scope: "labs", method: "form", source: "x" })).internal, "already");

  // In a development deployment the recorded email keeps the link.
  process.env.ALLOW_DEV_SEED = "1";
  await C.requestConsent(db, { email: "dev@consent-test.invalid", scope: "studio", method: "form", source: "test" });
  const devLink = (await mail("dev@consent-test.invalid")).body.match(/\/account\/email\/confirm\/(c\.[^\s]+)/)[1];
  assert.equal((await C.confirmConsent(db, devLink)).ok, true);
  delete process.env.ALLOW_DEV_SEED;

  /* ---- The send gate: every lock ---- */
  const founderId = await users.createUser(db, { email: "founder@consent-test.invalid", name: "Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const founder = { kind: "staff", id: founderId, name: "Founder", email: "founder@consent-test.invalid", role: "founder" };
  const sales = { kind: "staff", id: founderId, name: "Sales", email: "x", role: "sales" };
  const gate = (who = founder, email = "reader@consent-test.invalid", scope = "labs") => C.canSendMarketing(db, email, scope, who);
  let g = await gate();
  assert.equal(g.allowed, false, "off by default");
  assert.equal(g.reasons.length, 3, `switch, policy and founder decision all missing: ${g.reasons.join(" | ")}`);
  await assert.rejects(policy.setPolicy(db, "communication.marketing", "auto", ["founder"], founderId), /never automatic/);
  const ALL = async () => {
    process.env.MARKETING_EMAIL = "on";
    await policy.setPolicy(db, "communication.marketing", "approval", ["founder"], founderId);
    await D.recordDecision(db, founder, C.MARKETING_DECISION, "approved", "Test only.");
  };
  await ALL();
  g = await gate();
  assert.deepEqual([g.allowed, g.reasons], [true, []], "all locks present");
  assert.equal(g.consentId, granted.id);

  const locks = {
    "the switch": async () => delete process.env.MARKETING_EMAIL,
    "the switch in a production deployment": async () => (process.env.DEPLOY_ENV = "production"),
    "the policy (deny)": () => policy.setPolicy(db, "communication.marketing", "deny", ["founder"], founderId),
    "the policy (draft only)": () => policy.setPolicy(db, "communication.marketing", "draft_only", ["founder"], founderId),
    "the founder decision": () => D.recordDecision(db, founder, C.MARKETING_DECISION, "deferred", "Test only."),
    "a person with authority": async () => "sales",
    "the system acting alone": async () => "system",
  };
  for (const [name, remove] of Object.entries(locks)) {
    await ALL();
    delete process.env.DEPLOY_ENV;
    const who = await remove();
    const actor = who === "sales" ? sales : who === "system" ? users.SYSTEM : founder;
    const r = await gate(actor);
    assert.equal(r.allowed, false, `refused without ${name}`);
    assert.equal(r.reasons.length, 1, `${name}: exactly that reason (${r.reasons.join(" | ")})`);
    delete process.env.DEPLOY_ENV;
  }
  await ALL();
  assert.equal((await gate(founder, "reader@consent-test.invalid", "studio")).allowed, false, "consent is per scope");
  assert.equal((await gate(founder, "pending@consent-test.invalid")).allowed, false, "no consent");
  await C.requestConsent(db, { email: "pending@consent-test.invalid", scope: "labs", method: "form", source: "x" });
  assert.match((await gate(founder, "pending@consent-test.invalid")).reasons.join(), /No confirmed consent/, "pending is not consent");

  /* ---- A marketing send through comms: refused unless every lock holds; headers when it does ---- */
  const sent = [];
  comms.emailTransport.fetch = async (u, init) => {
    sent.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ id: `re_consent_${sent.length}` }), { status: 200 });
  };
  process.env.RESEND_API_KEY = "re_fake_consent";
  process.env.OUTBOUND_FROM_EMAIL = "Labs <labs@example.invalid>";
  process.env.OUTBOUND_EMAIL = "on";
  const send = (actor = founder, extra = {}) => comms.sendEmail(db, actor, { purpose: "marketing", to: "reader@consent-test.invalid", subject: "New in Labs (fictional)", body: "Example body.", marketing: { scope: "labs" }, ...extra });
  for (const [name, remove] of Object.entries(locks)) {
    await ALL();
    const who = await remove();
    const r = await send(who === "sales" ? sales : who === "system" ? users.SYSTEM : founder);
    assert.equal(r.status, "blocked", `send refused without ${name}`);
    delete process.env.DEPLOY_ENV;
  }
  await ALL();
  assert.equal((await send(founder, { marketing: undefined })).status, "blocked", "no scope, no send");
  assert.equal(sent.length, 0, "the provider was never called while a lock was missing");
  const go = await send();
  assert.equal(go.status, "sent", go.reason);
  assert.equal(sent.length, 1);
  const req = sent[0];
  assert.match(req.headers["List-Unsubscribe"], /^<https?:\/\/[^>]+\/api\/commerce\/unsubscribe\/u\.cns_[^>]+>$/);
  assert.equal(req.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  assert.match(req.text, /Unsubscribe from these emails: https?:\/\/\S+\/account\/unsubscribe\/u\.cns_/);
  const blockedRow = await db.get("SELECT status, decision FROM communications WHERE purpose = 'marketing' AND status = 'blocked' ORDER BY created_at LIMIT 1");
  assert.ok(blockedRow.decision.length > 10, "a refused send records why");
  // Transactional email never carries the marketing headers.
  await comms.sendEmail(db, founder, { purpose: "transactional", to: "reader@consent-test.invalid", subject: "Receipt (fictional)", body: "x" });
  assert.equal(sent[1].headers, undefined);

  /* ---- Withdrawal: by link signed out, by one-click, from the account ---- */
  const unsub = req.headers["List-Unsubscribe"].match(/unsubscribe\/([^>]+)>/)[1];
  assert.deepEqual(await C.unsubscribeTarget(db, unsub), { scope: "labs", withdrawn: false });
  assert.equal((await C.withdrawByToken(db, unsub.replace(/.$/, (c) => (c === "A" ? "B" : "A")), "link")).ok, false, "tampered link refused");
  assert.equal((await C.withdrawByToken(db, C.linkToken("c", granted.id), "link")).ok, false, "a confirm token can't unsubscribe");
  // The one-click endpoint (the real route handler, loaded from source).
  const { load } = require("./_next-loader.cjs");
  const route = load("app/api/commerce/unsubscribe/[token]/route");
  const post = await route.POST(new Request("http://localhost/api/commerce/unsubscribe/x", { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded", origin: "https://mail.example.invalid" } }), { params: Promise.resolve({ token: unsub }) });
  assert.equal(post.status, 200, "one-click works cross-site and signed out");
  assert.equal((await route.POST(new Request("http://localhost/x", { method: "POST" }), { params: Promise.resolve({ token: "u.cns_AAAAAAAAAAAA.0.bad" }) })).status, 404);
  const get = await route.GET(new Request(`http://localhost/api/commerce/unsubscribe/${unsub}`), { params: Promise.resolve({ token: unsub }) });
  assert.equal(get.status, 303, "a GET changes nothing and goes to the page");
  assert.equal((await C.currentConsent(db, "reader@consent-test.invalid", "labs")).status, "withdrawn");
  assert.equal((await C.currentConsent(db, "reader@consent-test.invalid", "labs")).withdrawn_via, "one_click");
  const sup = await C.suppressionsFor(db, "reader@consent-test.invalid");
  assert.deepEqual(sup.map((s) => [s.scope, s.reason]), [["labs", "unsubscribe"]], "an unsubscribe suppresses its own scope only");
  assert.equal((await C.withdrawByToken(db, unsub, "link")).ok, true, "idempotent");
  assert.equal(await count("SELECT COUNT(*) AS n FROM suppressions WHERE email = 'reader@consent-test.invalid'"), 1);
  g = await gate();
  assert.equal(g.allowed, false);
  assert.equal((await send()).status, "blocked", "no send after unsubscribing");
  assert.equal(sent.length, 2);
  // Their own newer, confirmed choice lifts their unsubscribe for that scope.
  assert.equal((await C.requestConsent(db, { email: "reader@consent-test.invalid", scope: "labs", method: "form", source: "again" })).internal, "limited", "three requests an hour per address");
  await db.run("DELETE FROM rate_limits");
  await C.requestConsent(db, { email: "reader@consent-test.invalid", scope: "labs", method: "form", source: "again" });
  await C.confirmConsent(db, C.linkToken("c", (await C.currentConsent(db, "reader@consent-test.invalid", "labs")).id, 60_000));
  assert.equal(await count("SELECT COUNT(*) AS n FROM suppressions WHERE email = 'reader@consent-test.invalid'"), 0);
  assert.equal((await gate()).allowed, true);

  /* ---- Bounces and complaints from the verified Resend webhook suppress 'all' ---- */
  const secret = "whsec_" + crypto.randomBytes(24).toString("base64");
  process.env.RESEND_WEBHOOK_SECRET = secret;
  let n = 0;
  const deliver = (type, emailId, extra = {}) => {
    const b = JSON.stringify({ type, created_at: new Date().toISOString(), data: { email_id: emailId, ...extra } });
    return comms.receiveResendWebhook(db, b, wh.signSvix(b, `msg_consent_${++n}`, secret));
  };
  const viaProvider = async (to) => {
    const r = await comms.sendEmail(db, founder, { purpose: "transactional", to, subject: "Fictional", body: "x" });
    return (await db.get("SELECT provider_ref FROM communications WHERE id = ?", [r.id])).provider_ref;
  };
  const soft = await viaProvider("soft@consent-test.invalid");
  await deliver("email.bounced", soft, { bounce: { message: "Mailbox full", type: "Transient" } });
  assert.equal(await count("SELECT COUNT(*) AS n FROM suppressions WHERE email = 'soft@consent-test.invalid'"), 0, "a temporary bounce does not suppress");
  const hard = await viaProvider("reader@consent-test.invalid");
  const tampered = JSON.stringify({ type: "email.bounced", data: { email_id: hard } });
  assert.equal((await comms.receiveResendWebhook(db, tampered, { ...wh.signSvix("{}", "msg_x", secret) })).status, 400, "an unverified webhook changes nothing");
  assert.equal(await count("SELECT COUNT(*) AS n FROM suppressions WHERE email = 'reader@consent-test.invalid'"), 0);
  await deliver("email.bounced", hard, { bounce: { message: "No such user", type: "Permanent" } });
  assert.deepEqual((await C.suppressionsFor(db, "reader@consent-test.invalid")).map((s) => [s.scope, s.reason]), [["all", "hard_bounce"]]);
  assert.equal((await C.currentConsent(db, "reader@consent-test.invalid", "labs")).status, "withdrawn", "a hard bounce ends every consent for the address");
  assert.match((await gate()).reasons.join(), /Suppressed \(all: hard_bounce\)/);
  assert.equal((await send()).status, "blocked");
  const comp = await viaProvider("dev@consent-test.invalid");
  await deliver("email.complained", comp);
  assert.deepEqual((await C.suppressionsFor(db, "dev@consent-test.invalid")).map((s) => [s.scope, s.reason]), [["all", "complaint"]]);
  assert.equal((await C.currentConsent(db, "dev@consent-test.invalid", "studio")).status, "withdrawn");
  const after = await C.requestConsent(db, { email: "dev@consent-test.invalid", scope: "studio", method: "form", source: "x" });
  assert.equal(after.internal, "suppressed", "a complaint is never lifted by a new request");
  assert.equal(after.message, r1.message, "same answer");

  /* ---- From the account: verified customers only, still double opt-in ---- */
  await customers.signUp(db, { email: "member@consent-test.invalid", name: "Member", password: "correct horse battery", ip: "203.0.113.20" });
  const u = await users.findUserByEmail(db, "member@consent-test.invalid");
  let me = await users.actorFromSession(db, await users.createSession(db, u.id));
  await assert.rejects(C.requestFromAccount(db, me, "labs"), /Confirm your email/);
  await db.run("UPDATE users SET email_verified_at = ? WHERE id = ?", [now(), u.id]);
  me = await users.actorFromSession(db, await users.createSession(db, u.id));
  assert.equal((await C.requestFromAccount(db, me, "labs")).ok, true);
  let prefs = await C.preferences(db, me);
  assert.equal(prefs.find((p) => p.scope === "labs").status, "pending");
  assert.equal(prefs.length, C.SCOPES.length);
  const acct = await C.currentConsent(db, "member@consent-test.invalid", "labs");
  assert.deepEqual([acct.method, acct.user_id], ["account", u.id]);
  await C.withdrawFromAccount(db, me, "labs");
  prefs = await C.preferences(db, me);
  assert.deepEqual([prefs.find((p) => p.scope === "labs").status, prefs.find((p) => p.scope === "labs").suppressed], ["withdrawn", "unsubscribe"]);
  await assert.rejects(C.preferences(db, founder), /customer accounts/);

  /* ---- Schema ---- */
  await assert.rejects(db.run("INSERT INTO consents (id, email, purpose, scope, status, wording_version, wording_hash, method, requested_at) VALUES ('cns_x','x@y.invalid','sales','labs','pending','v','h','form',?)", [now()]), "purpose CHECK");
  await assert.rejects(db.run("INSERT INTO suppressions (id, email, scope, reason, created_at) VALUES ('sup_x','x@y.invalid','labs','bored',?)", [now()]), "reason CHECK");
  await db.run("DELETE FROM users WHERE id = ?", [u.id]);
  assert.equal((await db.get("SELECT user_id FROM consents WHERE id = ?", [acct.id])).user_id, null, "consents outlive the account (user_id set null)");
  console.log(`${db.dialect}: consent OK, marketing refused without each of ${Object.keys(locks).length} locks`);
}

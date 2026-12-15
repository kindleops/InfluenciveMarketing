/* Customer account hardening: email links end with a password change and
 * need the account's own session for an email change; the current address
 * always hears about a change request; IPs come only from trustworthy
 * headers and an unknown IP never shares one bucket; email variants share a
 * limit; names stay out of mail to unconfirmed addresses; both signup paths
 * write; invitations and threads refuse customer accounts; evidence hashes
 * are keyed. Both databases. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function accountHardening(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const devSeed = process.env.ALLOW_DEV_SEED;
  // A development deployment keeps links in the recorded copies, so the test can follow them.
  process.env.ALLOW_DEV_SEED = "1";
  try {
    await run();
  } finally {
    if (devSeed === undefined) delete process.env.ALLOW_DEV_SEED;
    else process.env.ALLOW_DEV_SEED = devSeed;
  }
};

async function run() {
  const { getDb, now } = S("db/index");
  const db = await getDb();
  const c = S("customers");
  const users = S("auth/users");
  const recovery = S("auth/recovery");
  const delivery = S("delivery");
  const { sha256 } = S("auth/password");
  const { evidenceHash } = S("auth/evidence");
  const { ipFromHeaders, cleanIp } = S("auth/client-ip");
  const count = async (sql, p = []) => Number((await db.get(sql, p)).n);
  const mails = (to, subject) => db.all("SELECT subject, body FROM communications WHERE to_address = ? AND subject LIKE ? ORDER BY created_at, id", [to, `%${subject}%`]);
  const linkIn = async (to, subject, re) => {
    const all = await mails(to, subject);
    const m = all.length ? all[all.length - 1].body.match(re) : null;
    assert.ok(m, `a link in the "${subject}" email to ${to}`);
    return m[1];
  };
  const clearLimits = () => db.run("DELETE FROM rate_limits");
  const P1 = "first long passphrase";
  const P2 = "second long passphrase";

  /* ---- An email-change link parked before a password reset is dead after it ---- */
  const mailbox = "mailbox@hardening-test.invalid";
  const elsewhere = "elsewhere@hardening-test.invalid";
  assert.equal((await c.signUp(db, { email: mailbox, name: "Mailbox Example", password: P1, ip: "203.0.113.1" })).internal, "created");
  const acct = await users.findUserByEmail(db, mailbox);
  const firstSession = await users.createSession(db, acct.id);
  const firstActor = await users.actorFromSession(db, firstSession);
  await c.requestEmailChange(db, firstActor, { email: elsewhere, password: P1, ip: "203.0.113.1" });
  const parked = await linkIn(elsewhere, "Confirm your new email", /\/account\/verify\/([A-Za-z0-9_-]{40,})/);
  // The owner of the mailbox resets the password.
  await recovery.requestPasswordReset(db, mailbox);
  const resetRaw = await linkIn(mailbox, "Reset your password", /\/account\/reset\/([A-Za-z0-9_-]{20,})/);
  await recovery.resetPassword(db, resetRaw, P2);
  assert.equal(await count("SELECT COUNT(*) AS n FROM email_tokens WHERE user_id = ? AND consumed_at IS NULL", [acct.id]), 0, "a password reset ends every live email link");
  assert.equal(await users.actorFromSession(db, firstSession), null, "and every session");
  // The parked link no longer works, with the stale actor or with any session.
  assert.equal((await c.confirmEmailToken(db, parked, { actor: firstActor, raw: firstSession })).ok, false);
  assert.equal((await c.confirmEmailToken(db, parked)).ok, false);
  assert.equal((await users.findUserByEmail(db, mailbox)).id, acct.id, "the account keeps the mailbox's address");
  assert.equal(await users.findUserByEmail(db, elsewhere), undefined);

  // A password change from the account (setPassword) does the same.
  await clearLimits();
  const s2 = await users.createSession(db, acct.id);
  const a2 = await users.actorFromSession(db, s2);
  await c.requestEmailChange(db, a2, { email: "second@hardening-test.invalid", password: P2 });
  assert.equal(await count("SELECT COUNT(*) AS n FROM email_tokens WHERE user_id = ? AND purpose = 'change_email' AND consumed_at IS NULL", [acct.id]), 1);
  await users.setPassword(db, acct.id, "third long passphrase");
  assert.equal(await count("SELECT COUNT(*) AS n FROM email_tokens WHERE user_id = ? AND consumed_at IS NULL", [acct.id]), 0);

  /* ---- An email change needs the account's own signed-in session ---- */
  await clearLimits();
  assert.equal((await c.signUp(db, { email: "owner@hardening-test.invalid", name: "Owner Example", password: P1, ip: "203.0.113.2" })).internal, "created");
  const owner = await users.findUserByEmail(db, "owner@hardening-test.invalid");
  const ownerSession = await users.createSession(db, owner.id);
  const ownerOther = await users.createSession(db, owner.id);
  let ownerActor = await users.actorFromSession(db, ownerSession);
  await c.requestEmailChange(db, ownerActor, { email: "owner.new@hardening-test.invalid", password: P1 });
  const change = await linkIn("owner.new@hardening-test.invalid", "Confirm your new email", /\/account\/verify\/([A-Za-z0-9_-]{40,})/);
  const someone = await users.actorFromSession(db, await users.createSession(db, acct.id));
  assert.equal(someone.kind, "customer");
  for (const [label, session] of [
    ["signed out", { actor: null }],
    ["another customer's session", { actor: someone }],
    ["a staff actor", { actor: { kind: "staff", id: owner.id, name: "x", email: "x", role: "founder" } }],
  ]) {
    const r = await c.confirmEmailToken(db, change, session);
    assert.deepEqual([r.ok, r.error], [false, c.SIGN_IN_TO_CHANGE], label);
  }
  assert.equal((await c.peekEmailToken(db, change)).purpose, "change_email", "a refused attempt does not use the link up");
  // A password-reset link sent to the old address before the change.
  await recovery.requestPasswordReset(db, "owner@hardening-test.invalid");
  assert.equal(await count("SELECT COUNT(*) AS n FROM password_resets WHERE user_id = ? AND used_at IS NULL", [owner.id]), 1);
  const ok = await c.confirmEmailToken(db, change, { actor: ownerActor, raw: ownerSession });
  assert.equal(ok.ok, true);
  assert.equal((await users.findUserByEmail(db, "owner.new@hardening-test.invalid")).id, owner.id);
  assert.ok(await users.actorFromSession(db, ownerSession), "the confirming session stays");
  assert.equal(await users.actorFromSession(db, ownerOther), null, "every other session ends");
  assert.equal(await count("SELECT COUNT(*) AS n FROM password_resets WHERE user_id = ? AND used_at IS NULL", [owner.id]), 0, "reset links sent to the old address end");
  const notice = await mails("owner@hardening-test.invalid", "email address was changed");
  assert.equal(notice.length, 1, "the old address is told");

  // Using one link ends the user's other live links (verification ends a parked change).
  await clearLimits();
  assert.equal((await c.signUp(db, { email: "parker@hardening-test.invalid", name: "Parker Example", password: P1, ip: "203.0.113.3" })).internal, "created");
  const parker = await users.findUserByEmail(db, "parker@hardening-test.invalid");
  const verifyRaw = await linkIn("parker@hardening-test.invalid", "Confirm your email", /\/account\/verify\/([A-Za-z0-9_-]{40,})/);
  const parkerSession = await users.createSession(db, parker.id);
  const parkerActor = await users.actorFromSession(db, parkerSession);
  await c.requestEmailChange(db, parkerActor, { email: "parker.new@hardening-test.invalid", password: P1 });
  const parkerChange = await linkIn("parker.new@hardening-test.invalid", "Confirm your new email", /\/account\/verify\/([A-Za-z0-9_-]{40,})/);
  assert.equal((await c.confirmEmailToken(db, verifyRaw)).ok, true);
  assert.equal((await c.confirmEmailToken(db, parkerChange, { actor: parkerActor, raw: parkerSession })).ok, false, "the change link died with the verification");

  /* ---- The current address hears about every change request, taken target or not ---- */
  await clearLimits();
  ownerActor = await users.actorFromSession(db, ownerSession);
  const noticeCount = () => count("SELECT COUNT(*) AS n FROM communications WHERE to_address = ? AND subject LIKE '%email change was requested%'", [ownerActor.email]);
  const n0 = await noticeCount();
  const taken = await c.requestEmailChange(db, ownerActor, { email: "parker@hardening-test.invalid", password: P1 });
  const n1 = await noticeCount();
  const free = await c.requestEmailChange(db, ownerActor, { email: "owner.third@hardening-test.invalid", password: P1 });
  const n2 = await noticeCount();
  assert.equal(taken.message, free.message);
  assert.deepEqual([n1 - n0, n2 - n1], [1, 1], "one notice for a taken address and one for a free one");

  /* ---- Client IP: one trusted source per platform; client-written headers are ignored ---- */
  const H = (o) => ({ get: (k) => o[k.toLowerCase()] ?? null });
  const forged = { "cf-connecting-ip": "6.6.6.1", "x-real-ip": "6.6.6.2", "x-vercel-forwarded-for": "6.6.6.3", "x-forwarded-for": "6.6.6.4, 6.6.6.5" };
  // Cloudflare Workers: cf-connecting-ip only (Cloudflare replaces a client's value).
  assert.equal(ipFromHeaders(H({ ...forged, "cf-connecting-ip": "203.0.113.5" }), "workers"), "203.0.113.5");
  assert.equal(ipFromHeaders(H({ ...forged, "cf-connecting-ip": undefined }), "workers"), null, "nothing else is read on Workers");
  // Vercel: its own headers; cf-connecting-ip and x-forwarded-for are whatever the client sent.
  assert.equal(ipFromHeaders(H({ ...forged, "x-vercel-forwarded-for": "203.0.113.6" }), "vercel"), "203.0.113.6");
  assert.equal(ipFromHeaders(H({ ...forged, "x-vercel-forwarded-for": undefined, "x-real-ip": "203.0.113.7" }), "vercel"), "203.0.113.7");
  assert.equal(ipFromHeaders(H({ "cf-connecting-ip": "6.6.6.1", "x-forwarded-for": "6.6.6.4" }), "vercel"), null);
  // Anywhere else: the rightmost X-Forwarded-For hop; a forged cf-connecting-ip or x-real-ip is ignored.
  assert.equal(ipFromHeaders(H({ ...forged, "x-forwarded-for": "6.6.6.4, 9.9.9.9, 203.0.113.8" }), "other"), "203.0.113.8");
  assert.equal(ipFromHeaders(H({ "cf-connecting-ip": "6.6.6.1", "x-real-ip": "6.6.6.2" }), "other"), null);
  assert.equal(ipFromHeaders(H({ "x-forwarded-for": "203.0.113.7, unknown" }), "other"), null);
  assert.equal(ipFromHeaders(H({ "x-forwarded-for": "2001:DB8::1" }), "other"), "2001:db8::1");
  // Platform detection: Workers by the runtime's user agent, Vercel by VERCEL=1.
  const { currentPlatform } = S("auth/client-ip");
  assert.equal(currentPlatform(), "other");
  const vercelWas = process.env.VERCEL;
  process.env.VERCEL = "1";
  assert.equal(currentPlatform(), "vercel");
  assert.equal(ipFromHeaders(H(forged)), "6.6.6.3", "on Vercel the default reads Vercel's header");
  if (vercelWas === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = vercelWas;
  const navWas = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", { value: { userAgent: "Cloudflare-Workers" }, configurable: true, writable: true });
  try {
    assert.equal(currentPlatform(), "workers");
    assert.equal(ipFromHeaders(H(forged)), "6.6.6.1", "on Workers the default reads cf-connecting-ip");
  } finally {
    if (navWas) Object.defineProperty(globalThis, "navigator", navWas);
    else delete globalThis.navigator;
  }
  assert.equal(currentPlatform(), "other");
  // Canonical addresses: one spelling per address, zone ids dropped, mapped IPv4 unwrapped.
  for (const [raw, want] of [
    ["::1", "::1"],
    ["0:0:0:0:0:0:0:1", "::1"],
    ["2001:0DB8:0000:0000:0000:0000:0000:0001", "2001:db8::1"],
    ["fe80::1%eth0", "fe80::1"],
    ["2001:db8:0:0:1:0:0:1", "2001:db8::1:0:0:1"],
    ["::ffff:203.0.113.9", "203.0.113.9"],
    ["203.0.113.10", "203.0.113.10"],
  ]) assert.equal(cleanIp(raw), want, raw);
  for (const bad of ["", "unknown", "999.1.1.1", "1.2.3", "<script>", "x".repeat(80), "::::", ":::", "1::2::3", "1:2:3:4:5:6:7:8:9", "12345::1", "g::1", "1:2:3:4:5:6:7"]) assert.equal(cleanIp(bad), null, bad);
  // Buckets: an IPv6 /64 is one visitor; networks are IPv4 /24 and IPv6 /48.
  const { ipBucket, ipNetwork } = S("auth/client-ip");
  assert.equal(ipBucket("2001:db8:1:2:aaaa::1"), ipBucket("2001:0db8:0001:0002:ffff:ffff:ffff:ffff"));
  assert.notEqual(ipBucket("2001:db8:1:2::1"), ipBucket("2001:db8:1:3::1"));
  assert.equal(ipBucket("203.0.113.11"), "203.0.113.11");
  assert.equal(ipNetwork("203.0.113.11"), ipNetwork("203.0.113.250"));
  assert.notEqual(ipNetwork("203.0.113.11"), ipNetwork("203.0.114.11"));
  assert.equal(ipNetwork("2001:db8:1:2::1"), ipNetwork("2001:db8:1:ffff::1"));
  assert.equal(ipBucket(null), null);
  // The request helper the app uses reads the same way.
  const { load, request } = require("./_next-loader.cjs");
  const nextAuth = load("server/next/auth");
  request.headers.clear();
  request.headers.set("x-forwarded-for", "6.6.6.6, 203.0.113.44");
  request.headers.set("cf-connecting-ip", "6.6.6.7");
  assert.equal(await nextAuth.clientIp(), "203.0.113.44", "outside Workers a cf-connecting-ip header is not trusted");
  request.headers.clear();
  assert.equal(await nextAuth.clientIp(), null);

  // No known IP: no shared "unknown" bucket that one visitor could fill for everyone.
  await clearLimits();
  for (let i = 0; i < 12; i++) {
    const r = await c.signUp(db, { email: `noip${i}@hardening-test.invalid`, name: "No Address", password: P1, ip: null });
    assert.equal(r.internal, "created", `signup ${i + 1} without an IP is not limited per IP`);
  }
  assert.equal(await count("SELECT COUNT(*) AS n FROM rate_limits WHERE key LIKE 'signup:ip:%' OR key LIKE 'signup:net:%'"), 0);
  // One IPv6 /64 is one visitor: rotating addresses inside it doesn't reset the limit.
  await clearLimits();
  const v6 = [];
  for (let i = 0; i < 11; i++) v6.push((await c.signUp(db, { email: `v6-${i}@hardening-test.invalid`, name: "Six", password: P1, ip: `2001:db8:7:7::${(i + 1).toString(16)}` })).internal);
  assert.deepEqual(v6.slice(-2), ["created", "limited"], "the eleventh signup from one /64 is refused");
  // A whole network (IPv4 /24) has a limit of its own.
  await clearLimits();
  const net = [];
  for (let i = 0; i < c.LIMITS.signupPerNetwork[0] + 1; i++) net.push((await c.signUp(db, { email: `net-${i}@hardening-test.invalid`, name: "Net", password: P1, ip: `198.18.5.${i + 1}` })).internal);
  assert.equal(net.filter((x) => x === "created").length, c.LIMITS.signupPerNetwork[0]);
  assert.equal(net[net.length - 1], "limited");
  assert.equal((await c.signUp(db, { email: "othernet@hardening-test.invalid", name: "Net", password: P1, ip: "198.18.6.1" })).internal, "created", "the next /24 is not affected");
  // Site-wide volume is an alert for the studio, never a stop.
  await db.run("INSERT INTO rate_limits (key, window_start, count) VALUES ('signup-mail:site', ?, ?) ON CONFLICT (key) DO UPDATE SET window_start = excluded.window_start, count = excluded.count", [now(), c.LIMITS.signupMailAlertPerHour[0]]);
  await db.run("DELETE FROM rate_limits WHERE key = 'signup-mail:site:alerted'");
  for (const e of ["flood1@hardening-test.invalid", "flood2@hardening-test.invalid"]) {
    assert.equal((await c.signUp(db, { email: e, name: "Flood", password: P1, ip: null })).internal, "created");
    assert.equal(await count("SELECT COUNT(*) AS n FROM communications WHERE to_address = ? AND subject LIKE '%Confirm your email%'", [e]), 1, "mail keeps going over the threshold");
  }
  assert.equal(await count("SELECT COUNT(*) AS n FROM activities WHERE kind = 'customer.signup_volume'"), 1, "the studio is told once an hour");

  // Resend: one honest answer whatever happened; the live link only changes when a new one went out.
  await clearLimits();
  await c.signUp(db, { email: "resend@hardening-test.invalid", name: "Resend", password: P1, ip: "203.0.113.30" });
  const rs = await users.findUserByEmail(db, "resend@hardening-test.invalid");
  const rsActor = await users.actorFromSession(db, await users.createSession(db, rs.id));
  const firstLink = await linkIn("resend@hardening-test.invalid", "Confirm your email", /\/account\/verify\/([A-Za-z0-9_-]{40,})/);
  const policy = S("policy");
  await policy.setPolicy(db, "communication.transactional", "deny", ["founder"], "test");
  const blocked = await c.resendVerification(db, rsActor);
  assert.deepEqual([blocked.message, blocked.internal], [c.RESEND_MESSAGE, "not_sent"]);
  assert.ok(await c.peekEmailToken(db, firstLink), "nothing went out, so the earlier link still works");
  assert.equal(await count("SELECT COUNT(*) AS n FROM email_tokens WHERE user_id = ? AND purpose = 'verify_email' AND consumed_at IS NULL", [rs.id]), 1);
  await db.run("DELETE FROM policy_overrides WHERE action = 'communication.transactional'");
  const sent = await c.resendVerification(db, rsActor);
  assert.deepEqual([sent.message, sent.internal], [c.RESEND_MESSAGE, "sent"]);
  assert.equal(await c.peekEmailToken(db, firstLink), null, "a new link replaced it");
  const secondLink = await linkIn("resend@hardening-test.invalid", "Confirm your email", /\/account\/verify\/([A-Za-z0-9_-]{40,})/);
  for (let i = 0; i < 3; i++) await c.resendVerification(db, rsActor);
  const limitedResend = await c.resendVerification(db, rsActor);
  assert.deepEqual([limitedResend.message, limitedResend.internal], [c.RESEND_MESSAGE, "limited"], "the same words when limited");
  assert.ok(!/on its way to \S+@/.test(c.RESEND_MESSAGE) && /If a new link can be sent/.test(c.RESEND_MESSAGE), "never claims a link was sent");
  assert.ok(secondLink);

  // A request refused for its IP never uses up the allowance of the address it names.
  await clearLimits();
  for (let i = 0; i < c.LIMITS.signupPerIp[0]; i++) assert.equal((await c.signUp(db, { email: `fill-${i}@hardening-test.invalid`, name: "Fill", password: P1, ip: "203.0.113.60" })).internal, "created");
  for (let i = 0; i < c.LIMITS.signupPerEmail[0]; i++) {
    const r = await c.signUp(db, { email: "target@hardening-test.invalid", name: "Target", password: P1, ip: "203.0.113.60" });
    assert.deepEqual([r.ok, r.internal], [false, "limited"], "refused for its IP");
  }
  assert.equal((await c.signUp(db, { email: "target@hardening-test.invalid", name: "Target", password: P1, ip: "198.51.100.200" })).internal, "created", "the real signup from another address still works");

  // A resend whose email fails never brings back a link that a password change ended meanwhile.
  const comms = S("comms");
  const PROVIDER_ENV = ["RESEND_API_KEY", "OUTBOUND_FROM_EMAIL", "OUTBOUND_EMAIL"];
  const envWas = Object.fromEntries(PROVIDER_ENV.map((k) => [k, process.env[k]]));
  const fetchWas = comms.emailTransport.fetch;
  const errorWas = console.error;
  try {
    process.env.RESEND_API_KEY = "re_fake_hardening";
    process.env.OUTBOUND_FROM_EMAIL = "Labs <labs@example.invalid>";
    process.env.OUTBOUND_EMAIL = "on";
    console.error = () => undefined;
    await clearLimits();
    await c.signUp(db, { email: "midflight@hardening-test.invalid", name: "Mid Flight", password: P1, ip: "203.0.113.61" });
    const mf = await users.findUserByEmail(db, "midflight@hardening-test.invalid");
    const mfActor = await users.actorFromSession(db, await users.createSession(db, mf.id));
    // Real (non-test) company, so the fake provider is called; nothing leaves this process.
    await db.run("UPDATE companies SET is_test = 0 WHERE id = ?", [mfActor.companyId]);
    const liveFor = (uid) => count("SELECT COUNT(*) AS n FROM email_tokens WHERE user_id = ? AND purpose = 'verify_email' AND consumed_at IS NULL", [uid]);
    assert.equal(await liveFor(mf.id), 1);
    comms.emailTransport.fetch = async () => {
      await users.setPassword(db, mf.id, "changed mid flight passphrase");
      return new Response(JSON.stringify({ message: "provider down" }), { status: 500 });
    };
    const mid = await c.resendVerification(db, mfActor);
    assert.deepEqual([mid.message, mid.internal], [c.RESEND_MESSAGE, "not_sent"]);
    assert.equal(await liveFor(mf.id), 0, "the password change ended every link; none comes back");

    // Two resends at once while the provider fails: no error reaches anyone, at most one live link.
    await clearLimits();
    await c.signUp(db, { email: "pair@hardening-test.invalid", name: "Pair", password: P1, ip: "203.0.113.62" });
    const pr = await users.findUserByEmail(db, "pair@hardening-test.invalid");
    const prActor = await users.actorFromSession(db, await users.createSession(db, pr.id));
    await db.run("UPDATE companies SET is_test = 0 WHERE id = ?", [prActor.companyId]);
    const original = await db.get("SELECT id FROM email_tokens WHERE user_id = ? AND purpose = 'verify_email' AND consumed_at IS NULL", [pr.id]);
    comms.emailTransport.fetch = async () => {
      await new Promise((r) => setTimeout(r, 20));
      return new Response(JSON.stringify({ message: "provider down" }), { status: 500 });
    };
    const pair = await Promise.all([c.resendVerification(db, prActor), c.resendVerification(db, prActor)]);
    for (const r of pair) assert.equal(r.message, c.RESEND_MESSAGE);
    const liveAfter = await db.all("SELECT id FROM email_tokens WHERE user_id = ? AND purpose = 'verify_email' AND consumed_at IS NULL", [pr.id]);
    assert.ok(liveAfter.length <= 1, "never more than one live link");
    assert.ok(original);
    // Any internal failure: the same message, never the error text.
    const broken = { ...db, dialect: db.dialect, get: db.get.bind(db), all: db.all.bind(db), run: db.run.bind(db), tx: async () => { throw new Error("UNIQUE constraint failed: email_tokens.user_id"); } };
    const r = await c.resendVerification(broken, prActor);
    assert.deepEqual([r.message, r.internal], [c.RESEND_MESSAGE, "error"]);
    // What account actions may show: only messages written for people.
    assert.equal(c.publicMessage(new Error("SQLITE_CONSTRAINT: UNIQUE constraint failed")), "That didn't work. Try again.");
    assert.equal(c.publicMessage(new c.UserFacingError("Enter a valid email address.")), "Enter a valid email address.");
    assert.equal(c.publicMessage(new c.TooManyAttempts()), new c.TooManyAttempts().message);
    await assert.rejects(c.requestEmailChange(db, prActor, { email: "nope", password: P1 }), (e) => e instanceof c.UserFacingError);
  } finally {
    comms.emailTransport.fetch = fetchWas;
    console.error = errorWas;
    for (const k of PROVIDER_ENV) {
      if (envWas[k] === undefined) delete process.env[k];
      else process.env[k] = envWas[k];
    }
  }

  // Address variants share the per-email limit (keys only; the address is stored as typed).
  assert.equal(c.rateKeyEmail("A.Da.Lovelace+news@GoogleMail.com"), "adalovelace@gmail.com");
  assert.equal(c.rateKeyEmail("a.da+x@gmail.com"), "ada@gmail.com");
  assert.equal(c.rateKeyEmail("first.last+tag@example.invalid"), "first.last@example.invalid", "dots matter outside Gmail");
  await clearLimits();
  const variants = ["vary+1@hardening-test.invalid", "vary+2@hardening-test.invalid", "VARY+3@hardening-test.invalid", "vary+4@hardening-test.invalid"];
  const outcomes = [];
  for (const [i, e] of variants.entries()) outcomes.push((await c.signUp(db, { email: e, name: "Vary", password: P1, ip: `198.51.100.${60 + i}` })).internal);
  assert.deepEqual(outcomes, ["created", "created", "created", "limited"]);
  assert.ok(await users.findUserByEmail(db, "vary+1@hardening-test.invalid"), "stored as typed (lower case), tag kept");

  /* ---- No name from the form in mail to unconfirmed addresses; stricter names ---- */
  await clearLimits();
  await c.signUp(db, { email: "named@hardening-test.invalid", name: "Visible Name", password: P1, ip: "203.0.113.20" });
  const verifyMail = (await mails("named@hardening-test.invalid", "Confirm your email"))[0];
  assert.match(verifyMail.body, /^Hi,\n/);
  assert.ok(!verifyMail.body.includes("Visible"), "no name in the verification email");
  await c.signUp(db, { email: "named@hardening-test.invalid", name: "Other Words", password: P1, ip: "203.0.113.21" });
  const already = (await mails("named@hardening-test.invalid", "already have"))[0];
  assert.ok(!already.body.includes("Other") && !already.body.includes("Visible"), "nor in the already-registered email");
  await recovery.requestPasswordReset(db, "named@hardening-test.invalid");
  assert.ok(!(await mails("named@hardening-test.invalid", "Reset your password"))[0].body.includes("Visible"), "nor in a reset email to an unconfirmed customer address");
  const named = await users.findUserByEmail(db, "named@hardening-test.invalid");
  const namedActor = await users.actorFromSession(db, await users.createSession(db, named.id));
  await c.requestEmailChange(db, namedActor, { email: "named.new@hardening-test.invalid", password: P1 });
  assert.ok(!(await mails("named.new@hardening-test.invalid", "Confirm your new email"))[0].body.includes("Visible"), "nor to a new address");
  assert.ok(!(await mails("named@hardening-test.invalid", "email change was requested"))[0].body.includes("Visible"));
  for (const good of ["Ada Lovelace", "J.R. Tolkien", "Dr. Who", "Zoë O'Brien-Smith", "José Ñúñez", "Anne’s", "山田 太郎", "مريم"]) assert.equal(c.cleanName(good), good, good);
  for (const bad of [
    "Visit http://x", "see www.example", "evil.com", "click example.invalid now", "Ada 2.0", "1.2.3.4", "Ada3", "a@b", "50 off", "Ada!", "<b>", "...", "--",
    // Dot lookalikes, spaced domains, single-letter labels, fullwidth stops (NFKC first).
    "paypal\ua4f8com", "paypal\u1427com", "paypal\u00b7com", "paypal\u30fbcom", "paypal\uff0ecom", "paypal .com", "x.co", "Ann x.co", "pay pal.io",
  ]) {
    assert.equal(c.cleanName(bad), null, `refuses ${bad}`);
  }
  // Every dot lookalike, between two words and on its own after a space.
  const LOOKALIKES = ["\u0307", "\u0323", "\u0358", "\u{1d16d}", "\u02d0", "\u02d1", "\u02d9", "\u0701", "\u0702", "\u2024", "\ufe52", "\uff0e", "\u00b7", "\u0387", "\u2e31", "\u2027", "\ua4f8", "\u1427", "\u30fb"];
  for (const ch of LOOKALIKES) {
    const code = `U+${ch.codePointAt(0).toString(16).toUpperCase()}`;
    assert.equal(c.cleanName(`paypal ${ch}com`), null, `${code} on its own`);
    const joined = `paypal${ch}com`;
    // Dot below on "l" composes (NFKC) into the ordinary letter \u1e37, as used in real names: allowed, and no dot remains.
    if (ch === "\u0323") assert.equal(c.cleanName(joined), "paypa\u1e37com");
    else assert.equal(c.cleanName(joined), null, `${code} between words`);
  }
  // "St.John Smith" style names pass; domain shapes still don't.
  for (const good of ["St.John Smith", "Ste.Marie Dupont", "Mt.Vernon Hale"]) assert.equal(c.cleanName(good), good, good);
  for (const bad of ["St.john smith", "St.John", "Paypal.Com Support", "x.co", "St.co", "Smith St.John"]) assert.equal(c.cleanName(bad), null, `refuses ${bad}`);
  await clearLimits();
  assert.match((await c.signUp(db, { email: "linkname@hardening-test.invalid", name: "go to evil.com", password: P1, ip: "203.0.113.22" })).error, /name/);

  /* ---- Both signup paths write ---- */
  await clearLimits();
  const exists = await c.signUp(db, { email: "named@hardening-test.invalid", name: "Again", password: P1, ip: "203.0.113.23" });
  assert.equal(exists.internal, "exists");
  assert.ok(await db.get("SELECT 1 AS x FROM rate_limits WHERE key = ?", [`email-token:verify_email:${named.id}:signup`]), "a rate-limit write on the existing path");
  assert.ok(await db.get("SELECT 1 AS x FROM activities WHERE kind = 'customer.signup_repeated' AND entity_id = ?", [named.id]), "and an activity row");

  /* ---- Portal invitations and threads refuse customer accounts ---- */
  const founderId = await users.createUser(db, { email: "founder@hardening-test.invalid", name: "Founder", kind: "staff", staffRole: "founder", password: P1 });
  const founder = { kind: "staff", id: founderId, name: "Founder", email: "founder@hardening-test.invalid", role: "founder" };
  const t = now();
  await db.run("INSERT INTO companies (id, name, status, origin, is_test, created_at, updated_at) VALUES ('co_hardening', 'Hardening Client', 'client', 'crm', 1, ?, ?)", [t, t]);
  const invitesBefore = await count("SELECT COUNT(*) AS n FROM invitations");
  await assert.rejects(delivery.inviteClientUser(db, founder, "co_hardening", "named@hardening-test.invalid", "Named", "member"), /customer account/);
  await assert.rejects(delivery.inviteClientUser(db, founder, "co_hardening", "founder@hardening-test.invalid", "Founder", "member"), /studio account/);
  assert.equal(await count("SELECT COUNT(*) AS n FROM invitations"), invitesBefore, "nothing issued");
  // An invitation issued before the address became a customer account.
  const raw = "hardening-invitation-token-0123456789";
  await db.run("INSERT INTO invitations (id, company_id, email, name, role, created_by, created_at, expires_at, token_hash) VALUES (?,?,?,?,?,?,?,?,?)", [sha256(raw), "co_hardening", "named@hardening-test.invalid", "Named", "member", founderId, t, new Date(Date.now() + 864e5).toISOString(), sha256(raw)]);
  await assert.rejects(delivery.acceptInvitation(db, raw, { name: "Named", password: P1 }), /customer account/);
  // The automatic invitation at onboarding skips a customer address and tells the studio, once.
  await db.run("INSERT INTO projects (id, ref, company_id, name, template, status, health, created_at, updated_at) VALUES ('prj_hardening', 'PRJ-HARD', 'co_hardening', 'Hardening', 'website', 'active', 'on_track', ?, ?)", [t, t]).catch(async () => {
    const cols = (await db.all(db.dialect === "postgres" ? "SELECT column_name AS name FROM information_schema.columns WHERE table_name = 'projects'" : "PRAGMA table_info(projects)")).map((r) => r.name);
    throw new Error(`projects columns: ${cols.join(", ")}`);
  });
  const inv0 = await count("SELECT COUNT(*) AS n FROM invitations");
  const mail0 = await count("SELECT COUNT(*) AS n FROM communications WHERE to_address = 'named@hardening-test.invalid'");
  for (let i = 0; i < 2; i++) await delivery.ensureInvitation(db, { companyId: "co_hardening", companyName: "Hardening Client", projectId: "prj_hardening", email: "named@hardening-test.invalid", name: "Named", isTest: true });
  assert.equal(await count("SELECT COUNT(*) AS n FROM invitations"), inv0, "no invitation for a customer address");
  assert.equal(await count("SELECT COUNT(*) AS n FROM communications WHERE to_address = 'named@hardening-test.invalid'"), mail0, "and no email");
  assert.equal(await count("SELECT COUNT(*) AS n FROM activities WHERE kind = 'invitation.skipped' AND project_id = 'prj_hardening'"), 1, "the studio is told once");
  assert.ok(await db.get("SELECT 1 AS x FROM notifications WHERE kind = 'invitation.skipped'"), "with a notification");
  // A new address still gets its invitation.
  await delivery.ensureInvitation(db, { companyId: "co_hardening", companyName: "Hardening Client", projectId: "prj_hardening", email: "fresh-client@hardening-test.invalid", name: "Fresh", isTest: true });
  assert.equal(await count("SELECT COUNT(*) AS n FROM invitations WHERE email = 'fresh-client@hardening-test.invalid'"), 1);
  const threadsBefore = await count("SELECT COUNT(*) AS n FROM threads");
  await assert.rejects(delivery.startThread(db, namedActor, "co_hardening", "Hello", "A message"), (e) => e instanceof S("auth/roles").Forbidden);
  await assert.rejects(delivery.startThread(db, users.SYSTEM, "co_hardening", "Hello", "A message"));
  assert.equal(await count("SELECT COUNT(*) AS n FROM threads"), threadsBefore, "nothing written");

  /* ---- Evidence hashes are keyed ---- */
  const tok = await db.get("SELECT ip_hash FROM email_tokens WHERE user_id = ? AND ip_hash IS NOT NULL ORDER BY created_at DESC", [owner.id]);
  assert.ok(tok, "an IP hash was stored with the signup token");
  assert.equal(tok.ip_hash, evidenceHash("203.0.113.2"));
  assert.notEqual(tok.ip_hash, sha256("203.0.113.2"), "not a plain SHA-256 that a list of addresses could match");
  console.log(`${db.dialect}: account hardening OK`);
}

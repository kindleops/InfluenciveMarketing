/* Communications: Svix signature verification, honest delivery states (never "delivered"
   without a verified provider event), webhook replay protection, templates (HTML + text,
   accessible, no tracking), and the existing guards (switch, policy, test companies).
   No network: Resend calls go through a fake transport. */
const assert = require("assert/strict");
const crypto = require("crypto");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const ENV_KEYS = ["RESEND_API_KEY", "OUTBOUND_FROM_EMAIL", "OUTBOUND_EMAIL", "RESEND_WEBHOOK_SECRET"];

module.exports = async function run(url) {
  const saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  try {
    await body(url);
  } finally {
    for (const k of ENV_KEYS) saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]);
  }
};

async function body(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  for (const k of ENV_KEYS) delete process.env[k];
  const { getDb, now } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const comms = S("comms");
  const email = S("email/index");
  const wh = S("webhooks");
  const tag = Math.random().toString(36).slice(2, 7);

  /* ---- Svix verification (pure) ---- */
  const secret = "whsec_" + crypto.randomBytes(24).toString("base64");
  const raw = JSON.stringify({ type: "email.delivered", created_at: "2026-12-09T00:00:00.000Z", data: { email_id: "re_x" } });
  const t0 = 1_800_000_000;
  const h = wh.signSvix(raw, "msg_1", secret, t0);
  // Independent computation of the documented scheme.
  const expected = crypto.createHmac("sha256", Buffer.from(secret.slice(6), "base64")).update(`msg_1.${t0}.${raw}`).digest("base64");
  assert.equal(h.signature, `v1,${expected}`, "signature matches the Svix scheme");
  assert.equal(wh.verifySvixSignature(raw, h, secret, { nowSec: t0 + 5 }).ok, true, "valid");
  assert.equal(wh.verifySvixSignature(raw + "x", h, secret, { nowSec: t0 }).reason, "mismatch", "tampered body");
  assert.equal(wh.verifySvixSignature(raw, { ...h, id: "msg_2" }, secret, { nowSec: t0 }).reason, "mismatch", "id is signed");
  assert.equal(wh.verifySvixSignature(raw, { ...h, timestamp: String(t0 + 1) }, secret, { nowSec: t0 }).reason, "mismatch", "timestamp is signed");
  assert.equal(wh.verifySvixSignature(raw, h, secret, { nowSec: t0 + 301 }).reason, "stale", "stale");
  assert.equal(wh.verifySvixSignature(raw, { ...h, signature: null }, secret).reason, "missing");
  assert.equal(wh.verifySvixSignature(raw, h, "").reason, "not_configured");
  assert.equal(wh.verifySvixSignature(raw, { ...h, signature: `v1,${Buffer.alloc(32).toString("base64")} ${h.signature}` }, secret, { nowSec: t0 }).ok, true, "rotation: any v1 matches");

  /* ---- Templates ---- */
  const banned = /%|percent|guarantee|trusted by|award-winning|industry-leading|best-in-class|world-class|cutting-edge|state-of-the-art|revolutioni[sz]e|game-changing|our clients|we've helped|proven results|track record/i;
  for (const name of Object.keys(email.TEMPLATES)) {
    const p = email.previewTemplate(name);
    assert.ok(p.subject && p.html && p.text, `${name} renders subject, html and text`);
    assert.match(p.html, /<html lang="en"/, `${name}: lang`);
    assert.match(p.html, /color-scheme/, `${name}: dark-mode aware`);
    assert.match(p.html, /role="presentation"/, `${name}: table layout marked presentational`);
    assert.doesNotMatch(p.html, /<img|<script|track|pixel/i, `${name}: no images, scripts or tracking`);
    assert.doesNotMatch(p.text, /<[a-z]/i, `${name}: plain-text part has no markup`);
    assert.doesNotMatch(p.text, banned, `${name}: copy rules`);
  }
  const x = email.renderTemplate("project_update", { name: "<script>alert(1)</script>", projectName: "P & Q", summary: "S", url: "javascript:alert(1)" });
  assert.doesNotMatch(x.html, /<script>alert/, "data is escaped");
  assert.match(x.html, /P &amp; Q/);
  assert.doesNotMatch(x.html, /javascript:/, "unsafe links dropped");

  /* ---- Fixtures ---- */
  const t = now();
  const founderId = await users.createUser(db, { email: `cf-${tag}@test.invalid`, name: "Comms Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  await users.createUser(db, { email: `co-${tag}@test.invalid`, name: "Comms Operator", kind: "staff", staffRole: "operator", password: "correct horse battery" });
  const founder = { kind: "staff", id: founderId, name: "Comms Founder", email: "", role: "founder" };
  const real = `co_r_${tag}`;
  const test = `co_t_${tag}`;
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 0, ?, ?)", [real, "Fictional Mail Co", t, t]);
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 1, ?, ?)", [test, "Fictional Test Mail Co", t, t]);

  const sentRequests = [];
  let reply = () => new Response(JSON.stringify({ id: `re_${tag}_${sentRequests.length}` }), { status: 200 });
  let duringCall = null;
  comms.emailTransport.fetch = async (u, init) => {
    sentRequests.push({ u, init, body: JSON.parse(init.body) });
    if (duringCall) await duringCall();
    return reply();
  };

  // Outbound off: skipped, provider never called.
  const off = await comms.sendEmail(db, founder, { purpose: "transactional", to: "a@example.invalid", subject: "s", body: "b", companyId: real });
  assert.equal(off.status, "skipped");
  assert.equal(sentRequests.length, 0);

  process.env.RESEND_API_KEY = "re_fake_" + tag;
  process.env.OUTBOUND_FROM_EMAIL = "Studio <studio@example.invalid>";
  process.env.OUTBOUND_EMAIL = "on";

  // Test companies are never emailed.
  const tst = await comms.sendEmail(db, founder, { purpose: "transactional", to: "a@example.invalid", subject: "s", body: "b", companyId: test });
  assert.equal(tst.status, "skipped");
  assert.equal(sentRequests.length, 0, "test company: no provider call");
  assert.equal(Number((await db.get("SELECT is_test FROM communications WHERE id = ?", [tst.id])).is_test), 1);

  // Policy: sales follow-ups are draft-only.
  const draft = await comms.sendEmail(db, founder, { purpose: "sales_followup", to: "a@example.invalid", subject: "s", body: "b", companyId: real });
  assert.equal(draft.status, "drafted");
  assert.equal((await db.get("SELECT delivery_state FROM communications WHERE id = ?", [draft.id])).delivery_state, "drafted");
  assert.equal(sentRequests.length, 0);

  // A template send: queued while the call is in flight, submitted on 2xx — never delivered.
  let seenDuring;
  duringCall = async () => {
    seenDuring = await db.get("SELECT status, delivery_state FROM communications WHERE template = 'invoice_available' ORDER BY created_at DESC LIMIT 1");
  };
  const r = await email.sendTemplate(db, founder, { template: "invoice_available", to: "billing@example.invalid", data: { name: "Dana", number: "INV-9", description: "Fictional", amountCents: 1000, currency: "USD", url: "https://invoice.example.invalid/x" }, companyId: real, correlationId: "inv_x" });
  duringCall = null;
  assert.equal(seenDuring.delivery_state, "queued", "row written as queued before the provider answers");
  assert.notEqual(seenDuring.status, "sent", "never 'sent' before a 2xx");
  assert.equal(r.status, "sent");
  assert.equal(r.deliveryState, "submitted");
  const req = sentRequests[0];
  assert.equal(req.init.headers["Idempotency-Key"], r.id, "Resend idempotency key is the communication id");
  assert.ok(req.body.html && req.body.text, "HTML and plain-text parts");
  let row = await db.get("SELECT * FROM communications WHERE id = ?", [r.id]);
  assert.equal(row.status, "sent");
  assert.equal(row.delivery_state, "submitted");
  assert.equal(row.template, "invoice_available");
  assert.equal(comms.deliveryLabel(row), "Submitted to provider", "accepted is shown as submitted, not delivered");
  assert.equal(comms.deliveryLabel({ status: "sent", delivery_state: null }), "Submitted to provider", "legacy rows too");

  // Provider refusal and network failure.
  reply = () => new Response(JSON.stringify({ message: "domain not verified" }), { status: 422 });
  const f1 = await comms.sendEmail(db, founder, { purpose: "transactional", to: "a@example.invalid", subject: "s", body: "b", companyId: real });
  assert.equal(f1.status, "failed");
  assert.equal((await db.get("SELECT delivery_state, error FROM communications WHERE id = ?", [f1.id])).delivery_state, "failed");
  reply = () => {
    throw new Error("network down");
  };
  const f2 = await comms.sendEmail(db, founder, { purpose: "transactional", to: "a@example.invalid", subject: "s", body: "b", companyId: real });
  assert.equal(f2.status, "failed");
  reply = () => new Response(JSON.stringify({ id: `re_${tag}_late` }), { status: 200 });

  /* ---- Resend webhooks ---- */
  process.env.RESEND_WEBHOOK_SECRET = secret;
  let n = 0;
  const deliver = async (type, emailId, extra = {}, msgId = `msg_${tag}_${++n}`) => {
    const b = JSON.stringify({ type, created_at: new Date().toISOString(), data: { email_id: emailId, ...extra } });
    return comms.receiveResendWebhook(db, b, wh.signSvix(b, msgId, secret));
  };
  const bad = await comms.receiveResendWebhook(db, raw, { ...h, signature: "v1,AAAA" });
  assert.equal(bad.status, 400);
  assert.equal((await comms.receiveResendWebhook(db, raw, h, { secret: "" })).status, 503, "no secret: refused");

  await deliver("email.sent", row.provider_ref);
  assert.equal((await db.get("SELECT delivery_state FROM communications WHERE id = ?", [r.id])).delivery_state, "submitted", "email.sent is not delivery");
  const d1 = await deliver("email.delivered", row.provider_ref, {}, `msg_${tag}_dl`);
  assert.equal(d1.status, 200);
  const d2 = await deliver("email.delivered", row.provider_ref, {}, `msg_${tag}_dl`);
  assert.equal(d2.body.duplicate, true, "replayed svix-id is a duplicate");
  row = await db.get("SELECT * FROM communications WHERE id = ?", [r.id]);
  assert.equal(row.delivery_state, "delivered");
  assert.ok(row.delivery_at);
  assert.equal(comms.deliveryLabel(row), "Delivered", "delivered only after the verified event");
  await deliver("email.sent", row.provider_ref);
  assert.equal((await db.get("SELECT delivery_state FROM communications WHERE id = ?", [r.id])).delivery_state, "delivered", "late events never downgrade");
  await deliver("email.complained", row.provider_ref);
  assert.equal((await db.get("SELECT delivery_state FROM communications WHERE id = ?", [r.id])).delivery_state, "complained");
  assert.ok(await db.get("SELECT id FROM activities WHERE kind = 'communication.complained' AND entity_id = ?", [r.id]), "complaint recorded");

  // A bounce on another message.
  const b = await comms.sendEmail(db, founder, { purpose: "transactional", to: "nobody@example.invalid", subject: "bounce me", body: "b", companyId: real });
  const bref = (await db.get("SELECT provider_ref FROM communications WHERE id = ?", [b.id])).provider_ref;
  await deliver("email.bounced", bref, { bounce: { message: "Mailbox does not exist" } });
  const brow = await db.get("SELECT * FROM communications WHERE id = ?", [b.id]);
  assert.equal(brow.delivery_state, "bounced");
  assert.match(brow.error, /Mailbox does not exist/);
  assert.equal(comms.deliveryLabel(brow), "Bounced");
  const notes = await db.all("SELECT title FROM notifications WHERE title LIKE ?", ["%bounced%"]);
  assert.ok(notes.length >= 1, "staff notified of the bounce");

  // Unknown email ids are ignored, not errors; the ledger records them.
  const u = await deliver("email.delivered", "re_unknown");
  assert.equal(u.body.status, "ignored");
  assert.ok(await db.get("SELECT id FROM webhook_events WHERE provider = 'resend' AND status = 'ignored'"));

  // Nothing is ever "delivered" without an event.
  const never = await db.all("SELECT c.id FROM communications c WHERE c.delivery_state = 'delivered' AND NOT EXISTS (SELECT 1 FROM webhook_events w WHERE w.provider = 'resend' AND w.type = 'email.delivered')");
  assert.equal(never.length, 0);
}

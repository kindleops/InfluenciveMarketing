/* Payments: Stripe request shape (fake transport), live-key refusal, webhook signature
   verification, replay protection, idempotent processing, revenue isolation, client scoping.
   No network: every Stripe call goes through a fake transport. Fictional companies only. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const ENV_KEYS = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "PAYMENTS_LIVE", "OUTBOUND_EMAIL", "RESEND_API_KEY", "OUTBOUND_FROM_EMAIL"];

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
  const billing = S("billing");
  const stripe = S("payments/stripe");
  const wh = S("webhooks");
  const { drainAll } = S("handlers");
  const tag = Math.random().toString(36).slice(2, 7);

  /* ---- Signature verification (pure) ---- */
  const secret = "whsec_test_" + tag;
  const raw = JSON.stringify({ id: "evt_sig", type: "invoice.paid", livemode: false, created: 1, data: { object: {} } });
  const t0 = 1_800_000_000;
  const good = wh.signStripe(raw, secret, t0);
  assert.equal(wh.verifyStripeSignature(raw, good, secret, { nowSec: t0 + 10 }).ok, true, "valid signature verifies");
  assert.equal(wh.verifyStripeSignature(raw + " ", good, secret, { nowSec: t0 }).reason, "mismatch", "tampered body rejected");
  assert.equal(wh.verifyStripeSignature(raw, good, "whsec_other", { nowSec: t0 }).reason, "mismatch", "wrong secret rejected");
  assert.equal(wh.verifyStripeSignature(raw, good, secret, { nowSec: t0 + 301 }).reason, "stale", "older than 5 minutes rejected");
  assert.equal(wh.verifyStripeSignature(raw, good, secret, { nowSec: t0 - 301 }).reason, "stale", "future timestamp beyond tolerance rejected");
  assert.equal(wh.verifyStripeSignature(raw, null, secret).reason, "missing");
  assert.equal(wh.verifyStripeSignature(raw, "t=abc", secret).reason, "malformed");
  assert.equal(wh.verifyStripeSignature(raw, good, "").reason, "not_configured", "no secret: refuse");
  const rotated = `t=${t0},v1=${"0".repeat(64)},${good.split(",")[1]}`;
  assert.equal(wh.verifyStripeSignature(raw, rotated, secret, { nowSec: t0 }).ok, true, "any matching v1 (secret rotation) verifies");

  /* ---- Fixtures ---- */
  const founderId = await users.createUser(db, { email: `founder-${tag}@test.invalid`, name: "Pay Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const founder = { kind: "staff", id: founderId, name: "Pay Founder", email: "", role: "founder" };
  const sales = { kind: "staff", id: founderId, name: "Pay Sales", email: "", role: "sales" };
  const t = now();
  const mkCompany = async (name, isTest) => {
    const id = `co_${tag}_${Math.random().toString(36).slice(2, 8)}`;
    await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', ?, ?, ?)", [id, name, isTest ? 1 : 0, t, t]);
    await db.run("INSERT INTO contacts (id, company_id, name, email, created_at, updated_at) VALUES (?,?,?,?,?,?)", [`ct_${id}`, id, "Billing Contact", `billing-${tag}@example.invalid`, t, t]);
    return id;
  };
  const realCo = await mkCompany(`Fictional Live Co ${tag}`, false);
  const testCo = await mkCompany(`Fictional Test Co ${tag}`, true);

  /* ---- No provider configured ---- */
  assert.equal(billing.paymentProvider().connected, false);
  const inv0 = await billing.createInvoice(db, founder, { companyId: realCo, description: "Discovery (fictional)", amountCents: 100000 });
  await assert.rejects(billing.sendHostedInvoice(db, founder, inv0), /STRIPE_SECRET_KEY/, "no key: refused with the reason");
  await assert.rejects(billing.createInvoice(db, sales, { companyId: realCo, description: "x", amountCents: 1 }), /permission|authority|role/i, "sales cannot write invoices");

  /* ---- Live key refused without PAYMENTS_LIVE ---- */
  process.env.STRIPE_SECRET_KEY = "sk_live_fake_" + tag;
  assert.equal(stripe.stripeConfig().ok, false, "live key refused");
  assert.match(stripe.stripeConfig().reason, /PAYMENTS_LIVE/);
  process.env.STRIPE_SECRET_KEY = "rk_live_fake_" + tag;
  assert.equal(stripe.stripeConfig().ok, false, "restricted live key refused");
  let calls = 0;
  stripe.transport.fetch = async () => {
    calls++;
    throw new Error("must not be called");
  };
  await assert.rejects(billing.sendHostedInvoice(db, founder, inv0), /PAYMENTS_LIVE/);
  assert.equal(calls, 0, "nothing sent to Stripe with an unauthorized live key");

  /* ---- Fake Stripe ---- */
  const requests = [];
  const objects = new Map();
  let seq = 0;
  stripe.transport.fetch = async (u, init) => {
    const path = u.replace(stripe.STRIPE_API, "");
    const params = new URLSearchParams(init.body ?? "");
    requests.push({ method: init.method, path, headers: init.headers, params });
    const key = init.headers["Idempotency-Key"];
    if (key && objects.has(key)) return new Response(JSON.stringify(objects.get(key)), { status: 200 });
    let out;
    if (path === "/customers") out = { id: `cus_${++seq}` };
    else if (path === "/invoices") out = { id: `in_${++seq}`, object: "invoice", status: "draft", livemode: !process.env.STRIPE_SECRET_KEY.includes("_test_"), metadata: {} };
    else if (path === "/invoiceitems") out = { id: `ii_${++seq}` };
    else if (/\/invoices\/[^/]+\/finalize$/.test(path)) {
      const id = path.split("/")[2];
      out = { id, object: "invoice", status: "open", hosted_invoice_url: `https://invoice.stripe.test/${id}`, livemode: false, metadata: {} };
    } else out = { error: { message: "unexpected" } };
    if (key) objects.set(key, out);
    return new Response(JSON.stringify(out), { status: out.error ? 400 : 200 });
  };

  process.env.STRIPE_SECRET_KEY = "sk_test_fake_" + tag;
  assert.equal(billing.paymentProvider().mode, "test");
  const sent = await billing.sendHostedInvoice(db, founder, inv0);
  assert.equal(sent.mode, "test");
  const posts = requests.filter((r) => r.method === "POST");
  assert.deepEqual(posts.map((r) => r.path.replace(/in_\d+/, "in_X")), ["/customers", "/invoices", "/invoiceitems", "/invoices/in_X/finalize"], "customer → invoice → line → finalize");
  for (const r of posts) {
    assert.ok(r.headers["Idempotency-Key"]?.length > 0, `Idempotency-Key on ${r.path}`);
    assert.equal(r.headers["Content-Type"], "application/x-www-form-urlencoded");
    assert.match(r.headers.Authorization, /^Bearer sk_test_/);
    assert.equal(r.headers["Stripe-Version"], stripe.STRIPE_VERSION);
  }
  assert.equal(posts[0].headers["Idempotency-Key"], `customer:${realCo}`);
  assert.equal(posts[1].headers["Idempotency-Key"], `${inv0}:invoice.create`);
  assert.equal(posts[1].params.get("collection_method"), "send_invoice", "hosted invoice the client pays; no card charged");
  assert.equal(posts[1].params.get("metadata[invoice_id]"), inv0);
  assert.equal(posts[2].params.get("amount"), "100000");
  assert.equal(posts[2].params.get("currency"), "usd");
  assert.ok(!requests.some((r) => /charges|payment_intents|refunds|\/send$/.test(r.path)), "never charges, refunds or asks Stripe to email");
  let row = await db.get("SELECT * FROM invoices WHERE id = ?", [inv0]);
  assert.equal(row.status, "issued");
  assert.equal(row.provider, "stripe_test");
  assert.equal(row.payment_state, "open");
  assert.match(row.payment_url, /^https:\/\/invoice\.stripe\.test\//);
  assert.ok(row.provider_ref.startsWith("in_"));
  const co = await db.get("SELECT billing_ref FROM companies WHERE id = ?", [realCo]);
  assert.ok(co.billing_ref.startsWith("cus_"), "customer stored on company.billing_ref");

  // The invoice.issued handler records the email (skipped: outbound off).
  await drainAll(db);
  const mail = await db.all("SELECT status, template FROM communications WHERE correlation_id = ?", [inv0]);
  assert.equal(mail.length, 1);
  assert.equal(mail[0].template, "invoice_available");
  assert.equal(mail[0].status, "skipped", "OUTBOUND_EMAIL off: not sent");
  await drainAll(db);
  assert.equal((await db.all("SELECT id FROM communications WHERE correlation_id = ?", [inv0])).length, 1, "no duplicate invoice email");

  /* ---- Webhooks ---- */
  process.env.STRIPE_WEBHOOK_SECRET = secret;
  const deliver = async (event, opts = {}) => {
    const r = JSON.stringify(event);
    return billing.receiveStripeWebhook(db, r, opts.sig ?? wh.signStripe(r, secret));
  };
  const invObj = (ref, extra = {}) => ({ id: ref, object: "invoice", status: "paid", amount_paid: 100000, livemode: false, metadata: { invoice_id: inv0 }, status_transitions: { paid_at: 1_800_000_000 }, ...extra });
  const bad = await billing.receiveStripeWebhook(db, JSON.stringify({ id: "evt_x" }), "t=1,v1=" + "a".repeat(64));
  assert.equal(bad.status, 400, "bad signature → 400");
  const noSecret = await billing.receiveStripeWebhook(db, "{}", "t=1,v1=" + "a".repeat(64), { secret: "" });
  assert.equal(noSecret.status, 503, "no webhook secret → refused");
  const stale = JSON.stringify({ id: "evt_stale", type: "invoice.paid", livemode: false, data: { object: invObj(row.provider_ref) } });
  assert.equal((await billing.receiveStripeWebhook(db, stale, wh.signStripe(stale, secret, Math.floor(Date.now() / 1000) - 3600))).status, 400, "stale delivery rejected");
  assert.equal((await db.get("SELECT status FROM invoices WHERE id = ?", [inv0])).status, "issued", "rejected webhooks change nothing");

  const failedEvt = { id: `evt_fail_${tag}`, type: "invoice.payment_failed", livemode: false, created: 1, data: { object: invObj(row.provider_ref, { status: "open", amount_paid: 0 }) } };
  assert.equal((await deliver(failedEvt)).status, 200);
  assert.equal((await db.get("SELECT payment_state FROM invoices WHERE id = ?", [inv0])).payment_state, "failed");
  assert.ok(await db.get("SELECT id FROM activities WHERE kind = 'payment.failed' AND entity_id = ?", [inv0]), "failure recorded in activity");

  const paidEvt = { id: `evt_paid_${tag}`, type: "invoice.paid", livemode: false, created: 1, data: { object: invObj(row.provider_ref) } };
  const p1 = await deliver(paidEvt);
  assert.equal(p1.status, 200);
  assert.equal(p1.body.duplicate, false);
  const p2 = await deliver(paidEvt);
  assert.equal(p2.status, 200);
  assert.equal(p2.body.duplicate, true, "replayed event id acknowledged as duplicate");
  const p3 = await deliver({ ...paidEvt, id: `evt_paid2_${tag}` });
  assert.match(p3.body.detail, /already/, "same state from a different event is a no-op");
  row = await db.get("SELECT * FROM invoices WHERE id = ?", [inv0]);
  assert.equal(row.status, "paid");
  assert.equal(row.payment_state, "paid");
  assert.equal(Number(row.amount_paid_cents), 100000, "paid amount set, never doubled");
  assert.ok(row.paid_at);
  assert.equal((await db.all("SELECT id FROM activities WHERE kind = 'payment.received' AND entity_id = ?", [inv0])).length, 1, "one activity for the payment");
  assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM webhook_events WHERE provider = 'stripe' AND external_id = ?", [paidEvt.id])).n), 1);

  // Late void after payment never un-pays.
  await deliver({ id: `evt_void_${tag}`, type: "invoice.voided", livemode: false, created: 1, data: { object: invObj(row.provider_ref, { status: "void" }) } });
  assert.equal((await db.get("SELECT status FROM invoices WHERE id = ?", [inv0])).status, "paid");

  // Live event while live payments are not authorized: ignored.
  const liveEvt = await deliver({ id: `evt_live_${tag}`, type: "invoice.paid", livemode: true, created: 1, data: { object: invObj(row.provider_ref) } });
  assert.equal(liveEvt.body.status, "ignored");

  // Stripe test-mode money is not revenue.
  let r = await billing.revenue(db);
  assert.equal(r.collected, 0, "test-mode payment not collected revenue");
  assert.ok(r.excludedInvoices >= 1);

  /* ---- Live mode (authorized) ---- */
  process.env.STRIPE_SECRET_KEY = "sk_live_fake_" + tag;
  process.env.PAYMENTS_LIVE = "on";
  assert.equal(stripe.stripeConfig().ok, true);
  const invTest = await billing.createInvoice(db, founder, { companyId: testCo, description: "Test company invoice", amountCents: 5000 });
  const before = requests.length;
  await assert.rejects(billing.sendHostedInvoice(db, founder, invTest), /Test invoices never reach Stripe live mode/);
  assert.equal(requests.length, before, "test invoice: no Stripe request in live mode");

  const invLive = await billing.createInvoice(db, founder, { companyId: realCo, description: "Milestone (fictional)", amountCents: 300000, kind: "milestone" });
  await billing.sendHostedInvoice(db, founder, invLive);
  const live = await db.get("SELECT * FROM invoices WHERE id = ?", [invLive]);
  assert.equal(live.provider, "stripe");
  const liveObj = { id: live.provider_ref, object: "invoice", status: "paid", amount_paid: 300000, livemode: true, metadata: { invoice_id: invLive } };
  // A test-mode event never settles a live invoice.
  await deliver({ id: `evt_tm_${tag}`, type: "invoice.paid", livemode: false, created: 1, data: { object: { ...liveObj, livemode: false } } });
  assert.equal((await db.get("SELECT status FROM invoices WHERE id = ?", [invLive])).status, "issued");
  await deliver({ id: `evt_lp_${tag}`, type: "invoice.paid", livemode: true, created: 1, data: { object: liveObj } });
  // Refund made by a person in Stripe arrives as charge.refunded.
  const refundEvt = { id: `evt_ref_${tag}`, type: "charge.refunded", livemode: true, created: 1, data: { object: { id: "ch_1", object: "charge", amount: 300000, amount_refunded: 50000, refunded: false, invoice: live.provider_ref, livemode: true } } };
  await deliver(refundEvt);
  await deliver(refundEvt);
  const lr = await db.get("SELECT * FROM invoices WHERE id = ?", [invLive]);
  assert.equal(lr.status, "paid");
  assert.equal(lr.payment_state, "partially_refunded");
  assert.equal(Number(lr.amount_refunded_cents), 50000, "refund recorded once");

  // A paid manual invoice on the test company and a recorded payment on the real one.
  await billing.issueInvoice(db, founder, invTest);
  await billing.recordPayment(db, founder, invTest, "TEST-REF-1");
  const invManual = await billing.createInvoice(db, founder, { companyId: realCo, description: "Manual (fictional)", amountCents: 20000 });
  await billing.issueInvoice(db, founder, invManual);
  const invOpen = await billing.createInvoice(db, founder, { companyId: realCo, description: "Open (fictional)", amountCents: 7000 });
  await billing.issueInvoice(db, founder, invOpen);
  await billing.recordPayment(db, founder, invManual, "BANK-REF-1");

  r = await billing.revenue(db);
  assert.equal(r.collected, 300000 + 20000, "collected: live provider payment + recorded payment; test rows excluded");
  assert.equal(r.invoiced, 300000 + 20000 + 7000);
  assert.equal(r.outstanding, 7000);
  assert.equal(r.refunded, 50000, "refunds reported separately");
  for (const k of ["proposed", "accepted", "contracted", "invoiced", "collected", "outstanding", "refunded", "recurring"]) assert.equal(typeof r[k], "number", `revenue.${k}`);

  // Row-level is_test also excludes (company not flagged, invoice flagged).
  await db.run("UPDATE invoices SET is_test = 1 WHERE id = ?", [invManual]);
  assert.equal((await billing.revenue(db)).collected, 300000, "row is_test excluded");
  await db.run("UPDATE invoices SET is_test = 0 WHERE id = ?", [invManual]);

  /* ---- Retainers and milestones ---- */
  const ret1 = await billing.createRetainerInvoice(db, founder, { companyId: realCo, amountCents: 150000, period: "2027-01" });
  const ret2 = await billing.createRetainerInvoice(db, founder, { companyId: realCo, amountCents: 150000, period: "2027-01" });
  assert.equal(ret1.created, true);
  assert.equal(ret2.created, false, "one retainer invoice per period");
  assert.equal(ret2.id, ret1.id);
  await assert.rejects(billing.createRetainerInvoice(db, founder, { companyId: realCo, amountCents: 1, period: "2027-13" }), /Period/);

  /* ---- Client scoping ---- */
  const clientA = { kind: "client", id: "usr_x", name: "A", email: "", companyId: realCo, role: "owner", memberships: [] };
  const list = await billing.clientInvoices(db, clientA);
  assert.ok(list.length >= 3);
  assert.ok(list.every((i) => i.status !== "draft"), "drafts never shown to clients");
  const ids = new Set(list.map((i) => i.id));
  assert.ok(!ids.has(invTest), "another company's invoice never visible");
  assert.ok(list.find((i) => i.id === invLive).paymentUrl, "hosted link (receipt) exposed");
  await assert.rejects(billing.clientInvoices(db, { ...clientA, role: "viewer" }), /owners and admins/);
  await assert.rejects(billing.clientInvoices(db, founder), /client/);

  /* ---- Events for invoices we never issued are ignored, not errors ---- */
  const brokenId = `evt_broken_${tag}`;
  const brokenRaw = JSON.stringify({ id: brokenId, type: "invoice.voided", livemode: true, created: 1, data: { object: { id: "in_none", object: "invoice", metadata: {} } } });
  const ok1 = await billing.receiveStripeWebhook(db, brokenRaw, wh.signStripe(brokenRaw, secret));
  assert.equal(ok1.body.status, "ignored", "unknown invoice: ignored, not an error");
}

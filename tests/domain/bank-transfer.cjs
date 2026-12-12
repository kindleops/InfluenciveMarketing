/* Bank transfer and Stripe payment pathways: remittance details read from configuration
   (BANK_TRANSFER_INSTRUCTIONS), the invoice number as the reference, per-invoice pathways
   (bank transfer, Stripe page, both), defaults by Stripe configuration, nothing shown on
   test records, "contact us" when unset, and the invoice email carrying the same details.
   No network: Stripe goes through a fake transport; outbound email stays off.
   Fictional companies and placeholder bank details only. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const ENV_KEYS = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "PAYMENTS_LIVE", "OUTBOUND_EMAIL", "RESEND_API_KEY", "OUTBOUND_FROM_EMAIL", "BANK_TRANSFER_INSTRUCTIONS"];
const BANK = "Account holder: Example Holder LLC\\nBank: Example Bank\\nRouting: 000000000 · Account: 000000000";

module.exports = async function run(url) {
  const saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  const stripe = S("payments/stripe");
  const fetchBefore = stripe.transport.fetch;
  try {
    await body(url);
  } finally {
    stripe.transport.fetch = fetchBefore;
    for (const k of ENV_KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
};

async function body(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  for (const k of ENV_KEYS) delete process.env[k];
  const bt = S("payments/bank-transfer");
  const stripe = S("payments/stripe");
  const config = S("config");
  const email = S("email/index");

  /* ---- Parsing and validation (pure) ---- */
  assert.deepEqual(bt.parseInstructions("Holder: A\nBank: B"), ["Holder: A", "Bank: B"], "real newlines split lines");
  assert.deepEqual(bt.parseInstructions("Holder: A\\nBank: B"), ["Holder: A", "Bank: B"], "a literal \\n splits lines (secret stores, .env)");
  assert.deepEqual(bt.parseInstructions("  Holder: A \r\n\n\n Bank:\u0007 B  "), ["Holder: A", "Bank: B"], "blank lines, spaces and control characters dropped");
  assert.equal(bt.parseInstructions(Array.from({ length: 30 }, (_, i) => `line ${i}`).join("\n")).length, bt.MAX_LINES, "at most MAX_LINES lines");
  assert.equal(bt.parseInstructions("x".repeat(500))[0].length, bt.MAX_LINE, "each line clipped");
  assert.deepEqual(bt.parseInstructions(""), []);
  assert.deepEqual(bt.parseInstructions(undefined), []);
  assert.equal(bt.validInstructions(BANK), true);
  assert.equal(bt.validInstructions("only one line"), false, "one line is not enough");
  assert.equal(bt.validInstructions(`a\n${"x".repeat(bt.MAX_LINE + 1)}`), false, "an over-long line is malformed");

  /* ---- Manifest: one secret variable, optional, never a value ---- */
  const v = config.ENV.find((e) => e.name === "BANK_TRANSFER_INSTRUCTIONS");
  assert.ok(v, "registered in the manifest");
  assert.equal(v.sensitive, true, "bank details are secret");
  assert.equal(v.integration, "payments");
  assert.match(v.purpose, /manual/i, "says when it becomes required");
  assert.equal(v.valid(BANK), true);
  process.env.BANK_TRANSFER_INSTRUCTIONS = BANK;
  const state = config.varStates().find((s) => s.name === "BANK_TRANSFER_INSTRUCTIONS");
  assert.deepEqual(Object.keys(state).sort(), ["name", "required", "sensitive", "set", "valid"], "the state never carries the value");
  assert.equal(state.set, true);
  delete process.env.BANK_TRANSFER_INSTRUCTIONS;
  assert.equal(bt.bankTransferInstructions(), null, "unset: no details");

  /* ---- Defaults follow Stripe configuration ---- */
  assert.equal(bt.defaultPaymentMethods(), "bank_transfer", "Stripe off: bank transfer");
  process.env.STRIPE_SECRET_KEY = "sk_live_fake";
  assert.equal(bt.defaultPaymentMethods(), "bank_transfer", "an unauthorized live key is not Stripe on");
  process.env.STRIPE_SECRET_KEY = "sk_test_fake";
  assert.equal(bt.defaultPaymentMethods(), "both", "Stripe test mode: both");
  process.env.STRIPE_SECRET_KEY = "sk_live_fake";
  process.env.PAYMENTS_LIVE = "on";
  assert.equal(bt.defaultPaymentMethods(), "both", "Stripe live (authorized): both");
  delete process.env.STRIPE_SECRET_KEY;
  delete process.env.PAYMENTS_LIVE;
  assert.equal(bt.effectivePaymentMethods(null, "manual"), "bank_transfer", "older manual invoices: bank transfer");
  assert.equal(bt.effectivePaymentMethods(null, "stripe"), "stripe", "older hosted invoices keep the page only");
  assert.equal(bt.effectivePaymentMethods("both", "stripe_test"), "both");
  assert.equal(bt.effectivePaymentMethods("nonsense", "manual"), "bank_transfer");

  /* ---- Fixtures ---- */
  const { getDb, now } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const billing = S("billing");
  const { drainAll } = S("handlers");
  const tag = Math.random().toString(36).slice(2, 7);
  const founderId = await users.createUser(db, { email: `bt-founder-${tag}@test.invalid`, name: "Bank Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const founder = { kind: "staff", id: founderId, name: "Bank Founder", email: "", role: "founder" };
  const t = now();
  const mkCompany = async (name, isTest) => {
    const id = `co_${tag}_${Math.random().toString(36).slice(2, 8)}`;
    await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', ?, ?, ?)", [id, name, isTest ? 1 : 0, t, t]);
    await db.run("INSERT INTO contacts (id, company_id, name, email, created_at, updated_at) VALUES (?,?,?,?,?,?)", [`ct_${id}`, id, "Billing Contact", `bt-billing-${tag}@example.invalid`, t, t]);
    return id;
  };
  const realCo = await mkCompany(`Fictional Transfer Co ${tag}`, false);
  const testCo = await mkCompany(`Fictional Transfer Test Co ${tag}`, true);
  const client = (companyId) => ({ kind: "client", id: "usr_bt", name: "C", email: "", companyId, role: "owner", memberships: [] });
  const find = async (companyId, invId) => (await billing.clientInvoices(db, client(companyId))).find((x) => x.id === invId);

  /* ---- Bank transfer only (Stripe off): unset → contact us ---- */
  const inv1 = await billing.createInvoice(db, founder, { companyId: realCo, description: "Discovery (fictional)", amountCents: 120000 });
  const draftView = await find(realCo, inv1);
  assert.equal(draftView, undefined, "drafts are never shown");
  await billing.issueInvoice(db, founder, inv1);
  const row1 = await db.get("SELECT number, payment_methods, provider FROM invoices WHERE id = ?", [inv1]);
  assert.equal(row1.payment_methods, "bank_transfer", "the manual issue offers bank transfer");
  let c1 = await find(realCo, inv1);
  assert.equal(c1.paymentMethods, "bank_transfer");
  assert.equal(c1.paymentUrl, null);
  assert.deepEqual(c1.remittance, { kind: "contact", reference: row1.number, note: bt.CONTACT_FOR_PAYMENT }, "unset: contact us, never invented details");

  /* ---- Configured: the details, with the invoice number as the reference ---- */
  process.env.BANK_TRANSFER_INSTRUCTIONS = BANK;
  c1 = await find(realCo, inv1);
  assert.equal(c1.remittance.kind, "instructions");
  assert.deepEqual(c1.remittance.lines, ["Account holder: Example Holder LLC", "Bank: Example Bank", "Routing: 000000000 · Account: 000000000"]);
  assert.equal(c1.remittance.reference, row1.number, "reference is the invoice number");

  // The invoice email carries the same details (recorded, not sent: outbound email is off).
  await drainAll(db);
  const mail = await db.all("SELECT status, template, body, subject FROM communications WHERE correlation_id = ?", [inv1]);
  assert.equal(mail.length, 1, "one invoice email recorded for a bank-transfer invoice");
  assert.equal(mail[0].template, "invoice_available");
  assert.equal(mail[0].status, "skipped", "OUTBOUND_EMAIL off: not sent");
  assert.match(mail[0].body, /Bank: Example Bank/);
  assert.match(mail[0].body, new RegExp(`Payment reference: ${row1.number}`));
  assert.doesNotMatch(mail[0].body, /View and pay/, "no payment page offered");
  await drainAll(db);
  assert.equal((await db.all("SELECT id FROM communications WHERE correlation_id = ?", [inv1])).length, 1, "no duplicate invoice email");

  // Paid: nothing left to remit.
  await billing.recordPayment(db, founder, inv1, "BANK-REF-BT-1");
  c1 = await find(realCo, inv1);
  assert.equal(c1.status, "paid");
  assert.equal(c1.remittance, null, "a paid invoice shows no remittance");

  /* ---- Test records never show bank details ---- */
  const invT = await billing.createInvoice(db, founder, { companyId: testCo, description: "Test (fictional)", amountCents: 5000 });
  await billing.issueInvoice(db, founder, invT);
  const cT = await find(testCo, invT);
  assert.equal(cT.remittance.kind, "test");
  assert.ok(!("lines" in cT.remittance), "no bank lines on a test record");
  await drainAll(db);
  const mailT = await db.all("SELECT body FROM communications WHERE correlation_id = ?", [invT]);
  for (const m of mailT) assert.doesNotMatch(m.body, /Example Bank/, "no bank details in a test record's email");

  /* ---- Stripe pathways (fake transport, no network) ---- */
  const objects = new Map();
  let seq = 0;
  let live = false;
  const paidOutOfBand = [];
  stripe.transport.fetch = async (u, init) => {
    const path = u.replace(stripe.STRIPE_API, "");
    const key = init.headers["Idempotency-Key"];
    if (key && objects.has(key)) return new Response(JSON.stringify(objects.get(key)), { status: 200 });
    let out;
    if (path === "/customers") out = { id: `cus_bt${++seq}` };
    else if (path === "/invoices") out = { id: `in_bt${++seq}`, object: "invoice", status: "draft", livemode: live, metadata: {} };
    else if (path === "/invoiceitems") out = { id: `ii_bt${++seq}` };
    else if (/\/invoices\/[^/]+\/pay$/.test(path)) {
      const id = path.split("/")[2];
      paidOutOfBand.push({ id, body: init.body });
      out = { id, object: "invoice", status: "paid", paid_out_of_band: true, amount_paid: 0, livemode: live, metadata: {} };
    } else if (/\/invoices\/[^/]+\/finalize$/.test(path)) {
      const id = path.split("/")[2];
      out = { id, object: "invoice", status: "open", hosted_invoice_url: `https://invoice.stripe.test/${id}`, livemode: live, metadata: {} };
    } else out = { error: { message: "unexpected" } };
    if (key) objects.set(key, out);
    return new Response(JSON.stringify(out), { status: out.error ? 400 : 200 });
  };

  // Stripe off: the payment page cannot be offered at all.
  const invNo = await billing.createInvoice(db, founder, { companyId: realCo, description: "No provider (fictional)", amountCents: 1000 });
  await assert.rejects(billing.sendHostedInvoice(db, founder, invNo, { methods: "stripe" }), /STRIPE_SECRET_KEY/, "Stripe only when configured");

  // Live (authorized, fake transport): default both → page and bank details.
  process.env.STRIPE_SECRET_KEY = "sk_live_fake_" + tag;
  process.env.PAYMENTS_LIVE = "on";
  live = true;
  const invBoth = await billing.createInvoice(db, founder, { companyId: realCo, description: "Both (fictional)", amountCents: 90000 });
  const sentBoth = await billing.sendHostedInvoice(db, founder, invBoth);
  assert.equal(sentBoth.methods, "both", "default with Stripe on: both");
  const cB = await find(realCo, invBoth);
  assert.equal(cB.paymentMethods, "both");
  assert.match(cB.paymentUrl, /^https:\/\/invoice\.stripe\.test\//);
  assert.equal(cB.remittance.kind, "instructions");
  assert.equal(cB.remittance.reference, (await db.get("SELECT number FROM invoices WHERE id = ?", [invBoth])).number);
  await drainAll(db);
  const mailB = await db.get("SELECT body FROM communications WHERE correlation_id = ?", [invBoth]);
  assert.match(mailB.body, /View and pay: https:\/\/invoice\.stripe\.test\//, "email offers the page");
  assert.match(mailB.body, /Bank: Example Bank/, "and bank transfer");

  // The client pays a "both" invoice by bank transfer: recording it closes the Stripe page
  // as paid out of band (no money moves), and Stripe's confirmation changes nothing more.
  await billing.recordPayment(db, founder, invBoth, "BANK-REF-BT-2");
  assert.equal(paidOutOfBand.length, 1, "the hosted page is closed so the client cannot pay twice");
  assert.match(paidOutOfBand[0].body, /paid_out_of_band=true/);
  const refBoth = (await db.get("SELECT provider_ref FROM invoices WHERE id = ?", [invBoth])).provider_ref;
  assert.equal(paidOutOfBand[0].id, refBoth);
  const oob = await billing.applyStripeEvent(db, { id: `evt_oob_${tag}`, type: "invoice.paid", livemode: true, created: 1, data: { object: { id: refBoth, object: "invoice", status: "paid", paid_out_of_band: true, amount_paid: 0, metadata: { invoice_id: invBoth } } } });
  assert.match(oob.detail, /already in this state/, "an out-of-band confirmation is not a second payment");
  const rowBoth = await db.get("SELECT status, payment_state FROM invoices WHERE id = ?", [invBoth]);
  assert.deepEqual([rowBoth.status, rowBoth.payment_state], ["paid", "recorded"]);

  // A real Stripe payment on top of a recorded transfer is flagged as a possible double payment.
  const invTwice = await billing.createInvoice(db, founder, { companyId: realCo, description: "Twice (fictional)", amountCents: 10000 });
  await billing.sendHostedInvoice(db, founder, invTwice);
  await billing.recordPayment(db, founder, invTwice, "BANK-REF-BT-3");
  const refTwice = (await db.get("SELECT provider_ref FROM invoices WHERE id = ?", [invTwice])).provider_ref;
  await billing.applyStripeEvent(db, { id: `evt_twice_${tag}`, type: "invoice.paid", livemode: true, created: 1, data: { object: { id: refTwice, object: "invoice", status: "paid", amount_paid: 10000, metadata: { invoice_id: invTwice } } } });
  const flagged = await db.all("SELECT id FROM notifications WHERE title = ?", [`Possible double payment: ${(await db.get("SELECT number FROM invoices WHERE id = ?", [invTwice])).number}`]);
  assert.ok(flagged.length > 0, "staff are told about a possible double payment");

  // Stripe only: the page, no bank details.
  const invPage = await billing.createInvoice(db, founder, { companyId: realCo, description: "Page only (fictional)", amountCents: 40000 });
  await billing.sendHostedInvoice(db, founder, invPage, { methods: "stripe" });
  const cP = await find(realCo, invPage);
  assert.equal(cP.paymentMethods, "stripe");
  assert.ok(cP.paymentUrl);
  assert.equal(cP.remittance, null, "Stripe only: no bank details");
  await drainAll(db);
  const mailP = await db.get("SELECT body FROM communications WHERE correlation_id = ?", [invPage]);
  assert.doesNotMatch(mailP.body, /Example Bank/);

  // Bank transfer only is the manual issue, never a payment page.
  const invBad = await billing.createInvoice(db, founder, { companyId: realCo, description: "Wrong path (fictional)", amountCents: 1000 });
  await assert.rejects(billing.sendHostedInvoice(db, founder, invBad, { methods: "bank_transfer" }), /Bank transfer only/);
  assert.equal((await db.get("SELECT status FROM invoices WHERE id = ?", [invBad])).status, "draft", "nothing issued");

  // Test mode: both is offered, but a test-mode invoice never shows real bank details.
  process.env.STRIPE_SECRET_KEY = "sk_test_fake_" + tag;
  delete process.env.PAYMENTS_LIVE;
  live = false;
  const invTm = await billing.createInvoice(db, founder, { companyId: realCo, description: "Test mode (fictional)", amountCents: 3000 });
  const sentTm = await billing.sendHostedInvoice(db, founder, invTm);
  assert.equal(sentTm.methods, "both");
  const cTm = await find(realCo, invTm);
  assert.equal(cTm.testMode, true);
  assert.equal(cTm.remittance.kind, "test", "Stripe test mode: no bank details");

  /* ---- Template rendering escapes and keeps the block together ---- */
  const r = email.renderTemplate("invoice_available", {
    name: "Dana",
    number: "INV-7",
    description: "Fictional",
    amountCents: 1000,
    currency: "USD",
    remittance: { kind: "instructions", lines: ["Bank: <b>Example</b>"], reference: "INV-7" },
  });
  assert.match(r.html, /Bank: &lt;b&gt;Example&lt;\/b&gt;/, "lines are escaped");
  assert.match(r.text, /Bank transfer\nBank: <b>Example<\/b>\nPayment reference: INV-7/, "plain-text part carries the block");
  const rc = email.renderTemplate("invoice_available", { name: "Dana", number: "INV-8", description: "Fictional", amountCents: 1000, currency: "USD", remittance: { kind: "contact", reference: "INV-8", note: bt.CONTACT_FOR_PAYMENT } });
  assert.match(rc.text, /Contact us for payment details\./);
  assert.match(rc.text, /quote INV-8 as the payment reference/);

  /* ---- Readiness names the gate ---- */
  const { readiness } = S("readiness");
  delete process.env.BANK_TRANSFER_INSTRUCTIONS;
  let g = (await readiness(db, founder)).gates.find((x) => x.name === "Bank-transfer remittance details");
  assert.ok(g, "readiness lists bank-transfer details");
  assert.equal(g.status, "founder", "unset outside production: founder supplies it");
  process.env.BANK_TRANSFER_INSTRUCTIONS = BANK;
  g = (await readiness(db, founder)).gates.find((x) => x.name === "Bank-transfer remittance details");
  assert.equal(g.status, "manual", "set: reconciled by a person");
  assert.doesNotMatch(JSON.stringify(g), /Example Bank/, "readiness never echoes the details");
}

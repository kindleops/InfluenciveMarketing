/* Billing schedules (Phase X): an executed agreement's milestone lines become a billing
   schedule raised when the client accepts each milestone; its monthly lines become a
   recurring plan whose cycles are scheduled events in the outbox; credit notes; the
   reconciliation report. Fictional companies only; amounts are fixtures, not prices.
   No network: Stripe goes through a fake transport. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const ENV_KEYS = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "PAYMENTS_LIVE", "OUTBOUND_EMAIL", "RESEND_API_KEY"];

module.exports = async function run(url) {
  const saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  const stripe = S("payments/stripe");
  const realFetch = stripe.transport.fetch;
  try {
    for (const k of ENV_KEYS) delete process.env[k];
    await body(url);
  } finally {
    stripe.transport.fetch = realFetch;
    for (const k of ENV_KEYS) saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]);
  }
};

async function body(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb, now } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const crm = S("crm");
  const proposals = S("proposals");
  const agreements = S("agreements");
  const delivery = S("delivery");
  const billing = S("billing");
  const schedule = S("payments/schedule");
  const recon = S("payments/reconciliation");
  const stripe = S("payments/stripe");
  const wh = S("webhooks");
  const { setPolicy } = S("policy");
  const { TEMPLATES } = S("lifecycle");
  const { drainAll } = S("handlers");
  const tag = Math.random().toString(36).slice(2, 7);

  /* ---- Pure date helpers ---- */
  assert.equal(schedule.nextCycleDate("2027-01-31", "monthly", 28), "2027-02-28");
  assert.equal(schedule.nextCycleDate("2027-11-05", "monthly", 5), "2027-12-05");
  assert.equal(schedule.nextCycleDate("2027-12-05", "monthly", 5), "2028-01-05", "year rolls over");
  assert.equal(schedule.nextCycleDate("2027-11-01", "quarterly", 1), "2028-02-01");
  assert.equal(schedule.nextCycleDate("2027-03-10", "annual", 10), "2028-03-10");
  assert.equal(schedule.periodOf("2027-05-10", "monthly"), "2027-05");
  assert.equal(schedule.periodOf("2027-05-10", "quarterly"), "2027-Q2");
  assert.equal(schedule.periodOf("2027-12-01", "quarterly"), "2027-Q4");
  assert.equal(schedule.periodOf("2027-05-10", "annual"), "2027");

  /* ---- People ---- */
  const founderId = await users.createUser(db, { email: `founder-${tag}@test.invalid`, name: "Bill Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const salesId = await users.createUser(db, { email: `sales-${tag}@test.invalid`, name: "Bill Sales", kind: "staff", staffRole: "sales", password: "correct horse battery" });
  const founder = { kind: "staff", id: founderId, name: "Bill Founder", email: "", role: "founder" };
  const sales = { kind: "staff", id: salesId, name: "Bill Sales", email: "", role: "sales" };

  /* ---- An engagement taken through to an executed agreement ---- */
  const phases = TEMPLATES.ai_automation.phases;
  const inquiry = {
    building: "Fictional test: vendor invoices are keyed by hand into two systems.",
    needs: ["automation", "ai"], size: "11-50", scope: "50-100", timeline: "1-3",
    name: "Ola Test", email: `ola-${tag}@schedule-test.invalid`, company: `Fictional Schedule Co ${tag}`, role: "Finance lead", website: "",
    details: { stack: [], stackOther: "", challenges: "Manual keying.", outcomes: "Invoices posted automatically with approval.", notes: "" },
    context: null, attribution: {},
  };
  const { opportunityId } = await crm.ingestInquiry(db, inquiry, { isTest: true });
  await drainAll(db);
  await crm.updateOpportunity(db, founder, opportunityId, { owner_id: salesId });
  const proId = await proposals.createProposal(db, sales, opportunityId);
  const pv = (await proposals.getProposal(db, proId)).versions[0].content;
  pv.investment.lines = [
    { label: "Deposit (fictional)", amountCents: 111100, cadence: "milestone" },
    { label: phases[1], amountCents: 222200, cadence: "milestone" },
    { label: "Operate and tune (fictional)", amountCents: 33300, cadence: "monthly" },
  ];
  pv.understanding = "Fictional test engagement.";
  pv.challenges = ["Manual keying"];
  pv.objectives = ["Automatic posting"];
  await proposals.saveVersion(db, sales, proId, pv, "Priced (fixtures)");
  await proposals.submitForReview(db, sales, proId);
  await proposals.approveProposal(db, founder, proId);
  const link = await proposals.shareProposal(db, sales, proId, 14);
  await proposals.acceptProposal(db, link, { name: "Ola Test", title: "Finance lead", email: inquiry.email, confirm: true });
  await drainAll(db);
  const agrId = await agreements.prepareAgreement(db, sales, opportunityId, "sow");
  await agreements.sendForSignature(db, sales, agrId, "test", { name: "Ola Test", email: inquiry.email });
  await agreements.testAdapterSign(db, sales, agrId);
  await agreements.recordExecution(db, founder, agrId);
  const ran = await drainAll(db);
  assert.ok(ran.some((r) => r.type === "agreement.executed" && r.status === "done"), `executed handlers done: ${JSON.stringify(ran.filter((r) => r.status !== "done"))}`);
  const project = await db.get("SELECT * FROM projects WHERE agreement_id = ?", [agrId]);
  const ms = await db.all("SELECT * FROM milestones WHERE project_id = ? ORDER BY position", [project.id]);

  /* ---- Milestone schedule ---- */
  let items = await db.all("SELECT * FROM billing_schedule_items WHERE agreement_id = ? ORDER BY position", [agrId]);
  assert.equal(items.length, 2, "one schedule item per milestone line");
  assert.equal(items[0].milestone_id, null, "no milestone of that name, counts differ: left for a person (never guessed)");
  assert.equal(items[1].milestone_id, ms[1].id, "linked by milestone name");
  assert.equal(Number(items[1].amount_cents), 222200, "amount from the approved proposal line");
  assert.equal(Number(items[0].is_test), 1, "classified as test with its company");
  // Re-running the handler changes nothing.
  assert.match(await schedule.scheduleFromAgreement(db, agrId), /^0 schedule item/);
  assert.equal((await db.all("SELECT id FROM billing_plans WHERE agreement_id = ?", [agrId])).length, 1, "one plan per agreement");

  // Client accepts milestone 2's deliverable → milestone.completed → draft invoice.
  const raw = await delivery.issueInvitation(db, founder, project.company_id, inquiry.email, "Ola Test", "owner");
  const clientId = await delivery.acceptInvitation(db, raw, { name: "Ola Test", password: "another long password" });
  const client = { kind: "client", id: clientId, name: "Ola Test", email: inquiry.email, companyId: project.company_id, role: "owner", memberships: [] };
  const del = await delivery.addDeliverable(db, founder, project.id, { title: "Process map (fictional)", milestoneId: ms[1].id });
  await delivery.submitDeliverable(db, founder, del);
  await delivery.decideDeliverable(db, client, del, "approved");
  const afterAccept = await drainAll(db);
  assert.ok(afterAccept.some((r) => r.type === "milestone.completed" && r.status === "done"));
  items = await db.all("SELECT * FROM billing_schedule_items WHERE agreement_id = ? ORDER BY position", [agrId]);
  assert.equal(items[1].status, "invoiced");
  const msInv = await db.get("SELECT * FROM invoices WHERE id = ?", [items[1].invoice_id]);
  assert.equal(msInv.status, "draft", "raised as a draft: issuing needs authority");
  assert.equal(msInv.kind, "milestone");
  assert.equal(Number(msInv.amount_cents), 222200);
  assert.equal(msInv.schedule_item_id, items[1].id);
  assert.equal(msInv.description, `${project.ref} milestone: ${ms[1].name}`, "same description as the manual milestone path");
  await assert.rejects(billing.createMilestoneInvoice(db, founder, { milestoneId: ms[1].id, amountCents: 1 }), /already invoiced/, "the manual path refuses a second invoice");
  assert.equal((await schedule.invoiceAcceptedMilestone(db, ms[1].id)).includes("no scheduled charge"), true, "re-delivery of the event raises nothing");
  assert.ok(await db.get("SELECT id FROM notifications WHERE title LIKE ?", [`Invoice ready to issue: ${msInv.number}%`]), "leadership told to issue");

  // The unlinked deposit: sales cannot raise it; a person with invoice.write raises it.
  await assert.rejects(schedule.raiseScheduleItem(db, sales, items[0].id), /permission|role/i);
  const depInv = await schedule.raiseScheduleItem(db, founder, items[0].id);
  assert.equal((await db.get("SELECT description FROM invoices WHERE id = ?", [depInv])).description.includes("Deposit (fictional)"), true);
  await assert.rejects(schedule.raiseScheduleItem(db, founder, items[0].id), /already/);

  // Linking an item to a milestone the client already accepted raises at once (a third, manual item).
  await db.run("INSERT INTO billing_schedule_items (id, agreement_id, company_id, project_id, position, label, amount_cents, currency, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?, 'scheduled', ?, ?)", [`bsi_x_${tag}`, agrId, project.company_id, project.id, 9, "Extra (fictional)", 4400, "USD", now(), now()]);
  await delivery.setMilestoneStatus(db, founder, ms[3].id, "done");
  assert.match(await schedule.linkScheduleItem(db, founder, `bsi_x_${tag}`, ms[3].id), /draft raised/);

  /* ---- Recurring plan from the monthly line ---- */
  const plan = await db.get("SELECT * FROM billing_plans WHERE agreement_id = ?", [agrId]);
  assert.equal(plan.cadence, "monthly");
  assert.equal(Number(plan.amount_cents), 33300);
  const firstPeriod = schedule.periodOf(plan.created_at.slice(0, 10), "monthly");
  let cycle = await db.all("SELECT * FROM invoices WHERE plan_id = ? ORDER BY period", [plan.id]);
  assert.equal(cycle.length, 1, "first cycle (monthly in advance) raised at execution");
  assert.equal(cycle[0].period, firstPeriod);
  assert.equal(cycle[0].kind, "retainer");
  assert.equal(cycle[0].status, "draft");
  assert.equal(plan.next_invoice_on > schedule.today(), true, "plan advanced to the next cycle date");
  const pending = await db.all("SELECT * FROM events WHERE type = 'billing.cycle_due' AND correlation_id = ? AND status = 'pending'", [plan.id]);
  assert.equal(pending.length, 1, "exactly one future cycle waiting in the outbox");
  assert.equal(pending[0].next_attempt_at.slice(0, 10), plan.next_invoice_on, "held until the cycle date");
  assert.equal((await drainAll(db)).filter((r) => r.type === "billing.cycle_due").length, 0, "a future cycle never runs early");
  assert.equal((await S("handlers").drain(db, { onlyIds: [pending[0].id] })).length, 0, "not even when drained by id");
  // Unique per plan and period.
  await assert.rejects(billing.draftInvoice(db, founder, { companyId: plan.company_id, description: "dup", amountCents: 1, planId: plan.id, period: firstPeriod }), /unique|constraint|duplicate/i);

  // The date arrives: the scheduled runner raises the next period once.
  await db.run("UPDATE events SET next_attempt_at = ? WHERE id = ?", [now(), pending[0].id]);
  await drainAll(db);
  cycle = await db.all("SELECT * FROM invoices WHERE plan_id = ? ORDER BY period", [plan.id]);
  assert.equal(cycle.length, 2);
  const p2 = await db.get("SELECT * FROM billing_plans WHERE id = ?", [plan.id]);
  assert.equal(cycle[1].period, schedule.periodOf(plan.next_invoice_on, "monthly"));
  assert.equal(p2.next_invoice_on, schedule.nextCycleDate(plan.next_invoice_on, "monthly", Number(plan.anchor_day)));
  assert.match(await schedule.runBillingCycle(db, { planId: plan.id, revision: 1, period: cycle[1].period }), /already advanced/, "a replayed cycle is a no-op");

  // Pause: a cycle scheduled before the change is stale. Resume skips paused periods.
  await assert.rejects(schedule.setPlanStatus(db, founder, plan.id, "paused", ""), /why/);
  await schedule.setPlanStatus(db, founder, plan.id, "paused", "Client asked to pause (fictional)");
  const stale = await db.get("SELECT * FROM events WHERE type = 'billing.cycle_due' AND correlation_id = ? AND status = 'pending'", [plan.id]);
  await db.run("UPDATE events SET next_attempt_at = ? WHERE id = ?", [now(), stale.id]);
  await drainAll(db);
  assert.equal((await db.all("SELECT id FROM invoices WHERE plan_id = ?", [plan.id])).length, 2, "nothing raised while paused");
  assert.match((await db.get("SELECT detail FROM executions WHERE event_id = ?", [stale.id])).detail, /paused/);
  await schedule.setPlanStatus(db, founder, plan.id, "active", "");
  const p3 = await db.get("SELECT * FROM billing_plans WHERE id = ?", [plan.id]);
  assert.equal(Number(p3.revision), 3);
  assert.match(await schedule.runBillingCycle(db, { planId: plan.id, revision: 1, period: schedule.periodOf(p3.next_invoice_on, "monthly") }), /stale/, "old-revision cycle refused");
  assert.equal((await db.all("SELECT id FROM events WHERE type = 'billing.cycle_due' AND correlation_id = ? AND status = 'pending'", [plan.id])).length, 1, "resume schedules one new cycle");
  await schedule.setPlanStatus(db, founder, plan.id, "cancelled", "Engagement ended (fictional)");
  await assert.rejects(schedule.setPlanStatus(db, founder, plan.id, "active", ""), /cancelled/);

  /* ---- A plan entered by a person: quarterly, catching up from a past start ---- */
  const t = now();
  const realCo = `co_${tag}_real`;
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 0, ?, ?)", [realCo, `Fictional Retainer Co ${tag}`, t, t]);
  await db.run("INSERT INTO contacts (id, company_id, name, email, created_at, updated_at) VALUES (?,?,?,?,?,?)", [`ct_${realCo}`, realCo, "Billing Contact", `billing-${tag}@example.invalid`, t, t]);
  const d = new Date();
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 7, 1)).toISOString().slice(0, 10);
  await assert.rejects(schedule.createBillingPlan(db, sales, { companyId: realCo, label: "x", amountCents: 1, cadence: "monthly", startOn: start }), /permission|role/i);
  await assert.rejects(schedule.createBillingPlan(db, founder, { companyId: realCo, label: "x", amountCents: 1, cadence: "weekly", startOn: start }), /monthly, quarterly or annual/);
  await assert.rejects(schedule.createBillingPlan(db, founder, { companyId: realCo, label: "x", amountCents: 1, cadence: "monthly", startOn: "2027-02-30" }), /date/);
  const qPlan = await schedule.createBillingPlan(db, founder, { companyId: realCo, label: "Managed automation (fictional)", amountCents: 50000, cadence: "quarterly", startOn: start });
  await drainAll(db);
  const qInv = await db.all("SELECT period, description, status FROM invoices WHERE plan_id = ? ORDER BY period", [qPlan]);
  assert.equal(qInv.length, 3, `three quarterly cycles since ${start}: ${qInv.map((i) => i.period).join(", ")}`);
  assert.ok(qInv.every((i) => /-Q[1-4]$/.test(i.period) && i.status === "draft" && i.description.startsWith("Quarterly services")));

  /* ---- Policy set to auto: the schedule issues on its own ---- */
  await setPolicy(db, "invoice.issue", "auto", [], founderId);
  const aPlan = await schedule.createBillingPlan(db, founder, { companyId: realCo, label: "Monitoring (fictional)", amountCents: 7000, cadence: "monthly", startOn: schedule.today() });
  await drainAll(db);
  assert.equal((await db.get("SELECT status FROM invoices WHERE plan_id = ?", [aPlan])).status, "issued", "issued by the system only because policy says auto");
  await setPolicy(db, "invoice.issue", "approval", ["founder", "executive"], founderId);

  // A retainer recorded by hand for the same month is adopted, not duplicated.
  const nextMonth = schedule.nextCycleDate(schedule.today(), "monthly", 2);
  const manual = await billing.createRetainerInvoice(db, founder, { companyId: realCo, amountCents: 8000, period: nextMonth.slice(0, 7) });
  const mPlan = await schedule.createBillingPlan(db, founder, { companyId: realCo, label: "Support (fictional)", amountCents: 8000, cadence: "monthly", startOn: nextMonth });
  const mEvt = await db.get("SELECT id FROM events WHERE correlation_id = ? AND status = 'pending'", [mPlan]);
  await db.run("UPDATE events SET next_attempt_at = ? WHERE id = ?", [now(), mEvt.id]);
  await drainAll(db);
  assert.equal((await db.get("SELECT plan_id FROM invoices WHERE id = ?", [manual.id])).plan_id, mPlan, "manual retainer adopted by the plan");
  assert.equal((await db.all("SELECT id FROM invoices WHERE plan_id = ?", [mPlan])).length, 1);

  /* ---- Credit notes (manual) ---- */
  const inv1 = await billing.createInvoice(db, founder, { companyId: realCo, description: "Credit test (fictional)", amountCents: 10000 });
  await assert.rejects(billing.creditInvoice(db, founder, inv1, { amountCents: 100, reason: "x" }), /issued or paid/, "drafts cannot be credited");
  await billing.issueInvoice(db, founder, inv1);
  await assert.rejects(billing.creditInvoice(db, sales, inv1, { amountCents: 100, reason: "x" }), /permission|role/i);
  await assert.rejects(billing.creditInvoice(db, founder, inv1, { amountCents: 100, reason: " " }), /why/);
  const before = await billing.revenue(db);
  const cn = await billing.creditInvoice(db, founder, inv1, { amountCents: 2500, reason: "Scope reduced (fictional)" });
  assert.match(cn.number, /^CRN-\d{4}$/);
  await assert.rejects(billing.creditInvoice(db, founder, inv1, { amountCents: 7501, reason: "too much" }), /more than can be credited/);
  const afterCredit = await billing.revenue(db);
  assert.equal(before.outstanding - afterCredit.outstanding, 2500, "outstanding is net of credits");
  assert.equal(afterCredit.credited - before.credited, 2500);
  assert.equal(afterCredit.invoiced, before.invoiced, "invoiced stays gross; credits reported separately");
  const clientView = await billing.clientInvoices(db, { kind: "client", id: "usr_x", name: "A", email: "", companyId: realCo, role: "owner", memberships: [] });
  assert.equal(clientView.find((i) => i.id === inv1).amountCreditedCents, 2500, "the client sees the credit");

  /* ---- Credit notes on a Stripe-hosted invoice (test mode, fake transport) ---- */
  const requests = [];
  const store = new Map();
  let seq = 0;
  const remote = new Map(); // in_… → status
  stripe.transport.fetch = async (u, init) => {
    const path = u.replace(stripe.STRIPE_API, "").split("?")[0];
    const params = new URLSearchParams(init.body ?? "");
    requests.push({ method: init.method, path, headers: init.headers, params });
    const key = init.headers["Idempotency-Key"];
    if (key && store.has(key)) return new Response(JSON.stringify(store.get(key)), { status: 200 });
    let out;
    if (path === "/customers") out = { id: `cus_${++seq}` };
    else if (path === "/invoices") out = { id: `in_${tag}_${++seq}`, object: "invoice", status: "draft", livemode: false, metadata: {} };
    else if (path === "/invoiceitems") out = { id: `ii_${++seq}` };
    else if (/\/finalize$/.test(path)) {
      const id = path.split("/")[2];
      remote.set(id, "open");
      out = { id, object: "invoice", status: "open", hosted_invoice_url: `https://invoice.stripe.test/${id}`, livemode: false, metadata: {} };
    } else if (path === "/credit_notes") out = { id: `cn_${++seq}`, object: "credit_note", amount: Number(params.get("amount") ?? params.get("credit_amount")), invoice: params.get("invoice"), livemode: false };
    else if (init.method === "GET" && path.startsWith("/invoices/")) {
      const id = path.split("/")[2];
      out = { id, object: "invoice", status: remote.get(id) ?? "open", amount_paid: remote.get(id) === "paid" ? 20000 : 0, livemode: false, metadata: {} };
    } else out = { error: { message: "unexpected" } };
    if (key) store.set(key, out);
    return new Response(JSON.stringify(out), { status: out.error ? 400 : 200 });
  };
  const inv2 = await billing.createInvoice(db, founder, { companyId: realCo, description: "Hosted (fictional)", amountCents: 20000 });
  await assert.rejects(billing.sendHostedInvoice(db, founder, inv2), /STRIPE_SECRET_KEY/);
  process.env.STRIPE_SECRET_KEY = "sk_test_fake_" + tag;
  await billing.sendHostedInvoice(db, founder, inv2);
  const hosted = await db.get("SELECT * FROM invoices WHERE id = ?", [inv2]);
  const cn2 = await billing.creditInvoice(db, founder, inv2, { amountCents: 5000, reason: "Goodwill (fictional)" });
  const cnReq = requests.find((r) => r.path === "/credit_notes");
  assert.equal(cnReq.headers["Idempotency-Key"], `${cn2.id}:credit_note.create`);
  assert.equal(cnReq.params.get("invoice"), hosted.provider_ref);
  assert.equal(cnReq.params.get("amount"), "5000", "open invoice: lowers the amount due");
  assert.equal(cnReq.params.get("credit_amount"), null);
  assert.ok(!requests.some((r) => /refunds|charges|payment_intents/.test(r.path)), "a credit never refunds or charges");
  assert.equal((await db.get("SELECT provider, provider_ref FROM credit_notes WHERE id = ?", [cn2.id])).provider, "stripe_test");

  /* ---- Reconciliation ---- */
  // A paid manual invoice, an overdue one, and a mismatch (paid in our records for less than invoiced).
  const paidInv = await billing.createInvoice(db, founder, { companyId: realCo, description: "Paid (fictional)", amountCents: 3000 });
  await billing.issueInvoice(db, founder, paidInv);
  await billing.recordPayment(db, founder, paidInv, "BANK-REF-RECON");
  const overdueInv = await billing.createInvoice(db, founder, { companyId: realCo, description: "Overdue (fictional)", amountCents: 4000, dueAt: "2020-01-01T00:00:00.000Z" });
  await billing.issueInvoice(db, founder, overdueInv);
  const badInv = await billing.createInvoice(db, founder, { companyId: realCo, description: "Short (fictional)", amountCents: 9000 });
  await billing.issueInvoice(db, founder, badInv);
  await db.run("UPDATE invoices SET status = 'paid', amount_paid_cents = 1000, payment_state = 'paid' WHERE id = ?", [badInv]);
  await assert.rejects(recon.reconciliation(db, { kind: "client", id: "x", name: "x", email: "", companyId: realCo, role: "owner", memberships: [] }), /permission|Forbidden/i);
  let rep = await recon.reconciliation(db, sales);
  const row = (i) => rep.rows.find((r) => r.id === i);
  assert.equal(row(paidInv).category, "paid");
  assert.equal(row(overdueInv).category, "overdue");
  assert.equal(row(badInv).category, "mismatched");
  assert.match(row(badInv).issues[0], /only 10\.00 USD collected/);
  assert.equal(row(inv1).balanceCents, 7500, "balance net of credit");
  assert.equal(row(inv2).test, true, "Stripe test-mode invoice listed …");
  assert.ok(rep.excludedTest >= 1);
  const liveCollected = rep.rows.filter((r) => !r.test).reduce((s, r) => s + r.paidCents, 0);
  assert.equal(rep.totals.collectedCents, liveCollected, "totals count live rows only");
  assert.ok(rep.rows.filter((r) => r.test).every((r) => r.id !== paidInv));
  assert.equal(rep.rows.some((r) => r.status === "draft"), false, "drafts are not reconciled");

  // Provider comparison: Stripe says paid, no webhook arrived here → mismatched with the fix named.
  remote.set(hosted.provider_ref, "paid");
  rep = await recon.reconciliation(db, founder, { compareProvider: true });
  assert.ok(rep.providerChecked >= 1);
  assert.equal(row(inv2).providerStatus, "paid");
  assert.equal(row(inv2).category, "mismatched");
  assert.match(row(inv2).issues.join(" "), /Sync from Stripe/);
  assert.ok(!requests.some((r) => r.method === "POST" && r.path.startsWith("/invoices/") && !/finalize$/.test(r.path)), "reconciliation only reads");

  // A verified event for an invoice we never issued is listed, not applied.
  const secret = "whsec_test_" + tag;
  process.env.STRIPE_WEBHOOK_SECRET = secret;
  const stray = JSON.stringify({ id: `evt_stray_${tag}`, type: "invoice.paid", livemode: false, created: 1, data: { object: { id: `in_unknown_${tag}`, object: "invoice", status: "paid", amount_paid: 1, metadata: {} } } });
  assert.equal((await billing.receiveStripeWebhook(db, stray, wh.signStripe(stray, secret))).body.status, "ignored");
  rep = await recon.reconciliation(db, founder);
  assert.ok(rep.providerEvents.some((e) => e.externalId === `evt_stray_${tag}`), "unmatched provider event surfaced");

  // The paid webhook settles it, idempotently; reconciliation then agrees.
  const paidEvt = JSON.stringify({ id: `evt_paid_${tag}`, type: "invoice.paid", livemode: false, created: 1, data: { object: { id: hosted.provider_ref, object: "invoice", status: "paid", amount_paid: 15000, livemode: false, metadata: { invoice_id: inv2 } } } });
  await billing.receiveStripeWebhook(db, paidEvt, wh.signStripe(paidEvt, secret));
  assert.equal((await billing.receiveStripeWebhook(db, paidEvt, wh.signStripe(paidEvt, secret))).body.duplicate, true);
  rep = await recon.reconciliation(db, founder);
  assert.equal(row(inv2).category, "paid", "15000 collected + 5000 credited = 20000 invoiced");
  assert.equal((await billing.revenue(db)).collected, 3000 + 1000, "collected: manual payments only; Stripe test-mode money never counts");
  assert.equal(rep.totals.collectedCents, 3000 + 1000, "reconciliation totals agree with revenue");
}

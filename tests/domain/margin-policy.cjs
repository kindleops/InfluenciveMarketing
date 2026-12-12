/* Margin policy: a minimum gross margin (floor) and a target gross margin,
   both founder-set, unset by default, validated as a pair and recorded on
   the timeline; the revenue center compares measured margin with both; a
   proposal with an estimated delivery cost below the floor cannot be
   approved or shared without a founder's margin exception, which an edit of
   the total or the cost voids. The values below are fictional test inputs,
   not policy. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

async function run(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const crm = S("crm");
  const proposals = S("proposals");
  const st = S("commercial/state");
  const M = S("commercial/margin");
  const { revenueCenter } = S("commercial/revenue-center");
  const tag = Math.random().toString(36).slice(2, 7);
  const mk = async (role) => {
    const uid = await users.createUser(db, { email: `${role}-mp-${tag}@test.invalid`, name: `Test ${role}`, kind: "staff", staffRole: role, password: "correct horse battery" });
    return { kind: "staff", id: uid, name: `Test ${role}`, email: "", role };
  };
  const founder = await mk("founder");
  const exec = await mk("executive");
  const sales = await mk("sales");
  const engineer = await mk("engineer");

  // Fictional values for the test only.
  const FLOOR = 30;
  const TARGET = 45;

  /* ---- Policy: unset, founder only, validated as a pair ---- */
  assert.deepEqual(await M.getMarginPolicy(db), { minimumPct: null, targetPct: null }, "nothing is set by default");
  await assert.rejects(M.setMarginPolicy(db, exec, { minimumPct: FLOOR, targetPct: TARGET }), /founder/i, "executives cannot set it");
  await assert.rejects(M.setMarginPolicy(db, sales, { minimumPct: FLOOR }), /founder/i, "sales cannot set it");
  await assert.rejects(M.setMarginPolicy(db, founder, { minimumPct: TARGET, targetPct: FLOOR }), /floor.*cannot be above/i, "floor above target refused");
  for (const bad of [0, 100, -1, 101, Number.NaN]) await assert.rejects(M.setMarginPolicy(db, founder, { minimumPct: bad }), /above 0 and below 100|number/i, `range: ${bad}`);
  await assert.rejects(M.setMarginPolicy(db, founder, { targetPct: "40" }), /number/i, "text is not a number");
  assert.deepEqual(await M.getMarginPolicy(db), { minimumPct: null, targetPct: null }, "refused changes store nothing");

  await M.setMarginPolicy(db, founder, { minimumPct: FLOOR, targetPct: TARGET });
  assert.deepEqual(await M.getMarginPolicy(db), { minimumPct: FLOOR, targetPct: TARGET });
  let acts = await db.all("SELECT summary, detail FROM activities WHERE kind = 'commercial.margin_policy_set' ORDER BY at, id");
  assert.equal(acts.length, 1, "one timeline entry per change");
  assert.match(acts[0].summary, /Minimum gross margin \(floor\): not set → 30%/);
  assert.match(acts[0].summary, /Target gross margin: not set → 45%/);
  assert.deepEqual(JSON.parse(acts[0].detail).margin_minimum_pct, { from: null, to: FLOOR });
  await M.setMarginPolicy(db, founder, { targetPct: TARGET + 5 });
  acts = await db.all("SELECT summary, detail FROM activities WHERE kind = 'commercial.margin_policy_set' ORDER BY at, id");
  assert.equal(acts.length, 2);
  assert.match(acts[1].summary, /Target gross margin: 45% → 50%/, "old → new recorded");
  assert.doesNotMatch(acts[1].summary, /Minimum/, "an unchanged value is not reported as changed");
  await assert.rejects(M.setMarginPolicy(db, founder, { minimumPct: TARGET + 10 }), /cannot be above/, "a floor above the stored target is refused");
  assert.equal((await M.setMarginPolicy(db, founder, { minimumPct: FLOOR })).changed, false, "same value: no change, no entry");
  assert.equal((await db.all("SELECT id FROM activities WHERE kind = 'commercial.margin_policy_set'")).length, 2);
  await M.setMarginPolicy(db, founder, { targetPct: TARGET });

  /* ---- Pure classification ---- */
  const P = { minimumPct: FLOOR, targetPct: TARGET };
  assert.equal(M.classifyMeasuredMargin(null, P), "not_measured");
  assert.equal(M.classifyMeasuredMargin(FLOOR - 0.1, P), "below_floor");
  assert.equal(M.classifyMeasuredMargin(FLOOR, P), "below_target", "at the floor is not below it");
  assert.equal(M.classifyMeasuredMargin(TARGET, P), "on_target", "at the target is on target");
  assert.equal(M.classifyMeasuredMargin(TARGET + 20, P), "on_target");
  assert.equal(M.classifyMeasuredMargin(10, { minimumPct: null, targetPct: null }), "policy_not_set");
  assert.equal(M.classifyMeasuredMargin(FLOOR + 1, { minimumPct: FLOOR, targetPct: null }), "above_floor");
  assert.equal(M.grossMarginPct(0, 0), null);
  // Rounded down, so a margin a hair under the floor never rounds up past it.
  assert.equal(M.grossMarginPct(1_000_000, 700_400), 29.9, "29.96 rounds down to 29.9");
  assert.equal(M.marginBand(M.grossMarginPct(1_000_000, 700_400), { minimumPct: 30, targetPct: null }), "below_floor");
  assert.equal(M.grossMarginPct(100_000, 70_000), 30, "exact values stay exact");

  /* ---- Revenue center ---- */
  let rc = await revenueCenter(db, { windowDays: 90 });
  assert.equal(rc.economics.marginStatus, "not_measured", "no costs: not measured, as before");
  assert.deepEqual(rc.economics.marginPolicy, P);
  const coId = `co_mp_${tag}`;
  const t = new Date().toISOString();
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?,?,?,?,?)", [coId, `Margin Co ${tag}`, "client", 0, t, t]);
  await db.run("INSERT INTO invoices (id, number, company_id, description, amount_cents, currency, status, provider, paid_at, created_at, amount_paid_cents) VALUES (?,?,?,?,?,?,?,?,?,?,?)", [`inv_mp_${tag}`, `MP-${tag}`, coId, "Fictional", 100_000, "USD", "paid", "manual", t, t, 100_000]);
  await st.recordCost(db, founder, { incurredOn: t.slice(0, 10), category: "delivery", amountCents: 80_000 });
  rc = await revenueCenter(db, { windowDays: 90 });
  assert.equal(rc.economics.grossMarginPct, 20);
  assert.equal(rc.economics.marginStatus, "below_floor", "under the floor is flagged");
  // Lower the fictional cost in place to walk through the other bands.
  await db.run("UPDATE commercial_costs SET amount_cents = ? WHERE amount_cents = ?", [60_000, 80_000]);
  rc = await revenueCenter(db, { windowDays: 90 });
  assert.equal(rc.economics.grossMarginPct, 40);
  assert.equal(rc.economics.marginStatus, "below_target", "between floor and target");
  await db.run("UPDATE commercial_costs SET amount_cents = ? WHERE amount_cents = ?", [50_000, 60_000]);
  assert.equal((await revenueCenter(db, { windowDays: 90 })).economics.marginStatus, "on_target");

  /* ---- Proposals ---- */
  const inquiry = (n) => ({
    building: "Fictional test: margin checks on proposals.", needs: ["automation"], size: "11-50", scope: "50-100", timeline: "1-3",
    name: "Casey Test", email: `casey-${n}-${tag}@margin-test.invalid`, company: `Margin Test Co. ${n} ${tag}`, role: "COO",
    details: { stack: [], stackOther: "", challenges: "Fictional.", outcomes: "Fictional.", notes: "" }, context: {}, attribution: {},
  });
  const TOTAL = 1_000_000;
  const priced = async (n, total = TOTAL) => {
    const { opportunityId } = await crm.ingestInquiry(db, inquiry(n), { isTest: true });
    const pid = await proposals.createProposal(db, sales, opportunityId, "automation");
    const base = (await proposals.getProposal(db, pid)).versions[0].content;
    const ready = { ...base, understanding: "Fictional understanding.", challenges: ["Fictional"], objectives: ["Fictional"], investment: { ...base.investment, lines: [{ label: "Build", amountCents: total, cadence: "one_time" }] } };
    await proposals.saveVersion(db, sales, pid, ready, "Priced (fictional)");
    return { pid, ready };
  };
  const row = (pid) => db.get("SELECT * FROM proposals WHERE id = ?", [pid]);
  const check = async (pid) => proposals.proposalMargin(db, await row(pid));

  // No cost entered: the existing flow is unchanged and says so.
  const a = await priced("a");
  assert.equal((await check(a.pid)).status, "not_checked");
  assert.match((await check(a.pid)).message, /not checked/i);
  await proposals.submitForReview(db, sales, a.pid);
  await proposals.approveProposal(db, founder, a.pid);
  assert.ok(await proposals.shareProposal(db, sales, a.pid, 14), "shares without a cost");

  // Entering the cost: proposal writers only, whole non-negative cents.
  const b = await priced("b");
  await assert.rejects(proposals.setDeliveryCost(db, engineer, b.pid, 1), /permission/i, "no proposal.write, no cost");
  for (const bad of [-1, 1.5, Number.NaN]) await assert.rejects(proposals.setDeliveryCost(db, sales, b.pid, bad), /whole, non-negative cents/, `cost ${bad}`);
  await proposals.setDeliveryCost(db, sales, b.pid, 800_000); // fictional: margin under the floor
  let m = await check(b.pid);
  assert.equal(m.status, "below_floor");
  assert.equal(m.marginPct, 20);
  assert.equal(m.blocked, true);
  assert.ok(await db.get("SELECT id FROM activities WHERE entity_id = ? AND kind = 'proposal.delivery_cost_set'", [b.pid]), "cost change on the timeline");
  await proposals.submitForReview(db, sales, b.pid);
  await assert.rejects(proposals.approveProposal(db, founder, b.pid), /below the minimum gross margin \(floor\)/, "below the floor: approval blocked");
  await assert.rejects(proposals.approveProposal(db, founder, b.pid, { exception: "A commercial exception is not a margin exception." }), /floor/, "a pricing exception does not cover the floor");

  // The founder's exception: founder only, with a reason; it allows issuing.
  await assert.rejects(proposals.recordMarginException(db, exec, b.pid, "Strategic first client (fictional)."), /founder/i, "executives cannot");
  await assert.rejects(proposals.recordMarginException(db, founder, b.pid, "short"), /reason/i, "reason required");
  await proposals.recordMarginException(db, founder, b.pid, "Strategic first client in a new sector (fictional).");
  m = await check(b.pid);
  assert.equal(m.blocked, false);
  assert.ok(m.exception, "exception applies");
  assert.ok(await db.get("SELECT id FROM activities WHERE entity_id = ? AND kind = 'proposal.margin_exception'", [b.pid]), "exception on the timeline");
  await proposals.approveProposal(db, founder, b.pid);
  await proposals.shareProposal(db, sales, b.pid, 14);

  // A text-only edit keeps the exception; editing the cost voids it.
  await proposals.saveVersion(db, sales, b.pid, { ...b.ready, understanding: "Reworded (fictional)." }, "Wording only");
  assert.ok((await check(b.pid)).exception, "same total: exception still applies");
  await proposals.setDeliveryCost(db, sales, b.pid, 810_000);
  m = await check(b.pid);
  assert.equal(m.exception, null);
  assert.equal(m.blocked, true, "cost edited: exception void, blocked again");
  assert.equal((await row(b.pid)).margin_exception_at, null);
  assert.ok(await db.get("SELECT id FROM activities WHERE entity_id = ? AND kind = 'proposal.margin_exception_voided'", [b.pid]), "voiding on the timeline");
  await assert.rejects(proposals.approveProposal(db, founder, b.pid), /floor/);

  // Editing the total voids it too (a discount is just a lower final total).
  await proposals.recordMarginException(db, founder, b.pid, "Accepted for this pilot only (fictional).");
  await proposals.saveVersion(db, sales, b.pid, { ...b.ready, investment: { ...b.ready.investment, lines: [{ label: "Build (reduced)", amountCents: TOTAL - 50_000, cadence: "one_time" }] } }, "Discounted");
  assert.equal((await check(b.pid)).exception, null, "total edited: exception void");
  assert.equal((await check(b.pid)).blocked, true);
  assert.equal((await db.all("SELECT id FROM activities WHERE entity_id = ? AND kind = 'proposal.margin_exception_voided'", [b.pid])).length, 2);

  // Between floor and target: allowed, with a warning.
  const c = await priced("c");
  await proposals.setDeliveryCost(db, sales, c.pid, 600_000);
  m = await check(c.pid);
  assert.equal(m.status, "below_target");
  assert.equal(m.blocked, false);
  assert.match(m.message, /below the target/i);
  await assert.rejects(proposals.recordMarginException(db, founder, c.pid, "Not needed here (fictional)."), /only needed when/i);
  await proposals.approveProposal(db, founder, c.pid);
  await proposals.shareProposal(db, sales, c.pid, 14);
  const shared = await db.get("SELECT detail FROM activities WHERE entity_id = ? AND kind = 'proposal.shared'", [c.pid]);
  assert.equal(JSON.parse(shared.detail).margin, "below_target", "the warning travels with the share record");

  // At or above target.
  await proposals.setDeliveryCost(db, sales, c.pid, 400_000);
  assert.equal((await check(c.pid)).status, "on_target");
  // Clearing the cost: not checked again.
  await proposals.setDeliveryCost(db, sales, c.pid, null);
  assert.equal((await check(c.pid)).status, "not_checked");

  // Pure check: nothing priced but a cost → below the floor.
  assert.equal(M.checkProposalMargin({ totalCents: 0, costCents: 1, policy: P, exception: null }).status, "below_floor");
  assert.equal(M.checkProposalMargin({ totalCents: 0, costCents: 0, policy: P, exception: null }).status, "not_checked");
  assert.equal(M.checkProposalMargin({ totalCents: 100, costCents: 90, policy: { minimumPct: null, targetPct: null }, exception: null }).blocked, false, "no policy: never blocks");

  console.log(`${db.dialect}: margin policy OK`);
}
module.exports = run;

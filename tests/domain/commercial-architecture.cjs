/* Commercial architecture: the service register is consistent with the site,
   offerings and pricing policies; bands, deliverability and agent authority
   need the right people and never take effect by being written down; the
   revenue center reports costs it has and says when it has none. Fictional data. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

async function run(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const { registerIntegrity } = S("commercial/integrity");
  const reg = S("commercial/register");
  const auth = S("commercial/authority");
  const st = S("commercial/state");
  const { revenueCenter } = S("commercial/revenue-center");
  const tag = Math.random().toString(36).slice(2, 7);
  const mk = async (role) => {
    const uid = await users.createUser(db, { email: `${role}-ca-${tag}@test.invalid`, name: `Test ${role}`, kind: "staff", staffRole: role, password: "correct horse battery" });
    return { kind: "staff", id: uid, name: `Test ${role}`, email: "", role };
  };
  const founder = await mk("founder");
  const exec = await mk("executive");
  const sales = await mk("sales");

  /* ---- Register integrity ---- */
  assert.deepEqual(registerIntegrity(), [], "register matches public pages, offerings and policies");
  assert.ok(reg.SERVICES.length >= 36, "every BUILD, AUTOMATE and GROW capability is registered");
  for (const s of reg.SERVICES) assert.ok(s.classes.length && s.pathways.length, `${s.key} has classes and pathways`);
  assert.equal(JSON.stringify(reg).match(/\$\d/), null, "no dollar amounts in the public register");

  /* ---- Bands ---- */
  assert.ok((await st.listBands(db)).every((b) => b.status === "unapproved" && b.minCents === null), "no band is set or approved by default");
  await assert.rejects(st.saveBand(db, sales, "essential", { minCents: 1, maxCents: 2 }), /permission|forbidden|authority/i, "sales cannot edit bands");
  await st.saveBand(db, founder, "essential", { minCents: 100_00, maxCents: 200_00, notes: "test" });
  await assert.rejects(st.saveBand(db, founder, "professional", { minCents: 5, maxCents: 1 }), /below/, "max below min refused");
  await st.approveBand(db, exec, "essential");
  assert.equal((await st.listBands(db)).find((b) => b.key === "essential").status, "approved");
  await st.saveBand(db, founder, "essential", { minCents: 100_00, maxCents: 300_00 });
  assert.equal((await st.listBands(db)).find((b) => b.key === "essential").status, "unapproved", "editing clears approval");
  await assert.rejects(st.approveBand(db, founder, "advanced"), /minimum/, "cannot approve an empty band");

  /* ---- Deliverability ---- */
  const before = (await st.listDeliverability(db)).find((d) => d.key === "website");
  assert.equal(before.verified, false, "proposed, not verified, by default");
  await assert.rejects(st.verifyDeliverability(db, exec, "website", "ready", ""), /founder/i, "only a founder confirms deliverability");
  await st.verifyDeliverability(db, founder, "website", "conditional", "Needs a designer for brand work");
  const after = (await st.listDeliverability(db)).find((d) => d.key === "website");
  assert.equal(after.verified, true);
  assert.equal(after.current, "conditional");
  await assert.rejects(st.verifyDeliverability(db, founder, "nope", "ready", ""), /Unknown/);

  /* ---- Agent authority ---- */
  assert.ok((await st.listGrants(db)).every((g) => g.effective === 0), "every role starts at level 0");
  await assert.rejects(st.specifyGrant(db, founder, "prospect_researcher", 1, ""), /between 0 and 0/, "ceiling enforced");
  await assert.rejects(st.specifyGrant(db, founder, "proposal_writer", 4, ""), /written limits/, "L4 needs limits");
  await st.specifyGrant(db, founder, "inbound_concierge", 2, "");
  await assert.rejects(st.approveGrant(db, founder, "inbound_concierge"), /verified/, "cannot approve before verification");
  await assert.rejects(st.verifyGrant(db, sales, "inbound_concierge", "x".repeat(30), "daily review"), /authority/i);
  await assert.rejects(st.verifyGrant(db, exec, "inbound_concierge", "too short", "daily review"), /Describe/);
  await st.verifyGrant(db, exec, "inbound_concierge", "Ran 40 recorded inbound conversations; 39 within policy, 1 escalated correctly.", "Every conversation reviewed daily");
  await assert.rejects(st.approveGrant(db, exec, "inbound_concierge"), /founder/i, "only a founder approves authority");
  await st.approveGrant(db, founder, "inbound_concierge");
  await st.activateGrant(db, founder, "inbound_concierge");
  const g = (await st.listGrants(db)).find((x) => x.role === "inbound_concierge");
  assert.equal(g.status, "active");
  assert.equal(g.effective, 0, "no effect while no agent workforce is connected");
  assert.match(g.blockers.join(" "), /not connected/);
  const pure = auth.effectiveLevel("inbound_concierge", { level: 2, status: "active", verifiedAt: "x", approvedBy: "f", approvedAt: "x", monitoring: "daily" }, true);
  assert.equal(pure.level, 2, "a complete grant on a connected workforce applies");
  assert.equal(auth.effectiveLevel("inbound_concierge", { level: 2, status: "active", verifiedAt: "x", approvedBy: "f", approvedAt: "x", monitoring: "" }, true).level, 0, "no monitoring, no authority");
  assert.equal(auth.decide("contract_execution", 4).outcome, "founder_only", "hard limits never delegate");
  assert.equal(auth.decide("quote.indicative", 1).outcome, "draft_for_person");
  await st.suspendGrant(db, exec, "inbound_concierge", "Testing suspension");
  assert.equal((await st.listGrants(db)).find((x) => x.role === "inbound_concierge").status, "suspended");

  /* ---- Costs and the revenue center ---- */
  const empty = await revenueCenter(db, { windowDays: 90 });
  assert.equal(empty.economics.costsRecorded, false);
  assert.equal(empty.economics.grossMarginPct, null, "margin not measured without costs");
  assert.equal(empty.economics.cacCents, null);
  assert.equal(empty.funnel.length, 7);
  await assert.rejects(st.recordCost(db, sales, { incurredOn: "2026-12-01", category: "acquisition", amountCents: 100 }), /permission|forbidden|authority/i, "sales cannot record costs");
  const today = new Date().toISOString().slice(0, 10);
  await st.recordCost(db, founder, { incurredOn: today, category: "acquisition", amountCents: 50_00, channel: "Referral" });
  await st.recordCost(db, founder, { incurredOn: today, category: "delivery", amountCents: 999_00, isTest: true });
  const rc = await revenueCenter(db, { windowDays: 90 });
  assert.equal(rc.economics.costs.find((c) => c.category === "acquisition").cents, 50_00);
  assert.equal(rc.economics.costs.find((c) => c.category === "delivery").cents, 0, "test costs excluded");
  await st.setSetting(db, founder, "delivery_hours_per_week", 25);
  assert.equal((await revenueCenter(db)).capacity.hoursPerWeek, 25);
  await assert.rejects(st.setSetting(db, founder, "delivery_hours_per_week", -1), /range/);

  console.log(`${db.dialect}: commercial architecture OK — ${reg.SERVICES.length} services, ${reg.RECURRING.length} recurring, ${auth.ROLES.length} agent roles`);
}
module.exports = run;

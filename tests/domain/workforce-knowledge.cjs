/* AGNTEI knowledge pack (docs/phase-x/agntei-knowledge.json): the amount
   guard catches currency figures and priced fields, and the committed pack
   holds none, while still carrying services, workflows, gates, escalation
   and authority. No browser, no database writes. Drift is checked separately
   with `node scripts/agntei-knowledge.mjs --check`. */
const assert = require("assert/strict");
const { readFileSync } = require("fs");
const { join } = require("path");
const { pathToFileURL } = require("url");

module.exports = async function run() {
  const root = join(__dirname, "..", "..");
  const { findAmounts } = await import(pathToFileURL(join(root, "scripts", "agntei-knowledge.mjs")).href);

  /* ---- The guard itself ---- */
  for (const bad of ["From $5,000", "€ 300 setup", "1,200 USD a month", "GBP 90", "4.5k/month", "250 dollars", "99 cents"]) assert.ok(findAmounts({ text: bad }).length, `caught: ${bad}`);
  assert.ok(findAmounts({ priceLowCents: 10000 }).length, "numeric price field caught");
  assert.ok(findAmounts({ nested: [{ monthlyFee: 1 }] }).length, "nested numeric fee caught");
  for (const ok of ["6–12 weeks", "Level 2 in force", "2026-12-12", "A fixed number of days per month", "Monthly fee per site"]) assert.deepEqual(findAmounts({ text: ok }), [], `not an amount: ${ok}`);

  /* ---- The committed pack ---- */
  const pack = JSON.parse(readFileSync(join(root, "docs", "phase-x", "agntei-knowledge.json"), "utf8"));
  assert.deepEqual(findAmounts(pack), [], "no amount or currency figure in the pack");
  assert.equal(pack.schema, "ascervon.agntei-knowledge/1");
  assert.match(pack.version, /^[0-9a-f]{16}$/);
  assert.ok(pack.services.length >= 36 && pack.recurringServices.length >= 19, "every register entry exported");
  for (const s of pack.services) {
    assert.ok(s.pathways.length && s.deliveryPhases.length && s.pricingModel.label, `${s.key}: pathways, phases and pricing model`);
    assert.ok(!Object.keys(s.pricingModel).some((k) => /cents|amount|range/i.test(k)), `${s.key}: pricing model carries no figures`);
  }
  assert.ok(pack.deliveryWorkflows.engagements.length >= 6 && pack.deliveryWorkflows.gates.some((g) => g.key === "internal_review"), "delivery workflows and gates");
  assert.ok(pack.deliveryWorkflows.gates.find((g) => g.key === "agreement").approval.approvers.includes("founder"), "agreement execution approvers come from policy");
  const never = pack.authority.neverAutomatedWithoutAPerson.map((n) => n.key);
  for (const k of ["external_communication", "pricing", "signing", "payments", "publishing"]) assert.ok(never.includes(k), `never automated: ${k}`);
  assert.equal(pack.authority.effectiveToday.level, 0, "agents act at level 0 today");
  assert.ok(pack.authority.hardLimits.every((h) => h.decidedBy === "founder"));
};

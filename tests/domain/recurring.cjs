/* Recurring services are represented with existing structures: a recurring
   services agreement (scope, cadence, responsibilities, reporting, payment,
   renewal/termination, commercial owner) and monthly retainer invoices. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

async function run() {
  const { renderAgreement } = S("agreements");
  const content = {
    scope: ["Operate and tune the intake automation"], deliverables: ["Monthly tuning"], phases: [{ name: "Month 1", detail: "Baseline" }],
    responsibilities: { studio: ["Monitor runs"], client: ["Name an approver"] }, exclusions: ["New integrations"],
    investment: { currency: "USD", lines: [{ label: "Managed automation", amountCents: null, cadence: "monthly" }] },
    paymentSchedule: ["Monthly in advance"], acceptance: ["Report delivered"],
  };
  const body = renderAgreement("recurring", "Test Client", "AGR-T", content, "PRO-T", "Test Owner");
  for (const want of ["Service cadence and delivery", "Reporting", "monthly in advance", "Third-party costs", "Term, renewal and termination", "Commercial owner", "Test Owner is the Studio's commercial owner", "Client:", "Name an approver"])
    assert.ok(body.includes(want), `recurring agreement includes: ${want}`);
  assert.ok(!/guarantee/i.test(body));
  const noOwner = renderAgreement("recurring", "Test Client", "AGR-T", content, "PRO-T", null);
  assert.ok(noOwner.includes("[Name] is the Studio's commercial owner"), "placeholder when no owner");
  const sow = renderAgreement("sow", "Test Client", "AGR-T", content, "PRO-T", "Test Owner");
  assert.ok(!sow.includes("Commercial owner") && sow.includes("signed change order"));

  // Three commercial categories, derived from the pricing model
  const { commercialCategory, POLICY_KEYS } = S("catalog");
  assert.equal(commercialCategory("consulting"), "discovery");
  for (const k of ["fixed_price", "milestone_billing", "enterprise"]) assert.equal(commercialCategory(k), "implementation", k);
  for (const k of ["monthly_retainer", "managed_automation", "maintenance", "seo"]) assert.equal(commercialCategory(k), "recurring", k);
  assert.ok(POLICY_KEYS.every((k) => ["discovery", "implementation", "recurring"].includes(commercialCategory(k))));
}

module.exports = run;

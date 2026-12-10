/* Researched / referred prospects: recorded by staff with crm.write, same
   opportunity lifecycle as inquiries, evidence and outreach draft kept as notes,
   no communication created, existing open opportunities reused, test flag honoured.
   Fictional "Quay Test Fabrication". */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

async function run(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const crm = S("crm");
  const tag = Math.random().toString(36).slice(2, 7);
  const mk = async (role) => {
    const uid = await users.createUser(db, { email: `${role}-${tag}@test.invalid`, name: `Test ${role}`, kind: "staff", staffRole: role, password: "correct horse battery" });
    return { kind: "staff", id: uid, name: `Test ${role}`, email: "", role };
  };
  const sales = await mk("sales");
  const engineer = await mk("engineer");

  const base = {
    company: `Quay Test Fabrication ${tag}`,
    website: `quay-${tag}.example.com`,
    contactName: "Rae Test",
    contactEmail: `rae-${tag}@quay-${tag}.example.com`,
    contactRole: "Operations lead",
    engagementType: "ai_automation",
    source: "research",
    summary: "Quote requests arrive through a contact form with no confirmation.",
    evidence: "Contact form on /contact shows no confirmation message after submit (seen 2026-12-10).",
    outreachDraft: "Hi Rae, I noticed the quote form on your site doesn't confirm receipt...",
  };

  const commsBefore = Number((await db.get("SELECT COUNT(*) AS n FROM communications")).n);

  // Permission: an engineer cannot record prospects
  await assert.rejects(crm.createProspect(db, engineer, base), /permission/i);

  // Validation
  await assert.rejects(crm.createProspect(db, sales, { ...base, company: "  " }), /Company/);
  await assert.rejects(crm.createProspect(db, sales, { ...base, summary: "" }), /worth a conversation/);
  await assert.rejects(crm.createProspect(db, sales, { ...base, contactEmail: "nope" }), /email/);
  await assert.rejects(crm.createProspect(db, sales, { ...base, engagementType: "bogus" }), /engagement type/);

  // Created as a new opportunity owned by the actor
  const r = await crm.createProspect(db, sales, { ...base, isTest: true });
  assert.equal(r.existing, false);
  const opp = await db.get("SELECT stage, owner_id, source, is_test, company_id, contact_id, engagement_type FROM opportunities WHERE id = ?", [r.opportunityId]);
  assert.equal(opp.stage, "new");
  assert.equal(opp.owner_id, sales.id);
  assert.equal(opp.source, "research");
  assert.equal(opp.engagement_type, "ai_automation");
  assert.equal(Number(opp.is_test), 1, "explicit test flag");
  assert.ok(opp.contact_id, "contact recorded");
  const co = await db.get("SELECT website, domain, status FROM companies WHERE id = ?", [opp.company_id]);
  assert.equal(co.website, `https://quay-${tag}.example.com`);
  assert.equal(co.status, "prospect");

  // Timeline: created + evidence + draft (marked not sent)
  const acts = await db.all("SELECT kind, summary FROM activities WHERE opportunity_id = ? ORDER BY at", [r.opportunityId]);
  assert.ok(acts.some((a) => a.kind === "opportunity.created" && /No message has been sent/.test(a.summary)));
  assert.ok(acts.some((a) => a.kind === "note" && a.summary.startsWith("Public evidence:")));
  assert.ok(acts.some((a) => a.kind === "note" && /not sent/.test(a.summary)));

  // Nothing sent
  const commsAfter = Number((await db.get("SELECT COUNT(*) AS n FROM communications")).n);
  assert.equal(commsAfter, commsBefore, "no communication rows created");

  // Same company (by domain) with an open opportunity → reused, not duplicated
  const again = await crm.createProspect(db, sales, { ...base, company: "Different name", contactEmail: null, contactName: null });
  assert.equal(again.existing, true);
  assert.equal(again.opportunityId, r.opportunityId);
  const n = Number((await db.get("SELECT COUNT(*) AS n FROM opportunities WHERE company_id = ?", [opp.company_id])).n);
  assert.equal(n, 1);

  // Reserved-domain email marks the record as test without the explicit flag
  const t2 = await crm.createProspect(db, sales, { ...base, company: `Other Test Co ${tag}`, website: null, contactEmail: `x-${tag}@example.invalid`, evidence: null, outreachDraft: null });
  assert.equal(Number((await db.get("SELECT is_test FROM opportunities WHERE id = ?", [t2.opportunityId])).is_test), 1);
}

module.exports = run;

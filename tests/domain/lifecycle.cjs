/* Domain-level acceptance: the whole commercial lifecycle, against SQLite and Postgres.
   Fictional "Northwind Test Co."; its website is a local test page. */
const http = require("http");
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const site = http.createServer((req, res) => {
  if (req.url === "/robots.txt") return res.end("User-agent: *\nAllow: /\n");
  if (req.url === "/sitemap.xml") return res.end('<?xml version="1.0"?><urlset><url><loc>http://127.0.0.1:4599/</loc></url></urlset>');
  res.setHeader("content-type", "text/html");
  res.end(`<!doctype html><html><head><title>Northwind Test Co. — fictional property management test site</title><meta name="viewport" content="width=device-width"></head>
  <body><h1>Northwind Test Co.</h1><img src="a.png"><img src="b.png" alt="Team"><a href="/contact">Contact us</a><script src="https://www.googletagmanager.com/gtm.js?id=X"></script></body></html>`);
});

async function run(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const crm = S("crm");
  const { drainAll } = S("handlers");
  const proposals = S("proposals");
  const agreements = S("agreements");
  const delivery = S("delivery");
  const reports = S("reports");
  const tag = Math.random().toString(36).slice(2, 7);

  const founderId = await users.createUser(db, { email: `founder-${tag}@test.invalid`, name: "Test Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const salesId = await users.createUser(db, { email: `sales-${tag}@test.invalid`, name: "Test Sales", kind: "staff", staffRole: "sales", password: "correct horse battery" });
  const founder = { kind: "staff", id: founderId, name: "Test Founder", email: "", role: "founder" };
  const sales = { kind: "staff", id: salesId, name: "Test Sales", email: "", role: "sales" };
  const auth = await users.authenticate(db, `FOUNDER-${tag}@test.invalid`, "correct horse battery");
  assert.ok(auth, "login works (case-insensitive email)");
  assert.equal(await users.authenticate(db, `founder-${tag}@test.invalid`, "wrong password!!"), null, "wrong password refused");

  const inquiry = {
    building: "We manage 400 rental units and handle maintenance requests, tenant messages and vendor invoices by hand.",
    needs: ["automation", "ai"], size: "11-50", scope: "50-100", timeline: "1-3",
    name: "Dana Test", email: `dana-${tag}@northwind-test.invalid`, company: `Northwind Test Co. ${tag}`, role: "Operations director", website: "http://127.0.0.1:4599",
    details: { stack: ["hubspot", "quickbooks"], stackOther: "", challenges: "Requests arrive by email and phone; nothing is tracked.", outcomes: "Every request triaged within an hour, vendors scheduled automatically with approval.", notes: "" },
    context: { from: "architect", blueprint: { v: 1, objectives: ["less-manual"], components: ["Intake agent with an approval step", "Typed API between HubSpot and QuickBooks"], guardrails: ["Approval step before external messages"], constraints: [], pillars: ["automate"], flows: [], teams: ["operations"], systems: ["hubspot"], questions: [], timing: "1-3", objectiveNote: "" } },
    attribution: { utm_source: "test" },
  };
  const r1 = await crm.ingestInquiry(db, inquiry, { isTest: true });
  const r2 = await crm.ingestInquiry(db, inquiry, { isTest: true });
  assert.equal(r2.duplicate, true, "duplicate detected");
  assert.equal(r2.opportunityId, r1.opportunityId, "duplicate linked to same opportunity");
  const opps = await db.all("SELECT id FROM opportunities WHERE contact_id = (SELECT contact_id FROM opportunities WHERE id = ?)", [r1.opportunityId]);
  assert.equal(opps.length, 1, "no duplicate opportunity");

  const ran = await drainAll(db);
  const statuses = ran.map((r) => `${r.type}:${r.status}`);
  assert.ok(!ran.some((r) => r.status !== "done"), `events done: ${statuses.join(", ")}`);
  const ws1 = await crm.opportunityWorkspace(db, founder, r1.opportunityId);
  assert.equal(ws1.opp.source, "Project Architect");
  assert.equal(ws1.blueprints.length, 1, "blueprint carried from architect");
  assert.ok(ws1.qualification, "qualified");
  assert.equal(ws1.audits[0]?.status, "completed", `audit completed (${ws1.audits[0]?.error ?? ""})`);
  assert.ok(ws1.qualification.result.facts.some((f) => f.provenance === "verified"), "audit evidence feeds qualification as verified");
  assert.ok(ws1.assignments.length >= 1, "discovery prep assignment");
  // Idempotency: draining again does nothing new.
  assert.equal((await drainAll(db)).length, 0, "nothing re-runs");

  // Stage movement with entry checks.
  await assert.rejects(crm.moveStage(db, founder, r1.opportunityId, "qualified"), /owner/i, "qualified needs an owner");
  await crm.updateOpportunity(db, founder, r1.opportunityId, { owner_id: salesId });
  await crm.moveStage(db, sales, r1.opportunityId, "qualified");
  await crm.moveStage(db, sales, r1.opportunityId, "discovery");
  await crm.addNote(db, sales, r1.opportunityId, "Discovery call: 3 property managers, requests via shared inbox; vendor list in a spreadsheet.", "discovery.notes");
  await crm.moveStage(db, sales, r1.opportunityId, "audit");
  await crm.moveStage(db, sales, r1.opportunityId, "architecture");
  await crm.moveStage(db, sales, r1.opportunityId, "proposal");
  await assert.rejects(crm.moveStage(db, sales, r1.opportunityId, "won"), /Not ready/, "won cannot be forced");

  // Proposal.
  const proId = await proposals.createProposal(db, sales, r1.opportunityId);
  const pv = (await proposals.getProposal(db, proId)).versions[0].content;
  await assert.rejects(proposals.submitForReview(db, sales, proId), /amount/i, "unpriced proposal cannot be submitted");
  pv.investment.lines = [{ label: "Phase 1: intake agent and approvals", amountCents: 4200000, cadence: "milestone" }, { label: "Monitoring and tuning", amountCents: 300000, cadence: "monthly" }];
  pv.understanding = "Requests arrive by email and phone and are tracked nowhere.";
  pv.challenges = ["Requests are untracked", "Vendor scheduling is manual"];
  pv.objectives = ["Every request triaged within an hour"];
  await proposals.saveVersion(db, sales, proId, pv, "Priced");
  await proposals.submitForReview(db, sales, proId);
  await assert.rejects(proposals.approveProposal(db, sales, proId), /permission/i, "sales cannot approve");
  await assert.rejects(proposals.shareProposal(db, sales, proId), /Approve the latest/, "cannot share unapproved");
  await proposals.approveProposal(db, founder, proId);
  const link = await proposals.shareProposal(db, sales, proId, 14);
  const viewed = await proposals.proposalByToken(db, link);
  assert.equal(viewed.version, 2);
  // A newer approved version must not change what the shared link shows until it is re-shared.
  const pv3 = { ...pv, executiveSummary: pv.executiveSummary + " (v3)" };
  await proposals.saveVersion(db, sales, proId, pv3, "Tweak");
  await proposals.submitForReview(db, sales, proId);
  await proposals.approveProposal(db, founder, proId);
  assert.equal((await proposals.proposalByToken(db, link)).version, 2, "link keeps serving the shared version");
  await proposals.clientFeedback(db, link, { name: "Dana Test", message: "Is hosting included?", kind: "question" });
  assert.notEqual((await db.get("SELECT status FROM proposals WHERE id = ?", [proId])).status, "changes_requested", "a question is not a change request");
  assert.equal(await proposals.proposalByToken(db, link + "x"), null, "bad token refused");
  await proposals.recordView(db, link);
  await proposals.acceptProposal(db, link, { name: "Dana Test", title: "Operations director", email: inquiry.email, confirm: true });
  await assert.rejects(proposals.acceptProposal(db, link, { name: "Dana Test", title: "", email: inquiry.email, confirm: true }), /already/, "cannot accept twice");
  await drainAll(db);

  // Agreement.
  const agrId = await agreements.prepareAgreement(db, sales, r1.opportunityId, "sow");
  await agreements.sendForSignature(db, sales, agrId, "test", { name: "Dana Test", email: inquiry.email });
  await assert.rejects(agreements.recordExecution(db, founder, agrId), /evidence/i, "execution needs evidence");
  await agreements.testAdapterSign(db, sales, agrId);
  await assert.rejects(agreements.recordExecution(db, sales, agrId), /permission/i, "sales cannot execute");
  await agreements.recordExecution(db, founder, agrId);
  await assert.rejects(agreements.sendForSignature(db, sales, agrId, "signpro", { name: "x", email: "x@y.z" }), /can't be sent|SignPro/, "signpro boundary");
  const after = await drainAll(db);
  assert.ok(after.some((r) => r.type === "agreement.executed" && r.status === "done"), "engagement started");
  const project = await db.get("SELECT * FROM projects WHERE agreement_id = ?", [agrId]);
  assert.ok(project, "project created");
  const ms = await db.all("SELECT * FROM milestones WHERE project_id = ? ORDER BY position", [project.id]);
  assert.equal(ms.length, 10, "AI automation template has 10 phases");
  const onb = await db.all("SELECT * FROM onboarding_items WHERE project_id = ?", [project.id]);
  assert.ok(onb.some((o) => o.prefilled === 1 || o.prefilled === "1"), "onboarding pre-filled");
  const comm = await db.get("SELECT status, decision FROM communications WHERE project_id = ?", [project.id]);
  assert.equal(comm.status, "skipped", "no real email sent for a test company");
  const asg = await db.all("SELECT * FROM assignments WHERE project_id = ?", [project.id]);
  assert.equal(asg.length, 1, "kickoff assignment");
  // Replaying the executed event must not create a second project.
  const { startEngagement } = delivery;
  assert.match(await startEngagement(db, agrId), /already exists/);

  // Client portal access.
  const raw = await delivery.issueInvitation(db, founder, project.company_id, inquiry.email, "Dana Test", "owner");
  const clientUserId = await delivery.acceptInvitation(db, raw, { name: "Dana Test", password: "another long password" });
  await assert.rejects(delivery.acceptInvitation(db, raw, { name: "x", password: "another long password" }), /expired|used/, "invitation single-use");
  const client = { kind: "client", id: clientUserId, name: "Dana Test", email: inquiry.email, companyId: project.company_id, role: "owner", memberships: [] };

  // A second, unrelated client company for isolation checks.
  const other = await crm.ingestInquiry(db, { ...inquiry, email: `eve-${tag}@other-test.invalid`, company: `Other Test Co. ${tag}`, website: "", building: "Unrelated" }, { isTest: true });
  const otherCo = (await db.get("SELECT company_id FROM opportunities WHERE id = ?", [other.opportunityId])).company_id;
  await db.run("UPDATE companies SET status = 'client' WHERE id = ?", [otherCo]);
  const eveRaw = await delivery.issueInvitation(db, founder, otherCo, `eve-${tag}@other-test.invalid`, "Eve Test", "owner");
  const eveId = await delivery.acceptInvitation(db, eveRaw, { name: "Eve Test", password: "yet another long one" });
  const eve = { kind: "client", id: eveId, name: "Eve Test", email: "", companyId: otherCo, role: "owner", memberships: [] };

  // Onboarding: client completes their items; studio completes theirs.
  for (const item of onb) {
    if (item.owner === "client") {
      await assert.rejects(delivery.completeOnboardingItem(db, eve, item.id, "x"), /account/, "other client cannot touch onboarding");
      await delivery.completeOnboardingItem(db, client, item.id, "Confirmed");
    } else await delivery.completeOnboardingItem(db, founder, item.id, "Done");
  }
  assert.equal((await db.get("SELECT status FROM projects WHERE id = ?", [project.id])).status, "active", "onboarded → active");

  // Deliverable review.
  const delId = await delivery.addDeliverable(db, founder, project.id, { title: "Process map", milestoneId: ms[0].id });
  await delivery.submitDeliverable(db, founder, delId);
  await assert.rejects(delivery.decideDeliverable(db, eve, delId, "approved"), /account/, "cross-tenant approval refused");
  await assert.rejects(delivery.decideDeliverable(db, founder, delId, "approved"), /client/, "staff cannot approve on the client's behalf");
  await delivery.decideDeliverable(db, client, delId, "approved");
  await drainAll(db);
  const m0 = await db.get("SELECT status FROM milestones WHERE id = ?", [ms[0].id]);
  const m1 = await db.get("SELECT status FROM milestones WHERE id = ?", [ms[1].id]);
  assert.equal(m0.status, "done");
  assert.equal(m1.status, "active", "next milestone activates");

  // Executive view reflects recorded state (test companies included explicitly).
  const cc = await reports.commandCenter(db, founder, { includeTest: true });
  assert.ok(cc.commercial.signedAgreements >= 1 && cc.operations.activeProjects >= 1);
  const ccReal = await reports.commandCenter(db, founder);
  assert.equal(ccReal.revenue.contracted, 0, "test companies never count as revenue");
  await assert.rejects(reports.commandCenter(db, client), /permission/i, "clients cannot read the command center");
  const opp = await db.get("SELECT stage FROM opportunities WHERE id = ?", [r1.opportunityId]);
  assert.equal(opp.stage, "won");
  const trail = await db.get("SELECT COUNT(*) AS n FROM activities WHERE opportunity_id = ?", [r1.opportunityId]);
  console.log(`${db.dialect}: lifecycle OK — ${trail.n} timeline entries, events ${statuses.length}+${after.length}, pipeline won`);
  await db.close();
}

module.exports = async function lifecycle(url) {
  process.env.AUDIT_ALLOW_PRIVATE_HOSTS = "127.0.0.1:4599";
  await new Promise((r) => site.listen(4599, "127.0.0.1", r));
  try {
    await run(url);
  } finally {
    await new Promise((r) => site.close(r));
  }
};

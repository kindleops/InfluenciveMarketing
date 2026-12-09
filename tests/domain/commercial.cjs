/* Commercial workspace rules (Phase IV, workstream B): saved views are private per user,
   the service catalog blocks approval of unapproved or out-of-range pricing unless an
   executive records an exception, blocked stage moves say why and what unblocks them,
   internal proposal comments, and server-side version comparison. Fictional data only. */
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
  const catalog = S("catalog");
  const views = S("views");
  const lifecycle = S("lifecycle");
  const qualification = S("qualification");
  const tag = Math.random().toString(36).slice(2, 7);

  const mk = async (role) => {
    const uid = await users.createUser(db, { email: `${role}-${tag}@test.invalid`, name: `Test ${role}`, kind: "staff", staffRole: role, password: "correct horse battery" });
    return { kind: "staff", id: uid, name: `Test ${role}`, email: "", role };
  };
  const founder = await mk("founder");
  const exec = await mk("executive");
  const sales = await mk("sales");
  const engineer = await mk("engineer");

  /* ---- Saved views: per-user isolation ---- */
  const v1 = await views.saveView(db, sales, { scope: "pipeline", name: "My stale deals", query: "risk=stale&owner=me&evil=1&sort=idle" });
  const mine = await views.listViews(db, sales, "pipeline");
  assert.equal(mine.length, 1, "sales sees their view");
  assert.equal(mine[0].query, "owner=me&risk=stale&sort=idle", "unknown keys are dropped");
  assert.equal((await views.listViews(db, founder, "pipeline")).length, 0, "founder does not see sales' views");
  assert.equal(await views.getView(db, founder, v1), null, "founder cannot read sales' view by id");
  await assert.rejects(views.deleteView(db, founder, v1), /not found/i, "founder cannot delete sales' view");
  const again = await views.saveView(db, sales, { scope: "pipeline", name: "my stale DEALS", query: "risk=stale" });
  assert.equal(again, v1, "same name replaces the view");
  assert.equal((await views.listViews(db, sales, "opportunities")).length, 0, "views are scoped");
  await views.deleteView(db, sales, v1);
  assert.equal((await views.listViews(db, sales, "pipeline")).length, 0, "owner can delete");

  /* ---- Catalog seeded from the public site, no prices ---- */
  await catalog.ensureCatalog(db);
  await catalog.ensureCatalog(db); // idempotent
  const services = await catalog.listServices(db);
  assert.ok(services.length >= 10, `starter catalog seeded (${services.length})`);
  assert.ok(services.every((s) => s.pricing_status === "unapproved" && s.price_low_cents == null && s.price_high_cents == null), "no invented prices");
  assert.deepEqual([...new Set(services.map((s) => s.pillar))].sort(), ["automate", "build", "grow"]);
  const policies = await catalog.listPolicies(db);
  assert.equal(policies.length, 8, "eight commercial policies");
  assert.ok(policies.every((p) => p.status === "unapproved"), "policies start unapproved");

  const svc = services.find((s) => s.key === "workflow-automation") ?? services[0];
  const input = (over = {}) => ({
    name: svc.name, pillar: svc.pillar, description: svc.description, engagement_type: svc.engagement_type, deliverables: svc.deliverables, discovery: svc.discovery,
    dependencies: svc.dependencies, boundaries: svc.boundaries, pricing_method: svc.pricing_method, cost_notes: svc.cost_notes, template: svc.template, approval: svc.approval,
    price_low_cents: null, price_high_cents: null, active: true, position: svc.position, ...over,
  });
  await assert.rejects(catalog.updateService(db, sales, svc.id, input({ price_low_cents: 100 })), /permission/i, "sales cannot edit the catalog");
  await assert.rejects(catalog.approveServicePricing(db, founder, svc.id), /low and a high/, "cannot approve without a range");

  /* ---- A proposal priced against an unapproved service ---- */
  const inquiry = {
    building: "Fictional test: route maintenance requests to vendors with an approval step.",
    needs: ["automation"], size: "11-50", scope: "50-100", timeline: "1-3",
    name: "Casey Test", email: `casey-${tag}@commercial-test.invalid`, company: `Commercial Test Co. ${tag}`, role: "COO",
    details: { stack: ["hubspot"], stackOther: "", challenges: "Requests are untracked.", outcomes: "Requests triaged within an hour.", notes: "" },
    context: {}, attribution: {},
  };
  const r = await crm.ingestInquiry(db, inquiry, { isTest: true });
  const oppId = r.opportunityId;

  // Blocked stage transition: why, and what unblocks it.
  const facts = await crm.oppFacts(db, oppId);
  const gate = lifecycle.stageGate("ai_automation", "qualified", facts);
  assert.ok(gate.blockers.some((b) => /owner/i.test(b.label) && b.section === "edit" && /Assign an owner/.test(b.remedy)), "gate names the owner check and its remedy");
  assert.equal(lifecycle.stageGate("ai_automation", "won", facts).forceable, false, "won is never forceable");
  await assert.rejects(crm.moveStage(db, sales, oppId, "qualified"), /To unblock: .*Assign an owner/, "refusal says which action unblocks it");

  await qualification.runQualification(db, founder, oppId);
  await crm.updateOpportunity(db, founder, oppId, { owner_id: sales.id });
  await crm.moveStage(db, sales, oppId, "qualified");

  // Provenance-labelled fact editing creates a new version and survives a re-run.
  await assert.rejects(qualification.editQualificationFact(db, sales, oppId, { label: "Decision maker", value: "The COO", provenance: "provided", evidence: "" }), /where this comes from/);
  const ev = await qualification.editQualificationFact(db, sales, oppId, { label: "Decision maker", value: "The COO decides with the owner", provenance: "provided", evidence: "Discovery call (fictional)" });
  const rerun = await qualification.runQualification(db, founder, oppId);
  assert.ok(rerun.version > ev.version);
  assert.equal(rerun.result.facts.find((f) => f.label === "Decision maker").value, "The COO decides with the owner", "edited fact carried into re-run");

  const proId = await proposals.createProposal(db, sales, oppId, "automation");
  const base = (await proposals.getProposal(db, proId)).versions[0].content;
  const ready = {
    ...base,
    understanding: "Requests arrive by email and phone (fictional).",
    challenges: ["Requests are untracked"],
    objectives: ["Every request triaged within an hour"],
    investment: { ...base.investment, lines: [{ label: svc.name, amountCents: 1500000, cadence: "one_time", serviceKey: svc.key }] },
  };
  await proposals.saveVersion(db, sales, proId, ready, "Priced against the catalog");
  const sub = await proposals.submitForReview(db, sales, proId);
  assert.equal(sub.pendingCommercialReview, true, "unapproved service pricing → pending commercial review");
  assert.ok(sub.issues.some((i) => i.code === "service_unapproved"));
  assert.equal((await db.get("SELECT status FROM proposals WHERE id = ?", [proId])).status, "draft", "stays a draft");
  await assert.rejects(proposals.approveProposal(db, founder, proId), /Pending commercial review/, "founder cannot approve without an exception");
  await assert.rejects(proposals.approveProposal(db, founder, proId, { exception: "short" }), /exception/, "exception needs a real reason");

  // Executives approve prices; the catalog then enforces the range.
  await catalog.updateService(db, founder, svc.id, input({ price_low_cents: 1000000, price_high_cents: 2000000 }));
  await assert.rejects(catalog.approveServicePricing(db, sales, svc.id), /permission|authority/i, "sales cannot approve prices");
  await catalog.approveServicePricing(db, exec, svc.id);
  assert.equal((await catalog.getService(db, svc.key)).pricing_status, "approved");
  const inRange = await catalog.commercialReview(db, ready, "founder");
  assert.equal(inRange.issues.length, 0, "inside the approved range: no issues");
  const outOfRange = await catalog.commercialReview(db, { ...ready, investment: { ...ready.investment, lines: [{ ...ready.investment.lines[0], amountCents: 5000000 }] } }, "founder");
  assert.ok(outOfRange.issues.some((i) => i.code === "service_range"), "outside the approved range is an issue");
  // Editing the price clears approval.
  const edited = await catalog.updateService(db, founder, svc.id, input({ price_low_cents: 1000000, price_high_cents: 2500000 }));
  assert.equal(edited.approvalCleared, true);
  assert.equal((await catalog.getService(db, svc.key)).pricing_status, "unapproved", "price change clears approval");

  // Executive exception is recorded.
  await proposals.approveProposal(db, founder, proId, { exception: "Founder priced this fictional pilot directly; catalog range pending." });
  const exc = await db.get("SELECT summary, detail FROM activities WHERE entity_id = ? AND kind = 'proposal.commercial_exception'", [proId]);
  assert.ok(exc && /Exception:/.test(exc.summary), "exception recorded on the timeline");
  assert.equal((await db.get("SELECT status, approved_version FROM proposals WHERE id = ?", [proId])).approved_version, 2);

  // Policy ranges apply to lines without a catalog link; delegation decides escalation.
  await catalog.updatePolicy(db, founder, "fixed_price", { minCents: 500000, maxCents: 3000000, delegateRoles: ["sales"], delegateMaxCents: 1000000, notes: "Fictional test policy" });
  await assert.rejects(catalog.approvePolicy(db, sales, "fixed_price"), /permission|authority/i);
  await catalog.approvePolicy(db, founder, "fixed_price");
  const plain = (amt) => ({ ...ready, investment: { ...ready.investment, lines: [{ label: "Build", amountCents: amt, cadence: "one_time" }] } });
  assert.equal((await catalog.commercialReview(db, plain(800000), "sales")).escalations.length, 0, "sales may quote inside the delegated limit");
  assert.equal((await catalog.commercialReview(db, plain(1500000), "sales")).escalations.length, 1, "above the delegated limit escalates");
  assert.ok((await catalog.commercialReview(db, plain(9000000), "founder")).issues.some((i) => i.code === "policy_range"), "outside the policy range");

  /* ---- Internal review comments ---- */
  const c1 = await proposals.addProposalComment(db, engineer, proId, { version: 2, section: "scope", body: "Is vendor onboarding in scope? (fictional)" });
  await assert.rejects(proposals.addProposalComment(db, sales, proId, { version: 2, section: "nope", body: "x" }), /Unknown section/);
  await assert.rejects(proposals.addProposalComment(db, sales, proId, { version: 99, body: "x" }), /does not exist/);
  await assert.rejects(proposals.resolveProposalComment(db, engineer, c1), /permission/i, "engineers comment but cannot resolve");
  await proposals.resolveProposalComment(db, sales, c1);
  const comments = await proposals.proposalComments(db, proId);
  assert.equal(comments.length, 1);
  assert.equal(comments[0].section, "scope");
  assert.ok(comments[0].resolved_at, "resolved");
  const history = await proposals.proposalHistory(db, proId);
  assert.ok(history.some((h) => h.kind === "proposal.approved") && !history.some((h) => h.kind === "proposal.comment"), "approval history excludes comments");

  /* ---- Version comparison, computed on the server ---- */
  const cmp = await proposals.compareVersions(db, sales, proId, 1, 2);
  const inv = cmp.sections.find((x) => x.key === "investment");
  assert.ok(inv.changed && inv.ops.some((o) => o.op === "add") && inv.ops.some((o) => o.op === "del"), "price lines diffed");
  assert.equal(cmp.sections.find((x) => x.key === "scope").changed, false, "unchanged sections marked unchanged");
  const ops = proposals.diffTokens(["a", " ", "b"], ["a", " ", "c"]);
  assert.deepEqual(ops.map((o) => o.op), ["same", "del", "add"]);

  /* ---- Scope module from the catalog ---- */
  const other = services.find((s) => s.key !== svc.key && s.active);
  const v3 = await proposals.addServiceModule(db, sales, proId, other.key);
  const c3 = (await proposals.getProposal(db, proId)).versions.find((v) => v.version === v3).content;
  const added = c3.investment.lines.find((l) => l.serviceKey === other.key);
  assert.ok(added && added.amountCents === null, "module adds an unpriced, linked line");
  await assert.rejects(proposals.addServiceModule(db, sales, proId, other.key), /already/);

  /* ---- Drafting provenance ---- */
  const vt = await proposals.saveVersion(db, sales, proId, c3, "TEST fixture draft (fictional)", "ai-test");
  assert.equal((await proposals.getProposal(db, proId)).versions.find((v) => v.version === vt).content.drafting, "ai-test", "drafting provenance stored");
  const vd = await proposals.saveVersion(db, sales, proId, { ...c3, drafting: "ai" }, "Default save");
  assert.equal((await proposals.getProposal(db, proId)).versions.find((v) => v.version === vd).content.drafting, "rules", "default provenance is rules");

  /* ---- Lists ---- */
  const known = { staffIds: [founder.id, sales.id] };
  const q = crm.parseOppQuery({ q: `Commercial Test Co. ${tag}`, owner: "nobody", sort: "drop table", page: "-3" }, known);
  assert.equal(q.owner, "", "unknown owner ignored");
  assert.equal(q.sort, "updated", "unknown sort ignored");
  assert.equal(q.page, 1);
  const list = await crm.listOpportunities(db, sales, q);
  assert.equal(list.total, 1);
  const enriched = await crm.enrichOpportunities(db, list.rows);
  const e = enriched.get(oppId);
  assert.ok(e.qualification && e.qualification.edited, "latest qualification marked as edited");
  assert.ok(e.risks.some((x) => x.code === "test"), "test records carry a risk label");
  assert.equal((await crm.listOpportunities(db, sales, { ...q, test: "hide" })).total, 0, "hide test records");
  await assert.rejects(crm.listOpportunities(db, { kind: "client", id: "x", name: "x", email: "", companyId: "co_x", role: "owner", memberships: [] }, q), /permission/i, "clients cannot list");

  console.log(`${db.dialect}: commercial OK — ${services.length} catalog services, ${comments.length} comment, ${cmp.changed} changed sections`);
  await db.close();
}

module.exports = run;

/* Project Operating System: derived status, scope-change authority, risks,
   internal review, milestone dependencies, client scoping. Fictional data. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function run(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb, id, now } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const P = S("projects");
  const delivery = S("delivery");
  const tag = Math.random().toString(36).slice(2, 7);

  /* ---- Derived status: pure ------------------------------------------------- */
  const base = { status: "active", health: "on_track", milestones: [{ status: "active", due_at: null }], clientApprovals: 0, clientOnboarding: 0, changesAwaitingClient: 0, internalReviews: 0, openRisks: [] };
  const past = new Date(Date.now() - 864e5).toISOString();
  assert.equal(P.deriveProjectStatus(base).key, "on_track");
  assert.equal(P.deriveProjectStatus({ ...base, status: "delivered", health: "blocked" }).key, "completed", "completed wins");
  assert.equal(P.deriveProjectStatus({ ...base, health: "blocked", clientApprovals: 2 }).key, "blocked", "blocked before awaiting client");
  assert.deepEqual(P.deriveProjectStatus({ ...base, health: "blocked", clientApprovals: 2 }).signals, ["awaiting_client"], "other states listed as signals");
  assert.equal(P.deriveProjectStatus({ ...base, openRisks: [{ severity: "critical" }] }).key, "blocked", "critical risk blocks");
  assert.equal(P.deriveProjectStatus({ ...base, openRisks: [{ severity: "high" }] }).key, "at_risk", "high risk puts at risk");
  assert.equal(P.deriveProjectStatus({ ...base, milestones: [{ status: "active", due_at: past, name: "Build" }] }).key, "at_risk", "overdue milestone puts at risk");
  assert.match(P.deriveProjectStatus({ ...base, milestones: [{ status: "active", due_at: past, name: "Build" }] }).reasons[0], /past due \(Build\)/);
  assert.equal(P.deriveProjectStatus({ ...base, milestones: [{ status: "done", due_at: past }] }).key, "on_track", "done milestones are never overdue");
  assert.equal(P.deriveProjectStatus({ ...base, clientOnboarding: 1 }).key, "awaiting_client");
  assert.equal(P.deriveProjectStatus({ ...base, changesAwaitingClient: 1 }).key, "awaiting_client");
  assert.equal(P.deriveProjectStatus({ ...base, internalReviews: 1 }).key, "awaiting_review");
  assert.equal(P.deriveProjectStatus({ ...base, internalReviews: 1, clientApprovals: 1 }).key, "awaiting_client", "client waits before internal review");
  for (const k of P.STATUS_ORDER) assert.ok(P.STATUS_DEFS[k].definition.length > 20, `${k} has a definition`);
  const prog = P.milestoneProgress([{ name: "A", status: "done", position: 0 }, { name: "B", status: "active", position: 1 }, { name: "C", status: "pending", position: 2 }]);
  assert.equal(prog.done, 1);
  assert.equal(prog.total, 3);
  assert.equal(prog.current.name, "B");
  assert.deepEqual(prog.upcoming.map((m) => m.name), ["C"]);

  /* ---- Fixtures --------------------------------------------------------------- */
  const t = now();
  const companyA = id("cmp");
  const companyB = id("cmp");
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 1, ?, ?)", [companyA, `Projects Test A ${tag}`, t, t]);
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 1, ?, ?)", [companyB, `Projects Test B ${tag}`, t, t]);
  const project = id("prj");
  const otherProject = id("prj");
  await db.run("INSERT INTO projects (id, ref, company_id, name, template, status, created_at, updated_at) VALUES (?,?,?,?, 'software', 'active', ?, ?)", [project, `PT-A-${tag}`, companyA, "Software build A", t, t]);
  await db.run("INSERT INTO projects (id, ref, company_id, name, template, status, created_at, updated_at) VALUES (?,?,?,?, 'software', 'active', ?, ?)", [otherProject, `PT-B-${tag}`, companyB, "Software build B", t, t]);
  const m1 = id("mls");
  const m2 = id("mls");
  const m3 = id("mls");
  await db.run("INSERT INTO milestones (id, project_id, name, position, status) VALUES (?,?, 'Discovery', 0, 'done')", [m1, project]);
  await db.run("INSERT INTO milestones (id, project_id, name, position, status) VALUES (?,?, 'Build', 1, 'active')", [m2, project]);
  await db.run("INSERT INTO milestones (id, project_id, name, position, status) VALUES (?,?, 'Launch', 2, 'pending')", [m3, project]);

  const mk = async (email, kind, role) => users.createUser(db, { email, name: email.split("@")[0], kind, staffRole: role, password: "correct horse battery" });
  const founderId = await mk(`f-${tag}@test.invalid`, "staff", "founder");
  const operatorId = await mk(`o-${tag}@test.invalid`, "staff", "operator");
  const designerId = await mk(`d-${tag}@test.invalid`, "staff", "designer");
  const salesId = await mk(`s-${tag}@test.invalid`, "staff", "sales");
  const aId = await mk(`a-${tag}@pa.invalid`, "client");
  const vId = await mk(`v-${tag}@pa.invalid`, "client");
  const bId = await mk(`b-${tag}@pb.invalid`, "client");
  const founder = { kind: "staff", id: founderId, name: "Founder", email: "", role: "founder" };
  const operator = { kind: "staff", id: operatorId, name: "Operator", email: "", role: "operator" };
  const designer = { kind: "staff", id: designerId, name: "Designer", email: "", role: "designer" };
  const sales = { kind: "staff", id: salesId, name: "Sales", email: "", role: "sales" };
  const clientA = { kind: "client", id: aId, name: "Ana", email: "", companyId: companyA, role: "member", memberships: [] };
  const viewerA = { kind: "client", id: vId, name: "Val", email: "", companyId: companyA, role: "viewer", memberships: [] };
  const clientB = { kind: "client", id: bId, name: "Ben", email: "", companyId: companyB, role: "owner", memberships: [] };

  assert.equal((await P.projectStatus(db, project)).key, "on_track");

  /* ---- Risks ---------------------------------------------------------------------- */
  await assert.rejects(P.addRisk(db, sales, project, { title: "Vendor delay", severity: "high" }), /permission/i, "risks need project.write");
  await assert.rejects(P.addRisk(db, operator, project, { title: "x", severity: "extreme" }), /severity/);
  const risk = await P.addRisk(db, designer, project, { title: "API vendor may slip", severity: "high", mitigation: "Mock the API", ownerId: operatorId });
  assert.equal((await P.projectStatus(db, project)).key, "at_risk", "open high risk → at risk");
  await P.updateRisk(db, operator, risk, { severity: "critical" });
  assert.equal((await P.projectStatus(db, project)).key, "blocked", "open critical risk → blocked");
  const clientView = (await P.clientProjects(db, clientA))[0];
  assert.equal(clientView.status.key, "on_track", "the internal risk register never reaches the client's status");
  await P.updateRisk(db, operator, risk, { status: "mitigated" });
  const r = (await P.listRisks(db, operator, project))[0];
  assert.equal(r.status, "mitigated");
  assert.ok(r.resolved_at, "resolution time recorded");
  assert.equal((await P.projectStatus(db, project)).key, "on_track", "mitigated risks no longer count");
  await assert.rejects(P.listRisks(db, clientA, project), /permission/i, "clients can't read risks");

  /* ---- Scope changes: who proposes, who decides, authority for money ---------------- */
  await assert.rejects(P.proposeChange(db, operator, project, { title: "Add SSO", amountCents: 450000 }), /scope authority/, "operator can't put a price in front of the client");
  const unpriced = await P.proposeChange(db, operator, project, { title: "Swap chart library", impact: "No timeline change" });
  const priced = await P.proposeChange(db, founder, project, { title: "Add SSO", detail: "SAML with the client's IdP", impact: "+2 weeks", amountCents: 450000 });
  assert.equal((await P.projectStatus(db, project)).key, "awaiting_client", "studio proposals wait on the client");
  await assert.rejects(P.decideChange(db, operator, priced, "approved"), /client decides/, "the studio can't approve its own proposal");
  await assert.rejects(P.decideChange(db, clientB, priced, "approved"), /isn't on your account/, "another company's client can't decide");
  await assert.rejects(P.decideChange(db, viewerA, priced, "approved"), /can't approve/, "viewers can't decide");
  await assert.rejects(P.decideChange(db, clientA, priced, "rejected"), /Say why/, "declining asks why");
  await P.decideChange(db, clientA, priced, "approved");
  await assert.rejects(P.decideChange(db, clientA, priced, "approved"), /already been decided/, "decisions are final");
  const decided = (await P.clientChanges(db, clientA)).find((c) => c.id === priced);
  assert.equal(decided.status, "approved");
  assert.equal(decided.amountCents, 450000);
  assert.equal(decided.awaitingViewer, false);
  assert.equal((await P.clientChanges(db, clientB)).length, 0, "clients only see their own company's changes");
  await P.withdrawChange(db, operator, unpriced);
  await assert.rejects(P.withdrawChange(db, operator, unpriced), /Only proposed/);
  assert.ok(await db.get("SELECT 1 AS x FROM activities WHERE entity_id = ? AND kind = 'change.approved' AND visibility = 'client'", [priced]), "decision visible to the client");

  // Client-requested: the studio decides; pricing it needs scope authority.
  await assert.rejects(P.proposeChange(db, clientB, project, { title: "Dark mode" }), /isn't on your account/, "cross-tenant request refused");
  await assert.rejects(P.proposeChange(db, viewerA, project, { title: "Dark mode" }), /can't request/, "viewers can't request changes");
  const req = await P.proposeChange(db, clientA, project, { title: "Dark mode", detail: "For the admin screens", amountCents: 1 });
  const reqRow = await db.get("SELECT requested_side, amount_cents FROM change_requests WHERE id = ?", [req]);
  assert.equal(reqRow.requested_side, "client");
  assert.equal(reqRow.amount_cents, null, "clients don't set prices");
  await assert.rejects(P.decideChange(db, clientA, req, "approved"), /studio decides/, "clients don't decide their own requests");
  await assert.rejects(P.decideChange(db, operator, req, "approved", "", { amountCents: 120000 }), /scope authority/, "approving with an amount needs policy authority");
  assert.equal((await db.get("SELECT status FROM change_requests WHERE id = ?", [req])).status, "proposed", "refused approval changes nothing");
  await P.decideChange(db, founder, req, "approved", "Priced at two days", { amountCents: 120000 });
  assert.equal(Number((await db.get("SELECT amount_cents FROM change_requests WHERE id = ?", [req])).amount_cents), 120000);
  const req2 = await P.proposeChange(db, clientA, project, { title: "Rename a report" });
  await P.decideChange(db, operator, req2, "approved");
  assert.equal((await db.get("SELECT status FROM change_requests WHERE id = ?", [req2])).status, "approved", "unpriced approval needs only project.write");

  /* ---- Internal review → client approval ----------------------------------------- */
  const del = await delivery.addDeliverable(db, operator, project, { title: "Admin screens v1", milestoneId: m2 });
  await P.requestInternalReview(db, designer, del);
  assert.equal((await P.projectStatus(db, project)).key, "awaiting_review");
  assert.equal((await P.clientProjects(db, clientA))[0].status.key, "on_track", "the client never sees the internal review queue");
  await assert.rejects(delivery.submitDeliverable(db, operator, del), /awaiting internal review/, "can't skip the review once asked");
  await assert.rejects(P.decideInternalReview(db, operator, del, "changes_requested", ""), /Say what/);
  await P.decideInternalReview(db, operator, del, "changes_requested", "Contrast too low");
  await assert.rejects(delivery.submitDeliverable(db, operator, del), /asked for changes/);
  await P.requestInternalReview(db, designer, del);
  await P.decideInternalReview(db, founder, del, "approved");
  await delivery.submitDeliverable(db, operator, del);
  const st = await P.projectStatus(db, project);
  assert.equal(st.key, "awaiting_client");
  assert.ok(st.reasons.some((x) => /awaiting client approval/.test(x)));

  /* ---- Milestones: dependencies, dates, progress ------------------------------------ */
  await P.updateMilestone(db, operator, m3, { dependsOn: m2, dueAt: "2027-03-01T12:00:00.000Z", workstream: "Platform" });
  await assert.rejects(P.updateMilestone(db, operator, m2, { dependsOn: m3 }), /cycle/, "dependency cycles refused");
  await assert.rejects(P.updateMilestone(db, operator, m2, { dependsOn: m2 }), /itself/);
  const foreign = id("mls");
  await db.run("INSERT INTO milestones (id, project_id, name, position, status) VALUES (?,?, 'Other', 0, 'active')", [foreign, otherProject]);
  await assert.rejects(P.updateMilestone(db, operator, m3, { dependsOn: foreign }), /same project/, "no cross-project dependencies");
  await P.updateMilestone(db, operator, m2, { dueAt: "2027-04-01T12:00:00.000Z" });
  const os = await P.projectOS(db, operator, project);
  assert.equal(P.timelineConflicts(os.milestones).get(m3) !== undefined, true, "a milestone due before its dependency is flagged");
  assert.deepEqual(os.workstreams, ["Platform"]);
  assert.equal(os.progress.done, 1);
  assert.equal(os.progress.total, 3);

  /* ---- Tasks: internal, never a progress percentage --------------------------------- */
  const task = await P.addProjectTask(db, operator, project, { title: "Write migration", milestoneId: m2, workstream: "Platform", assigneeId: designerId });
  await assert.rejects(P.addProjectTask(db, operator, project, { title: "x", milestoneId: foreign }), /isn't on this project/);
  await P.setProjectTaskStatus(db, designer, task, "done");
  const after = await P.projectOS(db, operator, project);
  assert.equal(after.progress.done, 1, "finishing tasks doesn't move milestone progress");

  /* ---- Client view and updates ----------------------------------------------------------- */
  await P.postProjectUpdate(db, operator, project, "Build is moving: admin screens are with you for review.");
  await assert.rejects(P.postProjectUpdate(db, clientA, project, "hi there"), /permission/i);
  const updatesA = await P.clientUpdates(db, clientA);
  assert.equal(updatesA.length, 1);
  assert.equal((await P.clientUpdates(db, clientB)).length, 0, "updates are company-scoped");
  const viewA = await P.clientProjects(db, clientA);
  assert.equal(viewA.length, 1, "only the client's own projects");
  assert.equal(viewA[0].id, project);
  assert.equal(viewA[0].progress.done, 1);
  assert.equal(viewA[0].progress.current.name, "Build");
  assert.equal(viewA[0].isTest, false, "row flag only (the company is test; projects inserted here were not classified)");
  await assert.rejects(P.clientProjects(db, operator), /permission/i, "client read model is for clients");
};

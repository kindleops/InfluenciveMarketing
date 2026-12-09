/* Notification center, recent records, search and the command center's test-data isolation. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function notifications(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb, id, now } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const N = S("notifications");
  const comms = S("comms");
  const recent = S("recent");
  const search = S("search");
  const reports = S("reports");
  const tag = Math.random().toString(36).slice(2, 7);

  const mk = async (role) => {
    const uid = await users.createUser(db, { email: `${role}-${tag}@test.invalid`, name: `Test ${role}`, kind: "staff", staffRole: role, password: "correct horse battery" });
    return { kind: "staff", id: uid, name: `Test ${role}`, email: "", role };
  };
  const founder = await mk("founder");
  const engineer = await mk("engineer");
  const sales = await mk("sales");
  const clientId = await users.createUser(db, { email: `client-${tag}@test.invalid`, name: "Client", kind: "client" });
  const client = { kind: "client", id: clientId, name: "Client", email: "", companyId: "x", role: "owner", memberships: [] };

  /* ---- Delivery by role, aggregation by dedupe key ---------------------- */
  const r1 = await N.notify(db, { roles: ["founder"], userIds: [engineer.id, clientId], category: "commercial", title: "PRO-1 was opened", href: "/workspace/proposals/x", dedupeKey: `opened:${tag}` });
  assert.equal(r1.delivered, 2, "founder by role + engineer by id; the client user is never a recipient");
  assert.ok(!r1.recipients.includes(clientId));
  let list = await N.listNotifications(db, founder);
  const first = list.items.find((x) => x.title === "PRO-1 was opened");
  assert.ok(first, "delivered to founder");
  assert.equal(first.occurrences, 1);
  await N.markRead(db, founder, [first.id]);

  const r2 = await N.notify(db, { roles: ["founder"], category: "commercial", title: "PRO-1 was opened", dedupeKey: `opened:${tag}` });
  assert.equal(r2.aggregated, 1, "repeat aggregates");
  list = await N.listNotifications(db, founder, { view: "all" });
  const again = list.items.filter((x) => x.title === "PRO-1 was opened");
  assert.equal(again.length, 1, "no duplicate row");
  assert.equal(again[0].occurrences, 2, "occurrences incremented");
  assert.ok(again[0].read_at, "a non-material repeat stays read");

  await N.notify(db, { roles: ["founder"], category: "commercial", title: "PRO-1 changes requested", dedupeKey: `opened:${tag}`, material: true });
  let row = await db.get("SELECT occurrences, read_at, title FROM notifications WHERE id = ?", [first.id]);
  assert.equal(Number(row.occurrences), 3);
  assert.equal(row.read_at, null, "material change re-surfaces as unread");
  assert.equal(row.title, "PRO-1 changes requested");

  await N.markRead(db, founder, [first.id]);
  await N.notify(db, { roles: ["founder"], category: "commercial", priority: 3, title: "PRO-1 escalated", dedupeKey: `opened:${tag}` });
  row = await db.get("SELECT read_at, priority FROM notifications WHERE id = ?", [first.id]);
  assert.equal(row.read_at, null, "escalation re-surfaces");
  assert.equal(Number(row.priority), 3);

  // Resolved, then recurring: a new notification.
  await N.setResolved(db, founder, first.id, true);
  await N.notify(db, { roles: ["founder"], category: "commercial", title: "PRO-1 again", dedupeKey: `opened:${tag}` });
  const rows = await db.all("SELECT id, resolved_at FROM notifications WHERE user_id = ? AND dedupe_key = ?", [founder.id, `opened:${tag}`]);
  assert.equal(rows.length, 2, "recurrence after resolution opens a new one");

  /* ---- Authorization: state changes are scoped to the owner ------------- */
  const engRow = await db.get("SELECT id FROM notifications WHERE user_id = ?", [engineer.id]);
  assert.equal(await N.markRead(db, founder, [engRow.id]), 0, "cannot mark someone else's notification");
  assert.equal(await N.setResolved(db, founder, engRow.id, true), 0, "cannot resolve someone else's notification");
  assert.ok(!(await N.listNotifications(db, founder, { view: "all" })).items.some((x) => x.id === engRow.id), "lists only your own");
  await assert.rejects(N.listNotifications(db, client), /staff/i, "clients have no staff notifications");

  /* ---- Preferences ------------------------------------------------------ */
  await N.setPrefs(db, sales, { routine: "off", commercial: "actionable", critical: "off", bogus: "all", info: "nonsense" });
  const prefs = await N.getPrefs(db, sales);
  assert.equal(prefs.routine, "off");
  assert.equal(prefs.commercial, "actionable");
  assert.equal(prefs.critical, "actionable", "critical cannot be switched off");
  assert.equal(prefs.info, "all", "invalid modes ignored");
  let r = await N.notify(db, { userIds: [sales.id], category: "routine", title: "Project created" });
  assert.equal(r.suppressed, 1, "off suppresses");
  r = await N.notify(db, { userIds: [sales.id], category: "commercial", title: "FYI" });
  assert.equal(r.suppressed, 1, "actionable-only suppresses non-actionable");
  r = await N.notify(db, { userIds: [sales.id], category: "commercial", title: "Reply", action: "Reply to the client" });
  assert.equal(r.delivered, 1, "actionable-only delivers actionable");
  r = await N.notify(db, { userIds: [sales.id], category: "critical", title: "Blocked" });
  assert.equal(r.delivered, 1, "critical still delivered");
  const counts = await N.notificationCounts(db, sales);
  assert.equal(counts.unread, 2);
  assert.equal(counts.actionable, 2);
  const actionableFirst = (await N.listNotifications(db, sales)).items;
  assert.ok(actionableFirst.every((x) => x.action || x.priority >= 2));
  assert.equal(await N.markRead(db, sales, "all"), 2);

  /* ---- comms.notifyStaff delegates (signature unchanged) ---------------- */
  const delivered = await comms.notifyStaff(db, ["founder"], { kind: "escalation", title: `A project is blocked ${tag}`, href: "/workspace/projects/prj_x" });
  assert.ok(delivered >= 1);
  const esc = await db.get("SELECT category, priority, dedupe_key, entity_kind FROM notifications WHERE user_id = ? AND title = ?", [founder.id, `A project is blocked ${tag}`]);
  assert.equal(esc.category, "critical");
  assert.equal(Number(esc.priority), 3);
  assert.equal(esc.entity_kind, "project");
  await comms.notifyStaff(db, ["founder"], { kind: "escalation", title: `A project is blocked ${tag}`, href: "/workspace/projects/prj_x" });
  const escRows = await db.all("SELECT occurrences FROM notifications WHERE user_id = ? AND title = ?", [founder.id, `A project is blocked ${tag}`]);
  assert.equal(escRows.length, 1);
  assert.equal(Number(escRows[0].occurrences), 2);

  /* ---- Recent records --------------------------------------------------- */
  await recent.trackRecent(db, founder, { kind: "opportunity", id: "opp_1", label: "OPP-1 · One", href: "/workspace/opportunities/opp_1" });
  await recent.trackRecent(db, founder, { kind: "opportunity", id: "opp_1", label: "OPP-1 · One (renamed)", href: "/workspace/opportunities/opp_1" });
  await recent.trackRecent(db, founder, { kind: "company", id: "co_1", label: "Evil", href: "https://evil.example/" });
  await recent.trackRecent(db, client, { kind: "company", id: "co_1", label: "Client", href: "/workspace/companies/co_1" });
  const rec = await recent.listRecent(db, founder);
  assert.equal(rec.length, 1, "upsert per record; foreign hrefs refused");
  assert.equal(rec[0].label, "OPP-1 · One (renamed)");
  assert.equal((await recent.listRecent(db, engineer)).length, 0, "per person");

  /* ---- Command center: live vs test, and search ------------------------- */
  const t = now();
  const live = id("co"), test = id("co");
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?,?,?,?,?)", [live, `Livewire ${tag}`, "client", 0, t, t]);
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?,?,?,?,?)", [test, `Testwire ${tag}`, "client", 1, t, t]);
  const opp = async (company, isTest, stage) => {
    const oid = id("opp");
    await db.run("INSERT INTO opportunities (id, ref, company_id, title, stage, engagement_type, source, is_test, created_at, updated_at, stage_changed_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)", [oid, `OPP-${oid.slice(-6)}`, company, `Wire ${tag}`, stage, "build", "Website", isTest, t, t, t]);
    return oid;
  };
  await opp(live, 0, "proposal");
  await opp(live, 1, "negotiation"); // row-flagged test on a live company
  await opp(test, 0, "agreement"); // live row on a test company
  const prj = async (company, isTest, health) => {
    const pid = id("prj");
    await db.run("INSERT INTO projects (id, ref, company_id, name, template, status, health, is_test, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)", [pid, `PRJ-${pid.slice(-6)}`, company, `Build ${tag}`, "web_app", "active", health, isTest, t, t]);
    return pid;
  };
  const liveProject = await prj(live, 0, "on_track");
  const testProject = await prj(live, 1, "blocked");
  await db.run("INSERT INTO project_risks (id, project_id, title, severity, status, created_at) VALUES (?,?,?,?,?,?)", [id("rsk"), testProject, "Test risk", "critical", "open", t]);
  await db.run("INSERT INTO project_risks (id, project_id, title, severity, status, created_at) VALUES (?,?,?,?,?,?)", [id("rsk"), liveProject, "Live risk", "high", "open", t]);

  await assert.rejects(reports.commandCenter(db, engineer), /permission/i, "engineers cannot read the command center");
  const ccLive = await reports.commandCenter(db, founder);
  const ccAll = await reports.commandCenter(db, founder, { includeTest: true });
  const open = (cc) => cc.pipeline.filter((p) => !["won", "lost"].includes(p.stage)).reduce((s, p) => s + p.count, 0);
  assert.equal(open(ccLive), 1, "row-flagged and company-flagged opportunities excluded");
  assert.equal(open(ccAll), 3);
  assert.equal(ccLive.closest.length, 1);
  assert.ok(ccLive.closest.every((o) => !o.test));
  assert.equal(ccLive.operations.activeProjects, 1);
  assert.equal(ccLive.operations.blockedProjects, 0, "test project's blocked health excluded");
  assert.equal(ccAll.operations.blockedProjects, 1);
  assert.equal(ccLive.delivery.riskCounts.critical, 0, "test project's risk excluded");
  assert.equal(ccLive.delivery.riskCounts.high, 1);
  assert.ok(!ccLive.attention.some((a) => a.title.startsWith("Blocked:")), "no test problems in live attention");
  assert.ok(ccAll.attention.some((a) => a.title.startsWith("Blocked:")));
  assert.ok(ccLive.executive.security.noMfa.some((u) => u.id === founder.id), "privileged account without MFA is a security concern");
  assert.equal(ccLive.intelligence.connected, false, "no provider configured in tests");
  assert.equal(ccLive.revenue.contracted, 0);

  const hits = await search.searchWorkspace(db, founder, `wire ${tag}`);
  assert.ok(hits.some((h) => h.kind === "opportunity") && hits.some((h) => h.kind === "project"));
  assert.ok(hits.some((h) => h.test), "test records flagged");
  const salesHits = await search.searchWorkspace(db, sales, `wire ${tag}`);
  assert.ok(!salesHits.some((h) => h.kind === "project"), "projects need project.read");
  assert.ok(salesHits.some((h) => h.kind === "opportunity"));
  assert.equal((await search.searchWorkspace(db, founder, "%")).length, 0, "wildcards stripped; too short");
  await assert.rejects(search.searchWorkspace(db, client, "wire"), /permission/i, "clients cannot search the workspace");

  console.log(`${db.dialect}: notifications OK`);
  await db.close();
};

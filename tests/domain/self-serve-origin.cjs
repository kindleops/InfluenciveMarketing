/* companies.origin (0010): a self-serve organisation never appears in CRM
 * lists, search, the pipeline or workspace counts, and inquiries never attach
 * to one. Both databases. */
const assert = require("assert/strict");
const { readFileSync, readdirSync } = require("fs");
const { join, resolve } = require("path");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function selfServeOrigin(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb, now } = S("db/index");
  const db = await getDb();
  const crm = S("crm");
  const { searchWorkspace } = S("search");
  const { commandCenter } = S("reports");
  const users = S("auth/users");
  const t = now();

  const founderId = await users.createUser(db, { email: "founder@origin-test.invalid", name: "Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const staff = { kind: "staff", id: founderId, name: "Founder", email: "founder@origin-test.invalid", role: "founder" };

  // Same name and domain on purpose: a self-serve organisation that looks exactly like a prospect.
  for (const [id, origin, status] of [["co_selfserve_a", "self_serve", "prospect"], ["co_selfserve_b", "self_serve", "client"]])
    await db.run("INSERT INTO companies (id, name, domain, status, origin, created_at, updated_at) VALUES (?,?,?,?,?,?,?)", [id, "Overlap Studio (fictional)", "overlap.invalid", status, origin, t, t]);

  const before = await crm.listCompanies(db, staff, {});
  assert.equal(before.total, 0, "no CRM company yet: self-serve ones are not counted");
  for (const status of ["", "prospect", "client", "former", "disqualified"]) {
    const r = await crm.listCompanies(db, staff, { status, q: "overlap" });
    assert.equal(r.rows.length + r.total, 0, `status filter '${status}' never shows a self-serve organisation`);
  }
  assert.equal((await searchWorkspace(db, staff, "overlap")).filter((h) => h.kind === "company").length, 0, "search skips self-serve");

  // An inquiry and a researched prospect with the same name and domain create a new CRM company.
  const inquiry = {
    building: "Fictional test: a booking flow.", needs: ["automation"], size: "11-50", scope: "50-100", timeline: "1-3",
    name: "Casey Test", email: "casey@overlap.invalid", company: "Overlap Studio (fictional)", role: "COO",
    details: { stack: [], stackOther: "", challenges: "", outcomes: "", notes: "" }, context: {}, attribution: {},
  };
  const r = await crm.ingestInquiry(db, inquiry, { isTest: true });
  const opp = await db.get("SELECT company_id FROM opportunities WHERE id = ?", [r.opportunityId]);
  assert.ok(!opp.company_id.startsWith("co_selfserve"), "the inquiry never attaches to a self-serve organisation");
  assert.equal((await db.get("SELECT origin FROM companies WHERE id = ?", [opp.company_id])).origin, "crm");
  await db.run("UPDATE opportunities SET stage = 'lost' WHERE id = ?", [r.opportunityId]);
  const p = await crm.createProspect(db, staff, { company: "Overlap Studio (fictional)", website: "https://overlap.invalid", engagementType: "ai_automation", source: "research", summary: "Fictional test.", isTest: true });
  assert.ok(!(await db.get("SELECT company_id FROM opportunities WHERE id = ?", [p.opportunityId])).company_id.startsWith("co_selfserve"), "a researched prospect never attaches to a self-serve organisation");

  const listed = await crm.listCompanies(db, staff, {});
  assert.equal(listed.total, 1);
  assert.deepEqual(listed.rows.map((x) => x.id), [opp.company_id]);
  const hits = (await searchWorkspace(db, staff, "overlap")).filter((h) => h.kind === "company");
  assert.deepEqual(hits.map((h) => h.id), [opp.company_id]);
  const pipeline = await crm.listOpportunities(db, staff, { q: "", stage: "", type: "", owner: "", source: "", risk: "", sort: "updated", dir: "desc", page: 1, test: "" });
  assert.ok(pipeline.rows.length >= 1);
  assert.ok(pipeline.rows.every((x) => !String(x.company_id).startsWith("co_selfserve")), "the pipeline never shows a self-serve organisation");
  const cc = await commandCenter(db, staff, { includeTest: true });
  assert.ok(cc, "command center still computes");

  // Every SQL that lists or counts companies in the workspace filters on origin
  // (or on status = 'client', which a self-serve organisation never holds by
  // the signup code), unless it reads one company by id.
  const root = resolve(__dirname, "..", "..");
  const files = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const f = join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (/\.(ts|tsx)$/.test(e.name)) files.push(f);
    }
  };
  for (const d of ["src/server", "src/app/workspace", "src/components/workspace"]) walk(join(root, d));
  const offenders = [];
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/FROM companies( c)?\b([^`"]*)/g)) {
      const tail = m[2];
      if (/WHERE (c\.)?id = \?/.test(tail) || /origin = 'crm'|\$\{whereSql\}/.test(tail) || /status = 'client'/.test(tail) || /is_test = 1\)/.test(tail)) continue;
      offenders.push(`${f.slice(root.length + 1)}: FROM companies${m[1] ?? ""}${tail.slice(0, 80)}`);
    }
  }
  assert.deepEqual(offenders, [], "company lists filter on origin");
};

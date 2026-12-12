/* AGNTEI pull queue (src/server/workforce.ts): off unless configured; signed,
   fresh, single-use requests only; allowlisted capabilities only; claims are
   idempotent per claimId; reports are forward-only and bound to the claimant;
   returned work waits for internal review; contact details never leave in a
   packet; nothing is ever dispatched outward. Fictional data. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function run(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb, id, now } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const wf = S("workforce");
  const tag = Math.random().toString(36).slice(2, 7);
  const keys = ["WORKFORCE_ADAPTER", "AGNTEI_API_KEY", "AGNTEI_PULL_CAPABILITIES", "AGNTEI_PULL_SCOPE"];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  const SECRET = "test-secret-for-agntei-pull-0123456789abcdef";
  let n = 0;
  const nonce = () => `nonce${tag}${String(++n).padStart(12, "0")}`;
  const call = (path, body, o = {}) => {
    const raw = typeof body === "string" ? body : JSON.stringify(body);
    const headers = o.headers ?? wf.signAgnteiRequest(o.secret ?? SECRET, { method: "POST", path, body: raw, nonce: o.nonce ?? nonce(), timestamp: o.timestamp });
    return wf.handleAgnteiPull(db, { method: o.method ?? "POST", path, body: raw, headers }, { nowSec: o.nowSec });
  };
  const { claim, report } = wf.AGNTEI_PULL_PATHS;

  try {
    for (const k of keys) delete process.env[k];
    const uid = await users.createUser(db, { email: `founder-pull-${tag}@test.invalid`, name: "Test founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
    const founder = { kind: "staff", id: uid, name: "Test founder", email: "", role: "founder" };
    const t = now();
    const co = id("cmp");
    await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 1, ?, ?)", [co, `Pull Test ${tag}`, t, t]);
    const prj = id("prj");
    await db.run("INSERT INTO projects (id, ref, company_id, name, template, status, created_at, updated_at) VALUES (?,?,?,?, 'software', 'active', ?, ?)", [prj, `PT-PULL-${tag}`, co, "Pull test build", t, t]);
    const realCo = id("cmp");
    await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 0, ?, ?)", [realCo, `Real Client ${tag}`, t, t]);

    /* ---- Off unless configured ---- */
    process.env.WORKFORCE_ADAPTER = "agntei";
    assert.equal(wf.agnteiPullConfig().enabled, false, "no secret: off");
    process.env.AGNTEI_API_KEY = "short";
    assert.match(wf.agnteiPullConfig().reason, /at least 32/, "weak secret refused");
    process.env.AGNTEI_API_KEY = SECRET;
    assert.match(wf.agnteiPullConfig().reason, /empty/, "no allowlist: nothing pullable");
    process.env.AGNTEI_PULL_CAPABILITIES = "engineering,launch_missiles";
    assert.match(wf.agnteiPullConfig().reason, /unknown/, "unknown capability refused");
    process.env.AGNTEI_PULL_CAPABILITIES = "__proto__";
    assert.equal(wf.agnteiPullConfig().enabled, false, "prototype keys are not capabilities");
    process.env.AGNTEI_PULL_CAPABILITIES = "";
    assert.equal((await call(claim, { claimId: `claim${tag}aaaaaaaaaaaa` })).status, 404, "disabled queue answers 404");
    // Disabled: AGNTEI routing behaves exactly as before (refused, failed, recorded).
    const refused = await wf.createAssignment(db, founder, { key: `pull-off:${tag}`, capability: "engineering", title: "Off", brief: "b", companyId: co, projectId: prj });
    assert.equal((await db.get("SELECT status FROM assignments WHERE id = ?", [refused])).status, "failed");

    /* ---- On, with an allowlist ---- */
    process.env.AGNTEI_PULL_CAPABILITIES = "engineering, quality";
    const cfg = wf.agnteiPullConfig();
    assert.equal(cfg.enabled, true);
    assert.deepEqual(cfg.capabilities, ["engineering", "quality"]);
    assert.equal(cfg.scope, "test", "test and fixture records only, by default");
    process.env.AGNTEI_PULL_SCOPE = "everything";
    assert.match(wf.agnteiPullConfig().reason, /AGNTEI_PULL_SCOPE/, "unknown scope refused");
    delete process.env.AGNTEI_PULL_SCOPE;
    const ad = wf.adapterInUse();
    assert.equal(ad.id, "agntei");
    assert.equal(ad.connected, false, "a configured queue is not a connected workforce");
    assert.equal(S("commercial/state").agentWorkforceConnected(), false, "agent authority stays at level 0");

    const a1 = await wf.createAssignment(db, founder, { key: `pull-1:${tag}`, capability: "engineering", title: "Draft the integration plan", brief: "Plan it. Contact jane.doe@example.invalid or +1 (555) 010-0199. Due 2026-12-12.", companyId: co, projectId: prj });
    const a2 = await wf.createAssignment(db, founder, { key: `pull-2:${tag}`, capability: "quality", title: "Review the checks", brief: "Review.", companyId: co, projectId: prj });
    const real = await wf.createAssignment(db, founder, { key: `pull-real:${tag}`, capability: "engineering", title: "Real client work", brief: "b", companyId: realCo });
    const realRow = await db.get("SELECT status, is_test FROM assignments WHERE id = ?", [real]);
    assert.equal(realRow.status, "queued", "real work stays with a person, not refused");
    assert.equal(Number(realRow.is_test), 0);
    const off = await wf.createAssignment(db, founder, { key: `pull-3:${tag}`, capability: "sales", title: "Not allowlisted", brief: "b", companyId: co });
    assert.equal((await db.get("SELECT status FROM assignments WHERE id = ?", [a1])).status, "queued", "allowlisted: waits for AGNTEI");
    const offRow = await db.get("SELECT status, error FROM assignments WHERE id = ?", [off]);
    assert.equal(offRow.status, "failed", "not allowlisted: refused, visible for a person");
    assert.match(offRow.error, /allowlist/);

    /* ---- Authentication ---- */
    // The published test vector (docs/phase-x/AGNTEI-PHASE-1.md §3.3): AGNTEI's client must reproduce it exactly.
    const vector = wf.signAgnteiRequest(SECRET, { method: "POST", path: claim, body: '{"claimId":"phase1claim000000001","limit":1}', nonce: "phase1vector0000000001", timestamp: 1765500000 });
    assert.equal(vector["x-agntei-signature"], "v1=0ef36faf5e0ea4483352064aed0accb73e61a8c0b5ff5bc6301731ab7c4df5dd", "signing contract is stable");
    const cid = `claim${tag}bbbbbbbbbbbb`;
    const body = JSON.stringify({ claimId: cid, limit: 1 });
    assert.equal((await call(claim, body, { headers: {} })).status, 401, "unsigned refused");
    assert.equal((await call(claim, body, { secret: "x".repeat(40) })).status, 401, "wrong secret refused");
    const stale = Math.floor(Date.now() / 1000) - 3600;
    assert.equal((await call(claim, body, { timestamp: stale })).status, 401, "stale timestamp refused");
    const signed = wf.signAgnteiRequest(SECRET, { method: "POST", path: claim, body, nonce: nonce() });
    assert.equal((await wf.handleAgnteiPull(db, { method: "POST", path: claim, body: body.replace("1}", "9}"), headers: signed })).status, 401, "tampered body refused");
    assert.equal((await wf.handleAgnteiPull(db, { method: "POST", path: report, body, headers: signed })).status, 401, "signature bound to its path");
    assert.equal((await call("/api/workforce/agntei/everything", {})).status, 404, "no other endpoint");
    assert.equal((await call(claim, body, { method: "GET" })).status, 405);

    /* ---- Claim ---- */
    const first = await wf.handleAgnteiPull(db, { method: "POST", path: claim, body, headers: signed });
    assert.equal(first.status, 200);
    assert.equal(first.body.assignments.length, 1);
    const p = first.body.assignments[0];
    assert.equal(p.id, a1, "oldest first");
    assert.ok(!p.brief.includes("jane.doe") && !p.brief.includes("010-0199"), "contact details withheld");
    assert.ok(p.brief.includes("[email withheld]") && p.brief.includes("[phone withheld]") && p.brief.includes("2026-12-12"), "dates kept, contacts redacted");
    assert.equal(p.authority.level, 0);
    assert.ok(p.authority.neverDelegated.some((l) => /Contract execution/.test(l)));
    assert.equal((await wf.handleAgnteiPull(db, { method: "POST", path: claim, body, headers: signed })).status, 409, "nonce is single-use");
    const retry = await call(claim, { claimId: cid, limit: 5 });
    assert.equal(retry.body.repeated, true, "same claimId: same set, nothing new claimed");
    assert.deepEqual(retry.body.assignments.map((x) => x.id), [a1]);
    const row = await db.get("SELECT status, assignee FROM assignments WHERE id = ?", [a1]);
    assert.equal(row.status, "accepted");
    assert.equal(row.assignee, "AGNTEI");
    const cid2 = `claim${tag}cccccccccccc`;
    const second = await call(claim, { claimId: cid2, limit: 10 });
    assert.deepEqual(second.body.assignments.map((x) => x.id), [a2], "only allowlisted, still-queued, test-scope work");
    assert.equal((await db.get("SELECT status FROM assignments WHERE id = ?", [real])).status, "queued", "real client work is never claimable in test scope");
    assert.equal((await call(claim, { claimId: "short" })).status, 400);

    /* ---- Report ---- */
    assert.equal((await call(report, { claimId: cid2, assignmentId: a1, status: "in_progress" })).status, 404, "only the claimant reports");
    assert.equal((await call(report, { claimId: cid, assignmentId: a1, status: "cancelled" })).status, 400, "agents cannot cancel");
    assert.equal((await call(report, { claimId: cid, assignmentId: a1, status: "in_progress", ref: "work_123" })).status, 200);
    assert.equal((await call(report, { claimId: cid, assignmentId: a1, status: "in_progress" })).body.unchanged, true, "repeat is a no-op");
    assert.equal((await db.get("SELECT external_id FROM assignments WHERE id = ?", [a1])).external_id, `claim:${cid}|ref:work_123`);
    assert.equal((await call(report, { claimId: cid, assignmentId: a1, status: "completed", deliverable: { title: "Plan", link: "http://insecure.invalid" } })).status, 400, "https only");
    const done = await call(report, { claimId: cid, assignmentId: a1, status: "completed", note: "Draft ready", deliverable: { title: "Integration plan (draft)", description: "Ask ops@example.invalid", link: "https://example.invalid/plan" } });
    assert.equal(done.status, 200);
    const dl = await db.get("SELECT status, review_state, assignment_id, description FROM deliverables WHERE id = ?", [done.body.deliverableId]);
    assert.equal(dl.review_state, "pending", "returned work waits for internal review");
    assert.equal(dl.status, "in_progress", "never submitted to the client");
    assert.equal(dl.assignment_id, a1);
    assert.ok(!dl.description.includes("ops@"), "contacts withheld on the way back too");
    await assert.rejects(S("delivery").submitDeliverable(db, founder, done.body.deliverableId), /internal review/);
    assert.equal((await db.get("SELECT status FROM assignments WHERE id = ?", [a1])).status, "completed");
    assert.equal((await call(report, { claimId: cid, assignmentId: a1, status: "in_progress" })).status, 409, "terminal stays terminal");
    assert.equal((await call(report, { claimId: cid2, assignmentId: a2, status: "failed", note: "Missing access" })).status, 200);
    assert.equal((await db.get("SELECT error FROM assignments WHERE id = ?", [a2])).error, "Missing access");

    /* ---- Ledger and status ---- */
    const st = await wf.agnteiPullStatus(db);
    assert.equal(st.enabled, true);
    assert.ok(st.processed >= 6, "signed calls recorded in the replay ledger");
    assert.ok(st.requires.length >= 3, "what AGNTEI must still add is stated");
  } finally {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
};

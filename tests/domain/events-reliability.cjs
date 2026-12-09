/* Event reliability: concurrent runners, stalled-claim recovery, per-handler time limits,
   permanent vs retryable failures, dead letter, operator retry/resolve, lost-claim fencing,
   and a crash mid-workflow on the real registry with no duplicate side effects. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = async function run(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb, now } = S("db/index");
  const db = await getDb();
  const ev = S("events");
  const users = S("auth/users");
  const { REGISTRY } = S("handlers");
  const tag = Math.random().toString(36).slice(2, 7);
  const founderId = await users.createUser(db, { email: `f-${tag}@test.invalid`, name: "Ops Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const founder = { kind: "staff", id: founderId, name: "Ops Founder", email: "", role: "founder" };
  const sales = { kind: "staff", id: founderId, name: "Ops Sales", email: "", role: "sales" };
  const execs = async (eventId, handler, status = "ok") => Number((await db.get("SELECT COUNT(*) AS n FROM executions WHERE event_id = ? AND handler = ? AND status = ?", [eventId, handler, status])).n);
  const statusOf = async (eventId) => (await db.get("SELECT status, attempts, last_error FROM events WHERE id = ?", [eventId]));

  /* ---- 1. Two runners in parallel never run the same handler twice ---- */
  const runs = new Map();
  const counter = (name) => ({
    name,
    run: async (_db, p) => {
      const k = `${name}:${p.n}`;
      runs.set(k, (runs.get(k) ?? 0) + 1);
      await sleep(15);
      return "ok";
    },
  });
  const reg1 = { "test.concurrent": [counter("a"), counter("b")] };
  const ids = [];
  for (let n = 0; n < 6; n++) ids.push((await ev.emit(db, { type: "test.concurrent", key: `${tag}:${n}`, payload: { n } })).id);
  const [r1, r2, r3] = await Promise.all([ev.processDue(db, reg1, { onlyIds: ids }), ev.processDue(db, reg1, { onlyIds: ids }), ev.processDue(db, reg1, { onlyIds: ids })]);
  const doneCount = [...r1, ...r2, ...r3].filter((r) => r.status === "done").length;
  assert.equal(doneCount, 6, "each event completed by exactly one runner");
  for (let n = 0; n < 6; n++) {
    assert.equal(runs.get(`a:${n}`), 1, `handler a ran once for event ${n}`);
    assert.equal(runs.get(`b:${n}`), 1, `handler b ran once for event ${n}`);
  }
  for (const id of ids) {
    assert.equal((await statusOf(id)).status, "done");
    assert.equal(await execs(id, "a"), 1);
    assert.equal(Number((await statusOf(id)).attempts), 1);
  }

  /* ---- 2. Stalled claim recovery; a handler that already succeeded is skipped ---- */
  const stalled = (await ev.emit(db, { type: "test.stalled", key: tag, payload: {} })).id;
  let firstRan = 0;
  let secondRan = 0;
  const reg2 = { "test.stalled": [{ name: "first", run: async () => void firstRan++ }, { name: "second", run: async () => void secondRan++ }] };
  // A worker claimed it, ran "first", then died: lock expired, status still processing.
  await db.run("UPDATE events SET status = 'processing', attempts = 1, locked_until = ? WHERE id = ?", [new Date(Date.now() - 60_000).toISOString(), stalled]);
  await db.run("INSERT INTO executions (id, event_id, handler, attempt, status, started_at, finished_at) VALUES (?,?,?,?, 'ok', ?, ?)", [`exe_${tag}_s`, stalled, "first", 1, now(), now()]);
  assert.equal(await ev.stalledCount(db), 1);
  const rs = await ev.processDue(db, reg2);
  assert.ok(rs.some((r) => r.id === stalled && r.status === "done"), "stalled event re-claimed and finished");
  assert.equal(firstRan, 0, "succeeded handler not repeated");
  assert.equal(secondRan, 1);
  assert.equal(Number((await statusOf(stalled)).attempts), 2, "the crashed attempt counts");
  // A live (unexpired) claim is not stolen.
  const held = (await ev.emit(db, { type: "test.stalled", key: `${tag}:held`, payload: {} })).id;
  await db.run("UPDATE events SET status = 'processing', locked_until = ? WHERE id = ?", [new Date(Date.now() + 60_000).toISOString(), held]);
  assert.equal((await ev.processDue(db, reg2, { onlyIds: [held] })).length, 0, "an active claim is left alone");

  /* ---- 3. Time limit ---- */
  const slow = (await ev.emit(db, { type: "test.slow", key: tag, payload: {} })).id;
  const [ts] = await ev.processDue(db, { "test.slow": [{ name: "sleepy", timeoutMs: 40, run: () => sleep(400) }] }, { onlyIds: [slow] });
  assert.equal(ts.status, "failed", "timeout is a retryable failure");
  assert.match(ts.error, /\[timeout\]/);
  assert.equal(await execs(slow, "sleepy", "failed"), 1, "timeout recorded as a failed execution");

  /* ---- 4. Permanent failure → dead immediately ---- */
  const perm = (await ev.emit(db, { type: "test.perm", key: tag, payload: {} })).id;
  const [tp] = await ev.processDue(db, { "test.perm": [{ name: "refuse", run: async () => { throw new ev.PermanentError("record missing"); } }] }, { onlyIds: [perm] });
  assert.equal(tp.status, "dead");
  assert.equal(tp.permanent, true);
  assert.equal(Number((await statusOf(perm)).attempts), 1, "no retries for a permanent failure");

  /* ---- 5. Retryable failures → dead after MAX_ATTEMPTS ---- */
  const flaky = (await ev.emit(db, { type: "test.flaky", key: tag, payload: {} })).id;
  const regF = { "test.flaky": [{ name: "boom", run: async () => { throw new Error("upstream 503"); } }] };
  let last;
  for (let i = 0; i < ev.MAX_ATTEMPTS; i++) [last] = await ev.processDue(db, regF, { onlyIds: [flaky] });
  assert.equal(last.status, "dead", `dead after ${ev.MAX_ATTEMPTS} attempts`);
  assert.equal((await ev.processDue(db, regF, { onlyIds: [flaky] })).length, 0, "dead events are not picked up again");

  /* ---- 6. Operator retry and resolve ---- */
  await assert.rejects(ev.retryEvent(db, flaky, sales), /manage/, "retry needs events.manage");
  assert.equal(await ev.retryEvent(db, flaky, founder), true);
  assert.equal((await statusOf(flaky)).status, "pending");
  assert.equal(await execs(flaky, ev.RETRY_HANDLER, "skipped"), 1, "retry recorded in history");
  [last] = await ev.processDue(db, regF, { onlyIds: [flaky] });
  assert.equal(last.status, "dead", "a retried dead event gets one more attempt");
  await assert.rejects(ev.resolveEvent(db, sales, flaky, "handled by phone"), /manage/, "resolve needs events.manage");
  await assert.rejects(ev.resolveEvent(db, founder, flaky, ""), /resolved/, "resolve needs a note");
  await assert.rejects(ev.resolveEvent(db, founder, slow, "nope"), /dead-letter/, "only dead events can be resolved");
  await ev.resolveEvent(db, founder, flaky, "Upstream fixed; record updated by hand.");
  const resolved = await statusOf(flaky);
  assert.equal(resolved.status, "done");
  assert.match(resolved.last_error, /Resolved by Ops Founder: Upstream fixed/);
  assert.equal(await execs(flaky, ev.RESOLVE_HANDLER, "skipped"), 1, "resolution note kept in history");

  /* ---- 7. Fencing: a worker that lost its claim stops ---- */
  const fenced = (await ev.emit(db, { type: "test.fence", key: tag, payload: {} })).id;
  let afterRan = 0;
  const regX = {
    "test.fence": [
      { name: "takeover", run: async (d) => void (await d.run("UPDATE events SET locked_until = ? WHERE id = ?", ["2999-01-01T00:00:00.000Z", fenced])) },
      { name: "after", run: async () => void afterRan++ },
    ],
  };
  const [tf] = await ev.processDue(db, regX, { onlyIds: [fenced] });
  assert.equal(tf.status, "processing", "claim lost: reported, not completed");
  assert.equal(afterRan, 0, "no further handlers after losing the claim");
  assert.equal((await statusOf(fenced)).status, "processing", "the new owner's claim is untouched");

  /* ---- 8. Crash mid-workflow on the real registry: no duplicates ---- */
  const t = now();
  const co = `co_${tag}`;
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'prospect', 1, ?, ?)", [co, `Crash Test Co ${tag}`, t, t]);
  await db.run("INSERT INTO contacts (id, company_id, name, email, created_at, updated_at) VALUES (?,?,?,?,?,?)", [`ct_${tag}`, co, "Crash Contact", `crash-${tag}@test.invalid`, t, t]);
  await db.run("INSERT INTO opportunities (id, ref, company_id, contact_id, title, stage, engagement_type, source, is_test, created_at, updated_at, stage_changed_at) VALUES (?,?,?,?,?, 'agreement', 'website', 'test', 1, ?, ?, ?)", [`opp_${tag}`, `OPP-T${tag}`, co, `ct_${tag}`, "Crash test opportunity", t, t, t]);
  await db.run("INSERT INTO agreements (id, ref, opportunity_id, company_id, kind, title, body, status, provider, executed_at, is_test, created_at, updated_at) VALUES (?,?,?,?, 'sow', 'Crash SOW', 'Fictional.', 'executed', 'manual', ?, 1, ?, ?)", [`agr_${tag}`, `AGR-T${tag}`, `opp_${tag}`, co, t, t, t]);
  const agreed = (await ev.emit(db, { type: "agreement.executed", key: `agr_${tag}`, payload: { agreementId: `agr_${tag}`, companyId: co } })).id;
  let crashed = false;
  const real = REGISTRY["agreement.executed"][0];
  const crashing = {
    "agreement.executed": [
      {
        name: real.name,
        run: async (d, p, e) => {
          const out = await real.run(d, p, e);
          if (!crashed) {
            crashed = true;
            throw new Error("simulated crash after side effects");
          }
          return out;
        },
      },
    ],
  };
  const [c1] = await ev.processDue(db, crashing, { onlyIds: [agreed] });
  assert.equal(c1.status, "failed", "crash recorded as a retryable failure");
  // Two runners retry it at the same time.
  await Promise.all([ev.processDue(db, crashing, { onlyIds: [agreed] }), ev.processDue(db, crashing, { onlyIds: [agreed] })]);
  assert.equal((await statusOf(agreed)).status, "done");
  const count = async (sql, p) => Number((await db.get(sql, p)).n);
  assert.equal(await count("SELECT COUNT(*) AS n FROM projects WHERE agreement_id = ?", [`agr_${tag}`]), 1, "one project");
  assert.equal(await count("SELECT COUNT(*) AS n FROM agreements WHERE opportunity_id = ?", [`opp_${tag}`]), 1, "one agreement");
  const prj = await db.get("SELECT id FROM projects WHERE agreement_id = ?", [`agr_${tag}`]);
  assert.equal(await count("SELECT COUNT(*) AS n FROM assignments WHERE project_id = ?", [prj.id]), 1, "one kickoff assignment");
  assert.equal(await count("SELECT COUNT(*) AS n FROM communications WHERE company_id = ?", [co]), 1, "one invitation communication");
  assert.equal((await db.get("SELECT status FROM communications WHERE company_id = ?", [co])).status, "skipped", "test company never emailed");
  assert.equal(await count("SELECT COUNT(*) AS n FROM invitations WHERE company_id = ?", [co]), 1, "one invitation");
  assert.equal(await count("SELECT COUNT(*) AS n FROM milestones WHERE project_id = ?", [prj.id]) > 0, true);
  const evAgain = await ev.emit(db, { type: "agreement.executed", key: `agr_${tag}`, payload: { agreementId: `agr_${tag}` } });
  assert.equal(evAgain.created, false, "re-emitting the same business event is a no-op");

  // A refusal by rule is permanent: straight to the dead letter queue.
  const ghost = (await ev.emit(db, { type: "agreement.executed", key: `ghost_${tag}`, payload: { agreementId: `agr_missing_${tag}` } })).id;
  const [g] = await ev.processDue(db, REGISTRY, { onlyIds: [ghost] });
  assert.equal(g.status, "dead", "missing agreement: permanent");
  /* ---- 9. Workforce adapter boundary ---- */
  const wf = S("workforce");
  const prevAdapter = process.env.WORKFORCE_ADAPTER;
  try {
    process.env.WORKFORCE_ADAPTER = "agntei";
    assert.equal(wf.adapterInUse().connected, false);
    const aId = await wf.createAssignment(db, founder, { key: `agntei:${tag}`, capability: "engineering", title: "Routed to AGNTEI", brief: "b", companyId: co, projectId: prj.id, originEventId: agreed });
    const a = await db.get("SELECT status, error, adapter, origin_event_id FROM assignments WHERE id = ?", [aId]);
    assert.equal(a.status, "failed", "AGNTEI refusal recorded, not dropped");
    assert.equal(a.adapter, "agntei");
    assert.equal(a.origin_event_id, agreed, "origin event recorded");
    for (const missing of ["network-reachable", "machine credentials", "non-code work", "idempotency key", "webhooks", "control plane"]) assert.ok(a.error.includes(missing), `refusal names: ${missing}`);
    assert.equal(await wf.createAssignment(db, founder, { key: `agntei:${tag}`, capability: "engineering", title: "dup", brief: "b" }), null, "idempotent by key");
    process.env.WORKFORCE_ADAPTER = "test";
    const tId = await wf.createAssignment(db, founder, { key: `test:${tag}`, capability: "design", title: "Test work", brief: "b", companyId: co, projectId: prj.id });
    await wf.testAdapterUpdate(db, tId, "accepted");
    assert.equal((await db.get("SELECT assignee FROM assignments WHERE id = ?", [tId])).assignee, "Test adapter");
    const ret = await wf.testAdapterComplete(db, tId, { title: "Wireframes", link: "https://example.invalid/w" });
    const again = await wf.testAdapterComplete(db, tId, { title: "Wireframes" });
    assert.equal(again.deliverableId, ret.deliverableId, "deliverable return is idempotent");
    const dl = await db.get("SELECT status, review_state, assignment_id FROM deliverables WHERE id = ?", [ret.deliverableId]);
    assert.equal(dl.assignment_id, tId);
    assert.equal(dl.review_state, "pending", "returned work waits for internal review");
    assert.equal(dl.status, "in_progress", "not shown to the client until reviewed and submitted");
    const delivery = require(`${process.env.DOMAIN_BUILD}/server/delivery`);
    await assert.rejects(delivery.submitDeliverable(db, founder, ret.deliverableId), /internal review/, "cannot reach the client before internal review");
    const done = await db.get("SELECT status, completed_at FROM assignments WHERE id = ?", [tId]);
    assert.equal(done.status, "completed");
    assert.ok(done.completed_at);
  } finally {
    prevAdapter === undefined ? delete process.env.WORKFORCE_ADAPTER : (process.env.WORKFORCE_ADAPTER = prevAdapter);
  }
};

/* Founder decisions register: a number-free catalogue of decisions with
   where each is activated; founders record, executives read, everyone else
   is refused; every record is a row, an append-only event and a timeline
   entry; notes are required where a reason matters; prices are decided one
   key at a time and never in bulk; a desk export is validated strictly and
   only ever creates pending proposals that a founder confirms or discards.
   Recording activates nothing. Fictional data. */
const assert = require("assert/strict");
const fs = require("fs");
const path = require("path");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const EXPECTED = {
  architecture: ["arch.database", "arch.staging", "arch.cloudflare_standard", "arch.cloudflare_account", "arch.email_workspace", "arch.transactional_email", "arch.inquiry_alerts"],
  commercial_policy: ["policy.classifications", "policy.milestone_terms", "policy.retainer_allowances", "policy.managed_initial_term", "policy.advance_billing", "policy.contract_execution", "policy.margin_minimum", "policy.margin_target", "policy.authority_boundaries", "policy.support_hours", "policy.discount_margin_guard", "policy.ai_usage_allowance"],
  price: ["price.bands", "price.service_ranges", "price.discovery_fees", "price.entry_offers", "price.recurring_fees", "price.ai_usage_rate"],
  spending: ["spend.workers_paid", "spend.database", "spend.workspace_seat", "spend.trademark", "spend.counsel", "spend.pilot_tools", "spend.model_eval"],
  activation: ["act.provision_staging", "act.provision_production", "act.dns_email_records", "act.enable_r2", "act.deploy_production", "act.stripe_live", "act.outbound_email", "act.promotional_email", "act.consultant_model", "act.agntei_phase1", "act.portfolio_release"],
  blocker: ["blk.credentials", "blk.github_hardening", "blk.trademark_clearance", "blk.legal_entity", "blk.counsel_review", "blk.brand_identity"],
};

function srcFiles(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) srcFiles(p, out);
    else if (/\.(ts|tsx|mjs|js)$/.test(f.name)) out.push(p);
  }
  return out;
}

async function run(url) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const D = S("commercial/decisions");
  const M = S("commercial/margin");
  const tag = Math.random().toString(36).slice(2, 7);
  const mk = async (role) => {
    const uid = await users.createUser(db, { email: `${role}-fd-${tag}@test.invalid`, name: `Test ${role}`, kind: "staff", staffRole: role, password: "correct horse battery" });
    return { kind: "staff", id: uid, name: `Test ${role}`, email: "", role };
  };
  const founder = await mk("founder");
  const exec = await mk("executive");
  const others = [await mk("operator"), await mk("sales"), await mk("engineer"), await mk("designer")];
  const client = { kind: "client", id: "nobody", name: "Client", email: "", role: "owner", companyId: "x" };

  /* ---- Catalogue integrity ---- */
  assert.deepEqual(D.catalogueProblems(), [], "unique, well-formed, number-free keys in known categories");
  for (const [cat, keys] of Object.entries(EXPECTED)) assert.deepEqual(D.DECISIONS.filter((d) => d.category === cat).map((d) => d.key).sort(), [...keys].sort(), `${cat} keys exactly as specified`);
  assert.equal(D.DECISIONS.length, Object.values(EXPECTED).flat().length);
  assert.deepEqual(Object.keys(D.CATEGORIES).sort(), Object.keys(EXPECTED).sort());
  assert.equal(JSON.stringify(D.DECISIONS).match(/[$€£]\s?\d|\d\s?%/), null, "no amounts or percentages in the catalogue");
  for (const d of D.DECISIONS) assert.ok(d.activation.length > 10, `${d.key} says where it is activated`);
  assert.match(D.decisionByKey("policy.margin_minimum").activation, /Commercial model/);
  assert.match(D.decisionByKey("price.bands").activation, /band approvals/);
  assert.match(D.decisionByKey("act.deploy_production").activation, /runbook/i);
  assert.deepEqual(D.allowedStatuses("price.bands").sort(), ["approved", "changes_requested", "deferred"], "prices: approved, deferred or changes requested only");

  /* ---- Who may see and record ---- */
  const initial = await D.listDecisions(db, founder);
  assert.ok(initial.every((d) => d.status === "unrecorded" && d.pending === null && d.events.length === 0), "nothing recorded by default");
  assert.equal((await D.listDecisions(db, exec)).length, D.DECISIONS.length, "executives read the register");
  for (const o of [...others, client]) await assert.rejects(D.listDecisions(db, o), /founders and executives/, `${o.role} cannot read it`);
  await assert.rejects(D.recordDecision(db, exec, "arch.database", "approved", ""), /founder only/i, "executives are read-only");
  for (const o of [...others, client]) await assert.rejects(D.recordDecision(db, o, "arch.database", "approved", ""), /founder only/i);

  /* ---- Recording: row + event + timeline, together ---- */
  await D.recordDecision(db, founder, "arch.database", "approved", "");
  let row = await db.get("SELECT * FROM founder_decisions WHERE key = ?", ["arch.database"]);
  assert.equal(row.status, "approved");
  assert.equal(row.source, "workspace");
  assert.equal(row.decided_by, founder.id);
  let ev = await db.all("SELECT * FROM founder_decision_events WHERE key = ?", ["arch.database"]);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].from_status, "unrecorded");
  assert.equal(ev[0].to_status, "approved");
  const tl = await db.get("SELECT summary FROM activities WHERE kind = 'decision.recorded' AND entity_id = ?", ["arch.database"]);
  assert.match(tl.summary, /Nothing was activated/);
  await D.recordDecision(db, founder, "arch.database", "deferred", "Wait for the staging trial (fictional).");
  ev = await db.all("SELECT from_status, to_status FROM founder_decision_events WHERE key = ? ORDER BY created_at, id", ["arch.database"]);
  assert.equal(ev.length, 2, "a change adds an event; the first stays");
  assert.ok(ev.some((e) => e.from_status === "approved" && e.to_status === "deferred"));

  /* ---- Notes and statuses ---- */
  for (const s of ["changes_requested", "rejected", "approved_in_principle"]) await assert.rejects(D.recordDecision(db, founder, "arch.staging", s, "  "), /needs a note/, `${s} needs a note`);
  await assert.rejects(D.recordDecision(db, founder, "arch.staging", "approved", "x".repeat(1001)), /too long/);
  await assert.rejects(D.recordDecision(db, founder, "nope.key", "approved", ""), /Unknown decision/);
  await assert.rejects(D.recordDecision(db, founder, "arch.staging", "unrecorded", ""), /Choose a status/);
  await assert.rejects(D.recordDecision(db, founder, "arch.staging", "maybe", ""), /Choose a status/);
  await D.recordDecision(db, founder, "arch.staging", "approved_in_principle", "Once the free tier limits are confirmed (fictional).");

  /* ---- Prices: one key at a time, never in principle, never in bulk ---- */
  await assert.rejects(D.recordDecision(db, founder, "price.bands", "approved_in_principle", "Looks right (fictional)."), /one at a time/);
  await assert.rejects(D.recordDecision(db, founder, "price.bands", "rejected", "No (fictional)."), /one at a time/);
  await D.recordDecision(db, founder, "price.service_ranges", "deferred", "");
  await D.recordDecision(db, founder, "price.bands", "approved", "");
  const bulk = Object.keys(D).filter((k) => typeof D[k] === "function" && /bulk|batch|approveAll|recordAll|recordMany/i.test(k));
  assert.deepEqual(bulk, [], "no bulk recording entry point exists");
  assert.equal(D.recordDecision.length, 5, "recordDecision takes exactly one key");

  // Recording a margin decision activates nothing: the policy values stay unset.
  await D.recordDecision(db, founder, "policy.margin_minimum", "approved", "");
  assert.deepEqual(await M.getMarginPolicy(db), { minimumPct: null, targetPct: null }, "recording the decision does not set the floor");

  /* ---- Append-only events: no code path updates or deletes them ---- */
  const root = path.resolve(process.env.DOMAIN_BUILD, "..", "..", "src");
  const offenders = srcFiles(fs.existsSync(root) ? root : path.resolve("src")).filter((f) => /(UPDATE\s+founder_decision_events|DELETE\s+FROM\s+founder_decision_events)/i.test(fs.readFileSync(f, "utf8")));
  assert.deepEqual(offenders, [], "no UPDATE or DELETE on founder_decision_events anywhere in src");

  /* ---- Import validation ---- */
  const ok = { format: "founder-decisions/1", exportedAt: "2026-12-01T10:00:00Z", decisions: [{ key: "arch.cloudflare_standard", status: "approved", note: "", decidedAt: "2026-11-30T09:00:00Z" }] };
  const bad = (mut) => JSON.stringify(mut(JSON.parse(JSON.stringify(ok))));
  const refuse = async (raw, re, why) => assert.rejects(D.importDeskExport(db, founder, raw), re, why);
  await refuse("not json", /not valid JSON/, "not JSON");
  await refuse("[]", /JSON object/, "array");
  await refuse(bad((o) => ({ ...o, format: "founder-decisions/2" })), /Unknown format/, "bad format");
  await refuse(bad((o) => { delete o.format; return o; }), /Unknown format/, "missing format");
  await refuse(bad((o) => ({ ...o, exportedAt: "yesterday" })), /exportedAt/, "bad date");
  await refuse(bad((o) => ({ ...o, extra: 1 })), /unexpected field/, "unknown top-level field");
  await refuse(bad((o) => ({ ...o, decisions: [] })), /no decisions/, "empty");
  await refuse(bad((o) => ((o.decisions[0].key = "arch.unknown"), o)), /unknown decision key/, "unknown key");
  await refuse(bad((o) => ((o.decisions[0].status = "approve"), o)), /unknown status/, "bad status");
  await refuse(bad((o) => ((o.decisions[0].note = "x".repeat(1001)), o)), /longer than 1000/, "note too long");
  await refuse(bad((o) => ((o.decisions[0].amount = 5), o)), /unexpected field/, "unknown entry field");
  await refuse(bad((o) => ((o.decisions[0].note = 7), o)), /note must be text/, "note type");
  await refuse(bad((o) => ((o.decisions = [o.decisions[0], o.decisions[0]]), o)), /appears twice/, "duplicate key");
  await refuse(bad((o) => ((o.decisions[0] = { key: "price.bands", status: "approved_in_principle", note: "x" }), o)), /one at a time/, "price in principle");
  await refuse(bad((o) => ((o.decisions[0] = { key: "arch.staging", status: "rejected", note: "" }), o)), /needs a note/, "missing note");
  await refuse(JSON.stringify({ ...ok, pad: "x".repeat(64 * 1024) }), /larger than 64 KB/, "oversize");
  await refuse('{"format":"founder-decisions/1","exportedAt":"2026-12-01T10:00:00Z","decisions":[{"key":"arch.cloudflare_standard","status":"approved","__proto__":{"status":"approved"}}]}', /unexpected field/, "prototype tricks");
  await assert.rejects(D.importDeskExport(db, exec, JSON.stringify(ok)), /founder only/i, "executives cannot import");
  assert.equal((await db.all("SELECT id FROM founder_decision_events WHERE to_status LIKE 'pending:%'")).length, 0, "refused imports write nothing");

  /* ---- Import → pending → confirm / discard ---- */
  const exportA = {
    format: "founder-decisions/1",
    exportedAt: "2026-12-02T08:30:00Z",
    decisions: [
      { key: "arch.cloudflare_standard", status: "approved", note: "From the desk (fictional).", decidedAt: "2026-12-01T18:00:00Z" },
      { key: "price.recurring_fees", status: "approved", note: null, decidedAt: null },
      { key: "policy.support_hours", status: "changes_requested", note: "Shorter window (fictional).", decidedAt: "2026-12-01T18:05:00Z" },
      { key: "spend.counsel", status: "unrecorded", note: null, decidedAt: null },
    ],
  };
  const r1 = await D.importDeskExport(db, founder, JSON.stringify(exportA));
  assert.deepEqual([r1.proposals, r1.ignored], [3, 1]);
  let list = await D.listDecisions(db, founder);
  const by = (k) => list.find((d) => d.key === k);
  assert.equal(by("arch.cloudflare_standard").status, "unrecorded", "an import changes no status");
  assert.equal(by("price.recurring_fees").status, "unrecorded", "a price is not approved by import");
  assert.equal(by("arch.cloudflare_standard").pending.status, "approved");
  assert.equal(by("arch.cloudflare_standard").pending.exportedAt, "2026-12-02T08:30:00Z");
  assert.equal(by("spend.counsel").pending, null, "unrecorded entries are ignored");
  assert.ok(await db.get("SELECT id FROM activities WHERE kind = 'decision.import_received'"), "import on the timeline");

  await assert.rejects(D.resolveImport(db, exec, by("arch.cloudflare_standard").pending.id, "confirm"), /founder only/i);
  await D.resolveImport(db, founder, by("arch.cloudflare_standard").pending.id, "confirm");
  row = await db.get("SELECT * FROM founder_decisions WHERE key = ?", ["arch.cloudflare_standard"]);
  assert.equal(row.status, "approved");
  assert.equal(row.source, "desk_import");
  assert.equal(row.note, "From the desk (fictional).");
  const pendingId = by("arch.cloudflare_standard").pending.id;
  const conf = await db.get("SELECT * FROM founder_decision_events WHERE ref = ?", [pendingId]);
  assert.equal(conf.to_status, "approved");
  assert.equal(conf.source, "desk_import");
  await assert.rejects(D.resolveImport(db, founder, pendingId, "confirm"), /not pending/, "a proposal resolves once");
  await assert.rejects(D.resolveImport(db, founder, pendingId, "discard"), /not pending/);

  list = await D.listDecisions(db, founder);
  await D.resolveImport(db, founder, by("price.recurring_fees").pending.id, "discard");
  assert.equal((await db.get("SELECT status FROM founder_decisions WHERE key = ?", ["price.recurring_fees"])) ?? null, null, "discard changes no status");
  assert.ok(await db.get("SELECT id FROM founder_decision_events WHERE key = ? AND to_status = 'discarded:approved'", ["price.recurring_fees"]), "discard is an event");
  assert.ok(await db.get("SELECT id FROM activities WHERE kind = 'decision.import_discarded' AND entity_id = ?", ["price.recurring_fees"]));

  // A newer export supersedes an unresolved proposal; the older one stays in the audit.
  const oldPending = by("policy.support_hours").pending.id;
  await D.importDeskExport(db, founder, JSON.stringify({ ...exportA, exportedAt: "2026-12-03T08:30:00Z", decisions: [{ key: "policy.support_hours", status: "approved", note: "", decidedAt: null }] }));
  list = await D.listDecisions(db, founder);
  assert.equal(by("policy.support_hours").pending.status, "approved");
  assert.notEqual(by("policy.support_hours").pending.id, oldPending);
  assert.ok(await db.get("SELECT id FROM founder_decision_events WHERE ref = ? AND to_status = 'superseded:changes_requested'", [oldPending]));
  assert.ok(await db.get("SELECT id FROM founder_decision_events WHERE id = ?", [oldPending]), "the superseded proposal remains");
  await assert.rejects(D.resolveImport(db, founder, oldPending, "confirm"), /not pending/);

  // One resolution per proposal is enforced by the database too.
  const t = new Date().toISOString();
  await assert.rejects(
    db.run("INSERT INTO founder_decision_events (id, key, from_status, to_status, note, actor, source, ref, detail, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)", [`fde_dup_${tag}`, "arch.cloudflare_standard", null, "approved", null, founder.id, "desk_import", pendingId, null, t]),
    "a second resolution of the same proposal is refused",
  );

  // Events only ever grow.
  const before = (await db.all("SELECT id FROM founder_decision_events")).map((r) => r.id);
  await D.recordDecision(db, founder, "blk.counsel_review", "deferred", "");
  const after = (await db.all("SELECT id FROM founder_decision_events")).map((r) => r.id);
  assert.ok(before.every((id) => after.includes(id)) && after.length === before.length + 1);

  console.log(`${db.dialect}: founder decisions OK — ${D.DECISIONS.length} decisions, ${after.length} events`);
}
module.exports = run;

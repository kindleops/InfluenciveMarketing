#!/usr/bin/env node
/**
 * Performance dataset: N fictional test companies with opportunities,
 * activities, tasks, proposals, projects and invoices — every row flagged
 * is_test so it never counts as business data. Development and test
 * databases only; refuses to run when VERCEL_ENV is production.
 *
 *   DATABASE_URL=… node scripts/seed-scale.mjs 5000
 */
import { randomBytes } from "node:crypto";

const N = Number(process.argv[2] ?? 2000);
const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL.");
if (process.env.VERCEL_ENV === "production") throw new Error("Refusing to seed a production deployment.");

const id = (p) => `${p}_${randomBytes(12).toString("base64url")}`;
const iso = (daysAgo) => new Date(Date.now() - daysAgo * 864e5).toISOString();
const STAGES = ["new", "qualified", "discovery", "audit", "architecture", "proposal", "negotiation", "agreement", "won", "lost"];
const TYPES = ["website", "software", "ai_automation", "seo_growth", "enterprise", "general"];
const SOURCES = ["architect", "intake", "referral", "direct"];

let db;
if (url.startsWith("postgres")) {
  const { default: postgres } = await import("postgres");
  const sql = postgres(url, { max: 4, onnotice: () => undefined, prepare: false });
  db = { run: (q, p) => sql.unsafe(q.replace(/\?/g, (() => { let i = 0; return () => `$${++i}`; })()), p), end: () => sql.end(), tx: (fn) => sql.begin((t) => fn({ run: (q, p) => t.unsafe(q.replace(/\?/g, (() => { let i = 0; return () => `$${++i}`; })()), p) })) };
} else {
  const { DatabaseSync } = await import("node:sqlite");
  const s = new DatabaseSync(url.replace(/^file:/, ""));
  db = { run: async (q, p) => s.prepare(q).run(...p), end: async () => s.close(), tx: async (fn) => { s.exec("BEGIN"); try { await fn(db); s.exec("COMMIT"); } catch (e) { s.exec("ROLLBACK"); throw e; } } };
}

const t0 = Date.now();
const BATCH = 250;
for (let start = 0; start < N; start += BATCH) {
  await db.tx(async (tx) => {
    for (let i = start; i < Math.min(N, start + BATCH); i++) {
      const co = id("co");
      const ct = id("ct");
      const opp = id("opp");
      const stage = STAGES[i % STAGES.length];
      const age = (i * 7) % 400;
      await tx.run("INSERT INTO companies (id, name, domain, status, is_test, created_at, updated_at) VALUES (?,?,?,?,1,?,?)", [co, `Scale Test Co ${i}`, `scale-${i}.invalid`, stage === "won" ? "client" : "prospect", iso(age), iso(age)]);
      await tx.run("INSERT INTO contacts (id, company_id, name, email, created_at, updated_at) VALUES (?,?,?,?,?,?)", [ct, co, `Contact ${i}`, `contact${i}@scale-${i}.invalid`, iso(age), iso(age)]);
      await tx.run(
        "INSERT INTO opportunities (id, ref, company_id, contact_id, title, stage, engagement_type, source, next_action, value_low, value_high, value_basis, is_test, created_at, updated_at, stage_changed_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?,?,?)",
        [opp, `SCL-${String(i).padStart(5, "0")}`, co, ct, `Scale Test Co ${i} — test record`, stage, TYPES[i % TYPES.length], SOURCES[i % SOURCES.length], "Follow up", null, null, null, iso(age), iso(age % 30), iso(age % 60)],
      );
      for (let a = 0; a < 4; a++) await tx.run("INSERT INTO activities (id, at, actor_kind, actor_label, kind, summary, company_id, opportunity_id) VALUES (?,?, 'system', 'System', 'note', ?, ?, ?)", [id("act"), iso(age - a), `Scale test activity ${a}`, co, opp]);
      if (i % 3 === 0) await tx.run("INSERT INTO tasks (id, title, status, opportunity_id, company_id, created_at, due_at) VALUES (?,?,?,?,?,?,?)", [id("tsk"), `Scale test task ${i}`, i % 6 === 0 ? "done" : "open", opp, co, iso(age), iso(age - 5)]);
      if (["proposal", "negotiation", "agreement", "won"].includes(stage)) {
        const pro = id("pro");
        await tx.run("INSERT INTO proposals (id, ref, opportunity_id, company_id, title, module, status, current_version, is_test, created_at, updated_at) VALUES (?,?,?,?,?, 'general', ?, 1, 1, ?, ?)", [pro, `SPR-${String(i).padStart(5, "0")}`, opp, co, `Proposal ${i}`, stage === "won" ? "accepted" : "draft", iso(age), iso(age)]);
        await tx.run("INSERT INTO proposal_versions (id, proposal_id, version, content, created_at) VALUES (?,?,1,?,?)", [id("prv"), pro, JSON.stringify({ sections: [] }), iso(age)]);
      }
      if (stage === "won") {
        const prj = id("prj");
        await tx.run("INSERT INTO projects (id, ref, company_id, opportunity_id, name, template, status, health, is_test, created_at, updated_at) VALUES (?,?,?,?,?,?, 'active', ?, 1, ?, ?)", [prj, `SPJ-${String(i).padStart(5, "0")}`, co, opp, `Scale project ${i}`, TYPES[i % TYPES.length], i % 4 === 0 ? "at_risk" : "on_track", iso(age), iso(age)]);
        for (let m = 0; m < 4; m++) await tx.run("INSERT INTO milestones (id, project_id, name, position, status) VALUES (?,?,?,?,?)", [id("mls"), prj, `Phase ${m + 1}`, m, m === 0 ? "done" : m === 1 ? "active" : "pending"]);
        await tx.run("INSERT INTO invoices (id, number, company_id, project_id, description, amount_cents, currency, status, is_test, created_at) VALUES (?,?,?,?,?,?, 'USD', 'issued', 1, ?)", [id("inv"), `SIN-${String(i).padStart(5, "0")}`, co, prj, "Scale test invoice", 100000, iso(age)]);
      }
    }
  });
}
await db.end();
console.log(`seeded ${N} test companies (+opportunities, activities, tasks, proposals, projects, invoices) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

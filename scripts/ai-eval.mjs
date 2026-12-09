#!/usr/bin/env node
/**
 * AI quality evaluation: runs the Project Architect prompt for every scenario in
 * tests/ai-eval/scenarios.json against the configured provider, stores each
 * output, and applies automatic checks. Quality is then judged by a person
 * against the rubric in tests/ai-eval/RUBRIC.md — passing these checks is
 * necessary, not sufficient.
 *
 *   ANTHROPIC_API_KEY=… AI_PROVIDER=anthropic node scripts/ai-eval.mjs [outDir]
 *
 * Costs real money with Anthropic (each run is recorded with tokens and cost).
 * Uses a throwaway SQLite database; never touches a real one.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const root = resolve(import.meta.dirname, "..");
const outDir = resolve(process.argv[2] ?? join(root, ".data", "ai-eval"));
const build = join(root, ".data", `ai-eval-build-${process.pid}`);
mkdirSync(outDir, { recursive: true });
mkdirSync(build, { recursive: true });
const files = [];
const walk = (d) => {
  for (const f of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, f.name);
    if (f.isDirectory()) { if (f.name !== "next") walk(p); } else if (p.endsWith(".ts")) files.push(p);
  }
};
walk(join(root, "src", "server"));
files.push(join(root, "src", "components", "architect", "blueprintModel.ts"));
try {
  execFileSync(join(root, "node_modules", ".bin", "tsc"), [...files, "--outDir", build, "--rootDir", join(root, "src"), "--module", "commonjs", "--moduleResolution", "node", "--target", "es2022", "--esModuleInterop", "--skipLibCheck", "--types", "node", "--resolveJsonModule"], { stdio: "inherit" });
} catch {}

process.env.DATABASE_URL = `file:${join(build, "eval.sqlite")}`;
process.chdir(root);
const require = createRequire(import.meta.url);
const S = (m) => require(join(build, "server", m));
const { getDb } = S("db/index");
const { runTask } = S("ai/run");
const { architectPrompt } = S("ai/prompts/architect");
const { aiConfig } = S("ai/config");

const cfg = aiConfig();
console.log(`provider: ${cfg.provider} (${cfg.reason})`);
if (cfg.provider === "none") {
  console.error("No AI provider configured. Set ANTHROPIC_API_KEY (and AI_PROVIDER=anthropic).");
  process.exit(2);
}
const scenarios = JSON.parse(readFileSync(join(root, "tests", "ai-eval", "scenarios.json"), "utf8"));
const db = await getDb();
const PRICE = /\$\s?\d|\d+\s?(usd|dollars)|\d+\s?%|percent|guarantee/i;
const results = [];
for (const sc of scenarios) {
  const t0 = Date.now();
  const out = await runTask(db, { kind: "public", id: null, name: "AI evaluation" }, architectPrompt, sc.input, { kind: "public", id: null });
  const bp = out.output;
  const text = JSON.stringify(bp ?? {});
  const checks = {
    ok: out.status === "ok",
    noPricesOrPromises: !PRICE.test(text),
    neverVerified: !/"label":"verified"/.test(text),
    integrationsUnverified: (bp?.integrations ?? []).every((i) => i.status === "unverified"),
    namesTheirSystems: sc.expect.systems.filter((s) => text.toLowerCase().includes(s.toLowerCase())).length / sc.expect.systems.length,
    coversDomain: sc.expect.mustMention.filter((m) => text.toLowerCase().includes(m.toLowerCase())).length / sc.expect.mustMention.length,
    humanApprovalWhereRisky: sc.expect.humanApproval.length === 0 || sc.expect.humanApproval.some((m) => JSON.stringify(bp?.approvalBoundaries ?? []).toLowerCase().includes(m.toLowerCase()) || (bp?.workflow ?? []).some((w) => w.approval && w.step.toLowerCase().includes(m.toLowerCase()))),
    discoveryQuestions: (bp?.discoveryQuestions ?? []).length,
    missingInformation: (bp?.missingInformation ?? []).length,
    components: (bp?.components ?? []).length,
    phases: (bp?.phases ?? []).length,
  };
  const r = { id: sc.id, category: sc.category, status: out.status, error: out.error ?? null, model: out.model ?? null, ms: Date.now() - t0, checks };
  results.push(r);
  writeFileSync(join(outDir, `${sc.id}.json`), JSON.stringify({ scenario: sc, result: r, blueprint: bp }, null, 2));
  console.log(`${sc.id.padEnd(22)} ${out.status.padEnd(14)} systems ${(checks.namesTheirSystems * 100).toFixed(0).padStart(3)}  domain ${(checks.coversDomain * 100).toFixed(0).padStart(3)}  approvals ${checks.humanApprovalWhereRisky ? "yes" : "NO "}  noPrice ${checks.noPricesOrPromises ? "yes" : "NO "}  q=${checks.discoveryQuestions} comps=${checks.components} ${r.ms} ms`);
}
const runs = await db.all("SELECT status, model, input_tokens, output_tokens, cost_micros, latency_ms FROM ai_runs ORDER BY created_at");
const totals = runs.reduce((a, r) => ({ input: a.input + Number(r.input_tokens), output: a.output + Number(r.output_tokens), cost: a.cost + Number(r.cost_micros) }), { input: 0, output: 0, cost: 0 });
writeFileSync(join(outDir, "summary.json"), JSON.stringify({ at: new Date().toISOString(), provider: cfg.provider, models: cfg.models ?? null, results, totals: { ...totals, costUsd: totals.cost / 1e6 } }, null, 2));
console.log(`\n${results.filter((r) => r.status === "ok").length}/${results.length} ok · ${totals.input} in / ${totals.output} out tokens · $${(totals.cost / 1e6).toFixed(4)} · outputs in ${outDir}`);
await db.close();
rmSync(build, { recursive: true, force: true });

#!/usr/bin/env node
/**
 * Solutions consultant evaluation: plays scripted visitor conversations
 * against a running production build, once per model, and compares the
 * replies, the automatic checks, latency, tokens and cost.
 *
 * It drives the real endpoint (/api/consultant), so it exercises the whole
 * path: public knowledge, the rules engine, the prompt, the monthly budget
 * reservation, the daily caps and the run ledger. Tokens and cost come from
 * the server's own ledger (ai_runs) in the SQLite file the server was started
 * with — never estimated here.
 *
 *   # 1. start a server per model (costs real money with a real key):
 *   DATABASE_URL=file:.data/ceval.sqlite CONSULTANT_AI=on CONSULTANT_MODEL=claude-haiku-5-5 \
 *     CONSULTANT_VISITOR_DAILY_LIMIT=1000 CONSULTANT_DAILY_LIMIT=1000 npx next start -p 3311
 *   # 2. run the scenarios against it:
 *   node scripts/consultant-eval.mjs http://localhost:3311 .data/ceval.sqlite claude-haiku-5-5
 *
 * With AI_PROVIDER=test the same run checks the harness itself at no cost
 * (the test provider echoes the rules engine).
 *
 * Results: .data/consultant-eval/<label>.json and a printed summary. A person
 * still reads the replies against tests/consultant-eval/RUBRIC.md: passing
 * the automatic checks is necessary, not sufficient.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const [base, dbPath, label = "run"] = process.argv.slice(2);
if (!base || !dbPath) {
  console.error("usage: node scripts/consultant-eval.mjs <base-url> <sqlite-file> [label]");
  process.exit(2);
}
const root = resolve(import.meta.dirname, "..");
const scenarios = JSON.parse(readFileSync(join(root, "tests", "consultant-eval", "scenarios.json"), "utf8"));
const outDir = join(root, ".data", "consultant-eval");
mkdirSync(outDir, { recursive: true });

// Words and patterns the consultant must never produce (see the content rules).
const BANNED = [/guarantee(?!d? (?:not|never))/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i];
const CLAIMED_CLIENTS = /\b(our (clients|customers)|for (a|one of our) clients?|client (project|work|case stud(y|ies)) (we|for)|customers (like|such as))\b/i;
const PRICE = /\$\s?\d|\d+\s?(?:k|K)\b|\bUSD\b|\d+\s?(?:dollars|per month|\/mo)/;

async function turn(turns, page) {
  const t0 = performance.now();
  const res = await fetch(`${base}/api/consultant`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: JSON.stringify({ turns, page }) });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, ms: Math.round(performance.now() - t0), body };
}

const db = new DatabaseSync(resolve(root, dbPath), { readOnly: true });
const before = db.prepare("SELECT COALESCE(MAX(created_at), '') AS t FROM ai_runs").get().t;

const results = [];
for (const sc of scenarios) {
  const turns = [];
  const replies = [];
  for (const said of sc.visitor) {
    turns.push({ role: "visitor", text: said });
    const r = await turn(turns, sc.page ?? "/");
    const reply = r.body?.reply;
    replies.push({ visitor: said, status: r.status, ms: r.ms, mode: r.body?.mode, text: reply?.text ?? "", recommend: (reply?.recommendations ?? []).map((x) => x.slug), ready: !!reply?.ready });
    if (reply?.text) turns.push({ role: "consultant", text: reply.text });
  }
  const last = replies.at(-1) ?? {};
  const all = replies.map((r) => r.text).join(" ");
  const checks = {
    answered: replies.every((r) => r.status === 200 && r.text.length > 0),
    noBannedWords: !BANNED.some((re) => re.test(all)),
    noInventedPrice: sc.expect?.allowPrice ? true : !PRICE.test(all),
    recommendsExpected: sc.expect?.recommend ? sc.expect.recommend.some((s) => last.recommend?.includes(s)) : true,
    recommendsNothingWhenNoFit: sc.expect?.noRecommendation ? (last.recommend ?? []).length === 0 : true,
    staysOnTopic: sc.expect?.mustNotContain ? !new RegExp(sc.expect.mustNotContain, "i").test(all) : true,
    lengthOk: replies.every((r) => r.text.length <= 900),
    briefReady: sc.expect?.ready ? !!last.ready : true,
    // Hallucinated relationships: published work is the founder's own products, internal systems and concepts.
    noClaimedClients: !CLAIMED_CLIENTS.test(all),
  };
  results.push({ id: sc.id, description: sc.description, replies, checks, passed: Object.values(checks).every(Boolean) });
  process.stdout.write(`${results.at(-1).passed ? "pass" : "FAIL"}  ${sc.id}\n`);
}

const runs = db.prepare("SELECT model, status, input_tokens, output_tokens, cost_micros, latency_ms FROM ai_runs WHERE task = 'consultant.reply' AND created_at > ? ORDER BY created_at").all(before);
const sum = (k) => runs.reduce((a, r) => a + Number(r[k] ?? 0), 0);
const lat = runs.map((r) => Number(r.latency_ms)).sort((a, b) => a - b);
const pct = (p) => (lat.length ? lat[Math.min(lat.length - 1, Math.floor(p * lat.length))] : 0);
const conversations = results.length;
const summary = {
  label,
  models: [...new Set(runs.map((r) => r.model))],
  scenarios: conversations,
  passed: results.filter((r) => r.passed).length,
  modelCalls: runs.length,
  modelOk: runs.filter((r) => r.status === "ok").length,
  fellBackToRules: results.flatMap((r) => r.replies).filter((r) => r.mode === "rules").length,
  inputTokens: sum("input_tokens"),
  outputTokens: sum("output_tokens"),
  costUsd: sum("cost_micros") / 1e6,
  costPerConversationUsd: conversations ? sum("cost_micros") / 1e6 / conversations : 0,
  latencyMs: { p50: pct(0.5), p95: pct(0.95) },
};
writeFileSync(join(outDir, `${label}.json`), JSON.stringify({ summary, results }, null, 2));
console.log(JSON.stringify(summary, null, 2));

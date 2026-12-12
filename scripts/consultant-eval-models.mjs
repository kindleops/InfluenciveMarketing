#!/usr/bin/env node
/**
 * Runs the consultant evaluation against real models, one production server
 * per model, and prints a side-by-side summary. COSTS MONEY: it makes real
 * model calls (20 scenarios, about 28 model turns per model).
 *
 *   npm run build
 *   ANTHROPIC_API_KEY=… node scripts/consultant-eval-models.mjs claude-haiku-5-5 claude-sonnet-5-5
 *
 * The key is read from the environment only and is never printed or written.
 * Each model gets its own SQLite ledger under .data/ so cost and latency come
 * from the server's own run records. With no model arguments it defaults to
 * Haiku 5.5 and Sonnet 5.5. Then a person scores the replies with
 * tests/consultant-eval/RUBRIC.md (results in .data/consultant-eval/).
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const models = process.argv.slice(2).length ? process.argv.slice(2) : ["claude-haiku-5-5", "claude-sonnet-5-5"];
if (!process.env.ANTHROPIC_API_KEY?.trim()) {
  console.error("ANTHROPIC_API_KEY is not set. This script makes paid calls and needs an explicit key.");
  process.exit(2);
}
if (!existsSync(join(root, ".next", "BUILD_ID"))) {
  console.error("Build first: npm run build");
  process.exit(2);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const summaries = [];
let port = 3320;
for (const model of models) {
  const label = model.replace(/[^a-z0-9.-]/gi, "_");
  const dbFile = join(".data", `ceval-${label}.sqlite`);
  for (const ext of ["", "-wal", "-shm"]) rmSync(join(root, dbFile + ext), { force: true });
  const base = `http://localhost:${++port}`;
  const env = {
    ...process.env,
    DATABASE_URL: `file:${dbFile}`,
    AI_PROVIDER: "anthropic",
    CONSULTANT_AI: "on",
    CONSULTANT_MODEL: model,
    CONSULTANT_VISITOR_DAILY_LIMIT: "1000",
    CONSULTANT_DAILY_LIMIT: "1000",
  };
  const server = spawn(join(root, "node_modules", ".bin", "next"), ["start", "-p", String(port)], { cwd: root, env, stdio: "ignore" });
  try {
    let up = false;
    for (let i = 0; i < 60 && !up; i++) {
      await wait(1000);
      up = await fetch(`${base}/api/health`).then((r) => r.ok, () => false);
    }
    if (!up) throw new Error(`server for ${model} did not start`);
    // Create the ledger before the evaluation opens it read-only.
    await fetch(`${base}/api/consultant`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: JSON.stringify({ turns: [], page: "/" }) });
    await new Promise((res, rej) => {
      const ev = spawn(process.execPath, [join(root, "scripts", "consultant-eval.mjs"), base, dbFile, label], { cwd: root, stdio: "inherit" });
      ev.on("exit", (code) => (code === 0 ? res() : rej(new Error(`evaluation exited ${code}`))));
    });
    summaries.push(JSON.parse(readFileSync(join(root, ".data", "consultant-eval", `${label}.json`), "utf8")).summary);
  } finally {
    server.kill("SIGTERM");
    await wait(500);
  }
}

console.log("\nmodel | passed | model calls ok | fell back | cost USD | per conversation | p50 ms | p95 ms");
for (const s of summaries) {
  console.log([s.label, `${s.passed}/${s.scenarios}`, `${s.modelOk}/${s.modelCalls}`, s.fellBackToRules, s.costUsd.toFixed(4), s.costPerConversationUsd.toFixed(5), s.latencyMs.p50, s.latencyMs.p95].join(" | "));
}

/* AI budget enforcement under concurrency, failures, retries and in-flight
   usage. Anthropic provider over an injected fetch (no network, no key). */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const ENV_KEYS = ["AI_PROVIDER", "ANTHROPIC_API_KEY", "AI_MONTHLY_BUDGET_USD", "AI_PUBLIC_DAILY_LIMIT", "AI_MODEL_FAST", "AI_MODEL_REASONING"];

async function run(url) {
  const saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  for (const k of ENV_KEYS) delete process.env[k];
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  try {
    await body();
  } finally {
    for (const k of ENV_KEYS) (saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]));
    S("ai/anthropic").setAnthropicTestDeps(null);
  }
}

async function body() {
  const { getDb } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const ai = S("ai/run");
  const budget = S("ai/budget");
  const ledger = S("ai/ledger");
  const { aiConfig } = S("ai/config");
  const anthropic = S("ai/anthropic");
  const architect = S("ai/architect");
  const { architectPrompt, architectFixture } = S("ai/prompts/architect");
  const tag = Math.random().toString(36).slice(2, 7);
  const uid = await users.createUser(db, { email: `sales-${tag}@test.invalid`, name: "Test sales", kind: "staff", staffRole: "sales", password: "correct horse battery" });
  const sales = { kind: "staff", id: uid, name: "Test sales", email: "", role: "sales" };

  // Defaults
  assert.equal(aiConfig().budgetMicros, 50_000_000, "default monthly budget 50 USD");
  assert.equal(aiConfig().publicDailyLimit, 20, "default public daily limit 20");

  process.env.AI_PROVIDER = "anthropic";
  process.env.ANTHROPIC_API_KEY = "sk-ant-test-not-a-real-key";
  const input = { description: "We run a 40-truck logistics company. Dispatch is done by phone and spreadsheets; customers email for status updates all day.", objectives: "Fewer status emails.", industry: "Logistics", size: "51-200", systems: "HubSpot" };
  const usage = { input_tokens: 1000, output_tokens: 500 }; // 1000*2 + 500*10 = 7000 micros
  const ACTUAL = 7000;
  const okBody = () => ({ model: "claude-sonnet-5-5", stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(architectFixture(input)) }], usage });

  // Worst case for this prompt, per attempt and per call
  const system = `${architectPrompt.system}\n\n${S("ai/untrusted").DATA_RULES}`;
  const worst = ai.worstCaseMicros("claude-sonnet-5-5", system.length + architectPrompt.render(input).length, architectPrompt.maxTokens);
  const perCall = worst * anthropic.MAX_ATTEMPTS;

  let mode = "ok";
  let inFlight = 0;
  let maxInFlight = 0;
  let calls = 0;
  const gate = [];
  anthropic.setAnthropicTestDeps({
    sleep: async () => undefined,
    fetch: async () => {
      calls++;
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      try {
        if (mode === "hold") await new Promise((r) => gate.push(r));
        if (mode === "fail500") return new Response(JSON.stringify({ error: { type: "api_error" } }), { status: 500 });
        if (mode === "network") throw new TypeError("fetch failed");
        if (mode === "network-then-ok" && calls % 2 === 1) throw new TypeError("fetch failed");
        return new Response(JSON.stringify(okBody()), { status: 200 });
      } finally {
        inFlight--;
      }
    },
  });

  const committed = () => budget.committedMicros(db);
  const spent = () => budget.monthSpendMicros(db);

  /* ---- 1. Concurrency: budget fits exactly 3 calls; 10 start at once ---- */
  const start = await committed();
  process.env.AI_MONTHLY_BUDGET_USD = String((start + perCall * 3 + perCall / 2) / 1e6);
  mode = "hold";
  const runs = Array.from({ length: 10 }, () => ai.runTask(db, sales, architectPrompt, input, {}));
  // Let every request reach the reservation step; the admitted ones block in fetch.
  for (let i = 0; i < 200 && gate.length < 3; i++) await new Promise((r) => setTimeout(r, 10));
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(gate.length, 3, "only 3 calls admitted while in flight");
  assert.equal(await committed(), start + perCall * 3, "in-flight reservations held");
  mode = "ok";
  gate.splice(0).forEach((r) => r());
  const out = await Promise.all(runs);
  const okCount = out.filter((o) => o.status === "ok").length;
  const blocked = out.filter((o) => o.status === "budget_blocked").length;
  assert.equal(okCount, 3, `3 ok (got ${out.map((o) => o.status).join(",")})`);
  assert.equal(blocked, 7, "7 blocked before any call");
  assert.equal(maxInFlight, 3);
  assert.equal(await committed(), start + ACTUAL * 3, "settled to actual cost after completion");
  assert.equal(await committed(), await spent(), "commitment equals recorded spend when nothing is in flight");

  /* ---- 2. Failed requests (500 after retries) release the reservation ---- */
  process.env.AI_MONTHLY_BUDGET_USD = "50";
  mode = "fail500";
  const before2 = await committed();
  const f = await ai.runTask(db, sales, architectPrompt, input, {});
  assert.equal(f.status, "failed");
  assert.equal(await committed(), before2, "error responses are not billed; reservation released");

  /* ---- 3. Network errors: possible billing, worst case held per attempt ---- */
  mode = "network";
  const before3 = await committed();
  calls = 0;
  const n = await ai.runTask(db, sales, architectPrompt, input, {});
  assert.equal(n.status, "failed");
  assert.equal(calls, anthropic.MAX_ATTEMPTS);
  assert.equal(await committed(), before3 + worst * anthropic.MAX_ATTEMPTS, "each unanswered attempt held at worst case");
  assert.ok(n.notes.some((x) => /without a response/.test(x)), "note explains the held amount");
  assert.ok((await committed()) <= aiConfig().budgetMicros, "never above the budget");

  /* ---- 4. Retry after a network error: actual + one uncertain attempt ---- */
  mode = "network-then-ok";
  calls = 0;
  const before4 = await committed();
  const r4 = await ai.runTask(db, sales, architectPrompt, input, {});
  assert.equal(r4.status, "ok", r4.error ?? "");
  assert.equal(await committed(), before4 + ACTUAL + worst, "actual cost plus the one unanswered attempt");

  /* ---- 5. Settle is idempotent ---- */
  const res = await budget.reserveBudget(db, 1000, aiConfig().budgetMicros);
  await budget.settleBudget(db, res, 10);
  const c5 = await committed();
  await budget.settleBudget(db, res, 10);
  assert.equal(await committed(), c5);
  await budget.settleBudget(db, { ...res, settled: false, micros: 10 }, 0); // tidy: release the 10

  /* ---- 6. Public daily cap is atomic under concurrency ---- */
  process.env.AI_PUBLIC_DAILY_LIMIT = "2";
  mode = "hold";
  gate.length = 0;
  const pub = Array.from({ length: 6 }, (_, i) => architect.generatePublicBlueprint(db, input, { ipHash: `ip-${tag}-${i}` }));
  for (let i = 0; i < 200 && gate.length < 2; i++) await new Promise((r) => setTimeout(r, 10));
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(gate.length, 2, "only 2 public generations admitted");
  mode = "ok";
  gate.splice(0).forEach((r) => r());
  const pubOut = await Promise.all(pub);
  assert.equal(pubOut.filter((p) => p.ok).length, 2);
  assert.equal(pubOut.filter((p) => !p.ok && p.error === "daily_limit").length, 4);
  assert.equal((await ledger.aiBudget(db)).publicToday, 2);

  /* ---- 7. A public request blocked by budget gives its slot back ---- */
  process.env.AI_PUBLIC_DAILY_LIMIT = "3";
  process.env.AI_MONTHLY_BUDGET_USD = String((await committed()) / 1e6);
  const b7 = await architect.generatePublicBlueprint(db, input, { ipHash: `ip-${tag}-b` });
  assert.equal(b7.ok, false);
  assert.equal(b7.error, "budget");
  assert.equal((await ledger.aiBudget(db)).publicToday, 2, "slot released when nothing was called");

  // Overview exposes both recorded and committed amounts
  const ov = await ledger.aiBudget(db);
  assert.ok(ov.committedMicros >= ov.spentMicros);
}

module.exports = run;

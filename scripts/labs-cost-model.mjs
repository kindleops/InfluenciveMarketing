#!/usr/bin/env node
/**
 * Labs cost model (doc 38). Dependency-free.
 *
 *   node scripts/labs-cost-model.mjs                   print every table as Markdown
 *   node scripts/labs-cost-model.mjs --write           regenerate the tables inside docs/labs/38-COST-MODEL.md
 *   node scripts/labs-cost-model.mjs --check           fail if doc 38's tables differ from this script's output
 *   node scripts/labs-cost-model.mjs --private <json>  print contribution and break-even sensitivity tables for
 *                                                      test prices read from a private file. Stdout only: nothing
 *                                                      is written, and the private file never belongs in a repository.
 *
 * Inputs: docs/labs/cost-model.inputs.json (vendor list prices with source and date, usage ratios, scenarios).
 * The model separates incremental cash from existing subscriptions, AI inference and opportunity hours. Hours are
 * never converted to money here except in --private mode, and only to compare with the earlier hourly model.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const INPUTS = join(ROOT, "docs/labs/cost-model.inputs.json");
const DOC = join(ROOT, "docs/labs/38-COST-MODEL.md");

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const argAfter = (f) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : undefined;
};

const I = JSON.parse(readFileSync(INPUTS, "utf8"));
const V = I.vendors;
const U = I.usage;
const SC = I.scenarioNames;
const v = (o) => o.value;

// ---------- formatting ----------
const int = (n) => Math.round(n).toLocaleString("en-US");
const num = (n, d = 1) => {
  if (n === 0) return "0";
  if (Math.abs(n) >= 100) return int(n);
  const s = n.toFixed(d);
  return s.replace(/\.0+$/, "");
};
const qty = (n) => (n >= 10 ? int(n) : n >= 1 ? num(n, 1) : n === 0 ? "0" : n < 0.01 ? "under 0.01" : num(n, 2));
const hours = (h) => (h === 0 ? "0 h" : h < 0.1 ? "under 0.1 h" : `${num(h, 1)} h`);
const price = (x) => (Number.isInteger(x) ? `$${x}` : `$${x.toFixed(Math.max(2, String(x).split(".")[1].length))}`);
const visitorsAt = (n) => (n > 1e7 ? "over 10 million visitors" : `${int(n)} visitors`);
const usd = (n) => {
  if (n === 0) return "$0";
  if (Math.abs(n) < 0.01) return "under $0.01";
  if (Math.abs(n) < 100) return `$${n.toFixed(2)}`;
  return `$${int(n)}`;
};
const usdRange = (a, b, c) => `${usd(a)} / ${usd(b)} / ${usd(c)}`;
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- AI prices ----------
const tierPrice = (name) => V.anthropic.tiers[name];
const roleTier = (role) => tierPrice(I.aiRoles[role].tier);
/** Cost of one agent session (token counts in millions) on a price tier. */
const sessionCost = (tier, t) => t.freshInput * tier.input + t.cacheWrite * tier.cacheWrite5m + t.cacheRead * tier.cacheRead + t.output * tier.output;
/** Cost of one call with plain input and output token counts. */
const callCost = (tier, tok) => (tok.input / 1e6) * tier.input + (tok.output / 1e6) * tier.output;
const ticketAiCost = (s) => callCost(roleTier("supportDraft"), s.supportDraftTokens) + callCost(roleTier("supportTriage"), s.supportTriageTokens);
const customerAiCost = (s) => callCost(roleTier("customerFacing"), s.customerAiTokens);

// ---------- the volume and cash model ----------
/**
 * Monthly volumes and incremental cash for one visitor tier and scenario.
 * Every metered Cloudflare line is priced at its marginal rate, as if the shared account's included allowances
 * were already used by other traffic: an upper bound. Overrides let the sensitivity table vary one input.
 */
function model(visitors, scenario, o = {}) {
  const s = { ...I.scenarios[scenario], ...(o.scenario ?? {}) };
  const rpv = o.requestsPerView ?? v(U.workerRequestsPerView);
  const cpuPer = o.cpuMsPerRequest ?? v(U.cpuMsPerRequest);
  const logSampling = o.logSampling ?? 1;

  const views = visitors * s.pageViewsPerVisitor;
  const newReg = visitors * s.visitorToRegistered;
  const purchases = newReg * s.registeredToPaying;
  const regStock = newReg * v(U.monthsOfRegistrations);
  const active = regStock * s.activeShareOfRegistered;
  const signedInViews = active * s.signedInViewsPerActive;
  const downloads = newReg * s.downloadsPerNewRegistered + purchases * s.downloadsPerPurchase;

  const requests = views * rpv + downloads + purchases * v(U.requestsPerPurchase);
  const cpuMs = requests * cpuPer + signedInViews * v(U.extraCpuMsPerSignedInView);
  const logGb = (requests * s.logKbPerInvocation * logSampling) / 1e6;

  const emails = newReg * v(U.emailsPerNewRegistered) + purchases * v(U.emailsPerPurchase) + active * s.emailsPerActiveRegistered;
  const tickets = purchases * s.ticketsPerPurchase + (active / 1000) * s.ticketsPerThousandActive;
  const dbStatements = signedInViews * s.dbStatementsPerSignedInView;
  const dbRows = newReg * v(U.dbRowsPerNewRegistered) + purchases * v(U.dbRowsPerPurchase) + downloads * v(U.dbRowsPerDownload) + signedInViews * v(U.dbRowsPerSignedInView);
  const dbGbYear = (dbRows * 12 * v(U.dbBytesPerRow)) / 1e9;
  const r2Gb = I.products.reduce((a, p) => a + p.fileGb, 0) * v(U.r2VersionsKept);

  const cost = {
    requests: (requests / 1e6) * v(V.workers.requestPerMillion),
    cpu: (cpuMs / 1e6) * v(V.workers.cpuPerMillionMs),
    logs: logGb * v(V.observability.ingestPerGb) + logGb * v(U.logStorageShareOfIngest) * v(V.observability.storagePerGbMonth),
    email: emailCost(emails),
    r2: r2Gb * v(V.r2.storagePerGbMonth) + (downloads / 1e6) * v(V.r2.classBPerMillion) + (v(U.r2ClassAPerMonth) / 1e6) * v(V.r2.classAPerMillion),
    database: 0,
    supportAi: tickets * ticketAiCost(s),
  };
  cost.total = cost.requests + cost.cpu + cost.logs + cost.email + cost.r2 + cost.database + cost.supportAi;
  const customerAi = active * s.customerAiUsesPerActive * customerAiCost(s);
  const supportHours = (tickets * s.humanMinutesPerTicket) / 60;
  return { s, views, newReg, purchases, regStock, active, signedInViews, downloads, requests, cpuMs, logGb, emails, tickets, dbStatements, dbRows, dbGbYear, r2Gb, cost, customerAi, supportHours };
}

/**
 * Email, priced like the Cloudflare lines: as if the shared free plan were already used by the platform's own
 * transactional mail. Any Labs email then needs the paid plan, whose whole monthly fee is charged to Labs (an upper
 * bound), with overage on Labs' volume above the plan's included emails. The thresholds table shows where Labs alone
 * would leave the free plan (the lower bound).
 */
function emailCost(emails) {
  const e = V.email;
  if (emails <= 0) return 0;
  return v(e.proMonthly) + (Math.max(0, emails - v(e.proIncluded)) / 1000) * v(e.proPerThousandOver);
}

// ---------- tables ----------
const blocks = {};

blocks.vendors = (() => {
  const groups = { workers: "Cloudflare Workers", observability: "Workers Logs", r2: "Cloudflare R2", email: "Resend", payments: "Payments", database: "Postgres host" };
  const rows = [];
  for (const [g, label] of Object.entries(groups))
    for (const [k, e] of Object.entries(V[g])) {
      const val = e.value == null ? "not recorded" : String(e.value);
      rows.push([`${label}: ${k}`, `${val} (${e.unit})`, e.source.startsWith("http") ? `[${e.source.replace(/^https:\/\//, "").replace(/\/$/, "")}](${e.source})` : e.source, e.read, e.status]);
    }
  const a = V.anthropic;
  rows.push(["Anthropic API: three model tiers", "see section 8", `[${a.source.replace(/^https:\/\//, "")}](${a.source})`, a.read, a.status]);
  return table(["Input", "Value", "Source", "Read", "Status"], rows);
})();

blocks.usage = table(
  ["Usage input", "Value", "Basis"],
  Object.entries(U).map(([k, e]) => [k, String(e.value), e.basis])
);

blocks.scenarios = (() => {
  const rows = [
    ["Page views per visitor", "pageViewsPerVisitor", qty],
    ["Visitor to registered user (share of monthly visitors who register)", "visitorToRegistered", (x) => String(x)],
    ["Registered user to paying customer (share of each month's registrants who ever buy)", "registeredToPaying", (x) => String(x)],
    ["Registered users signed in during a month (share of all registered)", "activeShareOfRegistered", (x) => String(x)],
    ["Signed-in page views per active registered user", "signedInViewsPerActive", qty],
    ["Database statements per signed-in view", "dbStatementsPerSignedInView", qty],
    ["Registered-tier downloads per new registered user", "downloadsPerNewRegistered", qty],
    ["Downloads per purchase", "downloadsPerPurchase", qty],
    ["Account emails per active registered user a month", "emailsPerActiveRegistered", (x) => String(x)],
    ["Support tickets per purchase", "ticketsPerPurchase", (x) => String(x)],
    ["Support tickets per 1,000 active registered users a month", "ticketsPerThousandActive", qty],
    ["Human approval minutes per ticket (AI-drafted)", "humanMinutesPerTicket", qty],
    ["Log volume per Worker invocation, KB", "logKbPerInvocation", (x) => String(x)],
    ["Customer-facing AI uses per active user a month (only if switched on)", "customerAiUsesPerActive", qty],
  ];
  return table(["Ratio (all estimates; no Labs data exists)", "Low", "Medium", "High"], rows.map(([label, k, f]) => [label, ...SC.map((n) => f(I.scenarios[n][k]))]));
})();

blocks.volumes = (() => {
  const rows = [];
  for (const t of I.tiers)
    for (const n of SC) {
      const m = model(t, n);
      rows.push([int(t), cap(n), int(m.views), int(m.requests), qty(m.newReg), int(m.regStock), qty(m.purchases), int(m.emails), qty(m.tickets), int(m.downloads), int(m.dbStatements), qty(m.dbGbYear * 1000)]);
    }
  return table(["Monthly visitors", "Scenario", "Page views", "Worker requests", "New registered users a month", "Registered after 12 months (stock)", "Paying customers a month", "Emails", "Support tickets", "Downloads", "Database statements", "Database growth a year, MB"], rows);
})();

blocks.cash = (() => {
  const rows = [];
  for (const t of I.tiers)
    for (const n of SC) {
      const m = model(t, n);
      const c = m.cost;
      rows.push([int(t), cap(n), usd(c.requests), usd(c.cpu), usd(c.logs), usd(c.email), usd(c.r2), usd(c.database), usd(c.supportAi), `**${usd(c.total)}**`, usd(m.customerAi)]);
    }
  return table(["Monthly visitors", "Scenario", "Worker requests", "Worker CPU", "Logs", "Email", "R2 (if approved)", "Database", "Support drafting (AI)", "**Incremental cash a month**", "Customer-facing AI, if switched on (not in the total)"], rows);
})();

blocks.thresholds = (() => {
  const per = (n) => model(1, n);
  const rows = [
    ["Worker requests: 10 million included", (m) => (v(V.workers.requestsIncludedMillions) * 1e6) / m.requests],
    ["Worker CPU: 30 million ms included", (m) => (v(V.workers.cpuIncludedMillionMs) * 1e6) / m.cpuMs],
    ["Logs: 50 GB ingestion included", (m) => v(V.observability.ingestIncludedGb) / m.logGb],
    ["Email: free plan, if Labs had it alone (daily limit at the peak-day factor, or the monthly limit)", (m) => Math.min(v(V.email.freeMonthly) / m.emails, (v(V.email.freeDaily) * 30) / v(U.emailPeakDayFactor) / m.emails)],
    ["R2 reads: 10 million included", (m) => (v(V.r2.classBFreeMillions) * 1e6) / m.downloads],
  ];
  return table(["Free allowance (shared with the rest of the account)", "Low", "Medium", "High"], rows.map(([label, f]) => [label, ...SC.map((n) => visitorsAt(f(per(n))))]));
})();

blocks.existing = table(
  ["Item", "Evidence in the repository", "Status", "Monthly cost today", "Incremental to Labs"],
  I.existing.map((e) => [e.item, e.evidence, e.status, e.monthly, e.labs])
);

blocks["ai-prices"] = (() => {
  const roles = Object.entries(I.aiRoles);
  const rows = roles.map(([role, r]) => {
    const p = tierPrice(r.tier);
    return [cap(role.replace(/([A-Z])/g, " $1").toLowerCase()).replace(/^Qa$/, "Independent QA"), p.label, `${price(p.input)} / ${price(p.output)}`, `${price(p.cacheWrite5m)} / ${price(p.cacheRead)}`, r.why];
  });
  return table(["Role", "Model tier assumed", "Input / output, per million tokens", "Cache write (5 min) / cache read", "Why this tier"], rows);
})();

blocks["ai-units"] = (() => {
  const rows = [];
  for (const n of SC) {
    const s = I.scenarios[n];
    const t = s.sessionTokensMillions;
    rows.push([
      cap(n),
      `${t.freshInput} / ${t.cacheWrite} / ${t.cacheRead} / ${t.output}`,
      usd(sessionCost(tierPrice("large"), t)),
      usd(sessionCost(tierPrice("mid"), t)),
      usd(ticketAiCost(s)),
      usd(customerAiCost(s) * 1000),
    ]);
  }
  return table(["Scenario", "One agent session: fresh input / cache write / cache read / output (million tokens)", "Session, largest tier", "Session, middle tier", "One support ticket (triage plus draft)", "1,000 customer-facing AI uses"], rows);
})();

function productAi(p, n) {
  const t = I.scenarios[n].sessionTokensMillions;
  const prod = p.productionSessions[n] * sessionCost(roleTier("production"), t);
  const docs = p.documentationSessions[n] * sessionCost(roleTier("documentation"), t);
  const qa = p.qaSessions[n] * sessionCost(roleTier("qa"), t);
  const maint = p.maintenanceSessionsPerYear[n] * sessionCost(roleTier("maintenance"), t);
  return { prod, docs, qa, build: prod + docs + qa, maint };
}

blocks["ai-products"] = (() => {
  const rows = I.products.map((p) => {
    const r = Object.fromEntries(SC.map((n) => [n, productAi(p, n)]));
    return [
      p.name,
      `${p.productionSessions.low} / ${p.productionSessions.medium} / ${p.productionSessions.high}`,
      usdRange(r.low.prod, r.medium.prod, r.high.prod),
      usdRange(r.low.docs + r.low.qa, r.medium.docs + r.medium.qa, r.high.docs + r.high.qa),
      `**${usdRange(r.low.build, r.medium.build, r.high.build)}**`,
      usdRange(r.low.maint, r.medium.maint, r.high.maint),
    ];
  });
  const tot = Object.fromEntries(SC.map((n) => [n, I.products.reduce((a, p) => { const r = productAi(p, n); return { build: a.build + r.build, maint: a.maint + r.maint }; }, { build: 0, maint: 0 })]));
  rows.push(["**All five**", "", "", "", `**${usdRange(tot.low.build, tot.medium.build, tot.high.build)}**`, usdRange(tot.low.maint, tot.medium.maint, tot.high.maint)]);
  return table(["Product", "Production sessions (low / medium / high)", "Production, largest tier", "Documentation and independent QA", "**Build, metered (one-off)**", "Maintenance a year, metered"], rows);
})();

blocks.hours = (() => {
  const rows = I.products.map((p) => [
    p.name,
    p.earlierHours,
    `${p.humanHours.low} / ${p.humanHours.medium} / ${p.humanHours.high} h`,
    `${p.maintenanceHumanHoursPerYear.low} / ${p.maintenanceHumanHoursPerYear.medium} / ${p.maintenanceHumanHoursPerYear.high} h`,
  ]);
  const sum = (k) => SC.map((n) => I.products.reduce((a, p) => a + p[k][n], 0)).join(" / ");
  rows.push(["**All five**", "", `**${sum("humanHours")} h**`, `${sum("maintenanceHumanHoursPerYear")} h`]);
  return table(["Product", "Earlier estimate (all work by people)", "Human direction and review, AI-assisted (low / medium / high)", "Human maintenance review a year"], rows);
})();

blocks["support-hours"] = (() => {
  const rows = I.tiers.map((t) => [int(t), ...SC.map((n) => { const m = model(t, n); return `${qty(m.tickets)} tickets, ${hours(m.supportHours)}`; })]);
  return table(["Monthly visitors", "Low", "Medium", "High"], rows);
})();

blocks.floor = (() => {
  const tot = Object.fromEntries(SC.map((n) => [n, I.products.reduce((a, p) => a + productAi(p, n).maint, 0)]));
  const r2Gb = I.products.reduce((a, p) => a + p.fileGb, 0) * v(U.r2VersionsKept);
  const r2Floor = r2Gb * v(V.r2.storagePerGbMonth) + (v(U.r2ClassAPerMonth) / 1e6) * v(V.r2.classAPerMillion);
  const rows = [
    ["Workers Paid plan", "$0 (already paid)", "$0"],
    ["Worker requests, CPU and logs with no visitors", "$0", "$0"],
    ["Postgres host", "$0 once the platform database exists", `about $${v(V.database.plannedComputeMonthly)} a month if Labs launched before it`],
    ["Email, help desk, payment provider", "$0", "$0"],
    [`R2 storage for ${num(r2Gb, 2)} GB of product files (if approved)`, "$0 inside the free allowance", `${usd(r2Floor)} at the marginal rate`],
    ["Five products' maintenance inference, inside the existing Claude plan", "$0 (within the plan's limits)", "$0"],
    ["Five products' maintenance inference, metered at API list prices", usd(tot.low / 12), `${usd(tot.medium / 12)} (medium); ${usd(tot.high / 12)} (high)`],
    ["**Recurring cash floor a month**", `**$0**`, `**${usd(r2Floor + tot.high / 12)} plus the database if Labs came first**`],
  ];
  return table(["Item", "Lower bound", "Upper bound"], rows);
})();

blocks.fees = (() => {
  const p = V.payments;
  const rows = [
    ["A. Stripe direct, Stripe Tax", `${v(p.stripeCardRate)} of the amount plus $${v(p.stripeCardFixed).toFixed(2)}; plus ${v(p.stripeInternationalRate)} on international cards; plus ${v(p.stripeTaxRate)} for Stripe Tax; plus ${v(p.stripeBillingRate)} on subscriptions (Billing)`, "Ascervon registers, collects and files (accountant time not modelled)", "$0"],
    ["B. Stripe Managed Payments", `Path A's card fees plus ${v(p.stripeManagedPaymentsRate)} of the amount`, "Stripe, as merchant of record", "$0"],
    ["C. Paddle", `${v(p.paddleRate)} of the amount plus $${v(p.paddleFixed).toFixed(2)}`, "Paddle, as merchant of record", "$0"],
  ];
  return table(["Path", "Per-transaction cost (published list price, to confirm)", "Who handles sales tax and VAT", "Monthly fee"], rows);
})();

blocks.sensitivity = (() => {
  const variants = [
    ["Baseline (medium)", {}],
    ["Infrastructure patches not applied (68 requests and about 20 ms each per view)", { requestsPerView: v(U.workerRequestsPerViewUnpatched), cpuMsPerRequest: v(U.cpuMsPerRequestUnpatched) }],
    ["Log sampling at 0.1 of invocations", { logSampling: 0.1 }],
    ["Registration at the high ratio (0.03), everything else medium", { scenario: { visitorToRegistered: I.scenarios.high.visitorToRegistered } }],
    ["Support at the high ratios (tickets, minutes, tokens), everything else medium", { scenario: { ticketsPerPurchase: I.scenarios.high.ticketsPerPurchase, ticketsPerThousandActive: I.scenarios.high.ticketsPerThousandActive, humanMinutesPerTicket: I.scenarios.high.humanMinutesPerTicket, supportDraftTokens: I.scenarios.high.supportDraftTokens } }],
  ];
  const tiers = [10000, 100000, 1000000];
  const hosting = (m) => m.cost.requests + m.cost.cpu + m.cost.logs;
  const rows = variants.map(([label, o]) => [label, ...tiers.map((t) => { const m = model(t, "medium", o); return `${usd(m.cost.total)} (hosting ${usd(hosting(m))}); ${hours(m.supportHours)}`; })]);
  rows.push(["Customer-facing AI switched on (added to the baseline cash)", ...tiers.map((t) => { const m = model(t, "medium"); return `${usd(m.cost.total + m.customerAi)} (hosting ${usd(hosting(m))}); ${hours(m.supportHours)}`; })]);
  return table(["Change (one at a time)", ...tiers.map((t) => `${int(t)} visitors: total incremental cash a month (hosting: Worker requests, CPU and logs); support hours`)], rows);
})();

// ---------- doc blocks ----------
const BEGIN = (k) => `<!-- cost-model:${k}:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->`;
const END = (k) => `<!-- cost-model:${k}:end -->`;

function render(doc) {
  let out = doc;
  for (const [k, body] of Object.entries(blocks)) {
    const b = BEGIN(k);
    const e = END(k);
    const i = out.indexOf(b);
    const j = out.indexOf(e);
    if (i < 0 || j < i) throw new Error(`doc 38 is missing the generated block "${k}"`);
    out = `${out.slice(0, i + b.length)}\n${body}\n${out.slice(j)}`;
  }
  return out;
}

// ---------- private mode ----------
function privateTables(file) {
  const P = JSON.parse(readFileSync(file, "utf8"));
  const pay = V.payments;
  const refund = P.refundShare;
  // The earlier model's flat delivery cost per order (inputs file), used only to reproduce that model's contribution.
  const EARLIER_DELIVERY = v(U.earlierModelDeliveryPerOrder);
  const hourly = P.previousHourlyCost;
  const intl = v(pay.internationalShare);
  const feeA = (price, recurring) => price * (v(pay.stripeCardRate) + intl * v(pay.stripeInternationalRate) + v(pay.stripeTaxRate) + (recurring ? v(pay.stripeBillingRate) : 0)) + v(pay.stripeCardFixed);
  const feeB = (price) => price * (v(pay.stripeCardRate) + intl * v(pay.stripeInternationalRate) + v(pay.stripeManagedPaymentsRate)) + v(pay.stripeCardFixed);
  const feeC = (price) => price * v(pay.paddleRate) + v(pay.paddleFixed);

  const med = I.scenarios.medium;
  // Delivery cash per order at the marginal rates: Worker requests, downloads and R2 reads; emails inside the paid step.
  const deliveryCash =
    ((v(U.requestsPerPurchase) + med.downloadsPerPurchase) / 1e6) * v(V.workers.requestPerMillion) +
    (med.downloadsPerPurchase / 1e6) * v(V.r2.classBPerMillion) +
    (v(U.emailsPerPurchase) / 1000) * v(V.email.proPerThousandOver);
  const ticketCash = ticketAiCost(med);
  const minutes = med.humanMinutesPerTicket;

  const out = [];
  out.push(`# Private sensitivity tables (generated ${new Date().toISOString().slice(0, 10)} from ${file})`);
  out.push("");
  out.push(`TEST VALUES, NOT APPROVED PRICES. Refund share ${refund}; previous hourly people cost $${hourly} (used only to reproduce the earlier model); delivery cash per order ${usd(deliveryCash)}; AI cash per support ticket ${usd(ticketCash)} (medium); human approval ${minutes} minutes per ticket (medium).`);
  out.push("");

  const rows = [];
  const breakRows = [];
  const countRows = [];
  for (const [slug, prod] of Object.entries(P.products)) {
    const model5 = I.products.find((p) => p.slug === slug);
    for (const [tier, t] of Object.entries(prod.tiers)) {
      const price = t.price ?? (t.pricePerSeat != null ? t.pricePerSeat * (t.minSeats ?? 1) : t.priceFrom);
      if (price == null) {
        rows.push([`${slug} / ${tier}`, "no test price", "", "", "", "", "", ""]);
        continue;
      }
      const recurring = Boolean(prod.recurring);
      const net = price * (1 - refund);
      const a = feeA(price, recurring);
      const oldHours = t.previousSupportHours ?? null;
      const oldContribution = oldHours == null ? null : net - a - EARLIER_DELIVERY - oldHours * hourly;
      const tickets = t.ticketsPerSale ?? 0;
      const newCashA = net - a - deliveryCash - tickets * ticketCash;
      const newCashB = net - feeB(price) - deliveryCash - tickets * ticketCash;
      const newCashC = net - feeC(price) - deliveryCash - tickets * ticketCash;
      const hoursPerSale = (tickets * minutes) / 60;
      rows.push([
        `${slug} / ${tier}${recurring ? " (a year)" : ""}`,
        usd(price),
        `${usd(a)} / ${usd(feeB(price))} / ${usd(feeC(price))}`,
        oldContribution == null ? "not modelled" : usd(oldContribution),
        `${usd(newCashA)} / ${usd(newCashB)} / ${usd(newCashC)}`,
        `${num(newCashA / price, 2)}`,
        `${num(hoursPerSale, 2)} h`,
        oldContribution == null ? "" : usd(newCashA - oldContribution),
      ]);
      if (model5 && t.anchor) {
        const ai = Object.fromEntries(SC.map((n) => [n, productAi(model5, n)]));
        const oldHoursProd = P.previousProductionHours?.[slug];
        const oldProdCost = oldHoursProd ? ((oldHoursProd[0] + oldHoursProd[1]) / 2) * hourly : null;
        breakRows.push([
          `${slug} at ${usd(price)}`,
          oldProdCost == null || oldContribution == null ? "no earlier figure" : `${usd(oldProdCost)} / ${int(Math.ceil(oldProdCost / oldContribution))} sales`,
          "$0 / 0 sales",
          SC.map((n) => `${usd(ai[n].build)} / ${int(Math.ceil(ai[n].build / newCashA))}`).join("; "),
          SC.map((n) => num(ai[n].maint / 12 / newCashA, 2)).join(" / "),
          `${model5.humanHours.low} / ${model5.humanHours.medium} / ${model5.humanHours.high} h`,
        ]);
      }
      if (t.anchor) {
        for (const n of P.customerCounts) {
          const gross = n * price;
          countRows.push([`${slug} / ${tier}`, int(n), usd(gross), usd(n * price * refund), usd(n * a), usd(n * (deliveryCash + tickets * ticketCash)), usd(n * newCashA), `${num(n * hoursPerSale, 1)} h`]);
        }
      }
    }
  }
  out.push("## 1. Contribution per sale: earlier hourly model against the new cash model");
  out.push("");
  out.push(table(["Product / tier", "Test price", "Fees A / B / C", "Earlier model: contribution after people time at the hourly figure (path A, mid support)", "New model: cash contribution, paths A / B / C", "New cash contribution as a fraction of the price (A)", "Opportunity hours per sale (not in cash)", "Difference, new A minus earlier"], rows));
  out.push("");
  out.push("## 2. Break-even: production and maintenance");
  out.push("");
  out.push(table(["Product at its anchor test price", "Earlier model: production at the hourly figure (mid of range) / sales to recover", "New model, inside the existing Claude plan: cash / sales", "New model, metered API: build cash / sales to recover (low; medium; high)", "Sales a month to cover metered maintenance (low / medium / high)", "Opportunity hours to build (not in cash)"], breakRows));
  out.push("");
  out.push("## 3. If N customers bought at the test price (sensitivity, not a forecast)");
  out.push("");
  out.push(table(["Product / tier", "Customers", "Gross at the test price", "Refunds", "Fees (path A)", "Delivery and AI support cash", "Cash contribution", "Opportunity hours (support approval)"], countRows));
  return out.join("\n");
}

// ---------- main ----------
if (has("--private")) {
  const file = argAfter("--private");
  if (!file || file.startsWith("--")) {
    console.error("--private needs the path of a private JSON file: node scripts/labs-cost-model.mjs --private <file>");
    process.exit(2);
  }
  console.log(privateTables(file));
} else if (has("--check") || has("--write")) {
  const doc = readFileSync(DOC, "utf8");
  const next = render(doc);
  if (has("--check")) {
    if (next !== doc) {
      console.error("stale: docs/labs/38-COST-MODEL.md tables differ from the model\nRun: node scripts/labs-cost-model.mjs --write");
      process.exit(1);
    }
    console.log(`${Object.keys(blocks).length} cost-model table(s), in sync`);
  } else {
    writeFileSync(DOC, next);
    console.log(`wrote ${Object.keys(blocks).length} table(s) into docs/labs/38-COST-MODEL.md`);
  }
} else {
  for (const [k, body] of Object.entries(blocks)) console.log(`## ${k}\n\n${body}\n`);
}

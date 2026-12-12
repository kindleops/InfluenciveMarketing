#!/usr/bin/env node
/**
 * Brand migration: ascndix -> Ascervon. PREPARED, NOT EXECUTED.
 *
 *   node scripts/brand-migrate.mjs                 dry run (the default): prints every change, file by file
 *   node scripts/brand-migrate.mjs --apply ...     writes the changes (refuses unless every gate below passes)
 *
 * Gates for --apply (all of them, checked before anything is written):
 *   1. BRAND_MIGRATION_APPROVED=yes in the environment (founder approval and
 *      trademark clearance recorded; see docs/phase-x/BRAND-MIGRATION.md).
 *   2. The definitive assets exist and pass validation in the drop folder
 *      (default brand-assets/ascervon/): logo.svg, logo-dark.svg, mark.svg,
 *      mark-dark.svg, favicon.svg.
 *   3. The registered legal entity name, from --legal-name="…" or
 *      BRAND_LEGAL_NAME. Never guessed: it appears in the footer, the privacy
 *      and terms pages and every agreement. If the registered name is exactly
 *      the brand name, pass --legal-name-equals-brand as well.
 *   4. Every required source edit still matches the code (the code may have
 *      moved on since this script was written; nothing is half-applied).
 *   5. A clean git working tree for the files touched (override: --allow-dirty).
 *
 * Options:
 *   --name=Ascervon            display name written to src/config/brand.ts (default Ascervon)
 *   --legal-name="…"           registered entity name (or BRAND_LEGAL_NAME)
 *   --legal-name-equals-brand  confirm the registered name is exactly --name
 *   --assets=<dir>             asset drop folder (default brand-assets/ascervon)
 *   --storage-keys=keep|rename browser storage keys ascndix:* (default keep; see the doc)
 *   --internal=keep|rename     dev seed domain, local SQLite file, dev MFA seed (default keep)
 *   --allow-dirty              skip the clean-tree check
 *
 * What it never does: touch wrangler.jsonc, DNS, secrets or environment
 * variables (the domain switch is an operator step, documented in the doc),
 * edit historical docs, or change anything when run without --apply.
 * Rollback: the change is one commit; `git revert <commit>` restores it.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, unlinkSync, mkdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const OLD = "ascndix";

/* ---------------------------------------------------------------- options */

const argv = process.argv.slice(2);
const flag = (n) => argv.includes(`--${n}`);
const opt = (n, d) => {
  const hit = argv.find((a) => a.startsWith(`--${n}=`));
  return hit ? hit.slice(n.length + 3) : d;
};
if (flag("help") || flag("h")) {
  const head = readFileSync(new URL(import.meta.url), "utf8").split("*/")[0];
  console.log(head.split("\n").slice(2).map((l) => l.replace(/^ \* ?/, "")).join("\n"));
  process.exit(0);
}
const APPLY = flag("apply");
if (APPLY && flag("dry-run")) fail("Choose one of --dry-run and --apply.");
const NAME = opt("name", "Ascervon").trim();
const LEGAL = (opt("legal-name", process.env.BRAND_LEGAL_NAME ?? "") || "").trim();
const LEGAL_EQUALS_BRAND = flag("legal-name-equals-brand");
const ASSETS = resolve(ROOT, opt("assets", "brand-assets/ascervon"));
const STORAGE = opt("storage-keys", "keep");
const INTERNAL = opt("internal", "keep");
const SLUG = NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

if (!/^[A-Za-z][A-Za-z0-9 .&'-]{1,39}$/.test(NAME)) fail(`--name "${NAME}" is not a plausible display name.`);
if (!["keep", "rename"].includes(STORAGE)) fail("--storage-keys must be keep or rename.");
if (!["keep", "rename"].includes(INTERNAL)) fail("--internal must be keep or rename.");

function fail(msg) {
  console.error(`\nbrand-migrate: ${msg}\n`);
  process.exit(1);
}

/* ------------------------------------------------------------- the legal name */

function legalNameProblem() {
  if (!LEGAL) return "missing: pass --legal-name=\"<registered entity>\" or set BRAND_LEGAL_NAME";
  if (/[<>{}`$\\"]|\b(tbd|todo|example|placeholder|xxx)\b/i.test(LEGAL)) return `"${LEGAL}" looks like a placeholder or contains characters that cannot go into source`;
  if (LEGAL.toLowerCase() === OLD) return `"${LEGAL}" is the old working name`;
  if (LEGAL.toLowerCase() === NAME.toLowerCase() && !LEGAL_EQUALS_BRAND)
    return `"${LEGAL}" is the brand name, not obviously a registered entity. If the formation documents really say exactly this, add --legal-name-equals-brand`;
  return null;
}
const LEGAL_SHOWN = LEGAL || "<REGISTERED LEGAL NAME REQUIRED>";

/* ------------------------------------------------------------------ assets */

const REQUIRED_ASSETS = [
  { file: "logo.svg", kind: "svg", use: "wordmark + mark, for dark backgrounds", to: `public/brand/${SLUG}-logo.svg`, replaces: `public/brand/${OLD}-logo.svg` },
  { file: "logo-dark.svg", kind: "svg", use: "wordmark + mark, for light backgrounds", to: `public/brand/${SLUG}-logo-dark.svg`, replaces: `public/brand/${OLD}-logo-dark.svg` },
  { file: "mark.svg", kind: "svg", square: true, use: "mark alone, for dark backgrounds", to: `public/brand/${SLUG}-mark.svg`, replaces: `public/brand/${OLD}-mark.svg` },
  { file: "mark-dark.svg", kind: "svg", square: true, use: "mark alone, for light backgrounds", to: `public/brand/${SLUG}-mark-dark.svg`, replaces: `public/brand/${OLD}-mark-dark.svg` },
  { file: "favicon.svg", kind: "svg", square: true, use: "browser tab icon (src/app/icon.svg)", to: "src/app/icon.svg", replaces: "src/app/icon.svg" },
];
const OPTIONAL_ASSETS = [
  { file: "mark-paths.json", kind: "json", use: 'two-path geometry {"rear":"<d>","front":"<d>"} on a 24x24 box; rewrites src/components/brand/mark.ts (header, footer, portal, apple-icon, OG image)' },
  { file: "logo-mono.svg", kind: "svg", use: "single-colour lockup (print, embossing, fax)", to: `public/brand/${SLUG}-logo-mono.svg` },
  { file: "icon-32.png", kind: "png", size: [32, 32], use: "raster favicon fallback (press kit)", to: `public/brand/${SLUG}-icon-32.png` },
  { file: "icon-180.png", kind: "png", size: [180, 180], use: "touch icon reference (apple-icon.tsx renders from mark.ts)", to: `public/brand/${SLUG}-icon-180.png` },
  { file: "icon-512.png", kind: "png", size: [512, 512], use: "Organization logo for JSON-LD, press kit", to: `public/brand/${SLUG}-icon-512.png` },
  { file: "og-base.png", kind: "png", size: [1200, 630], use: "reference for the code-generated social image (src/app/opengraph-image.tsx); not wired automatically" },
  { file: "email-header.png", kind: "png", size: [1200, null], use: "email header at 2x (600px CSS); the email layout is text-only today, wiring it is a manual decision", to: `public/brand/${SLUG}-email-header.png` },
];

function pngSize(buf) {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

/** Problems that make an SVG unfit to ship as a public brand file. */
function svgProblems(text, { square } = {}) {
  const p = [];
  if (!/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/.test(text)) p.push("does not start with <svg");
  const vb = text.match(/viewBox="\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/);
  if (!vb) p.push("no viewBox");
  else if (square && Math.abs(Number(vb[3]) - Number(vb[4])) > 0.01) p.push(`viewBox is ${vb[3]}x${vb[4]}, expected square`);
  if (/<script/i.test(text)) p.push("contains <script>");
  if (/\son[a-z]+\s*=/i.test(text)) p.push("contains an event handler attribute");
  if (/(xlink:)?href\s*=\s*"(https?:|\/\/)/i.test(text)) p.push("references an external resource");
  if (/<text[\s>]/i.test(text)) p.push("contains live <text>; the wordmark must be outlined to paths");
  if (/<foreignObject/i.test(text)) p.push("contains <foreignObject>");
  if (/<image[\s>]/i.test(text)) p.push("embeds a raster <image>; deliver vector paths");
  if (text.length > 200_000) p.push(`is ${Math.round(text.length / 1024)} KB; expected well under 200 KB`);
  return p;
}

/**
 * Normalise the root element's accessible name: the downloadable logo files
 * carry the new name; the favicon carries none (it is never read out, and
 * src/ stays free of hardcoded names, see e2e/brand-consistency.spec.ts).
 */
function setAriaLabel(svg, label) {
  const open = svg.match(/<svg[^>]*>/)[0];
  let next = open.replace(/\s(role|aria-label)="[^"]*"/g, "");
  if (label) next = next.replace(/^<svg/, `<svg role="img" aria-label="${label}"`);
  return svg.replace(open, next);
}

function inspectAssets() {
  const present = existsSync(ASSETS);
  const rows = [];
  for (const a of [...REQUIRED_ASSETS.map((x) => ({ ...x, required: true })), ...OPTIONAL_ASSETS]) {
    const path = join(ASSETS, a.file);
    const row = { ...a, path, exists: existsSync(path), problems: [] };
    if (row.exists) {
      const buf = readFileSync(path);
      if (a.kind === "svg") row.problems = svgProblems(buf.toString("utf8"), a);
      if (a.kind === "png") {
        const s = pngSize(buf);
        if (!s) row.problems.push("not a PNG");
        else if (a.size && (s[0] !== a.size[0] || (a.size[1] !== null && s[1] !== a.size[1])))
          row.problems.push(`is ${s[0]}x${s[1]}, expected ${a.size[0]}x${a.size[1] ?? "any"}`);
      }
      if (a.kind === "json") {
        try {
          const j = JSON.parse(buf.toString("utf8"));
          for (const k of ["rear", "front"]) if (typeof j[k] !== "string" || !/^[MmLlHhVvCcSsQqTtAaZz0-9\s.,-]+$/.test(j[k])) row.problems.push(`"${k}" missing or not path data`);
        } catch {
          row.problems.push("not valid JSON");
        }
      }
    }
    rows.push(row);
  }
  return { present, rows };
}

/* ------------------------------------------------------------- source edits */

/*
 * Each rule is an exact, reviewable edit. `required` rules must match or the
 * whole run aborts before writing; optional rules report "not found" instead.
 * Groups: config (brand.ts), copy (hardcoded strings), readme, internal,
 * storage. Historical docs (docs/phase-*) are never edited.
 */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const tsString = (s) => JSON.stringify(s);
/**
 * Add the brand import, if missing: after the last single-line import, and
 * never above a "use client" / "use server" directive. Modules under
 * src/server (except src/server/next) are also compiled by the domain tests
 * without path aliases, so they get a relative specifier, as the existing
 * ones do (e.g. src/server/agreements.ts).
 */
const ensureBrandImport = (file) => (src) => {
  if (/import\s*\{[^}]*\bbrand\b[^}]*\}\s*from\s*["'][^"']*config\/brand["']/.test(src)) return src;
  const relativeOnly = file.startsWith("src/server/") && !file.startsWith("src/server/next/");
  let spec = "@/config/brand";
  if (relativeOnly) {
    spec = relative(dirname(join(ROOT, file)), join(ROOT, "src/config/brand")).split("\\").join("/");
    if (!spec.startsWith(".")) spec = `./${spec}`;
  }
  const lines = src.split("\n");
  let at = 0;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*["']use (client|server)["'];?\s*$/.test(lines[i])) at = Math.max(at, i + 1);
    if (/^import\s.+;\s*$/.test(lines[i])) at = Math.max(at, i + 1);
  }
  lines.splice(at, 0, `import { brand } from "${spec}";`);
  return lines.join("\n");
};

const RULES = [
  // ---- src/config/brand.ts: the switch itself ---------------------------
  {
    group: "config", required: true, file: "src/config/brand.ts",
    find: /\/\*\* The name is always set in lowercase\. \*\/\n(\s*)name: "ascndix",/,
    replace: (_m, ind) => `/** The brand name as written in running text. The header wordmark styles it (BrandMark.module.css). */\n${ind}name: ${tsString(NAME)},`,
    why: "brand.name: every metadata title, Open Graph site name, JSON-LD Organization, email, proposal, portal, consultant (\"… Intelligence\") label",
  },
  {
    group: "config", required: true, file: "src/config/brand.ts",
    find: /legalName: "ascndix",/,
    replace: () => `legalName: ${tsString(LEGAL_SHOWN)},`,
    why: "brand.legalName: footer copyright, privacy, terms, agreements (registered entity, never the brand)",
  },
  {
    group: "config", required: true, file: "src/config/brand.ts",
    find: /"ascndix designs and engineers/,
    replace: () => `${tsString(NAME).slice(0, -1)} designs and engineers`,
    why: "brand.description: meta description, OG description, footer, llms.txt",
  },

  // ---- hardcoded copy that names the company ----------------------------
  {
    group: "copy", required: false, file: "src/app/workspace/(app)/commercial/page.tsx",
    find: /lead="The single register of what Ascervon sells,([^"`$]*)"/,
    replace: (_m, rest) => `lead={\`The single register of what \${brand.name} sells,${rest}\`}`,
    post: ensureBrandImport("src/app/workspace/(app)/commercial/page.tsx"),
    why: "staff-facing: the only hardcoded company name in a rendered string; read it from brand so casing follows the config",
  },
  {
    group: "copy", required: false, file: "src/server/readiness.ts",
    find: /"No ASCNDIX Anthropic key; rules-based features are labelled\."/,
    replace: () => "`No ${brand.name} Anthropic key; rules-based features are labelled.`",
    post: ensureBrandImport("src/server/readiness.ts"),
    why: "staff-facing readiness evidence (workspace)",
  },
  {
    group: "copy", required: false, file: "src/server/config.ts",
    find: /\(ASCNDIX's own key, not another product's\)/,
    replace: () => `(${NAME}'s own key, not another product's)`,
    why: "staff-facing Integrations screen; regenerate docs/phase-iv/ENVIRONMENT.md with npm run env:manifest",
  },
  {
    group: "copy", required: false, file: "src/server/workforce.ts",
    find: / \* ASCNDIX is the commercial and client-facing system;/,
    replace: () => ` * ${NAME} is the commercial and client-facing system;`,
    why: "code comment",
  },
  {
    group: "copy", required: false, file: ".env.example",
    find: /# Intelligence layer — ASCNDIX's own key only\./,
    replace: () => `# Intelligence layer — ${NAME}'s own key only.`,
    why: "developer-facing comment",
  },

  // ---- README (public repository front page) ----------------------------
  {
    group: "readme", required: false, file: "README.md",
    find: /The company is \*\*ascndix\*\*, always set in lowercase\./,
    replace: () => `The company is **${NAME}**.`,
    why: "README identity line; the mark description after it needs a manual rewrite for the new mark",
  },
  {
    group: "readme", required: false, file: "README.md",
    find: /`public\/brand\/ascndix-logo\.svg`, `-logo-dark\.svg`, `ascndix-mark\.svg`, `-mark-dark\.svg`/,
    replace: () => `\`public/brand/${SLUG}-logo.svg\`, \`-logo-dark.svg\`, \`${SLUG}-mark.svg\`, \`-mark-dark.svg\``,
    why: "README logo file links follow the renamed files",
  },

  // ---- internal identifiers (opt-in: --internal=rename) -------------------
  ...(INTERNAL === "rename"
    ? [
        { group: "internal", required: true, file: "src/server/db/index.ts", find: /\.data\/ascndix\.sqlite/, replace: () => `.data/${SLUG}.sqlite`, why: "comment" },
        { group: "internal", required: true, file: "src/server/db/index.ts", find: /"ascndix\.sqlite"/, replace: () => `"${SLUG}.sqlite"`, why: "local SQLite file: a fresh local database (old file stays on disk)" },
        { group: "internal", required: false, file: ".env.example", find: /\.data\/ascndix\.sqlite/, replace: () => `.data/${SLUG}.sqlite`, why: "comment" },
        { group: "internal", required: false, file: "src/server/config.ts", find: /\.data\/ascndix\.sqlite/, replace: () => `.data/${SLUG}.sqlite`, why: "Integrations screen text" },
        { group: "internal", required: true, file: "src/server/auth/mfa.ts", find: /"ascndix-development-only-mfa-key"/, replace: () => `"${SLUG}-development-only-mfa-key"`, why: "dev-only key: local MFA enrolments must be redone" },
        ...["src/app/api/internal/dev/seed/route.ts", ...listFiles("e2e", /\.ts$/)].map((file) => ({
          group: "internal", required: file.startsWith("src/"), file, all: true,
          find: /@ascndix-dev\.invalid/g, replace: () => `@${SLUG}-dev.invalid`,
          why: "test accounts: seed and specs change together; re-seed any preview database",
        })),
      ]
    : []),

  // ---- browser storage keys (opt-in: --storage-keys=rename) ---------------
  ...(STORAGE === "rename"
    ? [
        ["src/components/architect/AiArchitect.tsx", "architect-ai"],
        ["src/components/architect/ProjectArchitect.tsx", "architect"],
        ["src/components/intake/IntakeFlow.tsx", "attribution"],
        ["src/content/intake.ts", "blueprint"],
      ].map(([file, key]) => ({
        group: "storage", required: true, file,
        find: new RegExp(`"ascndix:${esc(key)}"`), replace: () => `"${SLUG}:${key}"`,
        why: "sessionStorage key (per tab): only a tab open across the deploy loses its draft",
      }))
    : []),
];

function listFiles(dir, re) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return [];
  const out = execFileSync("git", ["ls-files", dir], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  return out.filter((f) => re.test(f) && readFileSync(join(ROOT, f), "utf8").includes("@ascndix-dev.invalid"));
}

/* -------------------------------------------------------------- line diff */

/**
 * Minimal line diff (LCS over the changed middle) for printing. Each removed
 * line is followed by its replacement; long lines are shown around the first
 * character that differs, so the change itself is always visible.
 */
function diff(a, b) {
  const A = a.split("\n");
  const B = b.split("\n");
  let s = 0;
  while (s < A.length && s < B.length && A[s] === B[s]) s++;
  let e = 0;
  while (e < A.length - s && e < B.length - s && A[A.length - 1 - e] === B[B.length - 1 - e]) e++;
  const a2 = A.slice(s, A.length - e);
  const b2 = B.slice(s, B.length - e);
  const n = a2.length;
  const m = b2.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a2[i] === b2[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const dels = [];
  const adds = [];
  const out = [];
  const flush = () => {
    const pairs = Math.max(dels.length, adds.length);
    for (let k = 0; k < pairs; k++) {
      const d = dels[k];
      const ad = adds[k];
      let from = 0;
      if (d && ad) {
        let p = 0;
        while (p < d.t.length && d.t[p] === ad.t[p]) p++;
        from = p > 90 ? p - 60 : 0;
      }
      const show = (t) => {
        const cut = t.slice(from);
        return `${from ? "…" : ""}${cut.length > 160 ? `${cut.slice(0, 157)}…` : cut}`;
      };
      if (d) out.push(`  L${String(d.n).padEnd(5)} - ${show(d.t)}`);
      if (ad) out.push(`  L${String(ad.n).padEnd(5)} + ${show(ad.t)}`);
    }
    dels.length = 0;
    adds.length = 0;
  };
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a2[i] === b2[j]) {
      flush();
      i++;
      j++;
    } else if (i < n && (j === m || L[i + 1][j] >= L[i][j + 1])) {
      dels.push({ n: s + i + 1, t: a2[i].trim() });
      i++;
    } else {
      adds.push({ n: s + j + 1, t: b2[j].trim() });
      j++;
    }
  }
  flush();
  return out;
}

/* ------------------------------------------------------------------- plan */

function plan() {
  const byFile = new Map();
  const unmatched = [];
  for (const r of RULES) {
    const abs = join(ROOT, r.file);
    if (!existsSync(abs)) {
      unmatched.push({ ...r, reason: "file not found" });
      continue;
    }
    const cur = byFile.get(r.file) ?? { before: readFileSync(abs, "utf8"), after: null, rules: [] };
    const src = cur.after ?? cur.before;
    const re = r.find;
    if (!re.test(src)) {
      unmatched.push({ ...r, reason: "pattern not found" });
      re.lastIndex = 0;
      continue;
    }
    re.lastIndex = 0;
    let next = src.replace(re, r.replace);
    if (r.post) next = r.post(next);
    cur.after = next;
    cur.rules.push(r);
    byFile.set(r.file, cur);
  }
  return { byFile, unmatched };
}

function assetOps(assets) {
  const ops = [];
  for (const a of assets.rows) {
    if (!a.to) continue;
    if (!a.required && !a.exists) continue;
    ops.push({
      from: relative(ROOT, a.path),
      to: a.to,
      remove: a.replaces && a.replaces !== a.to && existsSync(join(ROOT, a.replaces)) ? a.replaces : null,
      exists: a.exists,
      ok: a.exists && a.problems.length === 0,
      svg: a.kind === "svg",
    });
  }
  return ops;
}

/** mark.ts rewrite, when the identity engagement delivers two-path geometry. */
function markEdit(assets) {
  const row = assets.rows.find((r) => r.file === "mark-paths.json");
  if (!row?.exists || row.problems.length) return null;
  const j = JSON.parse(readFileSync(row.path, "utf8"));
  const file = "src/components/brand/mark.ts";
  const before = readFileSync(join(ROOT, file), "utf8");
  const after = before.replace(/rear: "[^"]*"/, `rear: ${tsString(j.rear)}`).replace(/front: "[^"]*"/, `front: ${tsString(j.front)}`);
  return { file, before, after };
}

/** What would still mention the old name after the plan, in src/ and public/. */
function residual(byFile, ops) {
  const files = execFileSync("git", ["ls-files", "src", "public", "README.md", ".env.example"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  const removed = new Set(ops.map((o) => o.remove).filter(Boolean));
  const left = [];
  for (const f of files) {
    if (removed.has(f) || !existsSync(join(ROOT, f)) || /\.(png|jpe?g|webp|avif|ico|woff2?)$/.test(f)) continue;
    const text = byFile.get(f)?.after ?? readFileSync(join(ROOT, f), "utf8");
    text.split("\n").forEach((line, i) => {
      if (/ascndix/i.test(line)) left.push(`${f}:${i + 1}  ${line.trim().slice(0, 120)}`);
    });
  }
  return left;
}

function gitDirty(paths) {
  try {
    const out = execFileSync("git", ["status", "--porcelain", "--", ...paths], { cwd: ROOT, encoding: "utf8" });
    return out.split("\n").filter(Boolean);
  } catch {
    return ["(git status failed)"];
  }
}

/* ------------------------------------------------------------------- run */

const assets = inspectAssets();
const ops = assetOps(assets);
const { byFile, unmatched } = plan();
const mark = markEdit(assets);
if (mark && mark.after !== mark.before) byFile.set(mark.file, { before: mark.before, after: mark.after, rules: [{ group: "assets", why: "mark geometry from mark-paths.json" }] });

const legalProblem = legalNameProblem();
const approved = process.env.BRAND_MIGRATION_APPROVED === "yes";
const missingRequired = assets.rows.filter((r) => r.required && !r.exists);
const badAssets = assets.rows.filter((r) => r.exists && r.problems.length);
const requiredUnmatched = unmatched.filter((r) => r.required);

const line = (s = "") => console.log(s);
line(`\nBrand migration ${OLD} -> ${NAME}   mode: ${APPLY ? "APPLY" : "dry run (nothing is written)"}`);
line(`legal name: ${LEGAL_SHOWN}   storage keys: ${STORAGE}   internal identifiers: ${INTERNAL}`);
line(`asset drop: ${relative(ROOT, ASSETS) || "."}${assets.present ? "" : " (folder does not exist yet)"}`);

line("\n== Gates");
const gate = (ok, label, detail = "") => line(`  [${ok ? "ok" : "--"}] ${label}${detail ? ` — ${detail}` : ""}`);
gate(approved, "BRAND_MIGRATION_APPROVED=yes", approved ? "" : "not set");
gate(!missingRequired.length && !badAssets.filter((r) => r.required).length, "required assets present and valid", missingRequired.length ? `missing ${missingRequired.map((r) => r.file).join(", ")}` : "");
gate(!legalProblem, "registered legal name", legalProblem ?? LEGAL);
gate(!requiredUnmatched.length, "required source edits still match", requiredUnmatched.map((r) => `${r.file} (${r.reason})`).join("; "));

line("\n== Assets");
for (const r of assets.rows) {
  const state = !r.exists ? (r.required ? "MISSING (required)" : "not delivered (optional)") : r.problems.length ? `INVALID: ${r.problems.join("; ")}` : "ok";
  line(`  ${r.file.padEnd(16)} ${state.padEnd(26)} ${r.use}`);
}

line("\n== File operations");
for (const o of ops) {
  if (o.to === o.remove || !o.remove) line(`  REPLACE ${o.to}  <-  ${o.from}${o.exists ? "" : "  (awaiting asset)"}${o.svg ? (o.to.startsWith("public/") ? "  [aria-label set to the new name]" : "  [role/aria-label removed]") : ""}`);
  else line(`  RENAME  ${o.remove}  ->  ${o.to}  (content from ${o.from}${o.exists ? "" : ", awaiting asset"})${o.svg ? "  [aria-label set to the new name]" : ""}`);
}
if (!assets.rows.find((r) => r.file === "mark-paths.json")?.exists)
  line("  MANUAL  src/components/brand/mark.ts — mark geometry (rear/front paths) is not delivered as mark-paths.json; redraw it by hand from mark.svg, or deliver the JSON");

line("\n== Source edits");
for (const [file, f] of byFile) {
  line(`\n  ${file}`);
  for (const r of f.rules) line(`    · [${r.group}] ${r.why}`);
  for (const d of diff(f.before, f.after)) line(`  ${d}`);
}
if (unmatched.length) {
  line("\n  Not matched (code changed since this script was written; review by hand):");
  for (const r of unmatched) {
    const done = existsSync(join(ROOT, r.file)) && readFileSync(join(ROOT, r.file), "utf8").includes(NAME) ? " (already migrated?)" : "";
    line(`    ${r.required ? "REQUIRED" : "optional"}  ${r.file}  [${r.group}] ${r.reason}${done} — ${r.why}`);
  }
}

const left = residual(byFile, ops);
line(`\n== Remaining "${OLD}" in src/, public/, README.md, .env.example after this plan (${left.length})`);
for (const l of left) line(`  ${l}`);
if (left.length) line("  (Expected when --storage-keys=keep / --internal=keep: these never reach a visitor.)");

line("\n== Not automated (operator steps; see docs/phase-x/BRAND-MIGRATION.md)");
for (const s of [
  "Production worker: NEXT_PUBLIC_SITE_URL=https://ascervon.com as a BUILD variable (it is inlined at build time), then rebuild",
  "Cloudflare: attach ascervon.com and www.ascervon.com as Custom Domains; www -> apex 301 redirect rule",
  "Email: verify the sending domain (SPF, DKIM, DMARC), set OUTBOUND_FROM_EMAIL / INQUIRY_FROM_EMAIL / NEXT_PUBLIC_CONTACT_EMAIL",
  "brand.social: add the @ascervon profile URLs once the profiles exist",
  "Review brand.positioning and brand.tagline; the wordmark's CSS lowercase transform (BrandMark.module.css .name)",
  "README: rewrite the mark description for the new mark",
  "npm run env:manifest (regenerates docs/phase-iv/ENVIRONMENT.md from src/server/config.ts)",
]) line(`  - ${s}`);

const files = [...byFile.keys(), ...ops.flatMap((o) => [o.to, o.remove].filter(Boolean))];
if (!APPLY) {
  line(`\nDry run: ${byFile.size} files would be edited, ${ops.length} asset files written${ops.filter((o) => o.remove).length ? ` (${ops.filter((o) => o.remove).length} renamed)` : ""}. Nothing was written.`);
  line("Apply only after approval: BRAND_MIGRATION_APPROVED=yes node scripts/brand-migrate.mjs --apply --legal-name=\"<registered entity>\"\n");
  process.exit(0);
}

/* ------------------------------------------------------------------ apply */

const refusals = [];
if (!approved) refusals.push("BRAND_MIGRATION_APPROVED is not \"yes\"");
if (missingRequired.length) refusals.push(`required assets missing in ${relative(ROOT, ASSETS)}: ${missingRequired.map((r) => r.file).join(", ")}`);
if (badAssets.length) refusals.push(`invalid assets: ${badAssets.map((r) => `${r.file} (${r.problems.join("; ")})`).join(", ")}`);
if (legalProblem) refusals.push(`legal name ${legalProblem}`);
if (requiredUnmatched.length) refusals.push(`required edits no longer match: ${requiredUnmatched.map((r) => r.file).join(", ")}`);
if (!flag("allow-dirty")) {
  const dirty = gitDirty(files.filter((f) => existsSync(join(ROOT, f))));
  if (dirty.length) refusals.push(`uncommitted changes in files this would touch (commit or stash, or pass --allow-dirty):\n      ${dirty.join("\n      ")}`);
}
if (refusals.length) fail(`refusing to apply:\n  - ${refusals.join("\n  - ")}`);

for (const o of ops) {
  const src = readFileSync(join(ROOT, o.from));
  const out = o.svg ? Buffer.from(setAriaLabel(src.toString("utf8"), o.to.startsWith("public/") ? NAME : null), "utf8") : src;
  mkdirSync(dirname(join(ROOT, o.to)), { recursive: true });
  writeFileSync(join(ROOT, o.to), out);
  if (o.remove) unlinkSync(join(ROOT, o.remove));
}
for (const [file, f] of byFile) writeFileSync(join(ROOT, file), f.after);

line(`\nApplied: ${byFile.size} files edited, ${ops.length} asset files written.`);
line("Next: npx tsc --noEmit -p . && npm run lint && npm run test:domain && npx playwright test e2e/brand-consistency.spec.ts,");
line("then the full verification checklist in docs/phase-x/BRAND-MIGRATION.md. Commit as one change so `git revert` rolls it back.\n");

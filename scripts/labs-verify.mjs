#!/usr/bin/env node
/*
 * Local registry verification for Ascervon Labs (F-13D-LABS §07).
 *
 * Installs every registry item from its LOCAL file into a clean, independent
 * Next.js + shadcn application, then checks the result there:
 *
 *   1. install   `npx shadcn@latest add <local json> -y --overwrite`, recording
 *                the files written (for removal and upgrade notes)
 *   2. compile   `tsc --noEmit` and `next build` in the clean app
 *   3. runtime   each item's example page in Chromium, Firefox and WebKit:
 *                console errors, axe-core violations, horizontal overflow at
 *                390 px, running animations under reduced motion, screenshot
 *   4. upgrade   re-install over itself: must be idempotent (no diff)
 *
 * Usage:
 *   node scripts/labs-verify.mjs --app <clean app dir> [--only a,b] [--browsers chromium,firefox,webkit] [--skip-build]
 *
 * The clean app must be a git repository whose HEAD is the untouched
 * baseline; the script resets it to that baseline first. Results go to
 * docs/labs/verification/latest.json and are summarised in
 * docs/labs/15-VERIFICATION.md by hand after review.
 *
 * Browsers: Chromium from PLAYWRIGHT_CHROMIUM (default /opt/pw-browsers/chromium);
 * Firefox and WebKit from PLAYWRIGHT_EXTRA_BROWSERS (a PLAYWRIGHT_BROWSERS_PATH).
 */
import { fileURLToPath } from "node:url";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]?.startsWith("--") || all[i + 1] === undefined ? "1" : all[i + 1]]] : acc), []),
);

// Child mode: run one browser's checks and print JSON.
if (args.child) {
  const { runBrowser } = await import("./labs-verify-browser.mjs");
  const result = await runBrowser(args.child, JSON.parse(args.pages), args.out);
  process.stdout.write(JSON.stringify(result));
  process.exit(0);
}

const app = args.app;
if (!app || !existsSync(join(app, "components.json"))) throw new Error("--app must point at a clean shadcn app");
const browsers = (args.browsers ?? "chromium,firefox,webkit").split(",");
const only = args.only ? new Set(args.only.split(",")) : null;
const outDir = join(ROOT, "docs/labs/verification");
const shotDir = join(outDir, "shots");
mkdirSync(shotDir, { recursive: true });

const sh = (cmd, a, opts = {}) => execFileSync(cmd, a, { cwd: app, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts });
const git = (...a) => sh("git", a);

// 0. reset the clean app to its baseline commit (index and working tree;
//    `checkout .` alone would restore from an index a previous run staged)
git("reset", "-q", "--hard", "HEAD");
git("clean", "-fdq", "-e", "node_modules", "-e", ".next");
if (git("status", "--porcelain").trim()) throw new Error("clean app did not reset to its baseline");

const regDir = join(ROOT, "public/labs/r");
const items = readdirSync(regDir)
  .filter((f) => f.endsWith(".json") && f !== "registry.json")
  .map((f) => JSON.parse(readFileSync(join(regDir, f), "utf8")))
  .filter((it) => !only || only.has(it.name));

const report = { date: new Date().toISOString(), app: app.split("/").pop(), browsers, items: {} };

for (const it of items) {
  const r = (report.items[it.name] = { install: null, files: [], idempotent: null, example: false });
  const before = new Set(git("ls-files", "--others", "--exclude-standard").split("\n").filter(Boolean));
  const res = spawnSync("npx", ["-y", "shadcn@latest", "add", join(regDir, `${it.name}.json`), "-y", "--overwrite"], { cwd: app, encoding: "utf8" });
  r.install = res.status === 0 ? "ok" : `failed: ${(res.stderr || res.stdout).slice(-400)}`;
  const after = git("ls-files", "--others", "--exclude-standard").split("\n").filter(Boolean);
  r.files = after.filter((f) => !before.has(f));
  r.modified = git("diff", "--name-only").split("\n").filter(Boolean);

  // Example page: the component's own example, with repo imports rewritten to the installed paths.
  const src = join(ROOT, "src/labs/ui", it.name, "example.tsx");
  if (existsSync(src)) {
    const code = readFileSync(src, "utf8")
      .replace(/["']@\/labs\/ui\/([\w-]+)\/([\w.-]+)["']/g, '"@/components/ascervon/$1/$2"')
      .replace(/["']@\/labs\/lib\/([\w.-]+)["']/g, '"@/lib/$1"');
    const dir = join(app, "src/app/labs-verify", it.name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "example.tsx"), code);
    writeFileSync(join(dir, "page.tsx"), `import Example from "./example";\n\nexport default function Page() {\n  return (\n    <main>\n      <h1 style={{ font: "600 14px system-ui", margin: 16 }}>${it.title}: verification example</h1>\n      <Example />\n    </main>\n  );\n}\n`);
    r.example = true;
  }
}

// 4. upgrade: installing again over itself must not change anything
git("add", "-A");
for (const it of items) {
  spawnSync("npx", ["-y", "shadcn@latest", "add", join(regDir, `${it.name}.json`), "-y", "--overwrite"], { cwd: app, encoding: "utf8" });
  const changed = git("diff", "--name-only").split("\n").filter(Boolean);
  report.items[it.name].idempotent = changed.length === 0 ? true : changed;
  git("add", "-A");
}

// Leave the app's index at the baseline; the working tree keeps this run's files for inspection.
git("reset", "-q");

// 2. compile
const tsc = spawnSync("npx", ["tsc", "--noEmit"], { cwd: app, encoding: "utf8" });
report.tsc = tsc.status === 0 ? "ok" : tsc.stdout.slice(-2000);
if (!args["skip-build"]) {
  const build = spawnSync("npx", ["next", "build"], { cwd: app, encoding: "utf8", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
  report.build = build.status === 0 ? "ok" : (build.stdout + build.stderr).slice(-3000);
}

// 3. runtime, one child process per browser (each engine needs its own browsers path)
if (report.build === "ok") {
  const server = spawn("npx", ["next", "start", "-p", "3900"], { cwd: app, stdio: "ignore", detached: true });
  try {
    for (let i = 0; i < 60; i++) {
      try {
        const res = await fetch("http://localhost:3900/");
        if (res.ok) break;
      } catch {
        /* not up yet */
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
    const pages = items.filter((it) => report.items[it.name].example).map((it) => it.name);
    report.runtime = {};
    for (const b of browsers) {
      const env = { ...process.env };
      if (b !== "chromium" && process.env.PLAYWRIGHT_EXTRA_BROWSERS) env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_EXTRA_BROWSERS;
      const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), "--child", b, "--pages", JSON.stringify(pages), "--out", shotDir], { cwd: ROOT, encoding: "utf8", env, maxBuffer: 1 << 26 });
      try {
        report.runtime[b] = JSON.parse(child.stdout);
      } catch {
        report.runtime[b] = { error: (child.stderr || child.stdout).slice(-1500) };
      }
    }
  } finally {
    try {
      process.kill(-server.pid);
    } catch {
      /* already stopped */
    }
  }
}

writeFileSync(join(outDir, "latest.json"), `${JSON.stringify(report, null, 2)}\n`);

// Summary for the Labs pages (src/content/labs/verification.generated.json).
const summary = { date: report.date, tsc: report.tsc === "ok" ? "passed" : "failed", build: report.build === "ok" ? "passed" : "failed", items: {} };
for (const [name, r] of Object.entries(report.items)) {
  const browsersOut = {};
  for (const [b, res] of Object.entries(report.runtime ?? {})) {
    const p = res.pages?.[name];
    if (!p) continue;
    const notes = [];
    for (const [mode, x] of Object.entries(p)) {
      if (x.error) notes.push(`${mode}: ${x.error}`);
      if (x.errors?.length) notes.push(`${mode}: ${x.errors.length} console error(s)`);
      if (x.overflow) notes.push(`${mode}: horizontal overflow`);
      if (mode === "reduced" && x.anyRunning) notes.push(`reduced motion: ${x.anyRunning} animation(s) running`);
      for (const v of x.axe ?? []) notes.push(`${mode}: axe ${v.id} (${v.impact})`);
    }
    browsersOut[b] = { version: res.version, ok: notes.length === 0, notes: [...new Set(notes)] };
  }
  summary.items[name] = { install: r.install, idempotent: r.idempotent, files: r.files, browsers: browsersOut };
}
const prev = existsSync(join(ROOT, "src/content/labs/verification.generated.json")) ? JSON.parse(readFileSync(join(ROOT, "src/content/labs/verification.generated.json"), "utf8")) : { items: {} };
if (only) summary.items = { ...prev.items, ...summary.items };
writeFileSync(join(ROOT, "src/content/labs/verification.generated.json"), `${JSON.stringify(summary, null, 2)}\n`);
// Keep a copy of the app's installed tree listing for removal notes.
cpSync(join(app, "components.json"), join(outDir, "clean-app-components.json"));
console.log(JSON.stringify({ tsc: report.tsc === "ok", build: report.build, items: Object.fromEntries(Object.entries(report.items).map(([k, v]) => [k, v.install])) }, null, 2));

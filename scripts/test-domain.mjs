#!/usr/bin/env node
/**
 * Domain tests: compiles src/server to CommonJS and runs every
 * tests/domain/*.cjs against a fresh SQLite file and, when TEST_DATABASE_URL
 * is set, a Postgres database (schema reset before each test file).
 *
 *   node scripts/test-domain.mjs [filter]
 *   TEST_DATABASE_URL=postgres://… node scripts/test-domain.mjs
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const root = resolve(import.meta.dirname, "..");
const out = join(root, ".data", "domain-build");
const only = process.argv[2];
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const files = [];
const walk = (d) => {
  for (const f of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, f.name);
    if (f.isDirectory()) {
      if (f.name !== "next") walk(p);
    } else if (p.endsWith(".ts")) files.push(p);
  }
};
walk(join(root, "src", "server"));
execFileSync(
  join(root, "node_modules", ".bin", "tsc"),
  [...files, "--outDir", out, "--rootDir", join(root, "src"), "--module", "commonjs", "--moduleResolution", "node", "--target", "es2022", "--esModuleInterop", "--skipLibCheck", "--types", "node", "--resolveJsonModule"],
  { stdio: "inherit" },
);

process.env.DOMAIN_BUILD = out;
process.chdir(root);
const require = createRequire(import.meta.url);
const tests = readdirSync(join(root, "tests", "domain"))
  .filter((f) => f.endsWith(".cjs") && !f.startsWith("_") && (!only || f.includes(only)))
  .sort();
const sqliteDir = join(root, ".data", "domain-sqlite");
rmSync(sqliteDir, { recursive: true, force: true });
mkdirSync(sqliteDir, { recursive: true });

let failed = 0;
for (const t of tests) {
  const fn = require(join(root, "tests", "domain", t));
  const urls = [`file:${join(sqliteDir, t.replace(/\W/g, "_"))}.sqlite`];
  if (process.env.TEST_DATABASE_URL) urls.push(process.env.TEST_DATABASE_URL);
  for (const url of urls) {
    if (url.startsWith("postgres")) {
      const { default: postgres } = await import("postgres");
      const sql = postgres(url, { onnotice: () => undefined });
      await sql.unsafe("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
      await sql.end();
    }
    globalThis.__asxDb = undefined;
    const label = `${t} [${url.startsWith("postgres") ? "postgres" : "sqlite"}]`;
    try {
      await fn(url);
      console.log(`ok   ${label}`);
    } catch (e) {
      failed++;
      console.error(`FAIL ${label}\n`, e);
    }
  }
}
console.log(failed ? `\n${failed} failure(s)` : `\nall ${tests.length} domain test file(s) passed`);
process.exit(failed ? 1 : 0);

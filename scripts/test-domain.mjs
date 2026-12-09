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
const out = join(root, ".data", `domain-build-${process.pid}`);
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
try {
  execFileSync(
  join(root, "node_modules", ".bin", "tsc"),
  [...files, "--outDir", out, "--rootDir", join(root, "src"), "--module", "commonjs", "--moduleResolution", "node", "--target", "es2022", "--esModuleInterop", "--skipLibCheck", "--types", "node", "--resolveJsonModule"],
  { stdio: "inherit" },
  );
} catch {
  console.warn("tsc reported type errors (output above); compiled JavaScript was still emitted, continuing.");
}

process.env.DOMAIN_BUILD = out;
process.chdir(root);
const require = createRequire(import.meta.url);
const tests = readdirSync(join(root, "tests", "domain"))
  .filter((f) => f.endsWith(".cjs") && !f.startsWith("_") && (!only || f.includes(only)))
  .sort();
const sqliteDir = join(root, ".data", `domain-sqlite-${process.pid}`);
rmSync(sqliteDir, { recursive: true, force: true });
mkdirSync(sqliteDir, { recursive: true });

let failed = 0;
for (const t of tests) {
  const fn = require(join(root, "tests", "domain", t));
  const urls = [`file:${join(sqliteDir, t.replace(/\W/g, "_"))}.sqlite`];
  if (process.env.TEST_DATABASE_URL) urls.push(process.env.TEST_DATABASE_URL);
  for (let url of urls) {
    let dropDb = null;
    if (url.startsWith("postgres")) {
      // A private database per test file, so concurrent runs never collide.
      const { default: postgres } = await import("postgres");
      const name = `asx_t_${process.pid}_${t.replace(/\W/g, "_")}`.toLowerCase().slice(0, 60);
      const admin = postgres(url, { onnotice: () => undefined, max: 1 });
      await admin.unsafe(`DROP DATABASE IF EXISTS ${name}`);
      await admin.unsafe(`CREATE DATABASE ${name}`);
      await admin.end();
      const u = new URL(url);
      u.pathname = `/${name}`;
      dropDb = { url, name };
      url = u.toString();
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
    if (dropDb) {
      try {
        await globalThis.__asxDb?.then((d) => d?.close());
      } catch {}
      globalThis.__asxDb = undefined;
      const { default: postgres } = await import("postgres");
      const admin = postgres(dropDb.url, { onnotice: () => undefined, max: 1 });
      await admin.unsafe(`DROP DATABASE IF EXISTS ${dropDb.name} WITH (FORCE)`).catch(() => undefined);
      await admin.end();
    }
  }
}
console.log(failed ? `\n${failed} failure(s)` : `\nall ${tests.length} domain test file(s) passed`);
rmSync(out, { recursive: true, force: true });
rmSync(sqliteDir, { recursive: true, force: true });
process.exit(failed ? 1 : 0);

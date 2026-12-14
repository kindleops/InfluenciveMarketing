#!/usr/bin/env node
/*
 * Measures what each Ascervon UI component costs a visitor's browser.
 *
 *   node scripts/labs-measure.mjs           write src/content/labs/measurements.generated.json
 *   node scripts/labs-measure.mjs --check   fail if a committed measurement no longer matches
 *
 * Method, per component in src/labs/ui/<slug>/item.json:
 *   - entry: a module that re-exports every .ts/.tsx file the item installs,
 *     so the bundle holds everything the CLI adds (component, helpers and the
 *     shared lib/ascervon-* runtime it imports);
 *   - bundle: `npx esbuild --bundle --minify --format=esm`, React, React DOM
 *     and the JSX runtime external (a host app already ships them), CSS
 *     Modules through esbuild's local-css loader, written to a separate file;
 *   - size: gzip level 9 of the minified JS and of the minified CSS, counted
 *     separately, in bytes.
 * The page compares the JS figure with the item's declared budget
 * (meta.budget.jsKbGzipDeclared, in KB of 1024 bytes). Nothing is estimated.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const UI = join(ROOT, "src/labs/ui");
const OUT = join(ROOT, "src/content/labs/measurements.generated.json");
const check = process.argv.includes("--check");

const esbuildVersion = execFileSync("npx", ["--no-install", "esbuild", "--version"], { cwd: ROOT, encoding: "utf8" }).trim();
const gz = (buf) => gzipSync(buf, { level: 9 }).length;

const items = {};
for (const dir of readdirSync(UI, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  const manifest = join(UI, dir, "item.json");
  if (!existsSync(manifest)) continue;
  const m = JSON.parse(readFileSync(manifest, "utf8"));
  const modules = m.files.map((f) => f.path).filter((p) => /\.tsx?$/.test(p));
  const work = mkdtempSync(join(tmpdir(), `labs-measure-${dir}-`));
  try {
    const entry = join(work, "entry.ts");
    writeFileSync(entry, modules.map((p) => `export * from ${JSON.stringify(join(UI, dir, p))};`).join("\n") + "\n");
    execFileSync(
      "npx",
      [
        "--no-install",
        "esbuild",
        entry,
        "--bundle",
        "--minify",
        "--format=esm",
        "--target=es2020",
        "--jsx=automatic",
        "--external:react",
        "--external:react-dom",
        "--external:react/jsx-runtime",
        `--tsconfig=${join(ROOT, "tsconfig.json")}`,
        `--outdir=${work}/out`,
        "--log-level=error",
      ],
      { cwd: ROOT, stdio: ["ignore", "inherit", "inherit"] },
    );
    const js = readFileSync(join(work, "out/entry.js"));
    const cssPath = join(work, "out/entry.css");
    const css = existsSync(cssPath) ? readFileSync(cssPath) : Buffer.alloc(0);
    const declared = m.meta?.budget?.jsKbGzipDeclared ?? null;
    const jsGzip = gz(js);
    items[m.name] = {
      modules: modules.map((p) => `src/labs/ui/${dir}/${p}`),
      js: { minified: js.length, gzip: jsGzip },
      css: { minified: css.length, gzip: css.length ? gz(css) : 0 },
      declaredJsKbGzip: declared,
      withinBudget: declared === null ? null : jsGzip <= declared * 1024,
    };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : null;
const same = previous && JSON.stringify(previous.items) === JSON.stringify(items) && previous.tool === `esbuild ${esbuildVersion}`;
const result = {
  // Keep the date of the last real change, so re-running without changes is a no-op.
  date: same ? previous.date : new Date().toISOString().slice(0, 10),
  tool: `esbuild ${esbuildVersion}`,
  method:
    "Every module the item installs, bundled with esbuild (ESM, minified, target es2020), React, React DOM and the JSX runtime external; CSS Modules written to a separate file. Sizes are gzip level 9 of the minified output, in bytes.",
  items,
};

if (check) {
  if (!same) {
    console.error("stale: src/content/labs/measurements.generated.json\nRun: node scripts/labs-measure.mjs");
    process.exit(1);
  }
  console.log(`${Object.keys(items).length} measurement(s), in sync`);
} else {
  writeFileSync(OUT, `${JSON.stringify(result, null, 2)}\n`);
  for (const [k, v] of Object.entries(items)) {
    const kb = (n) => (n / 1024).toFixed(2);
    console.log(`${k.padEnd(22)} js ${kb(v.js.gzip)} KB gz  css ${kb(v.css.gzip)} KB gz  declared ${v.declaredJsKbGzip ?? "?"} KB  ${v.withinBudget === false ? "OVER" : "ok"}`);
  }
}

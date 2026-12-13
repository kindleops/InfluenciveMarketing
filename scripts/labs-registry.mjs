#!/usr/bin/env node
/*
 * Builds the Ascervon Labs component registry (shadcn-compatible) from
 * src/labs/<division>/<slug>/item.json and the files it lists.
 *
 *   node scripts/labs-registry.mjs           write the registry
 *   node scripts/labs-registry.mjs --check   fail if the committed output is stale
 *
 * Output (identical content in both places):
 *   public/labs/r/<slug>.json, public/labs/r/registry.json   served as static assets
 *   src/content/labs/registry/<slug>.json                     imported by Labs pages
 *
 * Item files inline their source; the index lists items without content (the
 * public shadcn directory requires a flat index with no inlined content).
 * Shipped source may not import site code: anything matching FORBIDDEN fails.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src/labs");
const OUT_PUBLIC = join(ROOT, "public/labs/r");
const OUT_CONTENT = join(ROOT, "src/content/labs/registry");
const HOMEPAGE = "https://ascervon.com/labs";
const FORBIDDEN = [/from\s+["']@\//, /from\s+["'](\.\.\/){2,}/, /stage3/];
const check = process.argv.includes("--check");

const items = [];
for (const division of readdirSync(SRC, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  for (const dir of readdirSync(join(SRC, division.name), { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const base = join(SRC, division.name, dir.name);
    const manifestPath = join(base, "item.json");
    if (!existsSync(manifestPath)) continue;
    const m = JSON.parse(readFileSync(manifestPath, "utf8"));
    if (m.name !== dir.name) throw new Error(`${manifestPath}: name "${m.name}" must match its folder`);
    let gz = 0;
    const files = m.files.map((f) => {
      const content = readFileSync(join(base, f.path), "utf8");
      for (const rx of FORBIDDEN) if (rx.test(content)) throw new Error(`${f.path}: shipped source may not import site code (${rx})`);
      if (!/MIT licence/.test(content)) throw new Error(`${f.path}: missing the licence header`);
      gz += gzipSync(content).length;
      return { path: `registry/ascervon/${m.name}/${f.path}`, type: f.type, content };
    });
    const item = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: m.name,
      type: m.type,
      title: m.title,
      description: m.description,
      author: "Ascervon Labs",
      dependencies: m.dependencies,
      files,
      ...(m.cssVars ? { cssVars: m.cssVars } : {}),
      categories: [m.category],
      docs: `${HOMEPAGE}/ui/${m.name}`,
      meta: {
        ...m.meta,
        code: m.code,
        version: m.version,
        license: m.license,
        division: division.name,
        sourceGzipBytes: gz,
        sourceSha256: createHash("sha256").update(files.map((f) => f.content).join("\0")).digest("hex"),
      },
    };
    items.push(item);
  }
}
items.sort((a, b) => a.name.localeCompare(b.name));

const index = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "ascervon",
  homepage: HOMEPAGE,
  items: items.map(({ files, ...rest }) => ({ ...rest, files: files.map(({ path, type }) => ({ path, type })) })),
};

const outputs = new Map();
for (const item of items) {
  const body = `${JSON.stringify(item, null, 2)}\n`;
  outputs.set(join(OUT_PUBLIC, `${item.name}.json`), body);
  outputs.set(join(OUT_CONTENT, `${item.name}.json`), body);
}
outputs.set(join(OUT_PUBLIC, "registry.json"), `${JSON.stringify(index, null, 2)}\n`);

let stale = 0;
for (const [path, body] of outputs) {
  const current = existsSync(path) ? readFileSync(path, "utf8") : null;
  if (current === body) continue;
  if (check) {
    console.error(`stale: ${path.replace(ROOT, "")}`);
    stale++;
  } else {
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, body);
    console.log(`wrote ${path.replace(ROOT, "")}`);
  }
}
if (check && stale) {
  console.error("Run: node scripts/labs-registry.mjs");
  process.exit(1);
}
console.log(`${items.length} item(s)${check ? ", registry in sync" : ""}`);

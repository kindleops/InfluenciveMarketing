#!/usr/bin/env node
/*
 * Builds the Ascervon Labs registry (shadcn-compatible) and catalogue.
 *
 *   node scripts/labs-registry.mjs           write outputs
 *   node scripts/labs-registry.mjs --check   fail if committed outputs are stale
 *
 * Sources: src/labs/<area>/<slug>/item.json, areas: ui, tools, playgrounds,
 * kits, sites. Every manifest becomes a catalogue entry. `ui` manifests also
 * become registry items:
 *   - component files install to components/ascervon/<slug>/<file>
 *   - imports of "@/labs/lib/<file>" are rewritten to the registry form
 *     "@/registry/ascervon/lib/<file>", which the shadcn CLI rewrites to the
 *     installing project's lib alias; those lib files are bundled into the
 *     item (transitively) as registry:lib files
 *   - shipped files may import nothing else from this repository
 *
 * Outputs:
 *   labs-static/r/<slug>.json, labs-static/r/registry.json   static registry (served locally at /preview/labs/files/r/)
 *   src/content/labs/registry/<slug>.json                     for Labs pages
 *   src/content/labs/catalog.generated.json                   every resource
 */
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "src/labs");
const LIB = join(SRC, "lib");
const OUT_PUBLIC = join(ROOT, "labs-static/r");
const OUT_CONTENT = join(ROOT, "src/content/labs/registry");
const CATALOG = join(ROOT, "src/content/labs/catalog.generated.json");
const HOMEPAGE = "https://ascervon.com/labs";
const AREAS = { ui: "component", tools: "tool", playgrounds: "playground", kits: "kit", sites: "site" };
const check = process.argv.includes("--check");

const LIB_IMPORT = /(from\s+|import\s*\(\s*)["']@\/labs\/lib\/([\w.-]+)["']/g;
const FORBIDDEN = [
  [/from\s+["']@\/(?!labs\/lib\/)/, "imports site code"],
  [/import\s*\(\s*["']@\/(?!labs\/lib\/)/, "imports site code"],
  [/from\s+["']\.\.\//, "imports outside its folder"],
  [/stage3/i, "references Stage 3 code"],
];

const IMPORT = /(?:import|export)\s[^"';]*?from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|import\s+["']([^"']+)["']/g;
const BUILTIN = new Set(["react", "react-dom", "react/jsx-runtime"]);

/** Every import must be React, a declared dependency, a shipped sibling or the shared runtime. */
function checkImports(file, content, siblings, deps) {
  for (const m of content.matchAll(IMPORT)) {
    const spec = m[1] ?? m[2] ?? m[3];
    if (spec.startsWith("@/labs/lib/")) continue;
    if (spec.startsWith("./")) {
      const name = spec.slice(2);
      if (![name, `${name}.ts`, `${name}.tsx`].some((n) => siblings.has(n))) throw new Error(`${file}: imports ${spec}, which its item.json does not ship`);
      continue;
    }
    const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
    if (BUILTIN.has(spec) || BUILTIN.has(pkg) || deps.has(pkg)) continue;
    throw new Error(`${file}: imports "${spec}", which is not React or a declared dependency`);
  }
}

function shippedSource(file, content) {
  for (const [rx, why] of FORBIDDEN) if (rx.test(content)) throw new Error(`${file}: shipped source ${why} (${rx})`);
  if (!/MIT licence/.test(content)) throw new Error(`${file}: missing the "MIT licence" header`);
  const libs = [...content.matchAll(LIB_IMPORT)].map((m) => m[2]);
  return { content: content.replace(LIB_IMPORT, (_m, pre, name) => `${pre}"@/registry/ascervon/lib/${name}"`), libs };
}

function libFile(name) {
  const file = ["", ".ts", ".tsx"].map((ext) => join(LIB, name + ext)).find(existsSync);
  if (!file) throw new Error(`unknown lib import @/labs/lib/${name}`);
  return file;
}

const items = [];
const catalog = [];
for (const [area, kind] of Object.entries(AREAS)) {
  const areaDir = join(SRC, area);
  if (!existsSync(areaDir)) continue;
  for (const dir of readdirSync(areaDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const base = join(areaDir, dir.name);
    const manifestPath = join(base, "item.json");
    if (!existsSync(manifestPath)) continue;
    const m = JSON.parse(readFileSync(manifestPath, "utf8"));
    if (m.name !== dir.name) throw new Error(`${manifestPath}: name "${m.name}" must match its folder`);
    for (const k of ["title", "description", "collection", "version", "license"]) if (!m[k]) throw new Error(`${manifestPath}: missing "${k}"`);

    let registry = null;
    if (kind === "component") {
      let gz = 0;
      const files = [];
      const libQueue = [];
      const siblings = new Set(m.files.map((f) => f.path));
      const deps = new Set((m.dependencies ?? []).map((d) => (d.startsWith("@") ? d.split("@").slice(0, 2).join("@") : d.split("@")[0])));
      for (const f of m.files) {
        const raw = readFileSync(join(base, f.path), "utf8");
        if (/\.tsx?$/.test(f.path)) checkImports(`${dir.name}/${f.path}`, raw, siblings, deps);
        const { content, libs } = shippedSource(`${dir.name}/${f.path}`, raw);
        gz += gzipSync(content).length;
        libQueue.push(...libs);
        files.push({ path: `registry/ascervon/ui/${m.name}/${f.path}`, type: "registry:component", target: `components/ascervon/${m.name}/${f.path}`, content });
      }
      const seen = new Set();
      while (libQueue.length) {
        const name = libQueue.shift();
        if (seen.has(name)) continue;
        seen.add(name);
        const file = libFile(name);
        const { content, libs } = shippedSource(`lib/${name}`, readFileSync(file, "utf8"));
        gz += gzipSync(content).length;
        libQueue.push(...libs);
        files.push({ path: `registry/ascervon/lib/${file.split("/").pop()}`, type: "registry:lib", content });
      }
      const item = {
        $schema: "https://ui.shadcn.com/schema/registry-item.json",
        name: m.name,
        type: "registry:component",
        title: m.title,
        description: m.description,
        author: "Ascervon Labs",
        dependencies: m.dependencies ?? [],
        files,
        categories: [m.category],
        docs: `${HOMEPAGE}/ui/${m.name}`,
        meta: {
          ...m.meta,
          code: m.code,
          version: m.version,
          license: m.license,
          collection: m.collection,
          family: m.family,
          sourceGzipBytes: gz,
          sourceSha256: createHash("sha256").update(files.map((f) => f.path + "\0" + f.content).join("\0")).digest("hex"),
        },
      };
      items.push(item);
      registry = { sourceGzipBytes: gz, files: files.map((f) => f.target ?? `lib/${f.path.split("/").pop()}`) };
    }

    catalog.push({
      kind,
      slug: m.name,
      code: m.code ?? null,
      title: m.title,
      description: m.description,
      category: m.category ?? null,
      family: m.family ?? null,
      collection: m.collection,
      version: m.version,
      license: m.license,
      status: m.status ?? "in development",
      tags: m.tags ?? [],
      fictional: Boolean(m.fictional),
      href: m.href ?? `/preview/labs/${area}/${m.name}`,
      released: m.released ?? null,
      ...(registry ? { registry } : {}),
    });
  }
}
items.sort((a, b) => a.name.localeCompare(b.name));
catalog.sort((a, b) => a.kind.localeCompare(b.kind) || (a.code ?? "").localeCompare(b.code ?? "") || a.slug.localeCompare(b.slug));

const index = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "ascervon",
  homepage: HOMEPAGE,
  items: items.map(({ files, ...rest }) => ({ ...rest, files: files.map((f) => ({ path: f.path, type: f.type, ...(f.target ? { target: f.target } : {}) })) })),
};

const outputs = new Map();
for (const item of items) {
  const body = `${JSON.stringify(item, null, 2)}\n`;
  outputs.set(join(OUT_PUBLIC, `${item.name}.json`), body);
  outputs.set(join(OUT_CONTENT, `${item.name}.json`), body);
}
outputs.set(join(OUT_PUBLIC, "registry.json"), `${JSON.stringify(index, null, 2)}\n`);
outputs.set(CATALOG, `${JSON.stringify(catalog, null, 2)}\n`);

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
console.log(`${items.length} registry item(s), ${catalog.length} catalogue entr${catalog.length === 1 ? "y" : "ies"}${check ? ", in sync" : ""}`);

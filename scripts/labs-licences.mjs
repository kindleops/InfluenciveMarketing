#!/usr/bin/env node
/*
 * MIT licence · Copyright (c) 2026 Ascervon
 *
 * Checks the Labs licence manifest (docs/labs/licences.manifest.json) against
 * what Labs ships and offers for download. Prepared for counsel; it checks
 * that every file has a recorded licence and that downloads carry their
 * notice files. It does not decide whether any licence is right.
 *
 *   node scripts/labs-licences.mjs --check     fail (exit 1) on any gap
 *   node scripts/labs-licences.mjs --summary   counts by asset class, licence and status (Markdown)
 *   node scripts/labs-licences.mjs --list      every file and archive member with its entry (TSV)
 *
 * What --check enforces:
 *   - every file under the manifest's scope folders matches a rule, and every
 *     rule matches at least one file (so a rename cannot leave stale entries);
 *     symlinks and other non-regular files fail;
 *   - code files carry the header their rule expects (MIT or brand-asset),
 *     read from the file's first comment block only;
 *   - text files contain the notices their rule lists in mustContain;
 *   - every registry item (labs-static/r) and every item.json has a licence
 *     field, and every file a registry item embeds maps back to a source file
 *     whose entry ships it in the registry, and the other way round;
 *   - every member of each ZIP has an entry (duplicate names fail); a member
 *     copied from a repository file must equal it byte for byte (unless its
 *     entry lists it as transformed) and carry the same header; each ZIP holds its required
 *     licence files (LICENSE, OFL.txt beside fonts, a LICENSE carve-out that
 *     names every brand-asset file); ZIPs are read with a small pure-Node
 *     reader, and the Halvarre kit ZIP, which is built in the browser, is
 *     built here by the same function with its default settings;
 *   - the Composer export states its licence for every preset.
 *
 * Needs Node 22.18 or later (TypeScript type stripping) for the two
 * browser-built downloads. No dependencies.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { register } from "node:module";
import { join, posix } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { inflateRawSync } from "node:zlib";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const MANIFEST = "docs/labs/licences.manifest.json";
const mode = process.argv.includes("--summary") ? "summary" : process.argv.includes("--list") ? "list" : "check";

const errors = [];
const warnings = [];
const fail = (msg) => errors.push(msg);

const manifest = JSON.parse(readFileSync(join(ROOT, MANIFEST), "utf8"));
const { licences, bundles, classes, statuses } = manifest;

/* ---------- globs ---------- */

/** Glob to RegExp: ** spans folders, * and ? stay within one, {a,b} alternates. */
function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      i++;
      if (glob[i + 1] === "/") {
        i++;
        re += "(?:.*/)?";
      } else re += ".*";
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else if (c === "{") {
      const end = glob.indexOf("}", i);
      re += `(?:${glob.slice(i + 1, end).split(",").map((s) => s.replace(/[.+^$()|[\]\\]/g, "\\$&")).join("|")})`;
      i = end;
    } else re += c.replace(/[.+^$()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}
const compile = (rules) => rules.map((r) => ({ ...r, res: r.paths.map(globToRegExp), hits: 0 }));
/** Later rules override earlier ones, as in .gitignore. */
function resolveRule(rules, path) {
  let found = null;
  for (const r of rules) if (r.res.some((re) => re.test(path))) found = r;
  return found;
}

/* ---------- manifest shape ---------- */

function validateEntry(where, e, { member = false } = {}) {
  if (!Array.isArray(e.paths) || !e.paths.length) fail(`${where}: "paths" must be a non-empty array`);
  if (member && e.map) return;
  if (!classes.includes(e.class)) fail(`${where}: unknown class "${e.class}"`);
  if (!licences[e.licence]) fail(`${where}: unknown licence "${e.licence}"`);
  if (!statuses[e.status]) fail(`${where}: unknown status "${e.status}"`);
  if (!Array.isArray(e.notices)) fail(`${where}: "notices" must be an array`);
  for (const b of [...(e.bundles ?? []), ...(e.generates ?? [])]) if (!bundles[b]) fail(`${where}: unknown bundle "${b}"`);
  if (!member && !e.bundles?.length) fail(`${where}: "bundles" must name where the file goes ("repository" if nowhere)`);
  if (e.header && !["MIT", "asset", "none", "from-header"].includes(e.header)) fail(`${where}: unknown header "${e.header}"`);
}
const ids = new Set();
for (const r of manifest.rules) {
  if (ids.has(r.id)) fail(`rule id "${r.id}" is used twice`);
  ids.add(r.id);
  validateEntry(`rule ${r.id}`, r);
}
for (const [zid, z] of Object.entries(manifest.zips)) {
  if (!bundles[zid]) fail(`zips.${zid}: not a bundle id`);
  for (const m of z.members) validateEntry(`zips.${zid}.${m.id}`, m, { member: true });
}
for (const [gid, g] of Object.entries(manifest.generated)) {
  if (!bundles[gid]) fail(`generated.${gid}: not a bundle id`);
  validateEntry(`generated.${gid}`, { ...g, paths: ["-"] }, { member: true });
}

/* ---------- files in scope ---------- */

function walk(dir) {
  const out = [];
  for (const d of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const p = posix.join(dir, d.name);
    if (d.isDirectory()) out.push(...walk(p));
    else if (d.isFile()) out.push(p);
    else fail(`${p}: not a regular file or folder (a symlink?); the manifest records regular files only`);
  }
  return out;
}
const TEXT = /\.(tsx?|mjs|css|json|md|txt|svg|html)$/;
const ASSET_HEADER = "Fictional demonstration brand assets";
const MIT_HEADER = /MIT licence · Copyright \(c\) \d{4} Ascervon/;
/** The licence named by the file's first comment block (after an optional "use client"), not by any later text. */
const headerOf = (text) => {
  const m = text.match(/^\uFEFF?\s*(?:["']use client["'];?\s*)?(\/\*[\s\S]*?\*\/)/);
  const head = m ? m[1] : "";
  return head.includes(ASSET_HEADER) ? "asset" : MIT_HEADER.test(head) ? "MIT" : "none";
};
const licenceFromHeader = (h) => (h === "MIT" ? "MIT" : h === "asset" ? "KIT-PROPOSED" : "PROPRIETARY-NOT-DISTRIBUTED");
const lower = (s) => s.toLowerCase();
function checkContains(where, text, needles = []) {
  for (const n of needles) if (!lower(text).includes(lower(n))) fail(`${where}: missing the notice text "${n}"`);
}

const rules = compile(manifest.rules);
const files = [];
for (const dir of manifest.scope) {
  if (!existsSync(join(ROOT, dir))) {
    fail(`scope folder ${dir} does not exist`);
    continue;
  }
  for (const path of walk(dir)) {
    const rule = resolveRule(rules, path);
    if (!rule) {
      fail(`${path}: no manifest entry (add a rule to ${MANIFEST})`);
      continue;
    }
    rule.hits++;
    const entry = { path, rule, licence: rule.licence };
    if (TEXT.test(path)) {
      const text = readFileSync(join(ROOT, path), "utf8");
      const h = headerOf(text);
      if (rule.header === "from-header") entry.licence = licenceFromHeader(h);
      else if (rule.header && rule.header !== h) fail(`${path}: rule ${rule.id} expects the ${rule.header === "none" ? "absence of a licence header" : `${rule.header} header`}, the file has ${h === "none" ? "none" : `the ${h} header`}`);
      checkContains(path, text, rule.mustContain);
    } else if (rule.mustContain?.length) fail(`${path}: rule ${rule.id} lists mustContain for a binary file`);
    files.push(entry);
  }
}
for (const r of rules) if (!r.hits) fail(`rule ${r.id} matches no file (renamed or removed? update ${MANIFEST})`);
const byPath = new Map(files.map((f) => [f.path, f]));

/* ---------- registry ---------- */

const inRegistry = new Set();
const rDir = "labs-static/r";
for (const name of readdirSync(join(ROOT, rDir)).filter((n) => n.endsWith(".json"))) {
  const doc = JSON.parse(readFileSync(join(ROOT, rDir, name), "utf8"));
  if (name === "registry.json") {
    for (const it of doc.items ?? []) if (!it.meta?.license) fail(`${rDir}/registry.json: item ${it.name} has no meta.license`);
    continue;
  }
  if (!doc.meta?.license) fail(`${rDir}/${name}: no meta.license`);
  for (const f of doc.files ?? []) {
    const m = f.path.match(/^registry\/ascervon\/(?:ui\/([^/]+)\/(.+)|lib\/(.+))$/);
    const src = m ? (m[1] ? `src/labs/ui/${m[1]}/${m[2]}` : `src/labs/lib/${m[3]}`) : null;
    const entry = src && byPath.get(src);
    if (!entry) fail(`${rDir}/${name}: embeds ${f.path}, which maps to no source file with an entry`);
    else {
      inRegistry.add(src);
      if (!entry.rule.bundles.includes("registry")) fail(`${src}: shipped in ${name} but its entry (${entry.rule.id}) does not list the "registry" bundle`);
      if (entry.licence !== "MIT") fail(`${src}: shipped in the registry under ${entry.licence}, not MIT`);
    }
    if (!/MIT licence/.test(f.content ?? "")) fail(`${rDir}/${name}: ${f.path} has no "MIT licence" header`);
  }
}
for (const f of files) if (f.path.startsWith("src/") && f.rule.bundles.includes("registry") && !inRegistry.has(f.path)) fail(`${f.path}: its entry (${f.rule.id}) lists the registry, but no registry item ships it`);
for (const f of files.filter((x) => x.path.endsWith("/item.json"))) {
  const m = JSON.parse(readFileSync(join(ROOT, f.path), "utf8"));
  if (typeof m.license !== "string" || !m.license.trim()) fail(`${f.path}: no "license" field`);
}
const catalog = join(ROOT, "src/content/labs/catalog.generated.json");
if (existsSync(catalog)) for (const c of JSON.parse(readFileSync(catalog, "utf8"))) if (!c.license) fail(`catalog: ${c.kind} ${c.slug} has no licence`);

/* ---------- ZIP reading (pure Node) ---------- */

/** Lists a ZIP's file entries from its central directory and reads them on demand. */
function readZip(buf, label) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error(`${label}: not a ZIP (no end of central directory record)`);
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  if (count === 0xffff || p === 0xffffffff) throw new Error(`${label}: ZIP64 archives are not supported by this reader`);
  const entries = new Map();
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error(`${label}: damaged central directory`);
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;
    if (entries.has(name)) throw new Error(`${label}: ${name} appears twice in the archive`);
    entries.set(name, () => {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const raw = buf.subarray(start, start + size);
      if (method === 0) return raw;
      if (method === 8) return inflateRawSync(raw);
      throw new Error(`${label}: ${name} uses compression method ${method}`);
    });
  }
  return entries;
}

/* ---------- browser-built downloads, run in Node ---------- */

let tsReady = false;
async function importTs(path) {
  if (!process.features?.typescript) throw new Error("Node 22.18 or later is needed (TypeScript type stripping) to build the browser-made downloads");
  if (!tsReady) {
    // Resolves the "@/..." alias and extensionless relative imports the way the bundler does.
    const hook = `
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = ${JSON.stringify(pathToFileURL(ROOT).href)};
export async function resolve(spec, ctx, next) {
  let s = spec;
  if (s.startsWith("@/")) s = new URL("src/" + s.slice(2), ROOT).href;
  else if ((s.startsWith("./") || s.startsWith("../")) && ctx.parentURL) s = new URL(s, ctx.parentURL).href;
  if (s.startsWith("file:") && !/\\.(m?[jt]sx?|json)$/.test(s)) for (const ext of [".ts", ".tsx"]) if (existsSync(fileURLToPath(s + ext))) { s += ext; break; }
  return next(s, ctx);
}
export async function load(url, ctx, next) {
  return next(url, url.endsWith(".ts") ? { ...ctx, format: "module-typescript" } : ctx);
}`;
    register(`data:text/javascript,${encodeURIComponent(hook)}`);
    tsReady = true;
  }
  return import(pathToFileURL(join(ROOT, path)).href);
}

/* ---------- ZIPs ---------- */

const zipReports = [];
for (const [zid, z] of Object.entries(manifest.zips)) {
  const label = z.file ?? `${zid} (built by ${z.generate.module})`;
  let entries;
  try {
    if (z.file) entries = readZip(readFileSync(join(ROOT, z.file)), label);
    else {
      const mod = await importTs(z.generate.module);
      const arg = (await importTs(z.generate.argument.module))[z.generate.argument.export];
      entries = readZip(Buffer.from(mod[z.generate.export](arg)), label);
    }
  } catch (e) {
    fail(`${label}: could not be read: ${e.message}`);
    continue;
  }
  const members = compile(z.members);
  const resolved = [];
  const mapped = new Set();
  const text = (name) => entries.get(name)().toString("utf8");
  for (const full of entries.keys()) {
    if (!full.startsWith(z.root)) {
      fail(`${label}: ${full} is outside the expected root folder "${z.root}"`);
      continue;
    }
    const name = full.slice(z.root.length);
    const m = resolveRule(members, name);
    if (!m) {
      fail(`${label}: member ${name} has no manifest entry (zips.${zid})`);
      continue;
    }
    m.hits++;
    if (m.map) {
      if (!name.startsWith(m.map.from)) {
        fail(`${label}: ${name} does not start with ${m.map.from} (zips.${zid}.${m.id})`);
        continue;
      }
      const src = m.map.to + name.slice(m.map.from.length);
      const entry = byPath.get(src);
      if (!entry) {
        fail(`${label}: ${name} maps to ${src}, which has no entry or does not exist`);
        continue;
      }
      mapped.add(src);
      if (!entry.rule.bundles.includes(zid)) fail(`${src}: shipped in ${label} as ${name}, but its entry (${entry.rule.id}) does not list "${zid}"`);
      const transformed = (m.transformed ?? []).includes(name);
      if (!transformed && !entries.get(full)().equals(readFileSync(join(ROOT, src)))) fail(`${label}: ${name} differs from ${src}; regenerate the ZIP, or list the member under "transformed" if the packaging script changes it`);
      // The copy in the archive must carry the header its source's entry expects (checked for transformed members too).
      if (TEXT.test(name) && entry.rule.header && entry.rule.header !== "from-header") {
        const h = headerOf(text(full));
        if (h !== entry.rule.header) fail(`${label}: ${name} has ${h === "none" ? "no licence header" : `the ${h} header`}, but its source's entry (${entry.rule.id}) expects ${entry.rule.header}`);
      }
      resolved.push({ name, class: entry.rule.class, licence: entry.licence, status: entry.rule.status, from: src });
    } else {
      if (TEXT.test(name) || name === "LICENSE" || name.startsWith(".")) checkContains(`${label}: ${name}`, text(full), m.mustContain);
      else if (m.mustContain?.length) fail(`${label}: zips.${zid}.${m.id} lists mustContain for ${name}, which is not a text file`);
      resolved.push({ name, class: m.class, licence: m.licence, status: m.status, from: `zips.${zid}.${m.id}` });
    }
  }
  for (const m of members) if (!m.hits) fail(`${label}: entry zips.${zid}.${m.id} matches no member`);
  for (const f of files) if (f.rule.bundles.includes(zid) && !mapped.has(f.path)) fail(`${f.path}: its entry (${f.rule.id}) lists "${zid}", but ${label} does not contain it`);

  const names = new Set(resolved.map((r) => r.name));
  for (const req of z.requires) {
    if (req.kind === "file") {
      if (!names.has(req.path)) fail(`${label}: required notice file ${req.path} is missing`);
      else checkContains(`${label}: ${req.path}`, text(z.root + req.path), req.mustContain);
    } else if (req.kind === "ofl-beside-fonts") {
      for (const n of names) {
        if (!/\.(woff2?|ttf|otf)$/.test(n)) continue;
        const dir = n.includes("/") ? n.slice(0, n.lastIndexOf("/") + 1) : "";
        if (!names.has(`${dir}OFL.txt`)) fail(`${label}: ${n} has no OFL.txt beside it`);
      }
    } else if (req.kind === "assets-named-in") {
      const lic = names.has(req.path) ? text(z.root + req.path) : "";
      for (const r of resolved) if (r.licence === "KIT-PROPOSED" && !lic.includes(r.name)) fail(`${label}: ${r.name} is a brand asset (proposed terms) but ${req.path} does not name it, so the MIT text appears to cover it`);
    } else fail(`${label}: unknown requirement kind "${req.kind}"`);
  }
  zipReports.push({ id: zid, label, members: resolved });
}

/* ---------- generated single files ---------- */

const generatedReports = [];
for (const [gid, g] of Object.entries(manifest.generated)) {
  if (!g.check) {
    generatedReports.push({ id: gid, checked: 0 });
    continue;
  }
  let checked = 0;
  try {
    const mod = await importTs(g.check.module);
    const inputs = (await importTs(g.check.inputs.module))[g.check.inputs.export];
    for (const input of inputs) {
      for (const v of g.check.variants) {
        const out = mod[g.check.export](input[g.check.inputs.field], v.options);
        checkContains(`${gid} (${input.id ?? "input"}, ${JSON.stringify(v.options)})`, out, v.mustContain);
        checked++;
      }
    }
  } catch (e) {
    fail(`generated.${gid}: could not be built: ${e.message}`);
  }
  generatedReports.push({ id: gid, checked });
}

/* ---------- output ---------- */

const count = (rows, key) => rows.reduce((m, r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1), new Map());
const sorted = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));

if (mode === "list") {
  console.log(["path", "class", "licence", "status", "entry", "bundles"].join("\t"));
  for (const f of files) console.log([f.path, f.rule.class, f.licence, f.rule.status, f.rule.id, f.rule.bundles.join(",")].join("\t"));
  for (const z of zipReports) for (const m of z.members) console.log([`${z.id}:${m.name}`, m.class, m.licence, m.status, m.from, z.id].join("\t"));
} else if (mode === "summary") {
  const out = [];
  const table = (title, head, rows) => {
    out.push(`**${title}**`, "", `| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`), "");
  };
  const licenceNames = [...new Set(files.map((f) => f.licence))].sort();
  const byClass = new Map();
  for (const f of files) {
    const row = byClass.get(f.rule.class) ?? new Map();
    row.set(f.licence, (row.get(f.licence) ?? 0) + 1);
    byClass.set(f.rule.class, row);
  }
  table(
    `Files in scope: ${files.length}, by asset class and licence`,
    ["Asset class", "Total", ...licenceNames],
    [...byClass.entries()].sort((a, b) => classes.indexOf(a[0]) - classes.indexOf(b[0])).map(([c, row]) => [c, [...row.values()].reduce((a, b) => a + b, 0), ...licenceNames.map((l) => row.get(l) ?? 0)]),
  );
  table("Files in scope, by status", ["Status", "Files"], sorted(count(files, (f) => f.rule.status)));
  table("Files in scope, by folder", ["Folder", "Files"], manifest.scope.map((d) => [d, files.filter((f) => f.path.startsWith(`${d}/`)).length]));
  table(
    "Files by where they go (a file can go to several places)",
    ["Bundle", "Files"],
    Object.keys(bundles)
      .map((b) => [b, files.filter((f) => f.rule.bundles.includes(b)).length])
      .filter(([, n]) => n),
  );
  for (const z of zipReports) {
    table(`${z.label}: ${z.members.length} files, by asset class and licence`, ["Asset class", "Licence", "Files"], sorted(count(z.members, (m) => `${m.class}\u0000${m.licence}`)).map(([k, n]) => [...k.split("\u0000"), n]));
  }
  table(
    "Downloads built in the browser and not stored as files",
    ["Download", "Class", "Proposed licence", "Status", "Checked outputs"],
    Object.entries(manifest.generated).map(([id, g]) => [id, g.class, g.licence, g.status, generatedReports.find((r) => r.id === id)?.checked || "documented only"]),
  );
  table(
    "Entries with status open (counsel questions)",
    ["Entry", "Files", "Note"],
    [
      ...rules.filter((r) => r.status === "open").map((r) => [r.id, r.hits, r.note ?? ""]),
      ...Object.entries(manifest.generated)
        .filter(([, g]) => g.status === "open")
        .map(([id, g]) => [`generated.${id}`, "n/a", g.note ?? ""]),
    ],
  );
  console.log(out.join("\n"));
}

for (const w of warnings) console.error(`warning: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  console.error(`${errors.length} licence manifest error(s). See ${MANIFEST} and docs/labs/32-LICENCE-INVENTORY.md.`);
  process.exit(1);
}
if (mode === "check") {
  const members = zipReports.reduce((n, z) => n + z.members.length, 0);
  const outputs = generatedReports.reduce((n, g) => n + g.checked, 0);
  console.log(`${files.length} file(s) and ${members} archive member(s) in ${zipReports.length} archive(s) have licence entries; ${outputs} generated export(s) state their licence${warnings.length ? `; ${warnings.length} warning(s)` : ""}`);
}

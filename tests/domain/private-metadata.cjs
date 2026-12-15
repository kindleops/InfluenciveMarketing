/* Page metadata on private surfaces runs apart from the layout's access check, so every
 * generateMetadata under the workspace, the portal and the account area must make its own
 * check (requireStaff / requirePortal / requireClient) before it reads any data. */
const assert = require("assert/strict");
const { readdirSync, readFileSync } = require("fs");
const { join, relative, resolve } = require("path");

const root = resolve(__dirname, "..", "..");
const AREAS = ["src/app/workspace", "src/app/portal", "src/app/account"];
const CHECK = /await\s+require(Staff|Portal|Client)\s*\(/;
const DATA = /\b(requireDb|getDb)\s*\(|\bdb\.|\bsource\.|\bfetch\s*\(/;

function files(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...files(p));
    else if (/\.(tsx?|jsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}

/** The text of generateMetadata's body, by brace matching from its opening brace. */
function body(src) {
  const m = /export\s+(?:async\s+)?function\s+generateMetadata\s*\([^]*?\)\s*(?::\s*[^{]+)?\{/.exec(src);
  if (!m) return null;
  let depth = 1;
  let i = m.index + m[0].length;
  const start = i;
  for (; i < src.length && depth; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") depth--;
  }
  return src.slice(start, i - 1);
}

module.exports = async function privateMetadata() {
  let checked = 0;
  for (const area of AREAS) {
    for (const f of files(join(root, area))) {
      const src = readFileSync(f, "utf8");
      if (!/generateMetadata/.test(src)) continue;
      const rel = relative(root, f);
      if (/export\s+const\s+generateMetadata/.test(src)) assert.fail(`${rel}: declare generateMetadata as a function so this test can check it`);
      const b = body(src);
      assert.ok(b !== null, `${rel}: generateMetadata found but not parsed`);
      const check = b.search(CHECK);
      const data = b.search(DATA);
      assert.ok(check !== -1, `${rel}: generateMetadata makes no access check`);
      if (data !== -1) assert.ok(check < data, `${rel}: generateMetadata reads data before its access check`);
      checked++;
    }
  }
  assert.ok(checked >= 6, `expected at least the six known private generateMetadata functions, found ${checked}`);
};

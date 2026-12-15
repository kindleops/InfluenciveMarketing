/* The customer account area (/account): page metadata runs apart from the
 * page body, so every page that needs a signed-in customer must declare
 * generateMetadata and call its guard there first, before reading any data.
 * Public account pages (sign-in, sign-up, links from emails, recovery) keep
 * static metadata that reads nothing. Same rule and parser as Phase II's
 * private-metadata test (c549b66), with the customer guard added. */
const assert = require("assert/strict");
const { readdirSync, readFileSync } = require("fs");
const { join, relative, resolve } = require("path");

const root = resolve(__dirname, "..", "..");
const CHECK = /await\s+require(Staff|Portal|Client|Customer)\s*\(/;
const DATA = /\b(requireDb|getDb|currentActor|customerProfile)\s*\(|\bdb\.|\bsource\.|\bfetch\s*\(/;

function files(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...files(p));
    else if (/\.(tsx?|jsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}

/** The text of a function's body, by brace matching from its opening brace. */
function body(src, name) {
  const m = new RegExp(`export\\s+(?:default\\s+)?(?:async\\s+)?function\\s+${name}\\s*\\([^]*?\\)\\s*(?::\\s*[^{]+)?\\{`).exec(src);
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

module.exports = async function accountMetadata() {
  let guarded = 0;
  for (const f of files(join(root, "src/app/account"))) {
    const src = readFileSync(f, "utf8");
    const rel = relative(root, f);
    if (/export\s+const\s+generateMetadata/.test(src)) assert.fail(`${rel}: declare generateMetadata as a function so this test can check it`);
    if (/generateMetadata/.test(src)) {
      const b = body(src, "generateMetadata");
      assert.ok(b !== null, `${rel}: generateMetadata found but not parsed`);
      const check = b.search(CHECK);
      const data = b.search(DATA);
      assert.ok(check !== -1, `${rel}: generateMetadata makes no access check`);
      if (data !== -1) assert.ok(check < data, `${rel}: generateMetadata reads data before its access check`);
    }
    if (!/\/page\.tsx$/.test(f)) continue;
    const page = src.match(/export\s+default\s+(?:async\s+)?function\s+(\w+)/);
    assert.ok(page, `${rel}: default export is a named function`);
    const pb = body(src, page[1]) ?? "";
    const guard = pb.match(CHECK);
    if (guard) {
      assert.ok(/generateMetadata/.test(src), `${rel}: a guarded page declares generateMetadata (static metadata would skip the guard)`);
      assert.ok(!/export\s+const\s+metadata\b/.test(src), `${rel}: a guarded page has no static metadata`);
      assert.match(body(src, "generateMetadata"), new RegExp(`await\\s+require${guard[1]}\\s*\\(`), `${rel}: metadata uses the page's own guard`);
      assert.ok(pb.search(CHECK) < Math.max(0, pb.search(DATA)) || pb.search(DATA) === -1, `${rel}: the page body checks access before reading data`);
      guarded++;
    } else {
      // Public account pages: static metadata only, nothing personal in the title.
      assert.ok(!/generateMetadata/.test(src), `${rel}: a public account page keeps static metadata`);
    }
  }
  assert.ok(guarded >= 3, `expected the customer overview, profile and saved pages at least, found ${guarded}`);
};

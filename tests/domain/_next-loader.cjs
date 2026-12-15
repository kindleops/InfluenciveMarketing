/* Loads TypeScript sources that the domain build leaves out (src/server/next,
 * src/portal) with Next's request APIs replaced by small fakes, so tests can
 * run the real guards. Not a test file (leading underscore). */
const Module = require("module");
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..", "..");
const src = path.join(root, "src");

class Redirect extends Error {
  constructor(to) {
    super(`redirect ${to}`);
    this.to = to;
  }
}
class NotFound extends Error {}

const request = { cookies: new Map(), headers: new Map() };
const jar = {
  get: (n) => (request.cookies.has(n) ? { name: n, value: request.cookies.get(n) } : undefined),
  set: (n, v) => void request.cookies.set(n, typeof v === "object" ? v.value : v),
  delete: (n) => void request.cookies.delete(n),
};
const mocks = {
  "server-only": {},
  react: { cache: (fn) => fn },
  "next/headers": { cookies: async () => jar, headers: async () => ({ get: (n) => request.headers.get(n.toLowerCase()) ?? null }) },
  "next/navigation": {
    redirect: (to) => {
      throw new Redirect(to);
    },
    notFound: () => {
      throw new NotFound("not found");
    },
  },
  "next/server": { connection: async () => undefined },
};

let installed = false;
function install() {
  if (installed) return;
  installed = true;
  for (const [k, v] of Object.entries(mocks)) {
    const m = new Module(`mock:${k}`);
    m.exports = v;
    m.loaded = true;
    m.filename = `mock:${k}`;
    Module._cache[`mock:${k}`] = m;
  }
  const resolve = Module._resolveFilename;
  Module._resolveFilename = function (req, parent, ...rest) {
    if (Object.prototype.hasOwnProperty.call(mocks, req)) return `mock:${req}`;
    let r = req;
    if (r.startsWith("@/")) r = path.join(src, r.slice(2));
    const fromSrc = path.isAbsolute(r) ? r.startsWith(src) : parent?.filename?.startsWith(src) && r.startsWith(".");
    if (fromSrc) {
      const base = path.isAbsolute(r) ? r : path.resolve(path.dirname(parent.filename), r);
      for (const c of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
    }
    return resolve.call(this, r, parent, ...rest);
  };
  const compile = (module, filename) => {
    const out = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      fileName: filename,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, resolveJsonModule: true },
    });
    module._compile(out.outputText, filename);
  };
  Module._extensions[".ts"] = compile;
  Module._extensions[".tsx"] = compile;
  Module._extensions[".css"] = (module) => void (module.exports = {});
}

/** require() a file under src/ by its path from src (for example "server/next/auth"). */
function load(rel) {
  install();
  return require(path.join(src, rel));
}

module.exports = { load, request, Redirect, NotFound, root };

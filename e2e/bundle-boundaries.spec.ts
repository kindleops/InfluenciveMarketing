import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, expect } from "@playwright/test";

/*
 * Client components must not import server-heavy modules. A "use client" file
 * that imports Landing.tsx or the SEO registry ships the whole content
 * registry to every browser that loads (or prefetches) that route. This
 * happened once in Phase IX and doubled the JavaScript on every page.
 * No browser needed: it reads the source.
 */
const SRC = resolve(__dirname, "..", "src");
const FORBIDDEN = [
  /from ["']@\/components\/landing\/Landing["']/,
  /from ["']\.{1,2}\/(?:\.\.\/)*Landing["']/,
  /from ["']@\/seo\/registry["']/,
  /from ["']@\/seo\/quality["']/,
  /from ["']@\/content\/commercial\/answers["']/,
];

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? files(p) : /\.tsx?$/.test(e.name) ? [p] : [];
  });
}

test("no client component imports the content registry or Landing.tsx", () => {
  const offenders: string[] = [];
  for (const f of files(SRC)) {
    const text = readFileSync(f, "utf8");
    if (!/^\s*["']use client["']/.test(text)) continue;
    for (const line of text.split("\n")) {
      // `import type` is erased at build time and never reaches the bundle.
      if (/^\s*import\s+type\b/.test(line)) continue;
      if (FORBIDDEN.some((re) => re.test(line))) offenders.push(`${f.slice(SRC.length + 1)}: ${line.trim()}`);
    }
  }
  expect(offenders).toEqual([]);
});

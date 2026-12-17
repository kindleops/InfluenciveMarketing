import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { test, expect } from "@playwright/test";

/*
 * The brand is configuration. The company name lives in src/config/brand.ts
 * and every surface reads it from there, so the rename to Ascervon stays a
 * config switch (docs/phase-x/BRAND-MIGRATION.md, scripts/brand-migrate.mjs).
 * This guard fails when a NEW hardcoded company name appears in anything that
 * can reach a visitor: src/ and public/, file contents and file names.
 *
 * The allowlist is a ceiling per file, not an exact count, so the migration
 * (which removes or renames these) keeps it green. Each entry says why it is
 * allowed. To show a name, read `brand.name` (or `brand.legalName` for the
 * registered entity); do not add an entry here for visitor-facing copy.
 * No browser needed: it reads the source.
 */
const ROOT = resolve(__dirname, "..");
const SCAN = ["src", "public"];
const NAMES = /ascndix|ascervon|influencive/gi;
const NAME_IN = /ascndix|ascervon|influencive/i;
const TEXT = /\.(tsx?|mjs|cjs|js|jsx|css|json|svg|md|mdx|txt|html|xml|webmanifest)$/;

const ALLOW: Record<string, { max: number; why: string }> = {
  "src/config/brand.ts": { max: Infinity, why: "the single source of truth" },
  // Internal identifiers: never rendered (docs/phase-x/BRAND-MIGRATION.md, class d).
  "src/components/architect/AiArchitect.tsx": { max: 1, why: "sessionStorage key" },
  "src/components/architect/ProjectArchitect.tsx": { max: 1, why: "sessionStorage key" },
  "src/components/intake/IntakeFlow.tsx": { max: 1, why: "sessionStorage key" },
  "src/content/intake.ts": { max: 1, why: "sessionStorage key" },
  "src/server/auth/mfa.ts": { max: 1, why: "development-only MFA key seed" },
  "src/server/db/index.ts": { max: 2, why: "local SQLite file name and its comment" },
  "src/app/api/internal/dev/seed/route.ts": { max: 5, why: "test accounts on a reserved .invalid domain" },
  "src/server/workforce.ts": { max: 1, why: "code comment" },
  "src/server/commercial/register.ts": { max: 1, why: "code comment" },
  // Staff-only text the migration script rewrites (class b, staff-facing).
  "src/server/config.ts": { max: 2, why: "Integrations screen: SQLite file name; AI key purpose" },
  "src/server/readiness.ts": { max: 1, why: "readiness evidence text; the script reads it from brand" },
  "src/app/workspace/(app)/commercial/page.tsx": { max: 1, why: "workspace lead text; the script reads it from brand" },
};

/** Downloadable logo files: one accessible name each, under the old or new file name. */
const ASSET = /^public\/brand\/(ascndix|ascervon)-(logo|logo-dark|logo-mono|mark|mark-dark|icon-\d+|email-header|(?:symbol|horizontal|horizontal-small)-(?:ivory|obsidian))\.(svg|png)$/;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? files(p) : [p];
  });
}

const all = SCAN.flatMap((d) => files(join(ROOT, d))).map((f) => relative(ROOT, f).split("\\").join("/"));

test("no hardcoded company name outside the allowlist (the brand stays a config switch)", () => {
  const offenders: string[] = [];
  for (const rel of all) {
    if (!TEXT.test(rel)) continue;
    const text = readFileSync(join(ROOT, rel), "utf8");
    const hits = text.match(NAMES)?.length ?? 0;
    if (!hits) continue;
    const allowed = ASSET.test(rel) ? 1 : (ALLOW[rel]?.max ?? 0);
    if (hits > allowed) {
      const lines = text
        .split("\n")
        .map((l, i) => (NAME_IN.test(l) ? `${rel}:${i + 1}: ${l.trim().slice(0, 140)}` : null))
        .filter((l): l is string => l !== null);
      offenders.push(`${rel} has ${hits} (allowed ${allowed}). Read the name from brand (src/config/brand.ts) instead:\n    ${lines.join("\n    ")}`);
    }
  }
  expect(offenders, offenders.join("\n")).toEqual([]);
});

test("no brand-named files outside public/brand", () => {
  const named = all.filter((rel) => NAME_IN.test(rel.split("/").pop() ?? ""));
  expect(named.filter((rel) => !ASSET.test(rel))).toEqual([]);
});

test("the name and legal name come from one place", () => {
  const src = readFileSync(join(ROOT, "src/config/brand.ts"), "utf8");
  // Both are plain string literals in brand.ts, so the migration script can switch them.
  expect(src).toMatch(/^\s*name: "[^"]+",$/m);
  expect(src).toMatch(/^\s*legalName: "[^"]+",$/m);
});

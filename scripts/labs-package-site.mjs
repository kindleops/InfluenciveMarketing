#!/usr/bin/env node
/*
 * Packages a Labs example website (src/labs/sites/<slug>) as a standalone
 * Next.js app: the downloadable, editable source (F-13D-LABS §05).
 *
 *   node scripts/labs-package-site.mjs <slug> <outDir> [--zip <file.zip>]
 *
 * The site source imports nothing from this repository, so packaging is a
 * copy plus a thin app/ shell generated from the site's own route table.
 * Only an allowlist of files is copied (no item.json, no repo config).
 * Verify by running `npm install && npm run build` in <outDir>.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const [slug, outDir] = process.argv.slice(2);
const zipAt = process.argv.indexOf("--zip");
const zipFile = zipAt > 0 ? process.argv[zipAt + 1] : null;
if (!slug || !outDir) throw new Error("usage: labs-package-site.mjs <slug> <outDir> [--zip file]");

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src/labs/sites", slug);
if (!existsSync(join(SRC, "routes.ts"))) throw new Error(`no routes.ts in ${SRC}`);
const pkgRoot = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const item = JSON.parse(readFileSync(join(SRC, "item.json"), "utf8"));

rmSync(outDir, { recursive: true, force: true });
mkdirSync(join(outDir, "src/app/[[...slug]]"), { recursive: true });

// 1. The site source (allowlist: code, styles, fonts and their licences, README).
const ALLOW = /\.(tsx?|css|woff2|txt|md)$/;
const copyTree = (from, to) => {
  for (const name of readdirSync(from)) {
    const a = join(from, name);
    const b = join(to, name);
    if (statSync(a).isDirectory()) {
      mkdirSync(b, { recursive: true });
      copyTree(a, b);
    } else if (ALLOW.test(name) && name !== "item.json") cpSync(a, b);
  }
};
mkdirSync(join(outDir, "src/site"), { recursive: true });
copyTree(SRC, join(outDir, "src/site"));
const pub = join(ROOT, "public/labs/sites", slug);
if (existsSync(pub)) cpSync(pub, join(outDir, "public"), { recursive: true });

// 2. Standalone at "/": the one switch the site exposes.
const paths = join(outDir, "src/site/paths.ts");
writeFileSync(paths, readFileSync(paths, "utf8").replace(/export const BASE_PATH = "[^"]*";/, 'export const BASE_PATH = "";'));

// Any leftover reference to this repository is a packaging error.
let leftovers = "";
try {
  leftovers = execFileSync("grep", ["-rlP", `from ["']@/(?!site/)|stage3|preview/labs`, join(outDir, "src")], { encoding: "utf8" });
} catch {
  /* grep exits 1 when nothing matches: the good case */
}
const bad = leftovers.split("\n").filter((f) => f && !f.endsWith(".md") && !f.endsWith("paths.ts"));
if (bad.length) throw new Error(`packaged files still refer to the Labs repository:\n${bad.map((f) => relative(outDir, f)).join("\n")}`);

// 3. The app shell.
const header = `/* ${item.title} · ${item.fictional ? "fictional example website by Ascervon Labs" : "Ascervon Labs"} · MIT licence · Copyright (c) 2026 Ascervon */\n`;
writeFileSync(
  join(outDir, "src/app/layout.tsx"),
  `${header}import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteLayout } from "@/site/SiteLayout";

export const metadata: Metadata = { title: ${JSON.stringify(item.title)}, robots: { index: false } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <SiteLayout>{children}</SiteLayout>
      </body>
    </html>
  );
}
`,
);
writeFileSync(
  join(outDir, "src/app/[[...slug]]/page.ts"),
  `${header}import type { Metadata } from "next";
import { createElement } from "react";
import { notFound } from "next/navigation";
import { findRoute, routes } from "@/site/routes";

type Props = { params: Promise<{ slug?: string[] }> };
const pathOf = (slug?: string[]) => "/" + (slug ?? []).join("/");

export const dynamicParams = false;

export function generateStaticParams() {
  return routes.map((r) => ({ slug: r.path === "/" ? [] : r.path.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = findRoute(pathOf((await params).slug));
  return route ? { title: route.title, description: route.description } : {};
}

export default async function Page({ params }: Props) {
  const route = findRoute(pathOf((await params).slug));
  if (!route) notFound();
  return createElement(route.component, route.props ?? {});
}
`,
);

// 4. Project files, pinned to the versions this repository builds with.
const dep = (n) => pkgRoot.dependencies?.[n] ?? pkgRoot.devDependencies?.[n];
writeFileSync(
  join(outDir, "package.json"),
  `${JSON.stringify(
    {
      name: `${slug}-example-site`,
      version: item.version,
      private: true,
      description: `${item.title}: ${item.description}`,
      license: "MIT",
      scripts: { dev: "next dev", build: "next build", start: "next start", typecheck: "next typegen && tsc --noEmit" },
      dependencies: { next: dep("next"), react: dep("react"), "react-dom": dep("react-dom") },
      devDependencies: { typescript: dep("typescript"), "@types/node": dep("@types/node"), "@types/react": dep("@types/react"), "@types/react-dom": dep("@types/react-dom") },
    },
    null,
    2,
  )}\n`,
);
writeFileSync(
  join(outDir, "tsconfig.json"),
  `${JSON.stringify(
    {
      compilerOptions: { target: "ES2020", lib: ["dom", "dom.iterable", "esnext"], strict: true, noEmit: true, esModuleInterop: true, module: "esnext", moduleResolution: "bundler", resolveJsonModule: true, isolatedModules: true, jsx: "react-jsx", skipLibCheck: true, plugins: [{ name: "next" }], paths: { "@/*": ["./src/*"] } },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
      exclude: ["node_modules"],
    },
    null,
    2,
  )}\n`,
);
writeFileSync(join(outDir, "next.config.ts"), `import type { NextConfig } from "next";\n\nconst config: NextConfig = { reactStrictMode: true };\n\nexport default config;\n`);
writeFileSync(join(outDir, ".gitignore"), "node_modules\n.next\nnext-env.d.ts\n");
writeFileSync(
  join(outDir, "LICENSE"),
  `MIT License (code)

Copyright (c) 2026 Ascervon

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

Brand assets
------------
${item.fictional ? `${item.title} is a fictional brand created by Ascervon Labs as an example. Its name, marks and drawings may not be used as the identity of a real business. Terms for the brand assets are proposed and pending legal review (see the kit page).` : ""}

Fonts
-----
The fonts in src/site/fonts are under the SIL Open Font License 1.1; see the licence files beside them.
`,
);
if (existsSync(join(SRC, "README.md"))) cpSync(join(SRC, "README.md"), join(outDir, "README.md"));

if (zipFile) {
  rmSync(zipFile, { force: true });
  execFileSync("zip", ["-qr", zipFile, ".", "-x", "node_modules/*", ".next/*"], { cwd: outDir });
}
console.log(`packaged ${slug} -> ${outDir}${zipFile ? ` and ${zipFile}` : ""}`);

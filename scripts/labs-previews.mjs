#!/usr/bin/env node
/*
 * Captures a preview image of every Labs catalogue entry, from the running
 * local preview, into labs-static/previews/<kind>-<slug>.webp (960 x 600).
 * These are captures of Labs' own original work, used by the homepage,
 * the mega-menu preview pane and the index preview pane.
 *
 *   node scripts/labs-previews.mjs [--base http://localhost:3000] [--only kind-slug,...]
 */
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const argv = process.argv.slice(2);
const BASE = argv.includes("--base") ? argv[argv.indexOf("--base") + 1] : "http://localhost:3000";
const only = argv.includes("--only") ? new Set(argv[argv.indexOf("--only") + 1].split(",")) : null;
const OUT = join(ROOT, "labs-static/previews");
const TMP = join(OUT, ".tmp");
mkdirSync(TMP, { recursive: true });

const catalog = JSON.parse(readFileSync(join(ROOT, "src/content/labs/catalog.generated.json"), "utf8"));
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || "/opt/pw-browsers/chromium",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

for (const e of catalog) {
  const key = `${e.kind}-${e.slug}`;
  if (only && !only.has(key)) continue;
  await page.goto(BASE + e.href, { waitUntil: "networkidle", timeout: 90000 });
  // The Next dev indicator is not part of the work.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(2500);
  // Components: frame the live demonstration. Everything else: the first screen below the Labs header.
  const demo = e.kind === "component" ? page.locator('section[aria-label="Live demonstration"]') : null;
  let clip = { x: 0, y: 60, width: 1440, height: 900 - 60 };
  if (demo && (await demo.count())) {
    await demo.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const b = await demo.boundingBox();
    if (b) clip = { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: Math.min(1440 - b.x + 8, b.width + 16), height: Math.min(900 - Math.max(0, b.y - 8), Math.max(420, Math.min(b.height + 16, 760))) };
  }
  const png = join(TMP, `${key}.png`);
  await page.screenshot({ path: png, clip });
  // Fit to 960 x 600, cropping from the top-left (where the work starts).
  execFileSync("python3", ["-c", `
from PIL import Image
im = Image.open(${JSON.stringify(png)}).convert("RGB")
w, h = im.size
t = 960 / 600
if w / h > t:
    nw = int(h * t); im = im.crop((0, 0, nw, h))
else:
    nh = int(w / t); im = im.crop((0, 0, w, nh))
im = im.resize((960, 600), Image.LANCZOS)
im.save(${JSON.stringify(join(OUT, `${key}.webp`))}, "WEBP", quality=74, method=6)
`]);
  console.log(`captured ${key}`);
}
await browser.close();
rmSync(TMP, { recursive: true, force: true });

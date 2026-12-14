#!/usr/bin/env node
/*
 * Captures a poster of every Labs catalogue entry from the running local
 * preview into labs-static/previews/<kind>-<slug>.webp (1600 x 1000, 16:10).
 * A poster is the resource alone, cropped to its most telling area: never the
 * page around it, its toolbar, its settings panel or the Labs header. These
 * are captures of Labs' own original work, used by the exhibition, the
 * index, the menus, collections, releases and the division pages.
 *
 *   node scripts/labs-previews.mjs [--base http://localhost:3000] [--only kind-slug,...] [--list]
 *
 * The dev server must be running (npm run dev). Component pages are being
 * redesigned, so the capture target does not depend on any one layout. On
 * each page it takes the first of these that exists and is visible:
 *
 *   1. [data-labs-poster]
 *        An explicit opt-in. Any page may put this attribute on the element
 *        that should become its poster (for example the error span and drawer
 *        of the trace waterfall, or one cited paragraph and its source card).
 *        The value may name a focus: "top" (default: a tall box keeps its top
 *        and a wide box its left edge, where interfaces and headlines start)
 *        or "center" (keep the middle either way).
 *   2. section[aria-label$=", experience"] > :first-child
 *        The Experience region of a component page (ComponentPage, lane L3):
 *        the resource in its designed application context, without the
 *        full-screen control beside it.
 *   3. section[aria-label="Live demonstration"] [role="region"][aria-label$="live preview"]
 *        The Developer stage's canvas (without its toolbar or Controls panel).
 *   4. A per-entry hint (HINTS below) for pages that are not component pages.
 *   5. The first screen of <main>, below the Labs header.
 *
 * While capturing, <html> carries data-labs-capture="poster", so a page can
 * hide anything that should never be in a poster; elements marked
 * [data-poster-hide] are hidden, as are toolbars, the Labs header and the
 * Next dev indicator. The script prints which rule it used for each entry
 * (--list prints them without capturing).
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
const listOnly = argv.includes("--list");
const OUT = join(ROOT, "labs-static/previews");
const TMP = join(OUT, ".tmp");
const W = 1440;
const H = 900;
const HEADER = 64;

/** The selector chain, most specific first. Every entry ends at "main". */
const RULES = [
  { name: "data-labs-poster", sel: "[data-labs-poster]" },
  { name: "experience", sel: 'section[aria-label$=", experience"] > :first-child' },
  { name: "developer stage", sel: 'section[aria-label="Live demonstration"] [role="region"][aria-label$="live preview"]' },
];

/** Pages that are not component pages: where the work is, until they opt in with data-labs-poster. */
const HINTS = {
  "playground-optical-glass": ["main canvas[aria-label]", "main canvas"],
  "playground-composer": ['main section[aria-label^="Preview at"]', 'main [aria-label*="preview" i]', "main canvas"],
  "kit-fenwright": ["main section", "main svg[role=img]"],
  "kit-halvarre": ["main section", "main svg[role=img]"],
  "site-fenwright": ["main section"],
  "tool-oklch-palette": ['main section[aria-label="Scales"]', "main section[aria-label]"],
  "tool-easing-editor": ['main section[aria-label="Curve"]', "main section[aria-label]"],
  "tool-share-ready-head": ['main [aria-label="Previews and checks"]', "main section[aria-label]"],
};

const HIDE = `
  nextjs-portal, [data-labs-chrome], [data-poster-hide], [role="toolbar"], [data-stage-tool],
  [role="tablist"][aria-label="Page mode"], section[aria-label$=", experience"] > :not(:first-child) {
    visibility: hidden !important;
  }
  *, *::before, *::after { caret-color: transparent !important; }
`;

const catalog = JSON.parse(readFileSync(join(ROOT, "src/content/labs/catalog.generated.json"), "utf8"));
if (!listOnly) mkdirSync(TMP, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || "/opt/pw-browsers/chromium",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });

async function open(url) {
  for (let t = 0; t < 4; t++) {
    try {
      await page.goto(url, { waitUntil: "load", timeout: 180000 });
      return;
    } catch (err) {
      if (t === 3) throw err;
      await page.waitForTimeout(4000);
    }
  }
}

/** The first visible element for the selector chain, as { rule, handle }. */
async function target(key) {
  const chain = [...RULES, ...(HINTS[key] ?? []).map((sel) => ({ name: `hint ${sel}`, sel }))];
  for (const r of chain) {
    for (const h of await page.locator(r.sel).elementHandles()) {
      const b = await h.boundingBox();
      if (b && b.width >= 320 && b.height >= 200) return { rule: r.name, handle: h };
    }
  }
  return { rule: "first screen of main", handle: await page.locator("main").elementHandle() };
}

async function capture(e, key) {
  await open(BASE + e.href);
  await page.evaluate(() => (document.documentElement.dataset.labsCapture = "poster"));
  await page.addStyleTag({ content: HIDE });
  // Let entry motion settle and lazy parts mount.
  await page.waitForTimeout(4000);
  const { rule, handle } = await target(key);
  if (listOnly) {
    console.log(`${key.padEnd(30)} ${rule}`);
    return;
  }
  const focus = (await handle.getAttribute("data-labs-poster")) || "top";
  // Put the target at the top of the window, under where the Labs header was.
  await handle.evaluate((el, top) => window.scrollBy(0, el.getBoundingClientRect().top - top), rule === "first screen of main" ? HEADER : 0);
  await page.waitForTimeout(1200);
  const b = await handle.boundingBox();
  const y0 = Math.max(0, b.y);
  const clip = { x: Math.max(0, b.x), y: y0, width: Math.min(W - Math.max(0, b.x), b.width), height: Math.min(H - y0, b.height) };
  const png = join(TMP, `${key}.png`);
  await page.screenshot({ path: png, clip });
  // Fit to 1600 x 1000: wider boxes keep their left edge, taller ones their top (or both keep the centre).
  execFileSync("python3", [
    "-c",
    `
from PIL import Image
im = Image.open(${JSON.stringify(png)}).convert("RGB")
w, h = im.size
t = 1600 / 1000
if w / h > t:
    nw = int(h * t); x = (w - nw) // 2 if ${JSON.stringify(focus)} == "center" else 0; im = im.crop((x, 0, x + nw, h))
else:
    nh = int(w / t); y = (h - nh) // 2 if ${JSON.stringify(focus)} == "center" else 0; im = im.crop((0, y, w, y + nh))
im = im.resize((1600, 1000), Image.LANCZOS)
im.save(${JSON.stringify(join(OUT, `${key}.webp`))}, "WEBP", quality=76, method=6)
`,
  ]);
  console.log(`captured ${key.padEnd(30)} ${rule} (${Math.round(clip.width)} x ${Math.round(clip.height)})`);
}

for (const e of catalog) {
  const key = `${e.kind}-${e.slug}`;
  if (only && !only.has(key)) continue;
  // The dev server may reload a page while it is being captured (other work
  // recompiling): try each entry up to three times.
  for (let t = 1; t <= 3; t++) {
    try {
      await capture(e, key);
      break;
    } catch (err) {
      if (t === 3) console.log(`FAILED ${key}: ${String(err).split("\n")[0]}`);
      else await page.waitForTimeout(5000);
    }
  }
}
await browser.close();
if (!listOnly) rmSync(TMP, { recursive: true, force: true });

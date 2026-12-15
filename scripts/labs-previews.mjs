#!/usr/bin/env node
/*
 * Captures posters of every Labs catalogue entry from the running local
 * preview into labs-static/previews/:
 *   <kind>-<slug>.webp         desktop, 1600 x 1000 (16:10), from a 1440-wide window
 *   <kind>-<slug>-phone.webp   phone, 800 x 1000 (4:5), from a 390-wide window, so a
 *                              phone plate shows the resource's own phone layout
 *   <kind>-<slug>-tablet.webp  tablet, 900 x 1200 (3:4), from a 768-wide window
 *                              (websites only, for the device spread on /sites)
 * A poster is the resource alone, cropped to its most telling area: never the
 * page around it, its toolbar, its settings panel or the Labs header. These
 * are captures of Labs' own original work, used by the exhibition, the
 * index, the menus, collections, releases and the division pages.
 *
 *   node scripts/labs-previews.mjs [--base http://localhost:3000] [--only kind-slug,...] [--formats desktop,phone,tablet] [--list]
 *
 * `--only home` renders the two posters of the homepage's Light room instead
 * (src/app/preview/labs/_site/home/poster-wide.webp, 1600 x 930, and
 * poster-tall.webp, 640 x 1285): the still shown until WebGL's first frame,
 * and for good without WebGL. The live room draws them itself, at full
 * resolution, in a window sized so that its canvas is exactly the poster.
 * They are made only when asked for by name, never by a full run.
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
const HEADER = 64;
const formats = argv.includes("--formats") ? new Set(argv[argv.indexOf("--formats") + 1].split(",")) : new Set(["desktop", "phone", "tablet"]);

/** The three poster formats. */
const FORMATS = [
  { name: "desktop", suffix: "", W: 1440, H: 900, out: [1600, 1000] },
  { name: "phone", suffix: "-phone", W: 390, H: 844, out: [800, 1000] },
  { name: "tablet", suffix: "-tablet", W: 768, H: 1024, out: [900, 1200], kinds: ["site"] },
];

/** Pages captured where they sit at the top of the page (their own sticky header would cover a scrolled target). */
const NATURAL = new Set(["site-fenholm"]);

/** Query strings to capture with, where the default state is hung elsewhere already. */
const CAPTURE = {
  // The homepage leads with the default "Light bends here" plate; everywhere
  // else the playground shows its flint-bar preset on obsidian.
  "playground-optical-glass": "?tone=obsidian&shape=slab&size=300&bezel=40&n=1.62&thick=64&disp=0.12&spec=0.8&profile=chamfer&text=Flint%20glass",
};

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
  "kit-fenholm": ["main section", "main svg[role=img]"],
  "kit-halvarre": ["main section", "main svg[role=img]"],
  "site-fenholm": ["main section"],
  "tool-oklch-palette": ['main section[aria-label="Scales"]', "main section[aria-label]"],
  "tool-easing-editor": ['main section[aria-label="Curve"]', "main section[aria-label]"],
  "tool-share-ready-head": ['main [aria-label="Previews and checks"]', "main section[aria-label]"],
};

const HIDE = `
  nextjs-portal, [data-labs-chrome], [data-poster-hide], [role="toolbar"], [data-stage-tool],
  [role="tablist"][aria-label="Page mode"], section[aria-label$=", experience"] > :not(:first-child) {
    visibility: hidden !important;
    opacity: 0 !important;
  }
  *, *::before, *::after { caret-color: transparent !important; }
`;

/** The Light room posters: window size and device scale that give a canvas of exactly the poster's size. */
const HOME_OUT = join(ROOT, "src/app/preview/labs/_site/home");
const HOME_POSTERS = [
  { name: "poster-wide", W: 1600, H: 930, scale: 1 },
  { name: "poster-tall", W: 512, H: 1028, scale: 1.25 },
];

const catalog = JSON.parse(readFileSync(join(ROOT, "src/content/labs/catalog.generated.json"), "utf8"));
if (!listOnly) mkdirSync(TMP, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || "/opt/pw-browsers/chromium",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
let page;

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

async function capture(e, key, f) {
  await page.setViewportSize({ width: f.W, height: f.H });
  await open(BASE + e.href + (CAPTURE[key] ?? ""));
  await page.evaluate(() => (document.documentElement.dataset.labsCapture = "poster"));
  await page.addStyleTag({ content: HIDE });
  // Let entry motion settle and lazy parts mount.
  await page.waitForTimeout(4000);
  const { rule, handle } = await target(key);
  if (listOnly) {
    console.log(`${(key + f.suffix).padEnd(36)} ${rule}`);
    return;
  }
  const focus = (await handle.getAttribute("data-labs-poster")) || "top";
  const ratio = f.out[0] / f.out[1];
  const toTop = () =>
    NATURAL.has(key) ? page.evaluate(() => window.scrollTo(0, 0)) : handle.evaluate((el, top) => window.scrollBy(0, el.getBoundingClientRect().top - top), rule === "first screen of main" ? HEADER : 0);
  await toTop();
  await page.waitForTimeout(800);
  let b = await handle.boundingBox();
  // Wider than the poster: make the window taller so the target can take the poster's proportion.
  let vh = f.H;
  for (let i = 0; i < 3 && b.width / Math.min(b.height, vh) > ratio * 1.01; i++) {
    vh = Math.min(3000, Math.ceil(vh + (b.width / ratio - Math.min(b.height, vh))));
    await page.setViewportSize({ width: f.W, height: vh });
    await page.waitForTimeout(1500);
    await toTop();
    await page.waitForTimeout(600);
    b = await handle.boundingBox();
  }
  const y0 = Math.max(0, b.y);
  const clip = { x: Math.max(0, b.x), y: y0, width: Math.min(f.W - Math.max(0, b.x), b.width), height: Math.min(vh - y0, b.height) };
  const png = join(TMP, `${key}${f.suffix}.png`);
  await page.screenshot({ path: png, clip });
  // Fit: a box still wider keeps its left edge, a taller one its top (or both keep the centre).
  execFileSync("python3", [
    "-c",
    `
from PIL import Image
im = Image.open(${JSON.stringify(png)}).convert("RGB")
w, h = im.size
t = ${f.out[0]} / ${f.out[1]}
if w / h > t * 1.12:
    nw = int(h * t); x = (w - nw) // 2 if ${JSON.stringify(focus)} == "center" else 0; im = im.crop((x, 0, x + nw, h))
elif w / h > t:
    # A little too wide: keep every word and extend the ground above and below instead.
    nh = int(round(w / t)); top = im.getpixel((w // 2, 0)); bottom = im.getpixel((w // 2, h - 1))
    canvas = Image.new("RGB", (w, nh), top)
    canvas.paste(Image.new("RGB", (w, nh - (nh - h) // 2), bottom), (0, (nh - h) // 2))
    canvas.paste(im, (0, (nh - h) // 2)); im = canvas
else:
    nh = int(w / t); y = (h - nh) // 2 if ${JSON.stringify(focus)} == "center" else 0; im = im.crop((0, y, w, y + nh))
im = im.resize((${f.out[0]}, ${f.out[1]}), Image.LANCZOS)
im.save(${JSON.stringify(join(OUT, `${key}${f.suffix}.webp`))}, "WEBP", quality=76, method=6)
`,
  ]);
  console.log(`captured ${(key + f.suffix).padEnd(36)} ${rule} (${Math.round(clip.width)} x ${Math.round(clip.height)})`);
}

async function homePoster(p) {
  // Reduced motion keeps the room at its designed still, with no drift, on any machine.
  const ctx = await browser.newContext({ viewport: { width: p.W, height: p.H + 61 }, deviceScaleFactor: p.scale, reducedMotion: "reduce" });
  // Read by LightRoom.tsx: draw the still at full resolution even on a software renderer.
  await ctx.addInitScript(() => (window.__labsPosterRender = true));
  page = await ctx.newPage();
  let box;
  for (let i = 0; i < 3; i++) {
    await open(BASE + "/preview/labs");
    await page.waitForSelector("[data-ready] canvas", { timeout: 120000 });
    box = await page.locator("[data-ready] canvas").boundingBox();
    if (Math.round(box.height) === p.H && Math.round(box.width) === p.W) break;
    // The stage is the window less the header: correct the window by what is missing.
    await page.setViewportSize({ width: p.W, height: page.viewportSize().height + p.H - Math.round(box.height) });
  }
  const size = await page.evaluate(() => {
    const c = document.querySelector("[data-ready] canvas");
    return [c.width, c.height];
  });
  const want = [Math.round(p.W * p.scale), Math.round(p.H * p.scale)];
  if (size[0] !== want[0] || size[1] !== want[1]) throw new Error(`${p.name}: canvas is ${size.join(" x ")}, not ${want.join(" x ")}`);
  if (listOnly) {
    console.log(`${p.name.padEnd(36)} live Light room canvas ${size.join(" x ")}`);
  } else {
    // Only the room: the words, the plaque, the shade and dev overlays are hidden; the canvas is shown at once.
    await page.addStyleTag({
      content: `nextjs-portal, [data-labs-chrome], section[aria-labelledby="labs-title"] :is(div:has(> #labs-title), nav, aside, [aria-hidden="true"]:not(:has(canvas))) { visibility: hidden !important; }
        section[aria-labelledby="labs-title"] canvas { transition: none !important; opacity: 1 !important; }`,
    });
    await page.waitForTimeout(1500);
    const png = join(TMP, `${p.name}.png`);
    await page.screenshot({ path: png, clip: box });
    execFileSync("python3", [
      "-c",
      `
from PIL import Image
im = Image.open(${JSON.stringify(png)}).convert("RGB")
assert im.size == (${want[0]}, ${want[1]}), im.size
im.save(${JSON.stringify(join(HOME_OUT, `${p.name}.webp`))}, "WEBP", quality=80, method=6)
`,
    ]);
    console.log(`captured ${p.name.padEnd(36)} live Light room (${want.join(" x ")})`);
  }
  await ctx.close();
}

if (only?.has("home")) for (const p of HOME_POSTERS) await homePoster(p);
// Only the homepage asked for: no catalogue page needs opening.
const homeOnly = only !== null && [...only].every((k) => k === "home");

for (const f of FORMATS) {
  if (!formats.has(f.name) || homeOnly) continue;
  page = await browser.newPage({ viewport: { width: f.W, height: f.H }, deviceScaleFactor: 2 });
  for (const e of catalog) {
    const key = `${e.kind}-${e.slug}`;
    if (only && !only.has(key)) continue;
    if (f.kinds && !f.kinds.includes(e.kind)) continue;
    // The dev server may reload a page while it is being captured (other work
    // recompiling): try each entry up to three times.
    for (let t = 1; t <= 3; t++) {
      try {
        await capture(e, key, f);
        break;
      } catch (err) {
        if (t === 3) console.log(`FAILED ${key}${f.suffix}: ${String(err).split("\n")[0]}`);
        else await page.waitForTimeout(5000);
      }
    }
  }
  await page.close();
}
await browser.close();
if (!listOnly) rmSync(TMP, { recursive: true, force: true });

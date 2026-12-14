#!/usr/bin/env node
/*
 * Captures Labs pages for review (local only).
 *
 *   node scripts/labs-capture.mjs --base http://localhost:3000 --out <dir>
 *        [--only resource,resource] [--no-video] [--no-shots]
 *
 * Output, organised by resource and interaction:
 *   <out>/screenshots/<resource>/<width>-first.jpg   first screen at 1440, 768 and 390
 *   <out>/screenshots/<resource>/<width>-full.jpg    the whole page
 *   <out>/recordings/<resource>/<nn>-<interaction>.webm
 *   <out>/index.json                                  what was captured, with any errors
 *
 * Chromium from PLAYWRIGHT_CHROMIUM (default /opt/pw-browsers/chromium), with
 * software WebGL so the shader resources render headless. Output stays outside
 * the repository; it is delivered for review, not committed.
 */
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const BASE = arg("base", "http://localhost:3000");
const OUT = arg("out", "/tmp/labs-capture");
const only = arg("only") ? new Set(arg("only").split(",")) : null;
const video = !argv.includes("--no-video");
const shots = !argv.includes("--no-shots");

const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

/* ---------- interaction helpers (each tolerates a missing control) ---------- */
const wait = (p, ms) => p.waitForTimeout(ms);
async function scroll(p, to, step = 120, pause = 70) {
  for (let y = 0; y < to; y += step) {
    await p.mouse.wheel(0, step);
    await wait(p, pause);
  }
}
async function click(p, role, name, opts = {}) {
  try {
    await p.getByRole(role, { name, exact: typeof name === "string" }).first().click({ timeout: 3000, ...opts });
    return true;
  } catch {
    return false;
  }
}
async function tool(p, name) {
  /* a button in the shared preview stage toolbar */
  try {
    await p.getByRole("toolbar", { name: "Preview tools" }).getByRole("button", { name }).first().click({ timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}
async function sweep(p, y, from = 200, to = 1100, step = 30) {
  for (let x = from; x < to; x += step) await p.mouse.move(x, y + Math.sin(x / 90) * 50);
}
async function sliderKeys(p, index, keys) {
  try {
    const s = p.getByRole("slider").nth(index);
    await s.scrollIntoViewIfNeeded({ timeout: 2000 });
    await s.focus();
    for (const k of keys) {
      await p.keyboard.press(k);
      await wait(p, 70);
    }
  } catch {
    /* no slider */
  }
}
const rep = (k, n) => Array.from({ length: n }, () => k);

/* The stage tour every component page shares. */
const stageTour = async (p) => {
  await tool(p, /Phone width/);
  await wait(p, 1400);
  await tool(p, /Phone width/);
  await wait(p, 600);
  if (await tool(p, /^Light/)) {
    await wait(p, 1400);
    await tool(p, /^Light/);
  }
  await wait(p, 400);
  await tool(p, /Full screen/);
  await wait(p, 1600);
  await p.keyboard.press("Escape");
  await wait(p, 600);
  await click(p, "tab", "API");
  await wait(p, 900);
  await click(p, "tab", "Performance");
  await wait(p, 1200);
};

/* ---------- what to capture ---------- */
/* Component pages: Experience mode (default) and Developer mode, desktop and phone. */
const expTour = async (p) => {
  const box = await p.locator('section[aria-label$=", experience"]').first().boundingBox().catch(() => null);
  const y = box ? box.y + box.height * 0.5 : 450;
  await sweep(p, y, 160, 1280, 24);
  await wait(p, 900);
  await scroll(p, 900, 120, 90);
};
const ui = (slug, play) => ({
  resource: `ui-${slug}`,
  path: `/preview/labs/ui/${slug}`,
  shotModes: [["experience", ""], ["developer", "?mode=developer"]],
  interactions: [
    { name: "experience", act: expTour },
    { name: "experience-phone", viewport: PHONE, act: async (p) => { await wait(p, 1500); await scroll(p, 1400, 140, 100); } },
    { name: "developer", path: `/preview/labs/ui/${slug}?mode=developer`, act: async (p) => { if (play) await play(p); await stageTour(p); } },
  ],
});

const TARGETS = [
  {
    resource: "home",
    path: "/preview/labs",
    interactions: [
      { name: "hero-lens", act: async (p) => { await p.mouse.move(560, 380); await p.mouse.down(); await sweep(p, 380, 560, 1000, 20); await p.mouse.up(); await wait(p, 800); } },
      { name: "scroll-tour", act: async (p) => { await scroll(p, 7000, 120, 90); } },
      { name: "phone-scroll", viewport: PHONE, act: async (p) => { await scroll(p, 6000, 140, 90); } },
    ],
  },
  {
    resource: "explore",
    path: "/preview/labs/explore",
    interactions: [
      { name: "gallery-filter", act: async (p) => { await scroll(p, 900); await click(p, "radio", "Tools"); await wait(p, 1200); await click(p, "radio", "Components"); await wait(p, 1200); await click(p, "radio", "Everything"); await wait(p, 600); } },
      { name: "index-view", act: async (p) => { await click(p, "button", /^Index/); await wait(p, 1200); await scroll(p, 1600); } },
      { name: "collections-view", act: async (p) => { await click(p, "link", /^Collections Curated/); await wait(p, 1200); await scroll(p, 1600); } },
    ],
  },
  { resource: "collections", path: "/preview/labs/collections", interactions: [{ name: "browse", act: async (p) => scroll(p, 2400) }] },
  {
    resource: "favourites",
    path: "/preview/labs/collections/favourites",
    interactions: [{ name: "saved-pieces", act: async (p) => { await p.evaluate(() => { try { localStorage.setItem("ascervon-labs:favorites", JSON.stringify(["/preview/labs/ui/optical-glass", "/preview/labs/kits/halvarre", "/preview/labs/tools/oklch-palette"])); } catch {} }); await p.reload({ waitUntil: "networkidle" }); await wait(p, 1500); await scroll(p, 1600); } }],
  },
  { resource: "releases", path: "/preview/labs/releases", interactions: [{ name: "browse", act: async (p) => scroll(p, 2000) }] },
  {
    resource: "command-palette-site",
    path: "/preview/labs",
    shots: false,
    interactions: [{ name: "search-labs", act: async (p) => { await p.keyboard.press("Control+k"); await wait(p, 500); await p.keyboard.type("glass", { delay: 150 }); await wait(p, 700); await p.keyboard.press("ArrowDown"); await wait(p, 500); await p.keyboard.press("Enter"); await wait(p, 4500); } }],
  },
  {
    resource: "mega-menu-site",
    path: "/preview/labs",
    shots: false,
    interactions: [{ name: "navigate", act: async (p) => { for (const n of ["UI", "Brand Studio", "Tools", "Templates", "Playgrounds"]) { await click(p, "button", n); await wait(p, 1100); } await p.keyboard.press("Escape"); } }],
  },
  ui("width-axis-headline", async (p) => { await click(p, "button", /Replay/); await wait(p, 1800); await click(p, "radio", "Pointer"); await sweep(p, 480, 140, 1000); await wait(p, 600); }),
  ui("mega-menu", async (p) => { await click(p, "button", "Platform"); await wait(p, 700); await p.keyboard.press("ArrowDown"); for (let i = 0; i < 5; i++) { await p.keyboard.press("Tab"); await wait(p, 350); } await p.keyboard.press("Escape"); }),
  ui("command-palette", async (p) => { await p.keyboard.press("Control+k"); await wait(p, 500); await p.keyboard.type("rev", { delay: 180 }); await wait(p, 600); await p.keyboard.press("ArrowDown"); await wait(p, 500); await p.keyboard.press("Enter"); await wait(p, 800); }),
  ui("optical-glass", async (p) => { await sweep(p, 420, 300, 1000, 15); await sliderKeys(p, 0, rep("ArrowRight", 10)); }),
  ui("caustic-field", async (p) => { await wait(p, 2500); await sliderKeys(p, 0, rep("ArrowRight", 10)); await wait(p, 1500); }),
  ui("wipe-comparator", async (p) => { await sliderKeys(p, 0, [...rep("ArrowLeft", 14), ...rep("ArrowRight", 28)]); }),
  ui("approval-gate", async (p) => { await scroll(p, 300); await click(p, "button", /Approve/); await wait(p, 2500); await click(p, "button", /Undo/); await wait(p, 1200); }),
  ui("agent-run-log", async (p) => { await tool(p, /^Replay/); await wait(p, 5000); }),
  ui("citation-answer", async (p) => { await p.keyboard.press("Tab"); for (let i = 0; i < 6; i++) { await p.keyboard.press("Tab"); await wait(p, 300); } await wait(p, 1000); }),
  ui("trace-waterfall", async (p) => { await sweep(p, 520, 300, 1100, 25); await wait(p, 1200); }),
  {
    resource: "tools",
    path: "/preview/labs/tools",
    interactions: [{ name: "directory-miniatures", act: async (p) => { await sliderKeys(p, 0, rep("ArrowRight", 14)); await scroll(p, 2600); } }],
  },
  {
    resource: "tool-oklch-palette",
    path: "/preview/labs/tools/oklch-palette",
    interactions: [
      { name: "build-scale", act: async (p) => { await sliderKeys(p, 0, rep("ArrowRight", 20)); await sliderKeys(p, 1, rep("ArrowRight", 10)); await scroll(p, 1600); } },
      { name: "hand-off-to-kit", act: async (p) => { await scroll(p, 2600); await click(p, "link", /Fenwright/); await wait(p, 3500); } },
    ],
  },
  {
    resource: "tool-easing-editor",
    path: "/preview/labs/tools/easing-editor",
    interactions: [
      { name: "shape-curve", act: async (p) => { await sliderKeys(p, 0, rep("ArrowRight", 12)); await sliderKeys(p, 1, rep("ArrowLeft", 12)); await wait(p, 1200); } },
      { name: "hand-off-to-headline", act: async (p) => { await scroll(p, 1800); await click(p, "link", /headline/i); await wait(p, 3500); } },
    ],
  },
  { resource: "tool-share-ready-head", path: "/preview/labs/tools/share-ready-head", interactions: [{ name: "fill-and-preview", act: async (p) => { try { await p.getByRole("textbox").first().fill(""); await p.getByRole("textbox").first().type("Northfold studio", { delay: 90 }); } catch {} await wait(p, 800); await scroll(p, 1800); } }] },
  {
    resource: "playground-optical-glass",
    path: "/preview/labs/playgrounds/optical-glass",
    interactions: [{ name: "drag-lens", act: async (p) => { await p.mouse.move(500, 400); await p.mouse.down(); await sweep(p, 400, 500, 1000, 20); await p.mouse.up(); await wait(p, 600); } }],
  },
  {
    resource: "playground-composer",
    path: "/preview/labs/playgrounds/composer",
    interactions: [
      { name: "presets-and-devices", act: async (p) => { for (const n of ["Gallery", "Night desk", "Pool"]) { if (!(await click(p, "radio", n))) await click(p, "button", n); await wait(p, 1500); } for (const n of [/Tablet/, /Phone/, /Desktop/]) { if (!(await click(p, "radio", n))) await click(p, "button", n); await wait(p, 1300); } } },
      { name: "slots-and-export", act: async (p) => { await click(p, "checkbox", "Show slots"); await wait(p, 1500); await click(p, "checkbox", "Show slots"); await scroll(p, 2400); await wait(p, 800); } },
      { name: "phone", viewport: PHONE, act: async (p) => { await scroll(p, 2400, 140, 90); } },
    ],
  },
  {
    resource: "kit-fenwright",
    path: "/preview/labs/kits/fenwright",
    interactions: [
      { name: "launch-sequence", act: async (p) => { await scroll(p, 5200, 100, 110); } },
      { name: "imported-palette", path: "/preview/labs/kits/fenwright?import=primary:%231f6feb,accent:%23e3a008,ink:%23101418,paper:%23f6f4ef,neutral:%238a8f98", act: async (p) => { await wait(p, 1500); await scroll(p, 3000); } },
      { name: "phone-launch", viewport: PHONE, act: async (p) => { await scroll(p, 5000, 140, 100); } },
    ],
  },
  {
    resource: "kit-halvarre",
    path: "/preview/labs/kits/halvarre",
    interactions: [
      { name: "launch-sequence", act: async (p) => { await scroll(p, 5200, 100, 110); } },
      { name: "plates-and-campaign", act: async (p) => { await p.evaluate(() => document.getElementById("imagery")?.scrollIntoView()); await wait(p, 600); await scroll(p, 4200, 120, 90); } },
      { name: "phone-launch", viewport: PHONE, act: async (p) => { await scroll(p, 5000, 140, 100); } },
    ],
  },
  {
    resource: "site-fenwright",
    path: "/preview/labs/sites/fenwright",
    interactions: [
      { name: "browse-pages", act: async (p) => { await scroll(p, 2400); for (const n of ["Projects", "Practice", "Journal"]) { await click(p, "link", n); await wait(p, 1800); await scroll(p, 1200); } } },
      { name: "phone", viewport: PHONE, act: async (p) => { await scroll(p, 3200, 140, 90); } },
    ],
  },
];

/* ---------- run ---------- */
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || "/opt/pw-browsers/chromium",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
/* The Next dev indicator is not part of the work: hide it in every capture. */
const HIDE_DEV = () => {
  const add = () => {
    const st = document.createElement("style");
    st.textContent = "nextjs-portal { display: none !important; }";
    document.head.appendChild(st);
  };
  if (document.head) add();
  else document.addEventListener("DOMContentLoaded", add);
};
const index = { base: BASE, date: new Date().toISOString(), browser: browser.version(), resources: [] };

for (const t of TARGETS) {
  if (only && !only.has(t.resource)) continue;
  const entry = { resource: t.resource, path: t.path, screenshots: [], recordings: [] };
  index.resources.push(entry);

  if (shots && t.shots !== false) {
    const dir = join(OUT, "screenshots", t.resource);
    mkdirSync(dir, { recursive: true });
    for (const [mode, query] of t.shotModes ?? [["", ""]])
    for (const [name, viewport] of [["1440", DESK], ["768", { width: 768, height: 1024 }], ["390", PHONE]]) {
      const ctx = await browser.newContext({ viewport, deviceScaleFactor: name === "768" ? 1 : 2, hasTouch: name === "390" });
      await ctx.addInitScript(HIDE_DEV);
      const p = await ctx.newPage();
      const errors = [];
      p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      try {
        const res = await p.goto(BASE + t.path + query, { waitUntil: "networkidle", timeout: 90000 });
        await wait(p, 1500);
        const tag = mode ? `${mode}-${name}` : name;
        await p.screenshot({ path: join(dir, `${tag}-first.jpg`), quality: 84, type: "jpeg" });
        /* walk the page once so lazy sections mount before the full capture */
        await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } window.scrollTo(0, 0); });
        await wait(p, 800);
        await p.screenshot({ path: join(dir, `${tag}-full.jpg`), quality: 78, type: "jpeg", fullPage: true });
        entry.screenshots.push({ width: name, mode, status: res?.status(), errors });
      } catch (e) {
        entry.screenshots.push({ width: name, mode, error: String(e).slice(0, 200) });
      }
      await ctx.close();
    }
  }

  if (video) {
    const dir = join(OUT, "recordings", t.resource);
    mkdirSync(dir, { recursive: true });
    let n = 0;
    for (const it of t.interactions ?? []) {
      n += 1;
      const viewport = it.viewport ?? DESK;
      const ctx = await browser.newContext({ viewport, hasTouch: viewport === PHONE, recordVideo: { dir, size: viewport } });
      await ctx.addInitScript(HIDE_DEV);
      const p = await ctx.newPage();
      const errors = [];
      p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      const file = `${String(n).padStart(2, "0")}-${it.name}.webm`;
      try {
        await p.goto(BASE + (it.path ?? t.path), { waitUntil: "networkidle", timeout: 90000 });
        await wait(p, 1500);
        await it.act(p);
        await wait(p, 1200);
      } catch (e) {
        errors.push(String(e).slice(0, 200));
      }
      const v = p.video();
      await ctx.close();
      try {
        renameSync(await v.path(), join(dir, file));
        entry.recordings.push({ interaction: it.name, file: `recordings/${t.resource}/${file}`, viewport: `${viewport.width}x${viewport.height}`, errors });
      } catch (e) {
        entry.recordings.push({ interaction: it.name, error: String(e).slice(0, 200) });
      }
    }
  }
}
await browser.close();
writeFileSync(join(OUT, "index.json"), JSON.stringify(index, null, 1));
const problems = index.resources.flatMap((r) => [...r.screenshots, ...r.recordings].filter((x) => x.error || x.errors?.length || (x.status && x.status !== 200)).map((x) => ({ resource: r.resource, ...x })));
console.log(JSON.stringify({ resources: index.resources.length, problems }, null, 1));

#!/usr/bin/env node
/*
 * Captures Labs pages for review (local only): full-page screenshots at
 * 1440, 768 and 390, and short screen recordings of each resource being used.
 *
 *   node scripts/labs-capture.mjs --base http://localhost:3000 --out <dir> [--only slug,slug] [--no-video]
 *
 * Chromium from PLAYWRIGHT_CHROMIUM (default /opt/pw-browsers/chromium), with
 * software WebGL so playground and shader captures render headless.
 * Output stays outside the repository; it is delivered for review, not committed.
 */
import { mkdirSync } from "node:fs";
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

/* Each target: a path and an optional script of interactions for the recording. */
const TARGETS = [
  { slug: "home", path: "/preview/labs", act: async (p) => { await p.mouse.move(200, 420); for (let x = 200; x < 900; x += 40) await p.mouse.move(x, 420 + Math.sin(x / 90) * 60); await scroll(p, 2400); } },
  { slug: "width-axis-headline", path: "/preview/labs/ui/width-axis-headline", act: async (p) => { await click(p, "button", "Replay entry"); await p.waitForTimeout(1600); await click(p, "radio", "Pointer"); for (let x = 140; x < 900; x += 30) await p.mouse.move(x, 500); } },
  { slug: "mega-menu", path: "/preview/labs/ui/mega-menu", act: async (p) => { await click(p, "button", "Platform"); await p.keyboard.press("ArrowDown"); for (let i = 0; i < 4; i++) { await p.keyboard.press("Tab"); await p.waitForTimeout(350); } } },
  { slug: "command-palette", path: "/preview/labs/ui/command-palette", act: async (p) => { await p.keyboard.press("Control+k"); await p.waitForTimeout(400); await p.keyboard.type("rev", { delay: 160 }); await p.keyboard.press("ArrowDown"); await p.waitForTimeout(500); await p.keyboard.press("Enter"); } },
  { slug: "optical-glass", path: "/preview/labs/ui/optical-glass" },
  { slug: "caustic-field", path: "/preview/labs/ui/caustic-field" },
  { slug: "wipe-comparator", path: "/preview/labs/ui/wipe-comparator", act: async (p) => { const s = p.getByRole("slider").first(); await s.focus(); for (let i = 0; i < 12; i++) { await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(60); } for (let i = 0; i < 24; i++) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(60); } } },
  { slug: "approval-gate", path: "/preview/labs/ui/approval-gate" },
  { slug: "agent-run-log", path: "/preview/labs/ui/agent-run-log" },
  { slug: "citation-answer", path: "/preview/labs/ui/citation-answer" },
  { slug: "trace-waterfall", path: "/preview/labs/ui/trace-waterfall" },
  { slug: "oklch-palette", path: "/preview/labs/tools/oklch-palette" },
  { slug: "easing-editor", path: "/preview/labs/tools/easing-editor" },
  { slug: "share-ready-head", path: "/preview/labs/tools/share-ready-head" },
  { slug: "playground-optical-glass", path: "/preview/labs/playgrounds/optical-glass", act: async (p) => { await p.mouse.move(500, 400); await p.mouse.down(); for (let x = 500; x < 1000; x += 25) await p.mouse.move(x, 400 + Math.sin(x / 80) * 80); await p.mouse.up(); } },
  { slug: "fenwright-kit", path: "/preview/labs/kits/fenwright" },
  { slug: "halvarre-kit", path: "/preview/labs/kits/halvarre" },
  { slug: "fenwright-site", path: "/preview/labs/sites/fenwright" },
];

async function scroll(p, to) {
  for (let y = 0; y < to; y += 120) {
    await p.mouse.wheel(0, 120);
    await p.waitForTimeout(60);
  }
}
async function click(p, role, name) {
  try {
    await p.getByRole(role, { name, exact: true }).first().click({ timeout: 3000 });
  } catch {
    /* control not present */
  }
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || "/opt/pw-browsers/chromium",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const report = [];
for (const t of TARGETS) {
  if (only && !only.has(t.slug)) continue;
  for (const [name, viewport] of [
    ["1440", { width: 1440, height: 900 }],
    ["768", { width: 768, height: 1024 }],
    ["390", { width: 390, height: 844 }],
  ]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: name === "390" ? 2 : 1 });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    try {
      const res = await p.goto(BASE + t.path, { waitUntil: "networkidle", timeout: 60000 });
      await p.waitForTimeout(1200);
      await p.screenshot({ path: join(OUT, `${t.slug}-${name}-first.jpg`), quality: 82, type: "jpeg" });
      await p.screenshot({ path: join(OUT, `${t.slug}-${name}-full.jpg`), quality: 78, type: "jpeg", fullPage: true });
      report.push({ slug: t.slug, width: name, status: res?.status(), errors });
    } catch (e) {
      report.push({ slug: t.slug, width: name, error: String(e).slice(0, 200) });
    }
    await ctx.close();
  }
  if (video) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: join(OUT, "video", t.slug), size: { width: 1440, height: 900 } } });
    const p = await ctx.newPage();
    try {
      await p.goto(BASE + t.path, { waitUntil: "networkidle", timeout: 60000 });
      await p.waitForTimeout(1500);
      if (t.act) await t.act(p);
      else await scroll(p, 1800);
      await p.waitForTimeout(1200);
    } catch (e) {
      report.push({ slug: t.slug, video: "failed", error: String(e).slice(0, 200) });
    }
    await ctx.close();
  }
}
await browser.close();
console.log(JSON.stringify(report.filter((r) => r.error || r.errors?.length || (r.status && r.status !== 200)), null, 1));

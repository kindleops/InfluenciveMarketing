/* Browser checks for scripts/labs-verify.mjs (one engine per process). */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const pw = require("playwright");
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = "http://localhost:3900/labs-verify";

export async function runBrowser(name, pages, out) {
  const launch = name === "chromium" ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM || "/opt/pw-browsers/chromium" } : {};
  const browser = await pw[name].launch(launch);
  const result = { version: browser.version(), pages: {} };
  for (const slug of pages) {
    const r = (result.pages[slug] = {});
    for (const [mode, opts] of [
      ["desktop", { viewport: { width: 1280, height: 860 }, reducedMotion: "no-preference" }],
      ["phone", { viewport: { width: 390, height: 844 }, reducedMotion: "no-preference" }],
      ["reduced", { viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" }],
    ]) {
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 300)));
      page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
      try {
        await page.goto(`${BASE}/${slug}`, { waitUntil: "load", timeout: 30000 });
        await page.waitForTimeout(1800);
        const m = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          running: document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity).length,
          anyRunning: document.getAnimations().filter((a) => a.playState === "running").length,
        }));
        let axe = null;
        if (mode !== "phone") {
          await page.addScriptTag({ content: AXE });
          axe = await page.evaluate(async () => {
            // @ts-expect-error injected
            const res = await window.axe.run(document, { resultTypes: ["violations"] });
            return res.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
          });
        }
        await page.screenshot({ path: join(out, `${slug}-${name}-${mode}.png`) });
        r[mode] = { errors, ...m, axe };
      } catch (e) {
        r[mode] = { error: String(e).slice(0, 400), errors };
      }
      await ctx.close();
    }
  }
  await browser.close();
  return result;
}

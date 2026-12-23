import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import { capabilityLayers } from "@/content/capabilities";
import { FLOWS } from "@/content/flows";

/*
 * Small promises that belong to no single page: the film grain rests
 * everywhere but the home page, the capability layers can all be read without
 * scripting, and fifteen flows on a phone can be scanned before they are read.
 */

test("the film grain moves on the home page and rests on every other", async ({ page }) => {
  const grain = () =>
    page.locator(".grain").evaluate((e) => {
      const c = getComputedStyle(e);
      return { name: c.animationName, there: c.backgroundImage.includes("feTurbulence") && +c.opacity > 0 };
    });
  await page.goto("/");
  expect(await grain()).toEqual({ name: "grain", there: true });
  for (const p of ["/services/seo", "/industries/healthcare", "/capabilities", "/research"]) {
    await page.goto(p);
    expect(await grain(), p).toEqual({ name: "none", there: true });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.locator(".grain").evaluate((e) => e.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
});

for (const width of [1440, 390])
  test(`without scripting every capability layer stands open at ${width}`, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 900 }, baseURL });
    const page = await ctx.newPage();
    await page.goto("/capabilities");
    const stack = page.locator("section[aria-labelledby='stack-title']");
    for (const l of capabilityLayers) {
      for (const text of [l.question, l.summary, ...l.capabilities.map((c) => c.line)]) {
        const el = stack.getByText(text, { exact: true }).locator("visible=true").first();
        await expect(el, text).toBeVisible();
        expect(await el.evaluate((e) => +getComputedStyle(e).opacity), text).toBeGreaterThan(0.9);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await ctx.close();
  });

test("on a phone the closed capability layers are out of reach until they are opened", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/capabilities");
  const [first, second] = capabilityLayers;
  const stack = page.locator("section[aria-labelledby='stack-title']");
  const line = (t: string) => stack.locator("[class*='inline']").getByText(t, { exact: true });
  await expect(line(first.summary)).toBeVisible();
  await expect(line(second.summary)).toBeHidden();
  await stack.getByRole("button", { name: second.layer }).click();
  await expect(line(second.summary)).toBeVisible();
  await expect(line(first.summary)).toBeHidden();
});

test("fifteen flows fold on a phone, open one at a time, and stand open on a desktop and without scripting", async ({ page, browser, baseURL }) => {
  const f = FLOWS[0];
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/automations");
  const card = page.locator(`#flow-${f.id}`);
  const fold = card.getByRole("button", { name: /steps, and where a person decides/ });
  await expect(fold).toHaveAttribute("aria-expanded", "false");
  await expect(card.getByText(f.person)).toBeHidden();
  expect(await page.locator("#library").evaluate((e) => e.getBoundingClientRect().height)).toBeLessThan(8500);
  await expect(async () => {
    if ((await fold.getAttribute("aria-expanded")) === "false") await fold.click();
    await expect(card.getByText(f.person)).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(card.locator("ol").last().locator("li").filter({ hasText: f.steps[0].says })).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(fold).toBeHidden();
  await expect(page.locator(`#flow-${FLOWS[1].id}`).getByText(FLOWS[1].person)).toBeVisible();

  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, baseURL });
  const bare = await ctx.newPage();
  await bare.goto("/automations");
  for (const x of FLOWS) await expect(bare.locator(`#flow-${x.id}`).getByText(x.person)).toBeVisible();
  await ctx.close();
});

test("the crowd is painted as pixels: a call per dot froze Safari's engine", async ({ page }) => {
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype;
    const fill = proto.fillRect;
    const w = window as unknown as { calls: number };
    w.calls = 0;
    proto.fillRect = function (...a) {
      w.calls++;
      return fill.apply(this, a);
    };
  });
  await page.goto("/services/cro");
  const crowd = page.locator("#main canvas, main canvas").last();
  await crowd.scrollIntoViewIfNeeded();
  await expect.poll(() => crowd.evaluate((c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(c.width / 2, c.height / 2, 1, 1).data[3]), { timeout: 15_000 }).toBeGreaterThan(0);
  expect(await page.evaluate(() => (window as unknown as { calls: number }).calls)).toBeLessThan(2000);
});

test("no stylesheet divides container units through an angle: Firefox drops it and Safari turns the result over", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".css"));
  expect(files.length).toBeGreaterThan(50);
  const wrong = files.filter((f) => /atan2\([^;]*\b[\d.]+(cq|v)[a-z]+/.test(readFileSync(join("src", f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));
  expect(wrong).toEqual([]);
});

test("with reduced motion the gradient's one frame is kept, so it cannot turn black", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/services/web-design");
  const field = page.locator('[data-gl="live"] canvas').first();
  await page.locator("#wall").scrollIntoViewIfNeeded();
  await expect(field).toBeAttached({ timeout: 15_000 });
  expect(await field.evaluate((c: HTMLCanvasElement) => c.getContext("webgl")!.getContextAttributes()!.preserveDrawingBuffer)).toBe(true);
});

test("no page fetches a reading or display serif ahead of its own styles", async ({ request }) => {
  for (const p of ["/", "/start", "/insights", "/services/content-marketing", "/industries/hospitality-luxury"]) {
    const fonts = (await (await request.get(p)).text()).match(/<link[^>]*as="font"[^>]*>/g) ?? [];
    expect(fonts.length, p).toBeGreaterThan(0);
    expect(fonts.join(" "), p).not.toMatch(/newsreader|instrument_serif/);
  }
});

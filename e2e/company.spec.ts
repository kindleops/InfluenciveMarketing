import path from "node:path";
import { test, expect, type Page } from "@playwright/test";

/*
 * The pillar and company pages, brought to the homepage's standard: each
 * renders with one h1, its demonstration plays once in view and can be
 * paused, reduced motion shows the finished state with nothing playing,
 * phones fit with no sideways scroll, and axe finds nothing serious once
 * the demonstrations have reached their end state.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");

/** Pages whose hero is a short film with a play/pause control. */
const FILMS = ["/build", "/automate", "/grow", "/capabilities", "/managed-services", "/approach", "/about", "/work"];
/** Every page in the family. */
const PAGES = [...FILMS, "/automations", "/architect", "/intelligence", "/start"];

async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
}

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function seriousAxe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 120)}`).slice(0, 3).join(", ")}`);
}

/** Scroll through once so lazy parts render, then return to the top. */
async function traverse(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 700) await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.evaluate(() => window.scrollTo(0, 0));
}

test.describe("company pages", () => {
  for (const path of PAGES) {
    test(`${path} renders with one h1`, async ({ page }) => {
      await skipIntro(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toBeVisible();
    });
  }

  for (const path of FILMS) {
    test(`${path}: the demonstration plays in view and holds when paused`, async ({ page }) => {
      await skipIntro(page);
      await page.goto(path);
      const control = page.locator("main [data-film-control]").first();
      await control.scrollIntoViewIfNeeded();
      await expect(control).toHaveAttribute("aria-label", "Pause", { timeout: 8000 });
      await control.click();
      await expect(control).toHaveAttribute("aria-label", "Play");
      // Let a number already running to its value settle (useTween, under a second).
      await page.waitForTimeout(900);
      const figure = page.locator("main section").filter({ has: page.locator("[data-film-control]") }).first();
      const before = await figure.innerText();
      await page.waitForTimeout(3200);
      expect(await figure.innerText(), "a paused film does not move on").toBe(before);
      await control.click();
      await expect(control).toHaveAttribute("aria-label", "Pause");
    });

    test(`${path}: with reduced motion the finished state is simply there`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await skipIntro(page);
      await page.goto(path);
      await page.waitForTimeout(400);
      await expect(page.locator("main [data-film-control]")).toHaveCount(0);
      await expect(page.locator("main figure").first()).toBeVisible();
    });
  }

  for (const width of [390, 320]) {
    test(`at ${width}px every page fits with no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await skipIntro(page);
      for (const path of PAGES) {
        await page.goto(path);
        await traverse(page);
        expect(await overflow(page), path).toBeLessThanOrEqual(0);
      }
    });
  }

  for (const [label, viewport] of [
    ["1440", { width: 1440, height: 900 }],
    ["390", { width: 390, height: 844 }],
  ] as const) {
    test(`at ${label}px axe finds nothing serious once the demonstrations rest at their end`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.setViewportSize(viewport);
      // Reduced motion rests every film on its last beat: the end state.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await skipIntro(page);
      for (const path of PAGES) {
        await page.goto(path);
        await traverse(page);
        await page.waitForTimeout(300);
        expect(await seriousAxe(page), path).toEqual([]);
      }
    });
  }

  test("a film played through to its end also passes axe", async ({ page }) => {
    test.setTimeout(90_000);
    await skipIntro(page);
    await page.goto("/managed-services");
    const control = page.locator("main [data-film-control]").first();
    await control.scrollIntoViewIfNeeded();
    await expect(control).toHaveAttribute("aria-label", "Replay", { timeout: 40_000 });
    expect(await seriousAxe(page)).toEqual([]);
  });
});

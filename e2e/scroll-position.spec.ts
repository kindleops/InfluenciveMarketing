import { expect, test } from "@playwright/test";

/*
 * The smooth scroller must not take a reader's place away: an early scroll on
 * the first load stays put, Back returns to where the reader was, and only a
 * link to another page starts at the top.
 */
const PAGE = "/services/local-seo";

test.describe("scroll position", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  });

  test("a scroll made before the scripts start is kept", async ({ page }) => {
    // Scripts are held back until the reader has scrolled.
    let release = () => {};
    const gate = new Promise<void>((r) => (release = r));
    await page.route(/\/_next\/static\/.*\.js/, async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto(PAGE, { waitUntil: "commit" });
    await page.locator("footer").waitFor({ state: "attached" });
    await expect.poll(async () => {
      await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));
      return page.evaluate(() => Math.round(window.scrollY));
    }).toBe(1200);
    release();
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveClass(/lenis/);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  });

  test("a link opens at the top and Back returns to the place left", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveClass(/lenis/);
    const link = page.locator('main a[href^="/services/local-seo/"]').first();
    await link.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 300, behavior: "instant" }));
    await page.waitForTimeout(300);
    const left = await page.evaluate(() => window.scrollY);
    expect(left).toBeGreaterThan(500);
    await link.click();
    await page.waitForURL(/\/services\/local-seo\/.+/);
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBeLessThan(5);
    await page.goBack();
    await page.waitForURL(new RegExp(`${PAGE}$`));
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBeGreaterThan(left - 400);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(left - 400);
  });
});

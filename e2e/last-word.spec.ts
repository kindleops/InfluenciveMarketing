import { expect, test } from "@playwright/test";

/*
 * Two rules of the page kit that no single page shows at a glance: the last
 * word of a page is never larger than its title, and a page fetches only the
 * typefaces its own text is set in (a link in the header brings the preloads
 * of the page it leads to, so one careless declaration reaches all of them).
 */

const PAGES = ["/alternatives", "/compare/retainer-vs-project", "/solutions/rebrand", "/use-cases", "/industries/real-estate", "/managed-services", "/approach", "/services/web-design", "/services/seo/home-services", "/answers", "/industries/hospitality-luxury"];

test.describe("the last word of a page", () => {
  for (const [width, height] of [[1440, 900], [1366, 641], [390, 844]] as const) {
    test(`is no larger than the title at ${width} by ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const path of PAGES) {
        await page.goto(path);
        const [title, last] = await page.evaluate(() => {
          const size = (selector: string) => parseFloat(getComputedStyle(document.querySelector(selector)!).fontSize);
          return [size("main h1"), size("[data-page-close] h2")];
        });
        expect(last, path).toBeLessThanOrEqual(title + 0.5);
      }
    });
  }
});

test("a page without a serif or an italic fetches neither", async ({ page }) => {
  for (const path of ["/solutions/lead-generation", "/services/workflow-automation", "/industries/home-services"]) {
    const fonts: string[] = [];
    const note = (r: { url(): string }) => /\.woff2/.test(r.url()) && fonts.push(r.url().split("/").pop()!);
    page.on("request", note);
    await page.goto(path, { waitUntil: "networkidle" });
    page.off("request", note);
    expect(fonts.length, path).toBeGreaterThan(0);
    expect(fonts.join(" "), path).not.toMatch(/newsreader|instrument_serif|italic|archivo/);
  }
});

import { expect, test } from "@playwright/test";
import { INSTRUMENT } from "../src/content/instruments";
import { published } from "../src/seo/registry";

/**
 * The consultant and the systems pages send visitors to a service's
 * demonstration by anchor and by title. Both must be what the page has.
 */
test("every service names its demonstration", () => {
  expect(Object.keys(INSTRUMENT).sort()).toEqual(published.services.map((p) => p.slug).sort());
});

for (const [slug, i] of Object.entries(INSTRUMENT))
  test(`/services/${slug}#${i.anchor} is there, under the title we give it`, async ({ page }) => {
    await page.goto(`/services/${slug}`, { waitUntil: "domcontentloaded" });
    const section = page.locator(`main [id="${i.anchor}"]`);
    await expect(section).toHaveCount(1);
    const title = await section.locator("h2").first().evaluate((h) => h.textContent!.replace(/\s+/g, " ").trim());
    expect(title.replace(/\s/g, "")).toBe(i.title.replace(/\s/g, ""));
  });

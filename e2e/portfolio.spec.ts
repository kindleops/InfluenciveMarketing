import { test, expect } from "@playwright/test";

/*
 * Proprietary portfolio entries stay private until the founder releases
 * them: no route, no listing, no sitemap entry, no search result. Seven were
 * released on 2026-12-12 (see e2e/work-showcases.spec.ts); these were not.
 */
const UNRELEASED = ["data-acquisition", "trading-infrastructure"];

test("unreleased portfolio entries have no route, listing or sitemap entry", async ({ request }) => {
  for (const slug of UNRELEASED) {
    const res = await request.get(`/work/${slug}`);
    expect(res.status(), `/work/${slug}`).toBe(404);
  }
  const index = await (await request.get("/work")).text();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const slug of UNRELEASED) {
    expect(index, `/work lists ${slug}`).not.toContain(`/work/${slug}"`);
    expect(sitemap, `sitemap lists ${slug}`).not.toContain(`/work/${slug}<`);
  }
});

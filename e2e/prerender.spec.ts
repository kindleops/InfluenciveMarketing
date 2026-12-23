import { test, expect } from "@playwright/test";

/*
 * The public site is built once and served as files. A single request-time
 * call in a file every route shares (the root layout or not-found) would turn
 * all of it into pages made on demand, with nothing to see but a slower site.
 */
test("every public page is prerendered and can be cached", async ({ request }) => {
  test.setTimeout(120_000);
  const pages = [...(await (await request.get("/sitemap.xml")).text()).matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname);
  expect(pages.length).toBeGreaterThan(200);
  const onDemand: string[] = [];
  const queue = [...pages];
  await Promise.all(
    [0, 1, 2, 3].map(async () => {
      for (let p = queue.shift(); p; p = queue.shift()) if (!/s-maxage=\d{4,}/.test((await request.get(p)).headers()["cache-control"] ?? "")) onDemand.push(p);
    }),
  );
  expect(onDemand).toEqual([]);
});

test("an unknown address in a private area is a working 404 under the strict policy", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  const blocked: string[] = [];
  page.on("console", (m) => /Content Security Policy/i.test(m.text()) && blocked.push(m.text()));
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/workspace/nowhere/at-all", "/portal/nowhere", "/account/nowhere", "/p/not-a-token/more"]) {
    const res = await page.goto(path, { waitUntil: "networkidle" });
    expect(res?.status(), path).toBe(404);
    expect(res?.headers()["cache-control"], path).toMatch(/no-store/);
    expect(res?.headers()["content-security-policy"], path).toMatch(/'nonce-/);
    await expect(page.locator("main h1"), path).toContainText("This page is not part of");
    await expect(page, path).toHaveTitle(/^Page not found/);
    // Scripts run: the menu opens.
    await page.getByRole("button", { name: /menu/i }).first().click();
    await expect(page.getByRole("dialog").first(), path).toBeVisible();
  }
  expect(blocked).toEqual([]);
});

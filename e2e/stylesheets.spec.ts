import { test, expect, type Page } from "@playwright/test";

/*
 * Production stylesheet integrity. A page that loads without its CSS
 * (overlapping navigation, unstyled hero) is the failure this guards: every
 * stylesheet a page references must load, on a direct load, after a refresh
 * and after client-side navigation.
 */
const ROUTES = ["/", "/services/frontend-development", "/services/seo", "/industries/hospitality-luxury", "/solutions", "/managed-services", "/intelligence", "/sign-in"];

async function sheetsLoaded(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((l) => ({ href: l.href, ok: !!l.sheet })),
  );
}

/** Routes outside the site chrome (no site header by design). */
const NO_CHROME = new Set(["/sign-in"]);

/**
 * The header is laid out (fixed or sticky with the brand and nav on one row),
 * not a stack of raw links. Pages without the site chrome must still carry the
 * stylesheet's page background and typeface rather than browser defaults.
 */
async function headerStyled(page: Page) {
  return page.evaluate((noChrome) => {
    if (noChrome.includes(location.pathname)) {
      const b = getComputedStyle(document.body);
      return b.backgroundColor !== "rgba(0, 0, 0, 0)" && b.backgroundColor !== "rgb(255, 255, 255)" && !/^\s*(?:"?Times|serif)/i.test(b.fontFamily);
    }
    const h = document.querySelector("header");
    if (!h) return false;
    const pos = getComputedStyle(h).position;
    return (pos === "fixed" || pos === "sticky") && h.getBoundingClientRect().height < 160;
  }, [...NO_CHROME]);
}

for (const route of ROUTES) {
  test(`${route}: every stylesheet loads on direct load and after refresh`, async ({ page }) => {
    const failed: string[] = [];
    page.on("response", (r) => {
      if (/\.css(\?|$)/.test(r.url()) && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
    });
    page.on("requestfailed", (r) => {
      // A prefetch cancelled by the reload itself (ERR_ABORTED) is not a missing stylesheet;
      // a stylesheet the page needs and cannot get still fails the status and `sheet` checks.
      if (/\.css(\?|$)/.test(r.url()) && !/ERR_ABORTED/.test(r.failure()?.errorText ?? "")) failed.push(`failed ${r.url()} ${r.failure()?.errorText}`);
    });
    for (const pass of ["load", "reload"]) {
      if (pass === "load") await page.goto(route, { waitUntil: "load" });
      else await page.reload({ waitUntil: "load" });
      const sheets = await sheetsLoaded(page);
      expect(sheets.length, `${route} ${pass}: stylesheets referenced`).toBeGreaterThan(0);
      expect(sheets.filter((s) => !s.ok).map((s) => s.href), `${route} ${pass}: stylesheets not applied`).toEqual([]);
      expect(await headerStyled(page), `${route} ${pass}: header is styled`).toBe(true);
    }
    expect(failed).toEqual([]);
  });
}

test("client-side navigation to managed services and solutions keeps styles", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  for (const href of ["/managed-services", "/solutions"]) {
    const link = page.locator(`a[href="${href}"]`).first();
    await link.evaluate((a: HTMLAnchorElement) => a.click());
    await page.waitForURL((u) => u.pathname === href);
    await page.waitForLoadState("networkidle");
    expect(await headerStyled(page), `${href}: header styled after client navigation`).toBe(true);
    const sheets = await sheetsLoaded(page);
    expect(sheets.filter((s) => !s.ok).map((s) => s.href)).toEqual([]);
    const h1 = page.locator("h1#page-title");
    await expect(h1).toBeVisible();
    // A styled hero heading is set larger than body text.
    const size = await h1.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(size, `${href}: hero heading is styled`).toBeGreaterThan(28);
  }
});

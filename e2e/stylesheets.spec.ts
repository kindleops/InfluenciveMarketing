import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import postcss from "postcss";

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

/*
 * The CSS compiler folds translate, rotate and scale into transform. In a rule
 * that sets one of them and a plain transform after it, the first is dropped
 * without a word: the section dock sat half its width off centre that way.
 */
test("no rule sets translate, rotate or scale and then a transform that would drop it", () => {
  const lost: string[] = [];
  for (const file of execSync("git ls-files 'src/**/*.css'").toString().trim().split("\n")) {
    postcss.parse(readFileSync(file, "utf8")).walkRules((rule) => {
      const decls = rule.nodes.filter((n) => n.type === "decl");
      const at = decls.findLastIndex((d) => d.prop === "transform" && !d.value.includes("var("));
      decls.slice(0, Math.max(at, 0)).forEach((d) => {
        if (/^(translate|rotate|scale)$/.test(d.prop) && d.value !== "none" && !d.value.includes("var(")) lost.push(`${file}:${d.source?.start?.line} ${rule.selector}`);
      });
    });
  }
  expect(lost).toEqual([]);
});

for (const width of [768, 1024, 1440]) {
  test(`the section dock is centred at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/industries/law-firms");
    const dock = page.getByRole("navigation", { name: "On this page" });
    await expect(async () => {
      await page.evaluate(() => window.scrollTo(0, 2500));
      await expect(dock).toBeVisible({ timeout: 1500 });
    }).toPass();
    await expect.poll(async () => dock.evaluate((e) => { const r = e.getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - document.documentElement.clientWidth / 2); })).toBeLessThan(2);
  });
}

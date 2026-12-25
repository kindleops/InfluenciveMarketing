import { test, expect, type Page } from "@playwright/test";

/*
 * A control answers wherever it is pressed. Light that spills over a button
 * looks right in every picture and still swallows the press, so the browser is
 * asked, point by point, who would get it.
 */

/** One page of every family. */
const ROUTES = [
  "/",
  "/services",
  "/services/ai-automation",
  "/services/backend-development",
  "/services/branding",
  "/services/seo",
  "/services/web-app-development",
  "/services/web-design/law-firms",
  "/services/paid-media/home-services",
  "/industries",
  "/industries/healthcare",
  "/solutions/lead-generation",
  "/use-cases",
  "/compare",
  "/locations/austin",
  "/locations/chicago",
  "/work",
  "/work/signpro",
  "/automations",
  "/managed-services",
  "/about",
  "/answers",
];

const SIZES = [
  { width: 1440, height: 900 },
  { width: 820, height: 1180 },
  { width: 390, height: 844 },
];

/** The links and buttons of the first screen that give part of their area away, and to what. */
const covered = (page: Page) =>
  page.evaluate(() => {
    const bar = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const lost: string[] = [];
    for (const e of document.querySelectorAll<HTMLElement>("main a[href], main button")) {
      const q = e.getBoundingClientRect();
      const whole = q.width >= 24 && q.height >= 24 && q.top >= bar && q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth;
      if (!whole || e.closest("[inert], [aria-hidden=true]") || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const over = new Set<string>();
      for (const x of [0.2, 0.5, 0.8])
        for (const y of [0.2, 0.5, 0.8]) {
          const got = document.elementFromPoint(q.left + q.width * x, q.top + q.height * y);
          // Another control on top is a design of its own, such as a tab over a picture that is a link.
          if (got && got !== e && !e.contains(got) && !got.closest("a, button, label, [role=dialog]")) over.add(`${got.tagName.toLowerCase()}.${String(got.className).slice(0, 40)}`);
        }
      if (over.size) lost.push(`"${(e.getAttribute("aria-label") ?? e.innerText).trim().slice(0, 40)}" under ${[...over].join(", ")}`);
    }
    return lost;
  });

for (const viewport of SIZES)
  test.describe(`${viewport.width} wide`, () => {
    test.use({ viewport, isMobile: viewport.width < 500, hasTouch: viewport.width < 900, contextOptions: { reducedMotion: "reduce" } });
    for (const route of ROUTES)
      test(`${route}: nothing lies over a control on the first screen`, async ({ page }) => {
        await page.goto(route);
        await expect(page.locator("h1")).toBeVisible();
        await expect.poll(() => covered(page)).toEqual([]);
      });
  });

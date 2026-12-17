import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { published, publishedCombos } from "@/seo/registry";

/*
 * The decision pages (src/components/decisions): service-by-industry pages,
 * solutions, use cases, comparisons and alternatives, and their indexes.
 * Each opens on a stage that plays a short film of the page's own subject
 * in the software the work is done in.
 *
 * This spec holds their contract: server-rendered with one h1 and a
 * breadcrumb, a stage of at least two scenes with words in the HTML, no
 * banned claims in the visible copy, the film that plays on its own and
 * pauses, reduced motion at rest, phones without overflow, and axe with no
 * serious or critical violations at desktop and phone widths once the films
 * have finished.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");

const DETAIL = [
  ...publishedCombos.map((c) => `/services/${c.service}/${c.industry}`),
  ...published.solutions.map((p) => `/solutions/${p.slug}`),
  ...published.useCases.map((p) => `/use-cases/${p.slug}`),
  ...published.compare.map((p) => `/compare/${p.slug}`),
  ...published.alternatives.map((p) => `/alternatives/${p.slug}`),
];
const HUBS = ["/use-cases", "/compare", "/alternatives"];
const ALL = [...DETAIL, ...HUBS];
/** One page of each template, for the slower checks. */
const SAMPLE = ["/services/seo/ecommerce", "/services/ai-automation/law-firms", "/solutions/rebrand", "/use-cases/website-migration", "/compare/seo-vs-ppc", "/alternatives/diy-website-builders", "/compare"];

const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i,
];

const stage = (page: Page) => page.locator("[data-stage]").first();
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 100)}`).slice(0, 3).join(", ")}`);
}

/**
 * Visible copy in main this family writes: without the interactive paid
 * search model (its inputs carry their own units) and without the FAQ
 * answers, which come unchanged from the content files.
 */
const copy = (page: Page) =>
  page.locator("main").evaluate((m) => {
    const c = m.cloneNode(true) as HTMLElement;
    c.querySelectorAll("figure, details, script, style, [aria-hidden='true']").forEach((x) => x.remove());
    return c.textContent ?? "";
  });

test.describe("decision pages, server-rendered", () => {
  for (const url of ALL) {
    test(`${url}: one h1, a breadcrumb and a stage with its scenes in the HTML`, async ({ request }) => {
      const res = await request.get(url);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      expect(html).toContain('aria-label="Breadcrumb"');
      expect(html).toContain("data-stage");
      expect((html.match(/role="tabpanel"/g) ?? []).length).toBeGreaterThanOrEqual(url === "/alternatives" ? 4 : 2);
    });
  }
});

test.describe("decision pages in the browser", () => {
  test.describe.configure({ mode: "parallel" });

  for (const url of ALL) {
    test(`${url}: fits a phone and says nothing banned`, async ({ page }) => {
      for (const width of [320, 390, 430]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(url, { waitUntil: "domcontentloaded" });
        expect(await overflow(page), `${url} at ${width}`).toBeLessThanOrEqual(0);
      }
      const text = await copy(page);
      for (const r of BANNED) expect(text, `${url}: ${r}`).not.toMatch(r);
    });
  }

  for (const url of SAMPLE) {
    test(`${url}: the film plays on its own, pauses, and rests at the end`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: "networkidle" });
      await stage(page).scrollIntoViewIfNeeded();
      await expect(stage(page)).toHaveAttribute("data-playing", "", { timeout: 10_000 });
      await expect(stage(page).locator('[role="tabpanel"][data-run]')).toHaveCount(1);
      await stage(page).getByRole("button", { name: "Pause" }).click();
      await expect(stage(page)).not.toHaveAttribute("data-playing", "");
      await expect(stage(page).locator('[role="tabpanel"][data-run]')).toHaveCount(0);
      await stage(page).getByRole("button", { name: /Play|Replay/ }).click();
      await expect(stage(page)).toHaveAttribute("data-playing", "");
      // The film ends on its last scene with a replay control.
      await expect(stage(page).getByRole("button", { name: "Replay" })).toBeVisible({ timeout: 40_000 });
      const tabs = stage(page).getByRole("tab");
      await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
      expect(await axe(page)).toEqual([]);
    });

    test(`${url}: reduced motion shows the finished frame and runs nothing`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(url, { waitUntil: "networkidle" });
      await stage(page).scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
      await expect(stage(page)).toHaveAttribute("data-still", "");
      const running = await stage(page).evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
      expect(running).toBe(0);
      expect(await axe(page)).toEqual([]);
    });
  }
});

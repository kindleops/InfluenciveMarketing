import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { published, publishedCombos } from "@/seo/registry";
import { CHAPTERS, type Visual } from "@/content/commercial/chapters";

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
 * have finished. Combo pages converted to chapters (content/commercial/
 * chapters) show three chapters, each with a different visual whose words
 * are all in the server HTML, then the measures as text.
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

async function axe(page: Page, exclude: string[] = []) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async (exclude) => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]], exclude: exclude.map((x) => [x]) }, { resultTypes: ["violations"] });
  }, exclude);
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
      // Chapters below the fold are still armed (dimmed until scrolled to);
      // their own tests run axe once every entrance has played.
      expect(await axe(page, ["#angle"])).toEqual([]);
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

/** Every word a visual shows, from its data: what the server HTML must hold. */
function visualWords(v: Visual): string[] {
  const skip = new Set(["type", "tone", "stamp", "surface", "own", "outside", "x", "y", "radius", "n"]);
  const out: string[] = [];
  const walk = (x: unknown, key = "") => {
    if (skip.has(key)) return;
    if (typeof x === "string") out.push(x);
    else if (Array.isArray(x)) x.forEach((y) => walk(y));
    else if (x && typeof x === "object") for (const [k, y] of Object.entries(x)) walk(y, k);
  };
  walk(v);
  return out;
}
const squash = (s: string) => s.replace(/\s+/g, " ").trim();
const CONVERTED = Object.keys(CHAPTERS).filter((k) => publishedCombos.some((c) => `${c.service}/${c.industry}` === k));

test.describe("combo pages in chapters", () => {
  test("at least one published combo page is converted", () => {
    expect(CONVERTED.length).toBeGreaterThan(0);
  });

  test.describe("server-rendered", () => {
    test.use({ javaScriptEnabled: false });
    for (const key of CONVERTED) {
      test(`/services/${key}: three chapters, three different visuals, every word in the HTML`, async ({ page }) => {
        await page.goto(`/services/${key}`);
        const angle = page.locator("#angle");
        await expect(angle.locator("h2")).toContainText("What changes about");
        const chapters = angle.locator("ol > li[data-visual]");
        await expect(chapters).toHaveCount(3);
        const types = await chapters.evaluateAll((els) => els.map((el) => el.getAttribute("data-visual")));
        expect(new Set(types).size).toBe(3);
        expect(types).toEqual(CHAPTERS[key].map((c) => c.visual.type));
        await expect(angle.locator("h3")).toHaveCount(4);
        // The measure instrument is replaced by the measures as plain rows.
        await expect(angle.locator('[role="tablist"]')).toHaveCount(0);
        const text = squash((await angle.textContent()) ?? "");
        const c = publishedCombos.find((x) => `${x.service}/${x.industry}` === key)!;
        for (const m of c.measures) expect(text).toContain(squash(m));
        for (const ch of CHAPTERS[key]) {
          expect(text).toContain(squash(ch.kicker));
          expect(text).toContain(squash(ch.title));
          for (const p of ch.body) expect(text).toContain(squash(p));
          for (const w of visualWords(ch.visual)) expect(text, `${key}: ${ch.visual.type}`).toContain(squash(w));
        }
        // Without script the visuals rest in their finished state.
        await expect(angle.locator("[data-arm], [data-in]")).toHaveCount(0);
      });
    }
  });

  for (const key of CONVERTED) {
    test(`/services/${key}: each visual plays once on screen and settles`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/services/${key}`, { waitUntil: "networkidle" });
      const visuals = page.locator("#angle ol > li[data-visual] > :last-child");
      for (let i = 0; i < 3; i++) {
        await visuals.nth(i).evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120 }));
        await expect(visuals.nth(i)).toHaveAttribute("data-in", "");
      }
      // Every entrance ends (nothing loops but the stage's slow colour drift,
      // marked data-ambient, which holds still under reduced motion). Polled,
      // so a busy machine's slower frames don't fail it.
      await expect
        .poll(
          () =>
            page.locator("#angle").evaluate(
              (el) =>
                el.getAnimations({ subtree: true }).filter((a) => {
                  const target = (a.effect as KeyframeEffect | null)?.target;
                  return a.playState === "running" && !target?.closest("[data-ambient]");
                }).length,
            ),
          { timeout: 8000, intervals: [500] },
        )
        .toBe(0);
      expect(await axe(page)).toEqual([]);
    });

    test(`/services/${key}: reduced motion shows every chapter finished, at desktop and phone widths`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/services/${key}`, { waitUntil: "networkidle" });
        await page.locator("#angle ol").first().scrollIntoViewIfNeeded();
        await expect(page.locator("#angle [data-arm], #angle [data-in]")).toHaveCount(0);
        const running = await page.locator("#angle").evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
        expect(running).toBe(0);
        expect(await axe(page), `${key} at ${width}`).toEqual([]);
      }
    });
  }
});

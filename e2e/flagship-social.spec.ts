import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { FRAMES } from "@/components/decisions/flagship/social/frames";
import { allowed, fullPlan, place, PLACES, REST, SLOTS, startPlan } from "@/components/decisions/flagship/social/model";
import { SHOOTS } from "@/components/decisions/flagship/social/shoots";
import { JOBS, TAKES } from "@/components/decisions/flagship/social/types";

/*
 * Social media's flagship (src/components/decisions/flagship/social): one day
 * of shooting on a light table, cut for the places it runs and into a month.
 *
 * The contract: a crop never shows what must stay out of the picture; a
 * month can be filled without a setup coming back within ten days; what
 * cannot do a job says so; the sheet, the month, the replies and the falloff
 * are in the HTML with an example line; every control works by pointer and
 * keyboard; reduced motion plays nothing; no horizontal overflow from 320 to
 * 1440; no serious or critical axe violations; nothing banned in its copy.
 */

const PAGE = "/services/social-media";
const ID = "#demo";
const INDUSTRIES = ["dental-medical-practices", "ecommerce", "home-services", "hospitality-luxury", "law-firms", "real-estate"];
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/,
];

const table = (page: Page) => page.locator(`${ID} [data-live]`);
async function open(page: Page, width = 1440, height = 1000, url = PAGE) {
  await page.setViewportSize({ width, height });
  await page.goto(url);
  await expect(page.locator("section [data-live]")).toHaveCount(1);
}
const pick = (page: Page, frame: string) => page.locator(`[data-frame="${frame}"]`).click();
const choose = (page: Page, value: string) => page.locator(`section input[value="${value}"]`).check({ force: true });
async function axe(page: Page, id: string) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async (sel) => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string }[] }[] }> } }).axe.run;
    return run({ include: [[sel]] }, { resultTypes: ["violations"] });
  }, id);
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 120)}`).slice(0, 3).join(", ")}`);
}

test.describe("the model", () => {
  for (const shoot of SHOOTS) {
    test(`${shoot.id}: every lead frame can run somewhere, and none shows what it must not`, () => {
      const F = FRAMES[shoot.id]!;
      for (const s of shoot.setups) {
        for (const t of TAKES) expect(F[`${s.key}-${t}`], `${s.key}-${t} has no geometry`).toBeTruthy();
        const cuts = shoot.places.map((p) => place(F, s.key, s.cover, PLACES[p]!));
        expect(cuts.some((c) => c.verdict === "runs"), `${s.key} runs nowhere`).toBe(true);
        for (const c of cuts) {
          expect(c.x).toBeGreaterThanOrEqual(-1e-6);
          expect(c.x + c.w).toBeLessThanOrEqual(1 + 1e-6);
          expect(c.y + c.h).toBeLessThanOrEqual(1 + 1e-6);
        }
        // The feed cut leads the month and the replies: it is always fit to show.
        expect(place(F, s.key, s.cover, PLACES.feed!).verdict, `${s.key} feed`).not.toBe("private");
      }
      const known = Object.keys(shoot.out);
      for (const f of Object.values(F)) for (const k of Object.keys(f.out)) expect(known).toContain(k);
    });
    test(`${shoot.id}: the month fills, every post has its job and its rest`, () => {
      const plan = fullPlan(shoot);
      expect(Object.keys(plan)).toHaveLength(SLOTS.length);
      for (const [i, key] of Object.entries(plan)) {
        expect(shoot.setups.find((s) => s.key === key)!.posts[SLOTS[Number(i)]!.job]).toBeTruthy();
        for (const [j, other] of Object.entries(plan)) if (i !== j && other === key) expect(Math.abs(SLOTS[Number(i)]!.day - SLOTS[Number(j)]!.day)).toBeGreaterThanOrEqual(REST);
      }
      const first = startPlan(shoot);
      const gaps = SLOTS.map((_, i) => i).filter((i) => !first[i]);
      expect(gaps.length).toBeGreaterThan(0);
      for (const i of gaps) expect(shoot.setups.some((s) => allowed(shoot, first, i, s.key) === "yes"), `slot ${i} has nothing to offer`).toBe(true);
    });
    test(`${shoot.id}: the copy keeps the house rules`, () => {
      const text = JSON.stringify(shoot);
      for (const b of BANNED) expect(text).not.toMatch(b);
      expect(shoot.setups.filter((s) => !JOBS.some((j) => s.posts[j]))).toHaveLength(1);
      for (const s of shoot.setups) for (const p of Object.values(s.posts)) expect(p.hook.split(" ").length, p.hook).toBeLessThanOrEqual(11);
      expect(shoot.example).toMatch(/invented/);
    });
  }
});

test.describe("the table", () => {
  test("a picked frame is cut for its places, and the crop has consequences", async ({ page }) => {
    await open(page);
    await expect(table(page).locator("[data-frame]")).toHaveCount(24);
    await pick(page, "parcel-c");
    const bench = page.locator(`${ID} [data-verdict]`).first();
    await expect(page.getByRole("heading", { name: "Packed to travel" })).toBeFocused();
    await choose(page, "map");
    await expect(bench).toHaveAttribute("data-verdict", "private");
    await expect(page.getByText("somebody’s front door")).toBeVisible();
    // Another exposure of the same thing is safe.
    await page.locator('section input[name="exposure"][value="b"]').check({ force: true });
    await expect(bench).toHaveAttribute("data-verdict", "runs");
    // The crop slides, by keyboard, and a bad crop is called one.
    await page.getByRole("button", { name: "Next setup" }).click();
    await page.getByRole("button", { name: "Previous setup" }).click();
    await page.getByRole("button", { name: "Previous setup" }).click();
    await page.getByRole("button", { name: "Previous setup" }).click();
    await expect(page.getByRole("heading", { name: "Half polished" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Previous setup" })).toBeFocused();
    const slide = page.getByRole("slider", { name: "Slide the crop" });
    await expect(bench).toHaveAttribute("data-verdict", "runs");
    await slide.focus();
    await slide.press("Home");
    await expect(bench).toHaveAttribute("data-verdict", "lost");
    await expect(page.getByText("The subject falls outside this shape.")).toBeVisible();
  });

  test("an opened frame fits its whole decision in one screen", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [w, h] of [[1440, 900], [1280, 720]] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/services/social-media");
      await expect(page.locator("section [data-live]")).toHaveCount(1);
      await page.locator("#shoot-title").evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 120, behavior: "instant" }));
      await page.locator('[data-frame="parcel-b"]').click();
      for (const place of ["reel", "map"]) {
        await page.locator(`input[name="place"][value="${place}"]`).check({ force: true });
        const box = await page.evaluate(() => [document.querySelector("[data-gate]")!.getBoundingClientRect().top, document.querySelector('[data-place] + [role="status"]')!.getBoundingClientRect().bottom]);
        expect(box[0], `frame, ${place} at ${w}`).toBeGreaterThanOrEqual(0);
        expect(box[1], `verdict, ${place} at ${w}`).toBeLessThanOrEqual(h);
      }
    }
  });
  test("a frame with no job says so, and going back returns to it", async ({ page }) => {
    await open(page);
    await pick(page, "window-a");
    await expect(page.getByText("No job at all.")).toBeVisible();
    await expect(page.getByRole("button", { name: /Put it in the month/ })).toHaveCount(0);
    await page.getByRole("button", { name: "All 24 frames" }).click();
    await expect(page.locator('[data-setup="window"]')).toBeFocused();
  });

  test("a post goes into the month and comes out again", async ({ page }) => {
    await open(page);
    const month = page.locator("#month");
    await expect(month).toContainText("Nine posts, all with a job");
    await month.getByRole("button", { name: /^Thursday, week two: open/ }).click();
    await month.locator("ul button").first().click();
    await expect(month).toContainText("Ten posts, all with a job");
    await month.getByRole("button", { name: "Take it out" }).click();
    await expect(month).toContainText("Nine posts, all with a job");
    await month.getByRole("radio", { name: "Every day" }).check({ force: true });
    await expect(month).toContainText("25 posts. Nine have a job.");
  });

  test("replies and money each have consequences", async ({ page }) => {
    await open(page);
    const replies = page.locator("#replies");
    await expect(replies.getByText("What we would do.")).toHaveCount(3);
    await replies.locator('input[name="reply-1"][value="here"]').check({ force: true });
    await expect(replies.getByText("What we would do.")).toHaveCount(2);
    await expect(replies).toContainText("would all have to be public");
    await page.getByRole("switch", { name: "Put money behind it" }).check({ force: true });
    await expect(page.locator("#reach")).toContainText("labeled as an ad");
  });
});

test.describe("the page", () => {
  test("arrives whole, and keeps what search engines read", async ({ request }) => {
    const html = await (await request.get(PAGE)).text();
    for (const t of ["One day of shooting", "Tallowmere Lamps is invented", "The month it fills", "Then people answer back", "How far a post carries by itself", "Channel strategy", "Can organic social generate leads for us?"]) expect(html).toContain(t);
    for (const t of ['"@type":"Service"', '"@type":"BreadcrumbList"', '"@type":"FAQPage"']) expect(html).toContain(t);
    for (const a of ["problem", "demo", "included", "process", "fit", "faq"]) expect(html).toContain(`id="${a}"`);
    for (const i of INDUSTRIES) expect(html).toContain(`/services/social-media/${i}`);
    expect(html).toMatch(/\/start\?need=/);
  });
  test("each industry page has its own shoot; an unknown one is a 404", async ({ request }) => {
    const names = new Set<string>();
    for (const i of INDUSTRIES) {
      const html = await (await request.get(`${PAGE}/${i}`)).text();
      expect(html).toContain("cut into a month.");
      const shoot = SHOOTS.find((s) => html.includes(s.example.split(",")[0]!));
      names.add(shoot!.id);
    }
    expect(names.size).toBe(6);
    expect((await request.get(`${PAGE}/nowhere`)).status()).toBe(404);
  });
  test("no overflow, no small targets, no serious axe violations", async ({ page }) => {
    test.slow();
    for (const w of [320, 390, 768, 1024, 1440]) {
      await open(page, w);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${w}`).toBeLessThanOrEqual(0);
      await pick(page, "brass-b");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${w}, picked`).toBeLessThanOrEqual(0);
      if (w === 390 || w === 1440) {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.waitForTimeout(700);
        expect(await axe(page, ID)).toEqual([]);
        await page.emulateMedia({ reducedMotion: "no-preference" });
      }
      if (w === 390) {
        const small = await page.locator(ID).evaluate((root) =>
          [...root.querySelectorAll<HTMLElement>("button, input")]
            .filter((e) => e.getClientRects().length)
            .map((e) => (e.closest("label") ?? e).getBoundingClientRect())
            .filter((r) => r.height < 43.5)
            .map((r) => `${Math.round(r.width)}x${Math.round(r.height)}`),
        );
        expect(small).toEqual([]);
      }
    }
  });
  test("reduced motion plays nothing", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await open(page);
    await pick(page, "socket-b");
    await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
    await ctx.close();
  });
  test("without script the sheet, the month and the replies stand finished", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(PAGE);
    await expect(page.locator("[data-frame]")).toHaveCount(24);
    await expect(page.locator("#month [data-lit]")).toHaveCount(9);
    await expect(page.locator("#replies blockquote")).toHaveCount(3);
    await expect(page.getByText("Pick up any frame.")).toBeHidden();
    await ctx.close();
  });
});

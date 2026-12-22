import path from "node:path";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { TESTS_BY_PAGE } from "@/components/decisions/flagship/crowd/data";
import { MAX_WEEKS, TESTS, binomial, buyers, end, mulberry, read, run, size, tally, thousand, type Plan } from "@/components/decisions/flagship/crowd/model";

/*
 * The conversion flagship (src/components/decisions/flagship/crowd): one test
 * as a crowd of visitors, called early or not, and then a thousand of the
 * same test, on /services/cro and its industry pages.
 *
 * The contract: the sample and its length are the textbook's; the draws are
 * exact and always the same; a change that does nothing is called about as
 * often as the plan allows when it is read once, and several times as often
 * when it is read every day; a change worth finding is found eight times in
 * ten; everything is server-rendered and labelled an example; the visitor can
 * size it, play it, call it, open any of the thousand; nothing plays under
 * reduced motion or off screen; it fits a phone; axe clean.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const PAGES = Object.entries(TESTS_BY_PAGE).map(([k, t]) => ({ k, t, url: k === "service" ? "/services/cro" : `/services/cro/${k}` }));
const BANNED = [/%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /our clients?\b/i, /\bproven\b/i, /studies show/i, /\bunlock/i, /\bleverage/i, /seamless/i, /—/];

const tool = (page: Page) => page.locator("#tool");
const stage = (page: Page) => page.locator("#tool [data-live]");
const day = (page: Page) => tool(page).getByRole("slider", { name: "Day of the test" });
const slide = (page: Page, name: RegExp) => tool(page).getByRole("slider", { name });

async function open(page: Page, url: string, reduced = true) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await expect(stage(page)).toBeVisible({ timeout: 20_000 });
}
async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  return page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe.run;
    const r = await run({ include: [["#tool"]] }, { resultTypes: ["violations"] });
    return r.violations.map((v) => `${v.impact} ${v.id} ${v.nodes[0]?.target}`);
  });
}

/** A phone's screen, the control in it, and what it changes: on screen together, and neither over the other. */
async function together(page: Page, control: Locator, result: Locator, turn: () => Promise<unknown>) {
  for (const block of ["start", "center", "end"] as const) {
    await control.evaluate((e, b) => e.scrollIntoView({ block: b, behavior: "instant" }), block);
    const was = await result.innerText();
    await turn();
    if (block === "start") await expect.poll(() => result.innerText()).not.toBe(was);
    const c = (await control.boundingBox())!;
    const r = (await result.boundingBox())!;
    expect(r.y, block).toBeGreaterThanOrEqual(0);
    expect(r.y + r.height, block).toBeLessThanOrEqual(845);
    expect(c.y, block).toBeGreaterThanOrEqual(0);
    expect(c.y + c.height <= r.y + 1 || r.y + r.height <= c.y + 1, `${block}: ${c.y}+${c.height} against ${r.y}+${r.height}`).toBe(true);
  }
}

/** A busy page hands an observer several entries at once, the oldest first: always give the instrument a stale one ahead of the real one. */
const late = (page: Page) =>
  page.addInitScript(() => {
    const Real = window.IntersectionObserver;
    window.IntersectionObserver = class extends Real {
      constructor(cb: IntersectionObserverCallback, o?: IntersectionObserverInit) {
        super((all, io) => cb(all[0].target.closest("#tool") ? [{ target: all[0].target, isIntersecting: true, intersectionRatio: 0.1 } as unknown as IntersectionObserverEntry, ...all] : all, io), o);
      }
    };
  });

test.describe("the crowd's statistics", () => {
  test("the sample is the two-proportion formula's, and the test runs whole weeks", () => {
    const plan: Plan = { rate: 62, lift: 6, daily: 2524, versions: 2 };
    const p1 = 0.062;
    const p2 = 0.068;
    const by = Math.ceil(((1.96 + 0.8416) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2))) / (p2 - p1) ** 2);
    const z = size(plan);
    expect(z.per).toBe(by);
    expect(z.runDays % 7).toBe(0);
    expect(z.arm).toBeGreaterThanOrEqual(z.per);
    expect(z.total).toBe(z.arm * 2);
    // A quarter of the change needs about sixteen times the crowd.
    const small = size({ ...plan, lift: 1.5 });
    expect(small.per / z.per).toBeGreaterThan(14);
    expect(small.per / z.per).toBeLessThan(17);
    // Every further version costs more than its own share.
    expect(size({ ...plan, versions: 3 }).per).toBeGreaterThan(z.per);
    expect(size({ ...plan, lift: 1, daily: 500 }).weeks).toBeGreaterThan(MAX_WEEKS);
  });

  test("draws are binomial: the mean and the spread are the distribution's", () => {
    const n = 1262;
    const p = 0.062;
    const draw = binomial(n, p);
    const rnd = mulberry(1);
    const xs = Array.from({ length: 40_000 }, () => draw(rnd()));
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const v = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length;
    expect(mean).toBeCloseTo(n * p, 0);
    expect(v / (n * p * (1 - p))).toBeGreaterThan(0.96);
    expect(v / (n * p * (1 - p))).toBeLessThan(1.04);
    expect(binomial(0, 0.5)(0.3)).toBe(0);
  });

  for (const { k, t } of PAGES) {
    test(`${k}: read once it is fooled as often as planned; read daily, several times as often; a real change is found`, () => {
      const z = size(t.plan);
      const nothing = thousand(t.plan, "nothing");
      expect(nothing).toHaveLength(TESTS);
      expect(thousand(t.plan, "nothing")[t.no - 1].cum).toEqual(nothing[t.no - 1].cum);
      expect(run(t.no, t.plan, "nothing").cum).toEqual(nothing[t.no - 1].cum);
      const once = tally(nothing, z, "once");
      const weekly = tally(nothing, z, "weekly");
      const daily = tally(nothing, z, "daily");
      // One in twenty, both ways, give or take what a thousand tests allow (three standard errors).
      expect(once.wins + once.losses).toBeGreaterThan(29);
      expect(once.wins + once.losses).toBeLessThan(71);
      expect(daily.wins).toBeGreaterThan(once.wins * 3);
      expect(weekly.wins).toBeGreaterThan(once.wins);
      expect(weekly.wins).toBeLessThan(daily.wins);
      const worth = thousand(t.plan, "worth");
      const found = tally(worth, z, "once");
      expect(found.wins).toBeGreaterThan(770);
      // Stopping on a good day overstates what the change is worth.
      expect(tally(worth, z, "daily").claimed).toBeGreaterThan(found.claimed);
      expect(tally(worth, z, "daily").claimed).toBeGreaterThan(t.plan.lift * 1.2);

      // The test shown first is one that fools a daily reader, as the page says.
      const shown = end(nothing[t.no - 1], z, "daily");
      expect(shown.call).toBe("win");
      expect(shown.day).toBeLessThan(z.runDays / 2);
      expect(read(nothing[t.no - 1], z, z.runDays).call).toBeNull();
    });
  }

  test("a run only ever gains buyers, and never more than it has visitors", () => {
    const plan = { rate: 200, lift: 40, daily: 400, versions: 4 };
    const z = size(plan);
    const r = run(9, plan, "worth");
    for (let a = 0; a < 4; a++)
      for (let d = 1; d <= r.days; d++) {
        expect(buyers(r, d, a)).toBeGreaterThanOrEqual(buyers(r, d - 1, a));
        expect(buyers(r, d, a) - buyers(r, d - 1, a)).toBeLessThanOrEqual(z.day);
      }
  });
});

test.describe("the crowd, server-rendered", () => {
  for (const { t, url } of PAGES) {
    test(`${url}: the test, its size, its first green day and the labelling are in the HTML`, async ({ request }) => {
      const html = (await (await request.get(url)).text()).replace(/<!-- -->/g, "");
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      const section = html.match(/<section id="tool"[\s\S]*?<\/section>/)![0];
      const z = size(t.plan);
      const words = section.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'");
      expect(words).toContain("Example business, simulated visitors");
      expect(words).toContain("How long does the test need?");
      expect(words).toContain(`${z.total.toLocaleString("en-US")} visitors.`);
      expect(words).toContain(t.was);
      expect(words).toContain(t.now);
      expect(words).toContain(`Day ${end(run(t.no, t.plan, "nothing"), z, "daily").day} of ${z.runDays}`);
      for (const b of BANNED) expect(words).not.toMatch(b);
      expect(html).toMatch(/href="\/start[^"]*"/);
    });
  }
});

test.describe("the crowd in the browser", () => {
  const HOME = "/services/cro";

  test("called early: the rest still arrive, and the gap is what it always was", async ({ page }) => {
    await open(page, HOME);
    await tool(page).getByRole("button", { name: "Ship it" }).click();
    await expect(day(page)).toHaveAttribute("aria-valuetext", "Day 21 of 21");
    await expect(tool(page)).toContainText("You called it on day 4.");
    await expect(tool(page)).toContainText("We made this change do nothing.");
    await tool(page).getByRole("button", { name: "Run it a thousand times" }).click();
    const z = size(TESTS_BY_PAGE.service.plan);
    const runs = thousand(TESTS_BY_PAGE.service.plan, "nothing");
    await expect(tool(page).getByRole("radio", { name: /Every day/ })).toBeChecked();
    await expect(tool(page)).toContainText(`${tally(runs, z, "daily").wins}`);
    await tool(page).getByRole("radio", { name: /Once, at the end/ }).check();
    await expect(tool(page)).toContainText("the one in twenty the plan allowed for");
    await tool(page).getByRole("radio", { name: /\+6 in 1,000/ }).check();
    await expect(tool(page)).toContainText("tests found the change");
    // Any of them opens again as a crowd.
    await tool(page).getByRole("button", { name: /^Open one of/ }).click();
    await expect(tool(page).getByRole("button", { name: "One test" })).toHaveAttribute("aria-pressed", "true");
    await expect(tool(page)).toContainText("We made this change worth +6.");
  });

  test("a mark in the thousand opens by pointer", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, HOME);
    await tool(page).getByRole("button", { name: "A thousand of it" }).click();
    const canvas = tool(page).getByRole("img", { name: /A thousand of the same test/ });
    await canvas.scrollIntoViewIfNeeded();
    const b = (await canvas.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2 + 3, b.y + b.height / 2 + 3);
    await expect(tool(page)).toContainText(/Test \d+, called a winner on day \d+\. Open it\./);
    await page.mouse.click(b.x + b.width / 2 + 3, b.y + b.height / 2 + 3);
    await expect(tool(page).getByRole("button", { name: "One test" })).toHaveAttribute("aria-pressed", "true");
  });

  test("the plan answers its sliders, by keyboard, and refuses a test nobody should run", async ({ page }) => {
    await open(page, HOME);
    const lift = slide(page, /Smallest change/);
    await lift.focus();
    await page.keyboard.press("ArrowRight");
    const next = size({ ...TESTS_BY_PAGE.service.plan, lift: 6.5 });
    await expect(tool(page)).toContainText(`${next.total.toLocaleString("en-US")} visitors.`);
    await page.keyboard.press("Home");
    await expect(tool(page)).toContainText("Don’t test it.");
    await expect(tool(page).getByRole("button", { name: "A thousand of it" })).toBeDisabled();
    await expect(day(page)).toBeDisabled();
    await lift.fill("8");
    const versions = slide(page, /Versions/);
    await versions.focus();
    await page.keyboard.press("End");
    await expect(tool(page)).toContainText("3 changes, B to D");
    await expect(tool(page).getByRole("img", { name: /^Between/ })).toHaveCount(3);
  });

  test("a day is chosen by hand, down to the first morning", async ({ page }) => {
    await open(page, HOME);
    await day(page).focus();
    await page.keyboard.press("Home");
    await expect(tool(page)).toContainText("Nobody has arrived yet.");
    await page.keyboard.press("ArrowRight");
    await expect(tool(page)).toContainText("Day 1 of 21");
    await page.keyboard.press("End");
    await expect(tool(page)).toContainText("so nothing ships");
  });

  test("software: sign-ups move at once and paid accounts are the question", async ({ page }) => {
    await open(page, "/services/cro/b2b-saas");
    await tool(page).getByRole("button", { name: "Sign-ups" }).click();
    await expect(tool(page)).toContainText("nobody has paid yet");
    await tool(page).getByRole("button", { name: "Paid accounts" }).click();
    await expect(tool(page)).toContainText("Is it over?");
  });

  test("it plays once on screen, pauses, and is at rest under reduced motion", async ({ page }) => {
    await late(page);
    await open(page, HOME, false);
    await tool(page).getByRole("img", { name: /visitors in one disc/ }).scrollIntoViewIfNeeded();
    await expect(tool(page).getByRole("button", { name: "Pause" })).toBeVisible();
    await tool(page).getByRole("button", { name: "Pause" }).click();
    await expect(tool(page).getByRole("button", { name: "Play", exact: true })).toBeVisible();
    const held = await day(page).inputValue();
    await page.evaluate(() => new Promise<void>((r) => { let n = 0; const f = () => (++n > 40 ? r() : requestAnimationFrame(f)); f(); }));
    expect(await day(page).inputValue()).toBe(held);

    await open(page, HOME);
    await expect(day(page)).toHaveValue("4");
    await expect(tool(page).getByRole("button", { name: "Pause" })).toHaveCount(0);
  });

  test("on a phone, the size of the test stays on screen with the sliders, and the tally with its choices", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, HOME);
    const dock = tool(page).locator("[class*='_dock']");
    for (const [name, key] of [[/per 1,000/, "ArrowRight"], [/worth shipping/, "ArrowRight"], [/Visitors a day/, "ArrowRight"], [/Versions/, "ArrowRight"]] as const) {
      const s = slide(page, name);
      await together(page, s, dock, () => s.press(key));
    }
    await open(page, HOME);
    await tool(page).getByRole("button", { name: "A thousand of it" }).click();
    for (const name of [/Every week/, /Once, at the end/, /in 1,000$/]) {
      const row = tool(page).locator("label", { has: page.getByRole("radio", { name }) });
      await together(page, row, dock, () => row.click());
    }
  });

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`${width}: nothing runs off the side; phone targets are 44px; the section stays short enough`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const { url } of PAGES) {
        await open(page, url);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        if (width < 500) {
          expect((await tool(page).boundingBox())!.height).toBeLessThan(width < 380 ? 2100 : 2000);
          for (const b of await tool(page).getByRole("button").all()) expect((await b.boundingBox())!.height, await b.innerText()).toBeGreaterThanOrEqual(43.5);
          for (const b of await tool(page).getByRole("slider").all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
        }
      }
    });
  }

  for (const width of [390, 1440]) {
    test(`${width}: axe finds nothing, in the crowd and in the thousand; no text under 11px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, HOME);
      expect(await axe(page)).toEqual([]);
      const small = await tool(page).evaluate((el) => {
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const out: string[] = [];
        for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent!.trim() && parseFloat(getComputedStyle(n.parentElement!).fontSize) < 11) out.push(n.textContent!);
        return out;
      });
      expect(small).toEqual([]);
      await tool(page).getByRole("button", { name: "A thousand of it" }).click();
      await expect(tool(page)).toContainText("Each mark is a whole test.");
      expect(await axe(page)).toEqual([]);
    });
  }
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });
  test("the green day is there, with the crowd as a picture", async ({ page }) => {
    await page.goto("/services/cro");
    await expect(tool(page)).toContainText("Is it over?");
    await expect(tool(page).locator("noscript img, img")).toHaveCount(1);
  });
});

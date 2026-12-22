import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { ACCOUNTS } from "@/components/decisions/flagship/paid/accounts";
import { WEEKS, YOURS, first, house, measure, money, roomIn, season, stepOf, total, turn, untouched, upTo } from "@/components/decisions/flagship/paid/model";

/*
 * The paid media flagship (src/components/decisions/flagship/paid): twelve
 * weeks of one example account's money, on /services/paid-media and every one
 * of its industry pages. The house ran eight weeks; the last four are the
 * visitor's.
 *
 * The contract: a model that always gives the same season, never spends or
 * books more than there is, and charges more for every next booking; the whole
 * season server-rendered and labelled an example; money moved by drag, by
 * keyboard and by a price; ads, searches and pages changed; a replay that
 * starts on screen, waits off screen and stops for the visitor; reduced motion
 * at rest; nothing that reads as a claim; no overflow; axe clean.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const KEYS = Object.keys(ACCOUNTS);
const url = (k: string) => (k === "service" ? "/services/paid-media" : `/services/paid-media/${k}`);
const HOME = url("home-services");
const LABEL = "Example business, simulated season";
const HONEST = "These figures come from a simple invented model. They are not a forecast.";
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients?\b/i, /we've helped/i, /\bproven\b/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /#1\b/, /\bnumber one\b/i, /\brank(s|ed)? first\b/i, /—/,
];
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

const root = (page: Page) => page.locator("#season");
const stage = (page: Page) => page.locator("#season [data-live]");
const wall = (page: Page) => root(page).getByRole("group", { name: /by ad$/ });
const seg = (page: Page, i: number) => root(page).locator(`[data-seg][data-i="${i}"]`);
const seam = (page: Page, i: number) => root(page).locator('input[type="range"]').nth(i);
const status = (page: Page) => root(page).getByRole("status");
const weeks = (page: Page) => root(page).locator("ol > li");
const run = (page: Page) => root(page).locator("[data-run]");
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function open(page: Page, to = HOME, reduced = true) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(to, { waitUntil: "domcontentloaded" });
  await expect(stage(page)).toBeVisible({ timeout: 15_000 });
}

test.describe("the season's model", () => {
  for (const k of KEYS) {
    test(`${k}: the same season every time, inside its budget and its room`, () => {
      const a = ACCOUNTS[k];
      expect(a.weeks).toHaveLength(WEEKS);
      expect(season(a, house(a))).toEqual(season(a, house(a)));
      for (const plan of [house(a), untouched(a)]) {
        season(a, plan).forEach((r, w) => {
          expect(r.spent, `week ${w + 1} spent`).toBeLessThanOrEqual(a.budget);
          expect(r.held).toBe(a.budget - r.spent);
          expect(r.booked, `week ${w + 1} booked`).toBeLessThanOrEqual(roomIn(a, w));
          expect(r.booked).toBe(Object.values(r.lines).reduce((n, l) => n + l.booked, 0));
        });
      }
      // The plan the page shows is worth showing: it books more than leaving the ads alone, in the model.
      expect(total(season(a, house(a))).booked).toBeGreaterThan(total(season(a, untouched(a))).booked);
      expect(ACCOUNTS[k].lines.every((l) => !l.ad?.url || /\.example/.test(l.ad.url))).toBe(true);
    });
  }

  test("more money on one ad always buys less than the money before it", () => {
    for (const k of KEYS) {
      const a = ACCOUNTS[k];
      for (const l of a.lines) {
        // Bookings are whole; the price of the next one shows the curve.
        let last = 0;
        for (let spend = stepOf(a); spend <= a.budget; spend += stepOf(a)) {
          const st = first(a);
          for (const o of a.lines) st[o.id] = { ...st[o.id], spend: o.id === l.id ? spend : 0 };
          const next = measure(a, st, 0).lines[l.id].next;
          if (next == null) break;
          expect(next, `${k} ${l.id} at ${spend}`).toBeGreaterThanOrEqual(last);
          last = next;
        }
      }
    }
  });

  test("learning, tired pictures, struck searches and approvals do what the page says", () => {
    const a = ACCOUNTS["home-services"];
    const st = first(a);
    const l = a.lines.find((x) => x.terms)!;
    const moved = turn(a, st, [{ do: "spend", to: { [l.id]: Math.round(st[l.id].spend * 1.5) } } as never]);
    expect(moved[l.id].learning).toBe(true);
    const social = a.lines.find((x) => x.tires)!;
    const rs = season(a, a.weeks.map(() => []));
    expect(rs[11].lines[social.id].fresh).toBeLessThan(rs[1].lines[social.id].fresh);
    // Striking a search that never books frees money for the ones that do.
    const waste = l.terms!.find((t) => !t.books)!;
    const cut = turn(a, st, [{ do: "strike", id: l.id, q: waste.q }]);
    expect(measure(a, cut, 1).lines[l.id].wasted).toBeLessThan(measure(a, turn(a, st, []), 1).lines[l.id].wasted);
    // Law firm ads wait a week for review.
    const law = ACCOUNTS["law-firms"];
    expect(law.review.weeks).toBe(1);
    const pic = law.lines.find((x) => (x.creative?.length ?? 0) > 1)!;
    const asked = turn(law, first(law), [{ do: "fresh", id: pic.id }]);
    expect(asked[pic.id].art).toBe(0);
    expect(turn(law, asked, [])[pic.id].art).toBe(1);
  });

  test("one price for the next booking spends no more than the budget, and more as it rises", () => {
    for (const k of KEYS) {
      const a = ACCOUNTS[k];
      const st = first(a);
      const mean = total(season(a, house(a)), 0);
      const at = (n: number) => Object.values(upTo(a, st, 0, (mean.spent / mean.booked) * n, stepOf(a))).reduce((x, y) => x + y, 0);
      expect(at(0.4)).toBeLessThanOrEqual(at(1));
      expect(at(1)).toBeLessThanOrEqual(at(3));
      expect(at(3)).toBeLessThanOrEqual(a.budget);
    }
  });
});

test.describe("the season, server-rendered", () => {
  for (const k of KEYS) {
    test(`${url(k)}: the account, its ads, eight weeks and the example labelling are in the HTML`, async ({ request }) => {
      const a = ACCOUNTS[k];
      const res = await request.get(url(k));
      expect(res.status()).toBe(200);
      const html = (await res.text()).replace(/<!-- -->/g, "");
      expect(html).toContain('id="season"');
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      expect(html).toContain(LABEL);
      expect(html).toContain("no partnership with them, or endorsement by them, is implied");
      expect(html).toContain(esc(a.rule.why));
      for (const l of a.lines) expect(html, l.name).toContain(esc(l.name));
      for (const w of a.weeks.slice(0, YOURS)) expect(html, w.on).toContain(esc(w.say));
      expect(html).toMatch(/href="\/start[^"]*"/);
    });
  }
});

test.describe("the season in the browser", () => {
  test("money moves by drag, by keyboard and by the desk, and the week runs on it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const a = ACCOUNTS["home-services"];
    await wall(page).scrollIntoViewIfNeeded();
    const start = +(await seam(page, 0).inputValue());

    // Drag the first seam left: its ad narrows, its neighbour takes the money.
    const grip = root(page).locator('input[type="range"] + span').first();
    const box = (await grip.boundingBox())!;
    const wide = (await seg(page, 0).boundingBox())!.width;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x - 90, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    const after = +(await seam(page, 0).inputValue());
    expect(after).toBeLessThan(start);
    await expect.poll(async () => (await seg(page, 0).boundingBox())!.width).toBeLessThan(wide - 60);

    // The keyboard moves the same seam a step at a time.
    await seam(page, 0).focus();
    await page.keyboard.press("ArrowRight");
    await expect(seam(page, 0)).toHaveValue(String(after + stepOf(a)));

    // The desk's plus takes from the ad whose next booking costs the most, and says so.
    await root(page).getByRole("button", { name: `Put ${money(stepOf(a))} into ${a.lines[0].name}` }).click();
    await expect(status(page)).toContainText(money(stepOf(a)));

    await expect(weeks(page)).toHaveCount(YOURS);
    await run(page).click();
    await expect(weeks(page)).toHaveCount(YOURS + 1);
    await expect(status(page)).toContainText("Week 9 ran.");
    await expect(weeks(page).first()).toContainText("You");
    await expect(weeks(page).first().locator("button")).toHaveAttribute("data-yours", "");
  });

  test("four weeks run without a change match the model; the house's plan can be watched; a past week opens", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const a = ACCOUNTS["home-services"];
    const alone = total(season(a, untouched(a)));
    const ours = total(season(a, house(a)));
    for (let w = 9; w <= 12; w++) await root(page).getByRole("button", { name: `Run week ${w}` }).click();
    await expect(root(page)).toContainText(`Your four weeks: ${alone.booked} ${a.unit.many} for ${money(alone.spent)}.`);
    await expect(root(page)).toContainText(`Our own plan books ${ours.booked} for ${money(ours.spent)}. ${HONEST}`);
    await root(page).getByRole("button", { name: "Watch how we would run them" }).click();
    await expect(root(page)).toContainText(`Our four weeks: ${ours.booked} ${a.unit.many} for ${money(ours.spent)}.`);
    await expect(root(page)).toContainText(HONEST);

    await weeks(page).last().locator("button").click();
    await expect(root(page)).toContainText("Week 1 of 12");
    await expect(status(page)).toContainText("As it ran");
    await root(page).getByRole("button", { name: "Back to the result" }).click();
    await root(page).getByRole("button", { name: "Run them again" }).click();
    await expect(weeks(page)).toHaveCount(YOURS);
    await expect(run(page)).toBeVisible();
  });

  test("a new picture, a struck search, a better page, a price and the platforms' own count", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const a = ACCOUNTS["home-services"];
    const i = a.lines.findIndex((l) => l.tires);
    await seg(page, i).locator("button").click();
    await expect(seg(page, i).locator("button")).toHaveAttribute("aria-pressed", "true");
    const head = await seg(page, i).innerText();
    await root(page).getByRole("button", { name: "Put up a new picture" }).click();
    await expect.poll(() => seg(page, i).innerText()).not.toBe(head);

    await seg(page, 0).locator("button").click();
    const waste = a.lines[0].terms!.find((t) => !t.books && !season(a, house(a)).at(YOURS - 1)!.lines[a.lines[0].id].struck.includes(t.q))!;
    const term = root(page).getByRole("button", { name: new RegExp(waste.q) }).last();
    await term.click();
    await expect(term).toHaveAttribute("aria-pressed", "true");

    const price = root(page).getByLabel(/^Buy on every ad until/);
    // The price it shows is where the money really stops, even in a week with no room left.
    expect(+(await price.inputValue())).toBeGreaterThan(+(await price.getAttribute("min"))!);
    await price.focus();
    await page.keyboard.press("Home");
    await expect(root(page).locator("[data-seg]").last()).not.toContainText("$0");

    const sw = root(page).getByRole("switch", { name: "Show platform claims" });
    await sw.click();
    await expect(sw).toHaveAttribute("aria-checked", "true");
    await expect(root(page)).toContainText(/The platform claims [\d,]+, the books show [\d,]+\./);
  });

  test("the replay starts on screen, waits off screen, and stops for the visitor", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, HOME, false);
    await expect(stage(page)).not.toHaveAttribute("data-auto", /./);
    await wall(page).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(stage(page)).toHaveAttribute("data-auto", "intro", { timeout: 10_000 });
    // Under way: a slow frame may lay two weeks at once, so any number between two and all of them will do.
    const laid = () => weeks(page).count();
    await expect.poll(async () => { const n = await laid(); return n >= 2 && n < YOURS; }, { timeout: 10_000 }).toBe(true);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    const n = await weeks(page).count();
    await page.waitForTimeout(3000);
    expect(await weeks(page).count()).toBe(n);
    await wall(page).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await root(page).getByRole("button", { name: "Stop" }).click();
    await expect(stage(page)).not.toHaveAttribute("data-auto", /./);
    await expect(weeks(page)).toHaveCount(YOURS);
    // It does not start again.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(200);
    await wall(page).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(1800);
    await expect(stage(page)).not.toHaveAttribute("data-auto", /./);
  });

  test("on a phone a tap on Run shows what it did without scrolling, and the ledger opens from four weeks to all of them", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const a = ACCOUNTS["home-services"];
    const shown = () => weeks(page).evaluateAll((els) => els.filter((e) => e.checkVisibility()).length);
    await run(page).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await run(page).click();
    const left = total(season(a, untouched(a)).slice(0, YOURS + 1));
    const line = root(page).getByText(`You, after one week: ${left.booked} ${a.unit.many} for ${money(left.spent)}.`);
    await expect(line).toBeInViewport({ ratio: 1 });
    await expect(run(page)).toBeInViewport({ ratio: 1 });
    expect(await shown()).toBe(4);
    const more = root(page).getByRole("button", { name: "Show the five weeks before" });
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await more.click();
    expect(await shown()).toBe(YOURS + 1);
    // The threads run beside every row that is shown.
    const list = (await root(page).locator("#season-weeks").boundingBox())!;
    const cloth = (await root(page).locator("svg:has(pattern)").boundingBox())!;
    expect(Math.abs(list.y + list.height - (cloth.y + cloth.height))).toBeLessThan(3);
    // With the platforms' figures beside ours, every week keeps its words inside its own row.
    await root(page).getByRole("switch", { name: /platform claims/ }).click();
    const spill = await root(page).locator("#season-weeks li button").evaluateAll((els) =>
      els.flatMap((b) => {
        const r = b.getBoundingClientRect();
        const out = [...b.querySelectorAll("*")].some((c) => c.getBoundingClientRect().bottom > r.bottom + 1 || c.getBoundingClientRect().top < r.top - 1);
        return out || r.height < 44 ? [`${b.textContent} ${Math.round(r.height)}px`] : [];
      }),
    );
    expect(spill).toEqual([]);
    await root(page).getByRole("button", { name: "Show the last four weeks" }).click();
    expect(await shown()).toBe(4);
  });

  test("searches on the ads are shown whole, however narrow the ad", async ({ page }) => {
    for (const k of KEYS) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, url(k));
      for (const width of [1440, 834]) {
        await page.setViewportSize({ width, height: 900 });
        const cut = await wall(page).evaluate((el) =>
          [...el.querySelectorAll<HTMLElement>("button svg + i")].filter((i) => i.checkVisibility() && (i.scrollWidth > i.clientWidth + 1 || i.getBoundingClientRect().right > i.closest("button")!.getBoundingClientRect().right)).map((i) => i.textContent),
        );
        expect(cut, `${k} at ${width}`).toEqual([]);
      }
    }
  });

  test("reduced motion: the season is already there, and nothing plays", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await wall(page).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(1800);
    await expect(stage(page)).not.toHaveAttribute("data-auto", /./);
    await expect(weeks(page)).toHaveCount(YOURS);
    await expect(run(page)).toBeEnabled();
  });

  for (const k of KEYS) {
    test(`${url(k)}: labelled, only .example domains, nothing that reads as a claim, no overflow`, async ({ page }) => {
      await open(page, url(k));
      await expect(root(page).getByText(LABEL)).toBeVisible();
      const text = await root(page).evaluate((m) => {
        const c = m.cloneNode(true) as HTMLElement;
        c.querySelectorAll("script, style").forEach((x) => x.remove());
        return c.textContent ?? "";
      });
      for (const r of BANNED) expect(text, `${k}: ${r}`).not.toMatch(r);
      expect(text.match(/\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|io|co|us|ai|app)\b/gi) ?? []).toEqual([]);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await overflow(page), `${k} at ${width}`).toBeLessThanOrEqual(0);
      }
    });
  }

  for (const width of [1440, 390]) {
    test(`axe finds nothing serious at ${width}; on a phone every control is big enough to touch`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      await open(page);
      await page.addScriptTag({ path: AXE_PATH });
      const axe = () =>
        page.evaluate(async () => {
          const a = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
          const r = await a.run({ include: [["#season"]] }, { resultTypes: ["violations"] });
          return r.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
        });
      const small = () =>
        root(page).evaluate((el) =>
          [...el.querySelectorAll<HTMLElement>("button, input")].filter((b) => b.checkVisibility() && b.getBoundingClientRect().height > 1 && b.getBoundingClientRect().height < 43.5).map((b) => `${b.getAttribute("aria-label") ?? b.textContent} ${b.getBoundingClientRect().height}`),
        );
      for (const i of [0, 2]) {
        await seg(page, i).locator("button").click();
        expect(await axe(), `ad ${i + 1}`).toEqual([]);
        if (width < 500) expect(await small(), `ad ${i + 1}`).toEqual([]);
      }
      await root(page).getByRole("switch").click();
      for (let w = 9; w <= 12; w++) await root(page).getByRole("button", { name: `Run week ${w}` }).click();
      expect(await axe(), "after the last week").toEqual([]);
      if (width < 500) expect(await small()).toEqual([]);
    });
  }
});

import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { MONTHS } from "@/components/decisions/flagship/automation/months";
import { draft, replay, today } from "@/components/decisions/flagship/automation/replay";
import { good, type Kind, type Month } from "@/components/decisions/flagship/automation/types";

/*
 * Marketing automation's flagship (src/components/decisions/flagship/automation):
 * one month of inquiries, played under today's rules and under a draft.
 *
 * The contract: the same rules always give the same month; every rule has a
 * consequence, and being too strict or too quick costs something; both
 * halves, every reason and the change note are in the HTML with an example
 * line; every control works by pointer and keyboard; reduced motion plays
 * nothing; no horizontal overflow from 320 to 1440; no serious or critical
 * axe violations; nothing banned in its copy.
 */

const PAGE = "/services/marketing-automation";
const ID = "#demo";
const INDUSTRIES = ["b2b-saas", "ecommerce", "real-estate"];
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/,
];

const count = (m: Month, choice: readonly number[]) => replay(m, choice).filter(good).length;
const kinds = (m: Month, choice: readonly number[], kind: Kind) => replay(m, choice).filter((o) => o.kind === kind).length;
const change = (m: Month, key: string, to: number, from = draft(m)) => from.map((c, i) => (m.rules[i]!.key === key ? to : c));

async function open(page: Page, width = 1440, height = 1000, url = PAGE) {
  await page.setViewportSize({ width, height });
  await page.goto(url);
  await expect(page.locator("section [data-live]")).toHaveCount(1);
}
const choose = (page: Page, value: string) => page.locator(`section input[value="${value}"]`).check({ force: true });
const score = (page: Page) => page.locator("[data-tally]");
async function axe(page: Page, id: string) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async (sel) => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string }[] }[] }> } }).axe.run;
    return run({ include: [[sel]] }, { resultTypes: ["violations"] });
  }, id);
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 120)}`).slice(0, 3).join(", ")}`);
}

test.describe("the replay", () => {
  for (const m of MONTHS) {
    test(`${m.id}: the same rules give the same month, in order, with its reasons`, () => {
      expect(replay(m, draft(m))).toEqual(replay(m, draft(m)));
      m.rows.forEach((r, i) => i && expect(r.t, r.id).toBeGreaterThan(m.rows[i - 1]!.t));
      const people = new Set(m.people.map((p) => p.key));
      for (const choice of [today(m), draft(m)])
        for (const o of replay(m, choice)) {
          expect(o.len).toBeGreaterThan(0);
          expect(o.len).toBeLessThanOrEqual(1);
          expect(o.log.length).toBeGreaterThan(1);
          expect(new Set(o.log).size).toBe(o.log.length);
          if (o.to) expect(people).toContain(o.to);
        }
    });
    test(`${m.id}: a second message is never better off than the first one it was matched to`, () => {
      const every = m.rules.reduce<number[][]>((all, r) => all.flatMap((c) => r.options.map((_, j) => [...c, j])), [[]]);
      for (const choice of every)
        for (const [i, o] of replay(m, choice).entries()) if (o.kind === "joined") expect(o.to, `${m.rows[i]!.id} under ${choice}`).toBeTruthy();
    });
    test(`${m.id}: every rule changes the month, and the draft leaves work to do`, () => {
      for (const [i, r] of m.rules.entries()) {
        const seen = new Set(r.options.map((_, j) => JSON.stringify(replay(m, draft(m).map((c, k) => (k === i ? j : c))).map((o) => [o.kind, o.to, o.wait]))));
        expect(seen.size, `${r.key} has an option that does nothing`).toBeGreaterThan(1);
      }
      expect(count(m, draft(m))).toBeGreaterThan(count(m, today(m)));
      expect(count(m, change(m, "alarm", 1))).toBeGreaterThan(count(m, draft(m)));
      expect(kinds(m, change(m, "text", 0), "refused")).toBeGreaterThan(0);
      expect(kinds(m, draft(m), "refused")).toBe(0);
    });
    test(`${m.id}: too strict or too quick costs something`, () => {
      if (m.desk) {
        expect(kinds(m, change(m, "claim", 3), "passed")).toBeGreaterThan(kinds(m, draft(m), "passed") + 4);
        expect(kinds(m, change(m, "match", 2), "merged")).toBeGreaterThan(0);
      } else {
        expect(kinds(m, change(m, "again", 2), "lost")).toBeGreaterThan(kinds(m, draft(m), "lost"));
      }
    });
    test(`${m.id}: the copy keeps the house rules`, () => {
      const text = JSON.stringify([m, replay(m, today(m)), replay(m, draft(m))]);
      for (const b of BANNED) expect(text).not.toMatch(b);
      expect(m.example).toMatch(/^Example\..*invented/);
    });
  }
});

test.describe("the month", () => {
  const m = MONTHS[0]!;
  test("a rule is changed and the month answers", async ({ page }) => {
    await open(page);
    await page.locator('[data-row="l4"]').scrollIntoViewIfNeeded();
    await expect(score(page)).toHaveText(String(count(m, draft(m))), { timeout: 8000 });
    await choose(page, "alarm-1");
    await expect(score(page)).toHaveText(String(count(m, change(m, "alarm", 1))), { timeout: 8000 });
    await expect(page.locator('[data-row="l18"] [data-side="r"]').first()).not.toHaveAttribute("data-kind", "lost");
    await expect(page.locator('[data-row="l18"] [data-side="l"]').first()).toHaveAttribute("data-kind", "lost");
    // The note says so in words.
    await expect(page.getByText("Tell a person").last()).toBeVisible();
    // Too quick: they are passed around.
    await choose(page, "claim-3");
    await expect(page.getByRole("button", { name: /passed around until the manager took them/ })).toBeVisible();
    await page.getByRole("button", { name: "Start from today’s rules" }).click();
    await expect(score(page)).toHaveText(String(count(m, today(m))), { timeout: 8000 });
    await expect(page.getByText("No change yet.")).toBeVisible();
  });

  test("at first only the lines that crossed are shown, and all of them on request", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    const crossed = (choice: readonly number[]) => {
      const a = replay(m, today(m));
      return replay(m, choice).filter((o, i) => good(o) !== good(a[i]!)).length;
    };
    const lines = page.locator("[data-row]").filter({ visible: true });
    await expect(lines).toHaveCount(crossed(draft(m)));
    await page.getByRole("button", { name: `Show all ${m.rows.length}` }).click();
    await expect(lines).toHaveCount(m.rows.length);
    await page.getByRole("button", { name: `Show only ${crossed(draft(m))}` }).click();
    await choose(page, "claim-3");
    await expect(lines).toHaveCount(crossed(change(m, "claim", 3)));
    await expect(page.locator("[data-says]")).toHaveText("6 come right, 5 go wrong.");
    await page.getByRole("button", { name: "Start from today’s rules" }).click();
    await expect(lines).toHaveCount(0);
    await expect(page.locator("[data-says]")).toHaveText("The draft is today’s rules. Change one.");
  });

  test("the rules and the count stay in view with the lines, and nothing covers a line", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [w, h] of [[1440, 900], [1280, 720], [834, 1112], [390, 844]] as const) {
      await open(page, w, h);
      await page.getByRole("button", { name: `Show all ${m.rows.length}` }).click();
      const rows = page.locator("[data-row]");
      for (const i of [2, 9, 15, 21]) {
        await rows.nth(i).evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 200, behavior: "instant" }));
        const at = await page.evaluate(() => {
          const box = (q: string) => document.querySelector(q)!.getBoundingClientRect();
          const count = box("[data-tally]");
          const panel = document.querySelector("[data-tally]")!.closest<HTMLElement>("[data-panel]")!;
          const p = panel.getBoundingClientRect();
          const rule = [...panel.querySelectorAll("[role=radiogroup]")].filter((e) => e.getBoundingClientRect().bottom <= innerHeight && e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().left < innerWidth).length;
          const month = box("[data-live]");
          return { count: count.top >= 0 && count.bottom <= innerHeight, rule, side: p.right <= month.left || p.top >= month.bottom, flush: Math.abs(p.bottom - innerHeight) < 1.5 && p.left <= 1 && p.right >= innerWidth - 1, ground: getComputedStyle(panel).backgroundColor };
        });
        expect(at.count, `count in view at ${w}, line ${i}`).toBe(true);
        expect(at.rule, `rules in view at ${w}, line ${i}`).toBeGreaterThan(0);
        // Beside the lines, below the last of them, or the solid lower edge of the screen: never floating over one.
        expect(at.side || (at.flush && /^rgb\(/.test(at.ground)), `panel at ${w}, line ${i}`).toBe(true);
      }
    }
  });

  test("the lines are set to be read, and a phone gets the short version", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, 1440, 900);
    const small = await page.locator("[data-row] summary :is(span, em)").evaluateAll((els) => els.filter((e) => !e.children.length && e.textContent && e.getClientRects().length && getComputedStyle(e).clipPath === "none").map((e) => parseFloat(getComputedStyle(e).fontSize)).filter((x) => x < 14).length);
    expect(small).toBe(0);
    await open(page, 390, 844);
    expect(await page.locator(ID).evaluate((e) => (e as HTMLElement).offsetHeight)).toBeLessThanOrEqual(2000);
  });

  test("a rule answers to the keyboard", async ({ page }) => {
    await open(page);
    const on = page.locator('input[value="after-0"]');
    await on.focus();
    await on.press("ArrowRight");
    await expect(page.locator('input[value="after-1"]')).toBeChecked();
    await expect(score(page)).toHaveText(String(count(m, change(m, "after", 1))), { timeout: 8000 });
  });

  test("a line opens on the record and both sets of reasons, one at a time", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: `Show all ${m.rows.length}` }).click();
    const line = page.locator('[data-row="l12"]');
    await line.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(line.getByText("410 Tanner Rd")).toBeVisible();
    await expect(line.getByText("The Columbus rep answered at 11:16 AM.").first()).toBeVisible();
    await page.locator('[data-row="l14"] summary').click();
    await expect(line.getByText("410 Tanner Rd")).toBeHidden();
  });

  test("what went wrong points at its lines", async ({ page }) => {
    await open(page);
    const b = page.getByRole("button", { name: /were called by two people/ });
    await b.click();
    await expect(b).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-row] summary [data-side="l"]:not([data-dim])')).toHaveCount(2);
    await b.click();
    await expect(page.locator("[data-dim]")).toHaveCount(0);
  });
});

test.describe("the page", () => {
  test("arrives whole, and keeps what search engines read", async ({ request }) => {
    const html = await (await request.get(PAGE)).text();
    for (const t of ["Pellworth Lift is invented", "Someone we already know", "As it arrived", "Before it goes live", "Capture and routing", "A model can draft.", "How long does it take to fix lead routing?"]) expect(html).toContain(t);
    for (const t of ['"@type":"Service"', '"@type":"BreadcrumbList"', '"@type":"FAQPage"']) expect(html).toContain(t);
    for (const a of ["problem", "demo", "included", "process", "fit", "faq"]) expect(html).toContain(`id="${a}"`);
    for (const i of INDUSTRIES) expect(html).toContain(`/services/marketing-automation/${i}`);
    expect(html).toMatch(/\/start\?need=/);
  });
  test("each industry page has its own month; an unknown one is a 404", async ({ request }) => {
    const names = new Set<string>();
    for (const i of INDUSTRIES) {
      const html = await (await request.get(`${PAGE}/${i}`)).text();
      const month = MONTHS.find((x) => html.includes(x.example.split(",")[0]!));
      names.add(month!.id);
    }
    expect(names.size).toBe(3);
    expect((await request.get(`${PAGE}/nowhere`)).status()).toBe(404);
  });
  test("no overflow, no small targets, no serious axe violations", async ({ page }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const w of [320, 390, 768, 1024, 1440])
      for (const url of w === 320 || w === 390 || w === 1440 ? [PAGE, `${PAGE}/ecommerce`] : [PAGE]) {
        const id = url === PAGE ? ID : "#flagship";
        await open(page, w, 1000, url);
        await page.locator("[data-row] summary").nth(3).click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${url} at ${w}`).toBeLessThanOrEqual(0);
        // Nothing beside a rib runs off the screen, which clipping would hide: as drafted, and with
        // the quickest claim, which gives the longest words.
        const off = () =>
          page.locator(`${id} summary [data-side]`).evaluateAll((els) =>
            els.flatMap((e) => [...e.querySelectorAll("em, span")].filter((x) => x.textContent && !x.children.length && x.getClientRects().length && getComputedStyle(x).clipPath === "none").map((x) => x.getBoundingClientRect())).filter((r) => r.left < 0 || r.right > innerWidth).length,
          );
        expect(await off(), `${url} labels off screen at ${w}`).toBe(0);
        if (url === PAGE) {
          await choose(page, "claim-3");
          expect(await off(), `${url} labels off screen at ${w}, five minutes to claim`).toBe(0);
        }
        if (w === 390 || w === 1440) expect(await axe(page, id)).toEqual([]);
        if (w === 390) {
          const small = await page.locator(id).evaluate((root) =>
            [...root.querySelectorAll<HTMLElement>("button, input, summary")]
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
    const m = MONTHS[0]!;
    await expect(score(page)).toHaveText(String(count(m, draft(m))));
    await choose(page, "after-1");
    await expect(score(page)).toHaveText(String(count(m, change(m, "after", 1))), { timeout: 400 });
    await ctx.close();
  });
  test("without script both halves and every reason are there", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(PAGE);
    const m = MONTHS[0]!;
    await expect(page.locator("[data-row]").filter({ visible: true })).toHaveCount(m.rows.length);
    await expect(score(page)).toHaveText(String(count(m, draft(m))));
    await page.locator('[data-row="l12"] summary').click();
    await expect(page.locator('[data-row="l12"]').getByText("410 Tanner Rd")).toBeVisible();
    await expect(page.getByRole("button", { name: "Play the month again" })).toBeHidden();
    await ctx.close();
  });
});

import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { CLEAN, PLATFORMS, choose, pass, swapped, type Answers, type Fault, type Faults } from "@/components/decisions/flagship/passage/model";

/*
 * Workflow automation's flagship (src/components/decisions/flagship/passage):
 * one supplier's bill at every place it stops, and the platform question
 * under it, on /services/workflow-automation.
 *
 * The contract: it stops at the first thing it can't settle and asks one
 * question; it carries on from there, and nothing is posted or paid before
 * every question is answered, or twice; a duplicate and an outage ask
 * nobody; the platform reasoning is the page's own; words in the HTML and
 * labelled an example; no overflow, no layout shift, axe clean.
 */
const URL = "/services/workflow-automation";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/,
];
const root = (page: Page) => page.locator("section#passage");
const stop = (page: Page, id: string) => root(page).locator(`[data-stop="${id}"]`);
const ask = (page: Page) => root(page).getByTestId("ask");
const press = (page: Page, name: string | RegExp) => root(page).getByRole("button", { name }).click();

async function open(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(URL, { waitUntil: "load" });
  await root(page).evaluate((e) => e.scrollIntoView());
  // Hydrated: a fact about the workflow changes the platform.
  const dev = root(page).getByRole("checkbox", { name: "Developers will maintain it" });
  await expect(async () => {
    await dev.uncheck();
    await dev.check();
    await expect(root(page).locator("[data-pick]")).toContainText("Code", { timeout: 500 });
  }).toPass({ timeout: 20_000 });
  await dev.uncheck();
}

test.describe("the model", () => {
  const FAULTS = Object.keys(CLEAN) as Fault[];
  const every: Faults[] = Array.from({ length: 2 ** FAULTS.length }, (_, n) => Object.fromEntries(FAULTS.map((k, i) => [k, !!(n & (1 << i))])) as Faults);

  test("one question at a time, nothing posted or paid while it is open, and every bill comes to an end", () => {
    for (const f of every)
      for (const v of ["yes", "no"] as const) {
        const answers: Answers = {};
        let p = pass(f, answers);
        let turns = 0;
        while (p.question) {
          expect(p.stops.filter((s) => s.state === "asking")).toHaveLength(1);
          const at = p.stops.findIndex((s) => s.state === "asking");
          for (const s of p.stops.slice(at + 1)) expect(s.state).toBe("ahead");
          expect(p.stops.map((s) => s.mark).join(" ")).not.toMatch(/Posted|Paid/);
          answers[p.question.id] = v;
          const next = pass(f, answers);
          // The stops before the question are as they were.
          expect(next.stops.slice(0, at)).toEqual(p.stops.slice(0, at));
          p = next;
          expect(++turns).toBeLessThanOrEqual(3);
        }
        expect(p.stops.map((s) => s.id)).toEqual(["mail", "read", "orders", "post", "pay"]);
        if (p.back) expect(p.stops[4].state).toBe("ahead");
        else expect(p.stops.every((s) => s.state === "done")).toBe(true);
      }
  });

  test("a duplicate and an outage ask nobody; a mistyped total never reaches the bank", () => {
    expect(pass({ ...CLEAN, twice: true, down: true }, {})).toMatchObject({ question: null, asked: 0, amount: 564 });
    expect(swapped(564)).toBe(654);
    expect(pass({ ...CLEAN, total: true }, { total: "yes" }).amount).toBe(564);
    expect(pass({ ...CLEAN, price: true }, { price: "yes" }).amount).toBe(641);
    expect(pass({ ...CLEAN, price: true }, { price: "no" }).amount).toBe(564);
  });

  test("the platform follows from the four facts", () => {
    expect(choose(1000, false, false, "ops").pick).toBe("zapier");
    expect(choose(2000, true, false, "ops").pick).toBe("make");
    expect(choose(50000, false, false, "ops").pick).toBe("n8n");
    expect(choose(2000, false, true, "ops").pick).toBe("n8n");
    expect(choose(2000, true, false, "dev").pick).toBe("code");
    expect(choose(100000, false, true, "dev").pick).toBe("code");
  });

  test("the copy keeps the rules", () => {
    const words = JSON.stringify([every.flatMap((f) => [pass(f, {}), pass(f, { total: "yes", order: "yes", price: "yes" }), pass(f, { total: "no", order: "no", price: "no" })]), PLATFORMS]);
    for (const r of BANNED) expect(words).not.toMatch(r);
  });
});

test("the bill, its label and the platform question are in the HTML, in few words", async ({ page, request }) => {
  const html = await (await request.get(URL)).text();
  expect(html).toContain('id="platform"');
  expect(html).toContain("Example business, simulated run");
  expect(html).toContain("No integration or partnership is implied.");
  for (const w of ["Colby Supply", "Mailbox", "Accounting", "Posted once", "Zapier"]) expect(html).toContain(w);
  await open(page);
  expect((await root(page).innerText()).split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(400);
});

test("two things wrong: it stops twice, asks two people, and posts once", async ({ page }) => {
  await open(page);
  await expect(ask(page)).toContainText("Nobody was asked");
  await press(page, /^Total/);
  await press(page, /blower motor/);
  await expect(stop(page, "read")).toHaveAttribute("data-state", "asking");
  await expect(ask(page)).toContainText("The office manager is asked");
  await expect(stop(page, "post")).toHaveAttribute("data-state", "ahead");
  await press(page, "$641, the lines");
  await expect(stop(page, "read")).toHaveAttribute("data-state", "done");
  await expect(ask(page)).toContainText("The buyer is asked");
  await press(page, "Pay $412");
  await expect(stop(page, "pay")).toContainText("Paid $564");
  await expect(stop(page, "post")).toContainText("Posted once");
  await expect(ask(page)).toContainText("Two questions, one at a time");
  await press(page, "Take a clean copy");
  await expect(root(page).getByTestId("bill").locator('[aria-pressed="true"]')).toHaveCount(0);
});

test("a bill that isn’t theirs goes back, and nothing is paid", async ({ page }) => {
  await open(page);
  await press(page, /Your order/);
  await press(page, "Not ours");
  await expect(stop(page, "orders")).toHaveAttribute("data-state", "back");
  await expect(ask(page)).toContainText("Nothing was posted. Nothing was paid.");
  await expect(stop(page, "pay")).toContainText("Never got here");
});

test("sent twice, with accounting down: nobody is asked", async ({ page }) => {
  await open(page);
  await press(page, "Send it twice");
  await press(page, "Accounting is down");
  await expect(stop(page, "mail")).toContainText("The second copy is set aside");
  await expect(stop(page, "post")).toContainText("Tried at 8:03, 8:05, 8:09 and 8:17");
  await expect(ask(page)).toContainText("Nobody was asked");
});

test("the platform question answers to its slider and its facts", async ({ page }) => {
  await open(page);
  const pick = root(page).locator("[data-pick]");
  await expect(pick).toContainText("Make");
  await root(page).getByRole("slider", { name: /Runs a month/ }).focus();
  await page.keyboard.press("End");
  await expect(pick).toContainText("n8n");
  await root(page).getByRole("checkbox", { name: "Developers will maintain it" }).check();
  await expect(pick).toContainText("Code");
});

for (const width of [1440, 390])
  test(`axe clean at ${width}, touch targets hold`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    await press(page, /Your order/);
    await page.addScriptTag({ path: AXE_PATH });
    const bad = await page.evaluate(async () => {
      const run = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { html: string }[] }[] }> } }).axe.run;
      return (await run({ include: [["#passage"]] }, { resultTypes: ["violations"] })).violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} ${v.nodes[0]?.html.slice(0, 120)}`);
    });
    expect(bad).toEqual([]);
    if (width > 500) return;
    const small = await root(page).evaluate((r) => [...r.querySelectorAll("button, input")].filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent || e.getAttribute("type")));
    expect(small).toEqual([]);
  });

test("no horizontal overflow at any width, and the page does not jump as the bill is spoiled", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}`).toBeLessThanOrEqual(0);
  }
  const tall = () => root(page).evaluate((e) => Math.round(e.getBoundingClientRect().height));
  const was = await tall();
  for (const b of [/^Total/, "Send it twice", "Accounting is down", /blower motor/, "$641, the lines", "Pay $489", "Take a clean copy"]) {
    await press(page, b);
    expect(await tall(), String(b)).toBe(was);
  }
});

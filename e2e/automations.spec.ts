import { test, expect, type Page } from "@playwright/test";
import { FLOWS } from "../src/content/flows";

/* The automation library: filters, the live count, the per-card calls to
   action, playing a card in the theater, and the layout at 320px. */

const TOTAL = FLOWS.length;
const examples = (n: number) => `${n} example${n === 1 ? "" : "s"}`;

async function open(page: Page, query = "") {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto(`/automations${query}`, { waitUntil: "networkidle" });
  await page.locator("#library").scrollIntoViewIfNeeded();
}

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const cards = (page: Page) => page.locator('#library li[id^="flow-"]');
const status = (page: Page) => page.locator("#library [role='status']");

test.describe("automation library", () => {
  test("lists every flow, with a call to action that names the flow", async ({ page }) => {
    await open(page);
    await expect(cards(page)).toHaveCount(TOTAL);
    await expect(status(page)).toHaveText(examples(TOTAL));
    for (const f of FLOWS) {
      const card = page.locator(`#flow-${f.id}`);
      await expect(card.getByRole("link", { name: new RegExp(`Build a workflow like this\\s*:\\s*${esc(f.title)}`) })).toHaveAttribute("href", `/start?need=automation&flow=${f.id}`);
    }
  });

  test("filters by department, announces the count and keeps it in the URL", async ({ page }) => {
    await open(page);
    const finance = FLOWS.filter((f) => f.department === "Finance").length;
    const chip = page.getByRole("search").getByRole("button", { name: /^Finance/ });
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(cards(page)).toHaveCount(finance);
    await expect(status(page)).toHaveText(`${examples(finance)} of ${TOTAL}`);
    await expect(page).toHaveURL(/[?&]department=finance\b/);

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(cards(page)).toHaveCount(TOTAL);
    await expect(page).not.toHaveURL(/department=/);
  });

  test("filters by industry, objective, tool and challenge", async ({ page }) => {
    await open(page);
    const cases: [string, string, number][] = [
      ["Industry", "real-estate", FLOWS.filter((f) => f.industries.includes("Real estate")).length],
      ["Objective", "never-miss-a-lead", FLOWS.filter((f) => f.objective === "Never miss a lead").length],
      ["Tool", "quickbooks", FLOWS.filter((f) => f.steps.some((s) => s.sys.name === "QuickBooks")).length],
      ["Challenge", "leads-wait-hours-for-a-reply", FLOWS.filter((f) => f.challenge === "Leads wait hours for a reply").length],
    ];
    for (const [label, value, n] of cases) {
      expect(n, `${label} has examples`).toBeGreaterThan(0);
      await page.getByLabel(label, { exact: true }).selectOption(value);
      await expect(cards(page)).toHaveCount(n);
      await page.getByLabel(label, { exact: true }).selectOption("");
      await expect(cards(page)).toHaveCount(TOTAL);
    }
  });

  test("shows an empty state that can be cleared", async ({ page }) => {
    await open(page);
    await page.getByRole("search").getByRole("button", { name: /^Engineering/ }).click();
    await page.getByLabel("Industry", { exact: true }).selectOption("real-estate");
    await expect(cards(page)).toHaveCount(0);
    await expect(status(page)).toHaveText(`0 examples of ${TOTAL}`);
    await expect(page.getByText("No example matches all of those yet.")).toBeVisible();
    await page.locator("#library").getByRole("button", { name: "Clear filters" }).last().click();
    await expect(cards(page)).toHaveCount(TOTAL);
  });

  test("reads filters from the query string", async ({ page }) => {
    await open(page, "?department=marketing");
    const n = FLOWS.filter((f) => f.department === "Marketing").length;
    await expect(cards(page)).toHaveCount(n);
    await expect(page.getByRole("search").getByRole("button", { name: /^Marketing/ })).toHaveAttribute("aria-pressed", "true");
  });

  test("plays a card's flow in the theater", async ({ page }) => {
    await open(page);
    const f = FLOWS[FLOWS.length - 1];
    await page.locator(`#flow-${f.id}`).getByRole("link", { name: new RegExp(`Watch it run\\s*:\\s*${esc(f.title)}`) }).click();
    await expect(page.locator("#theater").getByRole("button", { name: new RegExp(f.title) })).toHaveAttribute("aria-pressed", "true");
  });

  test("fits a 320px screen without sideways scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page);
    const over = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      return Array.from(document.querySelectorAll<HTMLElement>("#library [role='search'] *, #library li[id^='flow-'], #library li[id^='flow-'] a"))
        .filter((el) => el.getBoundingClientRect().right > w + 1)
        .map((el) => el.className || el.tagName);
    });
    expect(over).toEqual([]);
  });
});

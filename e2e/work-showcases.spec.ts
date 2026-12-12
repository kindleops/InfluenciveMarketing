import { test, expect, type Page } from "@playwright/test";

/*
 * The founder-approved portfolio (2026-12-12): own products and internal
 * systems with their captures. Each case file renders once, with one h1,
 * captures that load and describe themselves, an honest kind label, and
 * nothing from the entries that stay private.
 */
const APPROVED = [
  { slug: "signpro", kind: "Own product", captures: true },
  { slug: "agntei", kind: "Own product", captures: true },
  { slug: "biluxr", kind: "Own product", captures: true },
  { slug: "reivesti", kind: "Own product", captures: true },
  { slug: "prominent-cash-offer", kind: "Own product", captures: true },
  { slug: "leadcommand", kind: "Internal build", captures: true },
  { slug: "data-infrastructure", kind: "Internal build", captures: false },
];

/* Never on a public page: excluded work, and details the redaction removed. */
const NEVER = [/trading infrastructure/i, /trading-infrastructure/i, /1240 Sycamore/i, /Foundry Street/i, /Harborview/i, /Real Estate Operations/i, /kindleops/i];

async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
}

/** Scroll through so every lazy capture is requested. */
async function traverse(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
}

for (const entry of APPROVED) {
  test(`case file renders: ${entry.slug}`, async ({ page }) => {
    await skipIntro(page);
    const res = await page.goto(`/work/${entry.slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);

    const main = page.getByRole("main");
    const text = (await main.innerText()).toLowerCase();
    expect(text).toContain(entry.kind.toLowerCase());
    expect(text, "own work is never labelled client work").not.toContain("client work");
    for (const r of NEVER) expect(await page.content(), String(r)).not.toMatch(r);

    // Status and disclosure are always stated.
    await expect(page.getByRole("heading", { name: "Where it stands" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Not verified" })).toBeVisible();

    // Structured data: software or creative work, never ratings or offers.
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const entryLd = ld.map((t) => JSON.parse(t)).find((d) => ["WebApplication", "SoftwareApplication", "CreativeWork"].includes(d["@type"]));
    expect(entryLd, "entry JSON-LD").toBeTruthy();
    expect(JSON.stringify(entryLd)).not.toMatch(/aggregateRating|"offers"|"price"/);

    await traverse(page);
    const imgs = main.locator('img[src^="/work/"]');
    if (!entry.captures) {
      await expect(imgs).toHaveCount(0);
      return;
    }
    expect(await imgs.count()).toBeGreaterThan(0);
    for (const img of await imgs.all()) {
      const alt = (await img.getAttribute("alt")) ?? "";
      expect(alt.length, "alt text describes the screen").toBeGreaterThan(20);
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), { message: alt }).toBe(true);
    }
  });
}

test("a capture opens enlarged, moves with the arrow keys and closes with Escape", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/work/reivesti", { waitUntil: "networkidle" });
  const first = page.getByRole("button", { name: /^Enlarge:/ }).first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  const dialog = page.getByRole("dialog", { name: "Enlarged capture" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/^1 of \d+$/)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText(/^2 of \d+$/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("SignPro's lifecycle rail steps with real buttons", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/work/signpro", { waitUntil: "networkidle" });
  const rail = page.getByRole("list", { name: "Agreement lifecycle" });
  await expect(rail.locator('[aria-current="step"]')).toHaveText("Command");
  await page.getByRole("button", { name: "Next step" }).click();
  await expect(rail.locator('[aria-current="step"]')).toHaveText("Read");
  await rail.getByRole("button", { name: "Webhooks" }).click();
  await expect(rail.locator('[aria-current="step"]')).toHaveText("Webhooks");
  await expect(page.getByRole("button", { name: "Next step" })).toBeDisabled();
});

test("the catalogue lists the approved entries with honest labels and nothing excluded", async ({ page, request }) => {
  await skipIntro(page);
  await page.goto("/work");
  for (const e of APPROVED) await expect(page.locator(`a[href="/work/${e.slug}"]`).first()).toBeAttached();
  await expect(page.getByRole("heading", { name: /Own products/ })).toBeVisible();
  const html = await page.content();
  expect(html).not.toMatch(/trading/i);
  expect((await request.get("/work/trading-infrastructure")).status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const e of APPROVED) expect(sitemap).toContain(`/work/${e.slug}<`);
  expect(sitemap).not.toContain("trading-infrastructure");
});

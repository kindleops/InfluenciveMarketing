import { test, expect, type Page } from "@playwright/test";

/* The AI agent development page, rebuilt to the SEO benchmark: the hero
   follows a support agent through a trace, its guardrails and an eval
   before release; "Set the limits yourself" is the agent's policy as an
   editor, with four test requests re-run against it. The intent of the
   architecture tests this file used to hold is kept: each part can be
   inspected, a blocked permission is refused and said so, automatic play
   stays quiet for assistive technology, nothing overflows at 320px, and
   reduced motion shows the finished state at once. */

const PATH = "/services/ai-agent-development";

async function open(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto(PATH, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: /Agents that finish the task/ })).toBeVisible();
  const film = page.locator("#demo");
  await film.scrollIntoViewIfNeeded();
  return film;
}

test.describe("agent trace and limits", () => {
  test("each span of the trace can be inspected", async ({ page }) => {
    const film = await open(page);
    await film.getByRole("tab", { name: /Trace/ }).click();
    const span = film.getByRole("button", { name: /^policy\.search, tool/ });
    await span.click();
    // Choosing a span stops the film there and shows that span's detail.
    await expect(film).not.toHaveAttribute("data-playing", "");
    await expect(film.locator('[role="tabpanel"]:not([inert])').getByText("Tool call")).toBeVisible();
    await expect(film.locator('[role="tabpanel"]:not([inert])').getByText("policy.search").first()).toBeVisible();
  });

  test("a blocked permission is refused and said so", async ({ page }) => {
    await open(page);
    // In the hero, the issue over the ceiling is denied at the gate.
    const film = page.locator("#demo");
    await film.getByRole("tab", { name: /Guardrails/ }).click();
    await expect(film.getByText("denied · over $500")).toBeVisible({ timeout: 15_000 });
    await expect(film.getByText("Refused")).toBeVisible({ timeout: 15_000 });

    // In the policy editor, taking a tool away re-runs the tests against it.
    const limits = page.locator("section#limits");
    await limits.scrollIntoViewIfNeeded();
    const tests = limits.getByTestId("agent-tests");
    // A change the visitor makes is announced politely.
    await expect(tests).toHaveAttribute("aria-live", "polite");
    await limits.getByRole("checkbox", { name: /policy\.search/ }).uncheck();
    await expect(tests).toContainText("Blocked by a permission");
    await limits.getByRole("checkbox", { name: /orders\.lookup/ }).uncheck();
    await expect(tests.getByText("Blocked by a permission")).toHaveCount(4);
  });

  test("automatic play stays quiet for assistive technology", async ({ page }) => {
    const film = await open(page);
    await page.waitForTimeout(1500);
    await expect(film).toHaveAttribute("data-playing", "");
    // Nothing inside the film announces itself while it plays on its own.
    await expect(film.locator('[aria-live="polite"], [aria-live="assertive"], [role="status"], [role="alert"]')).toHaveCount(0);
  });

  test("no horizontal overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const film = await open(page);
    await film.getByRole("tab", { name: /Guardrails/ }).click();
    await page.waitForTimeout(800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const limits = page.locator("section#limits");
    await limits.scrollIntoViewIfNeeded();
    await limits.getByRole("checkbox", { name: /refunds\.issue/ }).uncheck();
    const frameOverflow = await limits.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(frameOverflow).toBeLessThanOrEqual(0);
  });
});

test.describe("agent trace · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("shows the final state of every act at once", async ({ page }) => {
    const film = await open(page);
    await expect(film).toHaveAttribute("data-still", "");
    await expect(film.getByRole("button", { name: /^(Pause|Play|Replay)$/ })).toHaveCount(0);
    // The guardrails act is already at its end: the issue refused, handed to a person.
    await film.getByRole("tab", { name: /Guardrails/ }).click();
    await expect(film.getByText("denied · over $500")).toBeVisible({ timeout: 1_000 });
    await expect(film.getByText("Refused")).toBeVisible({ timeout: 1_000 });
    // The evals act already shows the decision.
    await film.getByRole("tab", { name: /Evals/ }).click();
    await expect(film.getByText("Release held")).toBeVisible({ timeout: 1_000 });
  });
});

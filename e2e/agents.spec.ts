import { test, expect, type Page } from "@playwright/test";

/* The agent architecture on the AI agent development page: a diagram of the
   parts of a production agent, with example scenarios that play through it
   and write a run log. Every value in it is illustrative. */

const PATH = "/services/ai-agent-development";

async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
}

async function open(page: Page) {
  await skipIntro(page);
  await page.goto(PATH, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: /Agents that finish the task/ })).toBeVisible();
  const section = page.locator("section#architecture");
  await section.scrollIntoViewIfNeeded();
  await section.getByRole("group", { name: "Agent architecture" }).scrollIntoViewIfNeeded();
  return section;
}

test.describe("agent architecture", () => {
  test("is labelled as illustrative and explains each part", async ({ page }) => {
    const section = await open(page);
    await expect(section.getByText("Illustrative · example run, not a live system")).toBeVisible();
    await expect(section.getByRole("radio")).toHaveCount(4);

    await section.getByRole("button", { name: /^Permissions/ }).click();
    await expect(section.getByRole("button", { name: /^Permissions/ })).toHaveAttribute("aria-pressed", "true");
    await expect(section.getByRole("heading", { level: 3, name: "Permissions" })).toBeVisible();
    await expect(section.getByText("An allow-list of tools per role")).toBeVisible();
  });

  test("a blocked run writes a denied line to the log", async ({ page }) => {
    const section = await open(page);
    const log = section.getByTestId("agent-run-log");

    await section.getByRole("radio", { name: "Blocked by a permission" }).check();
    await expect(section.getByRole("radio", { name: "Blocked by a permission" })).toBeChecked();
    // A run the visitor asked for is announced politely.
    await expect(log).toHaveAttribute("aria-live", "polite");
    await expect(log).toContainText(/refunds\.issue.*denied \(role: support-agent\)/, { timeout: 20_000 });
    await expect(section.getByTestId("agent-run-outcome")).toContainText("Refused at the gate", { timeout: 20_000 });
  });

  test("autoplay stays quiet for assistive technology", async ({ page }) => {
    const section = await open(page);
    await expect(section.getByTestId("agent-run-log")).toHaveAttribute("aria-live", "off");
  });

  test("no horizontal overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const section = await open(page);
    await section.getByRole("radio", { name: "Recovers from a failure" }).check();
    await page.waitForTimeout(800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const frameOverflow = await section.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(frameOverflow).toBeLessThanOrEqual(0);
  });
});

test.describe("agent architecture · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("shows the final state of the chosen scenario at once", async ({ page }) => {
    const section = await open(page);
    const log = section.getByTestId("agent-run-log");

    // The first scenario is already finished, not replaying.
    await expect(section.getByTestId("agent-run-outcome")).toContainText("Completed");
    await expect(log.locator("li")).toHaveCount(12);

    // Choosing another scenario jumps straight to its end.
    await section.getByRole("radio", { name: "Blocked by a permission" }).check();
    await expect(log).toContainText(/denied \(role: support-agent\)/, { timeout: 1_000 });
    await expect(section.getByTestId("agent-run-outcome")).toContainText("Refused at the gate", { timeout: 1_000 });
    await expect(log.locator("li")).toHaveCount(11);
  });
});

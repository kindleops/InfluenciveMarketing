import { test, expect, type Page, type Route } from "@playwright/test";

/*
 * The project intake and the Project Architect hand-off.
 * Submissions are intercepted: nothing here reaches a real inbox.
 */

async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
}

async function cont(page: Page) {
  await page.getByRole("button", { name: /^(Continue|Skip)$/ }).click();
}

/** Answer every required step, from the first question to the review. */
async function fillIntake(page: Page) {
  await page.getByRole("textbox", { name: "What are you building, or trying to change?" }).fill("A logistics platform. Onboarding takes too much email.");
  await cont(page);
  await expect(page.getByRole("heading", { name: "What do you need help with?" })).toBeFocused();
  await cont(page);
  await page.locator("label").filter({ hasText: "11–50" }).click();
  await cont(page);
  await page.locator("label").filter({ hasText: "Not sure yet" }).click();
  await cont(page);
  await page.locator("label").filter({ hasText: "Just exploring" }).click();
  await cont(page);
  // Optional detail: open the stack and pick one system.
  await page.getByRole("button", { name: /Current tech stack/ }).click();
  await page.locator("label").filter({ hasText: /^Stripe$/ }).click();
  await cont(page);
  await page.getByLabel("Name", { exact: true }).fill("Ada Lovelace");
  await page.getByLabel("Work email").fill("ada@example.com");
  await page.getByRole("textbox", { name: "Company", exact: true }).fill("Analytical Engines");
  await cont(page);
  await expect(page.getByRole("heading", { name: "Ready when you are." })).toBeVisible();
}

function fulfil(status: number, body: unknown, seen: unknown[]) {
  return async (route: Route) => {
    seen.push(route.request().postDataJSON());
    await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  };
}

test.describe("project intake", () => {
  test("carries in the page context and pre-selects the need", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/start?need=automation&flow=lead-to-meeting&utm_source=newsletter", { waitUntil: "networkidle" });
    const note = page.getByRole("note", { name: "Where you started" });
    await expect(note).toContainText("Starting from:");
    await expect(note).toContainText("Automation example — Lead to meeting");

    await page.getByRole("textbox", { name: "What are you building, or trying to change?" }).fill("Faster lead follow-up");
    await cont(page);
    await expect(page.getByRole("checkbox", { name: "Automation", exact: true })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: "Website", exact: true })).not.toBeChecked();

    await note.getByRole("button", { name: "Hide this note" }).click();
    await expect(note).toHaveCount(0);
  });

  test("required answers are validated with messages tied to the field", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/start", { waitUntil: "networkidle" });
    await cont(page);
    const box = page.getByRole("textbox", { name: "What are you building, or trying to change?" });
    await expect(box).toHaveAttribute("aria-invalid", "true");
    await expect(box).toHaveAttribute("aria-describedby", /intake-error/);
    await expect(page.locator("#intake-error")).toContainText("short description");
  });

  test("an undelivered submission says so, with the email fallback", async ({ page }) => {
    await skipIntro(page);
    const seen: unknown[] = [];
    await page.route("**/api/inquiry", fulfil(200, { ok: true, delivered: false }, seen));
    await page.goto("/start?need=automation&flow=lead-to-meeting&utm_source=newsletter", { waitUntil: "networkidle" });
    await fillIntake(page);
    await page.getByRole("button", { name: "Send brief" }).click();

    await expect(page.getByRole("heading", { name: "Your brief wasn’t sent." })).toBeVisible();
    await expect(page.getByText("Nothing reached us.")).toBeVisible();
    // No verified contact address is configured in tests, so no email link is offered
    // (never a placeholder inbox); the visitor can copy the brief instead.
    await expect(page.getByRole("link", { name: "Email your brief" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Copy brief" })).toBeVisible();
    await expect(page.locator('a[href*="example.com"]')).toHaveCount(0);
    await expect(page.getByText(/Thank you/)).toHaveCount(0);

    const body = seen[0] as {
      needs: string[];
      context: Record<string, unknown>;
      attribution: Record<string, unknown>;
      details: { stack: string[] };
      elapsedMs: number;
      _hp: string;
    };
    expect(body.needs).toContain("automation");
    expect(body.context).toMatchObject({ need: "automation", flow: "lead-to-meeting" });
    expect(body.attribution).toMatchObject({ utm_source: "newsletter" });
    expect(body.details.stack).toEqual(["stripe"]);
    expect(body.elapsedMs).toBeGreaterThanOrEqual(3000);
    expect(body._hp).toBe("");
  });

  test("an unconfigured inbox is reported, not hidden", async ({ page }) => {
    await skipIntro(page);
    await page.route("**/api/inquiry", fulfil(503, { ok: false, error: "not_configured" }, []));
    await page.goto("/start", { waitUntil: "networkidle" });
    await page.getByRole("textbox", { name: "What are you building, or trying to change?" }).fill("A new client portal");
    await cont(page);
    await page.locator("label").filter({ hasText: "Website" }).click();
    await cont(page);
    await page.locator("label").filter({ hasText: "1–10" }).click();
    await cont(page);
    await page.locator("label").filter({ hasText: "Not sure yet" }).click();
    await cont(page);
    await page.locator("label").filter({ hasText: "As soon as possible" }).click();
    await cont(page);
    await cont(page); // skip detail
    await page.getByLabel("Name", { exact: true }).fill("Grace Hopper");
    await page.getByLabel("Work email").fill("grace@example.com");
    await page.getByRole("textbox", { name: "Company", exact: true }).fill("Compilers Inc");
    await cont(page);
    await page.getByRole("button", { name: "Send brief" }).click();
    await expect(page.getByRole("heading", { name: "Your brief wasn’t sent." })).toBeVisible();
    await expect(page.getByText(/inbox isn’t connected|inbox isn't connected/)).toBeVisible();
  });

  test("a delivered submission confirms it", async ({ page }) => {
    await skipIntro(page);
    await page.route("**/api/inquiry", fulfil(200, { ok: true, delivered: true }, []));
    await page.goto("/start?need=automation", { waitUntil: "networkidle" });
    await fillIntake(page);
    await page.getByRole("button", { name: "Send brief" }).click();
    await expect(page.getByRole("heading", { name: "Thank you, Ada." })).toBeVisible();
    await expect(page.getByText("Your brief was delivered.")).toBeVisible();
  });
});

test.describe("project architect", () => {
  test("produces a blueprint and hands it to the intake", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/architect", { waitUntil: "networkidle" });
    await expect(page.getByText("A rules-based planner — not an AI.").first()).toBeVisible();

    const planner = page.locator("#planner");
    await planner.locator("label").filter({ hasText: "Take repetitive work off the team" }).click();
    await planner.locator("label").filter({ hasText: "Connect systems that don't talk to each other" }).click();
    await planner.getByRole("button", { name: "Continue" }).click();
    await expect(planner.getByRole("heading", { name: "Which teams does it touch?" })).toBeFocused();
    await planner.locator("label").filter({ hasText: /^Support$/ }).click();
    await planner.getByRole("button", { name: "Continue" }).click();
    await planner.locator("label").filter({ hasText: /^HubSpot$/ }).click();
    await planner.locator("label").filter({ hasText: /^Stripe$/ }).click();
    await planner.getByRole("button", { name: "Continue" }).click();
    await planner.locator("label").filter({ hasText: "We handle sensitive data" }).click();
    await planner.getByRole("button", { name: "Continue" }).click();
    await planner.locator("label").filter({ hasText: "In 1–3 months" }).click();
    await planner.getByRole("button", { name: "Build my blueprint" }).click();

    await expect(planner.getByRole("heading", { name: "Your project blueprint" })).toBeVisible();
    await expect(planner).toContainText("Automate");
    await expect(planner).toContainText("Typed API between HubSpot and Stripe");
    await expect(planner).toContainText("Data handling review");
    await expect(planner).toContainText("Map");
    // No prices, no percentages.
    await expect(planner).not.toContainText("$");
    await expect(planner).not.toContainText("%");

    await planner.getByRole("button", { name: "Send this blueprint with your inquiry" }).click();
    await expect(page).toHaveURL(/\/start\?from=architect/);
    const attached = page.getByRole("region", { name: /Project Architect blueprint/ });
    await expect(attached).toBeVisible();
    await expect(attached).toContainText("Automate");
    await expect(attached).toContainText("Typed API between HubSpot and Stripe");

    // The blueprint pre-fills the objective and the matching need.
    await expect(page.getByRole("textbox", { name: "What are you building, or trying to change?" })).not.toHaveValue("");
    await cont(page);
    await expect(page.getByRole("checkbox", { name: "Automation", exact: true })).toBeChecked();

    await attached.getByRole("button", { name: "Remove" }).click();
    await expect(attached).toHaveCount(0);
  });
});

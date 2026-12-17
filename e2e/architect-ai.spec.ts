import { test, expect, type Page } from "@playwright/test";

/**
 * Project Architect 2.0 hand-off, end to end, with the deterministic TEST
 * provider (AI_PROVIDER=test in the e2e server). The test provider's output is
 * labelled as test output everywhere; nothing here claims AI analysis.
 *
 *   visitor describes the business → structured blueprint + architecture canvas
 *   → edits allowed → sent with the inquiry → CRM opportunity carries the
 *   blueprint, labelled with its source.
 */
test.describe.configure({ mode: "serial" });

const RUN = Date.now().toString(36);
const COMPANY = `Harbor Logistics Test ${RUN}`;
const EMAIL = `lee@harbor-${RUN}.invalid`;

async function staffSignIn(page: Page) {
  await page.goto("/workspace/login");
  await page.getByLabel("Email").fill("founder@ascndix-dev.invalid");
  await page.getByLabel("Password").fill("dev-only-password-123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname.startsWith("/workspace") && !u.pathname.startsWith("/workspace/login"));
}

test.beforeAll(async ({ request }) => {
  expect((await request.post("/api/internal/dev/seed")).ok()).toBeTruthy();
});

test("a visitor describes their business and gets a labelled, editable blueprint that reaches the CRM", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto("/architect#describe", { waitUntil: "networkidle" });
  await page.getByLabel(/Your business and what isn.t working/).fill("A fictional regional freight company: dispatch runs on phone calls and a shared spreadsheet, and customers email all day asking where their load is.");
  await page.getByLabel(/What you want to change/).fill("Customers see load status without emailing; dispatch takes minutes.");
  await page.getByLabel(/Systems you use today/).fill("Google Sheets, QuickBooks");
  await page.getByRole("button", { name: "Draft my architecture" }).click();

  // Labelled as test output; structured sections; the canvas renders.
  await expect(page.getByText(/Test provider output/).first()).toBeVisible({ timeout: 30_000 });
  for (const h of ["Business objective", "Components", "Human approval boundaries", "Implementation phases"]) await expect(page.getByText(h, { exact: false }).first()).toBeVisible();
  // The blueprint's diagram, not an icon in the site header.
  await expect(page.getByRole("main").locator("svg").filter({ has: page.locator("g, rect, circle") }).first()).toBeVisible();
  // Nothing priced or promised.
  await expect(page.getByRole("main")).not.toContainText(/\$\d/);

  // Edit before sending: the edit travels with the inquiry.
  await page.getByRole("button", { name: "Edit before sending" }).click();
  const firstComponent = page.getByLabel("Component 1 name");
  await firstComponent.fill(`Dispatch board (edited ${RUN})`);
  await page.getByRole("button", { name: "Done editing" }).click();
  if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/05-ai-architect.png` });
  await page.getByRole("button", { name: "Send this architecture with your inquiry" }).click();
  await expect(page).toHaveURL(/\/start/);

  const cont = () => page.getByRole("button", { name: /^(Continue|Skip)$/ }).click();
  const what = page.getByRole("textbox", { name: "What are you building, or trying to change?" });
  if (!(await what.inputValue())) await what.fill("Customer load-status updates and faster dispatch (fictional).");
  await cont();
  if (!(await page.locator('input[type="checkbox"]:checked').count())) await page.locator("label").filter({ hasText: /automat/i }).first().click();
  await cont();
  await page.locator("label").filter({ hasText: "11–50" }).click();
  await cont();
  await page.locator("label").filter({ hasText: "$50k – $100k" }).click();
  await cont();
  if (await page.getByRole("heading", { name: /When would you like to start/ }).isVisible()) {
    await page.locator("label").filter({ hasText: "In 1–3 months" }).click();
    await cont();
  }
  await cont();
  await page.getByLabel("Name", { exact: true }).fill("Lee Test");
  await page.getByLabel("Work email").fill(EMAIL);
  await page.getByRole("textbox", { name: "Company", exact: true }).fill(COMPANY);
  await cont();
  await page.getByRole("button", { name: "Send brief" }).click();
  await expect(page.getByText("Your brief is saved in our system")).toBeVisible({ timeout: 20_000 });

  // The CRM has it, with the blueprint labelled by source and the visitor's edit preserved.
  await staffSignIn(page);
  await page.goto(`/workspace/opportunities?q=${encodeURIComponent(COMPANY)}`);
  await page.getByRole("link", { name: new RegExp(RUN) }).first().click();
  await page.waitForURL(/\/workspace\/opportunities\/opp_/);
  const main = page.getByRole("main");
  await expect(main).toContainText(/TEST provider output/i);
  await expect(main).toContainText(`Dispatch board (edited ${RUN})`);
  // AI never advances the commercial stage.
  await expect(main).toContainText(/Now: (Prospect|Qualified)/);
  if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/05b-opportunity-ai-blueprint.png` });
});

test("the public AI endpoint refuses cross-site, oversized and bot-speed requests", async ({ request }) => {
  const cross = await request.post("/api/architect", { headers: { origin: "https://evil.invalid" }, data: { description: "x".repeat(200), elapsedMs: 9000 } });
  expect(cross.status()).toBeGreaterThanOrEqual(400);
  const huge = await request.post("/api/architect", { data: { description: "x".repeat(50_000), elapsedMs: 9000 } });
  expect(huge.status()).toBeGreaterThanOrEqual(400);
  const fast = await request.post("/api/architect", { data: { description: "A fictional business with a long enough description to pass validation checks here.", elapsedMs: 50 } });
  expect(fast.status()).toBeGreaterThanOrEqual(400);
});

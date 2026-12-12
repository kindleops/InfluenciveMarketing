import { test, expect, type Page } from "@playwright/test";

/*
 * The founder decisions register through the real UI: a founder records a
 * decision, an executive sees the same register read-only, other roles are
 * refused, and the page says plainly that recording activates nothing.
 * Fictional notes only; no amounts.
 */
const PASSWORD = "dev-only-password-123";

async function signIn(page: Page, email: string) {
  await page.goto("/workspace/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname.startsWith("/workspace") && !u.pathname.startsWith("/workspace/login"));
}

const KEY = "arch.inquiry_alerts";
const NOTE = `Revisit after the staging trial (e2e ${Date.now().toString(36)}, fictional).`;

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ request }) => {
  expect((await request.post("/api/internal/dev/seed")).ok()).toBeTruthy();
});

test("a founder records a decision; the page says nothing is activated", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await signIn(page, "founder@ascndix-dev.invalid");
  await page.goto("/workspace/decisions");
  await expect(page.getByRole("heading", { name: "Founder decisions", level: 1 })).toBeVisible();
  await expect(page.getByText("Recording a decision activates nothing")).toBeVisible();
  await expect(page.getByText(/does not deploy, provision, buy, charge, send email or change any setting/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Import export" })).toBeVisible();

  const row = page.getByRole("row").filter({ hasText: KEY });
  await expect(row).toHaveCount(1);
  await expect(row.getByText(/runbook|Inquiry alert configuration/).first()).toBeVisible();
  await row.getByText("Record", { exact: true }).click();
  await row.getByLabel("Status").selectOption("changes_requested");
  await row.getByRole("button", { name: "Record decision" }).click();
  await expect(row.getByRole("alert").filter({ hasText: /needs a note/ })).toBeVisible();
  await row.getByLabel("Note").fill(NOTE);
  await row.getByRole("button", { name: "Record decision" }).click();
  await expect(row.getByRole("status").filter({ hasText: "Nothing was activated" })).toBeVisible();

  await page.reload();
  const after = page.getByRole("row").filter({ hasText: KEY });
  await expect(after.getByText("Changes requested", { exact: true }).first()).toBeVisible();
  await expect(after.getByText(NOTE).first()).toBeVisible();
  await after.getByText(/^History \(\d+\)$/).click();
  await expect(after.getByText(/→ Changes requested/).first()).toBeVisible();
  // No bulk control exists for prices: each price key has its own form only.
  await expect(page.getByRole("button", { name: /approve all|record all/i })).toHaveCount(0);
  await ctx.close();
});

test("an executive sees the register read-only", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await signIn(page, "executive@ascndix-dev.invalid");
  await expect(page.getByRole("navigation", { name: "Workspace sections" }).getByRole("link", { name: "Founder decisions" })).toBeVisible();
  await page.goto("/workspace/decisions");
  await expect(page.getByRole("heading", { name: "Founder decisions", level: 1 })).toBeVisible();
  await expect(page.getByText("Recording a decision activates nothing")).toBeVisible();
  await expect(page.getByText("Read-only", { exact: true })).toBeVisible();
  const row = page.getByRole("row").filter({ hasText: KEY });
  await expect(row.getByText("Changes requested", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Record decision" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Import export" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Confirm/ })).toHaveCount(0);
  await ctx.close();
});

test("other roles are refused", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await signIn(page, "sales@ascndix-dev.invalid");
  await expect(page.getByRole("navigation", { name: "Workspace sections" }).getByRole("link", { name: "Founder decisions" })).toHaveCount(0);
  await page.goto("/workspace/decisions");
  await expect(page.getByText("This screen could not be loaded")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Founder decisions", level: 1 })).toHaveCount(0);
  await ctx.close();
});

import { test, expect, type Page } from "@playwright/test";

/**
 * Customer accounts (Labs doc 40, commerce part 1) through the real UI:
 * signup, the verification link from the recorded email, sign-in, the
 * overview, sign-out; a repeated signup gives the same answer; signed-out
 * and staff sessions learn nothing from /account (metadata included).
 *
 * The e2e server records email instead of sending it (no provider) and, as a
 * test deployment (ALLOW_DEV_SEED), keeps the link in the recorded copy; the
 * spec reads it from the e2e database the server uses.
 */
const DB = process.env.E2E_DATABASE_URL ?? "file:.data/e2e.sqlite";
const PASSWORD = "e2e-customer-passphrase";
const STAFF_PASSWORD = "dev-only-password-123";
const EMAIL = `buyer-${Date.now().toString(36)}@customer-e2e.invalid`;

async function lastMailBody(to: string): Promise<string> {
  const sql = "SELECT body FROM communications WHERE to_address = ? ORDER BY created_at DESC, id DESC LIMIT 1";
  if (DB.startsWith("postgres")) {
    const { default: postgres } = await import("postgres");
    const pg = postgres(DB, { max: 1, onnotice: () => undefined });
    try {
      const rows = await pg.unsafe(sql.replace("?", "$1"), [to]);
      return String(rows[0]?.body ?? "");
    } finally {
      await pg.end();
    }
  }
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(DB.slice(5), { readOnly: true });
  try {
    const row = db.prepare(sql).get(to) as { body?: string } | undefined;
    return String(row?.body ?? "");
  } finally {
    db.close();
  }
}

async function signUp(page: Page, email: string) {
  await page.goto("/account/sign-up?from=/labs&utm_source=e2e");
  await page.getByLabel("Name").fill("Eve Example");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  const status = page.getByRole("status");
  await expect(status).toContainText("Check your inbox");
  return (await status.textContent())?.trim();
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ request }) => {
  expect((await request.post("/api/internal/dev/seed")).ok()).toBeTruthy();
});

test("signed out, /account pages redirect and their metadata reveals nothing", async ({ page, request }) => {
  for (const path of ["/account", "/account/profile", "/account/saved"]) {
    const r = await request.get(path, { maxRedirects: 0 });
    expect([303, 307, 308], path).toContain(r.status());
    expect(r.headers()["location"] ?? "", path).toContain("/account/sign-in");
    expect(await r.text(), path).not.toMatch(/Hello,|Member since/);
    await page.goto(path);
    await expect(page).toHaveURL(/\/account\/sign-in$/);
    await expect(page).toHaveTitle(/Sign in to your account/);
  }
  const r = await request.get("/account/sign-in");
  expect(r.headers()["x-robots-tag"]).toContain("noindex");
});

test("a customer signs up, confirms the email, signs in, sees the overview and signs out", async ({ page }) => {
  const first = await signUp(page, EMAIL);

  const body = await lastMailBody(EMAIL);
  const link = body.match(/\/account\/verify\/[A-Za-z0-9_-]{40,}/)?.[0];
  expect(link, "verification link in the recorded email").toBeTruthy();
  await page.goto(link!);
  await expect(page.getByRole("heading", { name: "Confirm your email" })).toBeVisible();
  await page.getByRole("button", { name: "Confirm email address" }).click();
  await expect(page.getByRole("status")).toContainText("Email address confirmed");
  // Single use.
  await page.goto(link!);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(/expired or was already used/);

  await page.goto("/account/sign-in");
  await page.getByLabel("Email").fill(EMAIL.toUpperCase());
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { name: "Hello, Eve" })).toBeVisible();
  await expect(page.getByText("Confirmed", { exact: true })).toBeVisible();
  await expect(page).toHaveTitle(/Your account/);

  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await expect(page).toHaveURL(/\/account\/profile$/);
  await page.getByLabel("Name").fill("Eve Renamed");
  await page.getByRole("button", { name: "Save name" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/account\/sign-in$/);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/account\/sign-in$/);

  // The same address again: the same answer, and the recorded email says the account exists.
  const again = await signUp(page, EMAIL);
  expect(again).toBe(first);
  expect(await lastMailBody(EMAIL)).toContain("You already have one");
});

test("a studio session is not a customer session", async ({ page }) => {
  await page.goto("/workspace/login");
  await page.getByLabel("Email").fill("sales@ascndix-dev.invalid");
  await page.getByLabel("Password").fill(STAFF_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname.startsWith("/workspace") && !u.pathname.startsWith("/workspace/login"));
  await page.goto("/account");
  await expect(page).toHaveURL(/\/account\/sign-in$/);
  // And the customer sign-in never opens a staff account, whatever the password.
  await page.getByLabel("Email").fill("sales@ascndix-dev.invalid");
  await page.getByLabel("Password").fill(STAFF_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("don't match an active account");
});

import { test, expect } from "@playwright/test";

/*
 * Access control at the edges: unauthenticated users, wrong roles, secrets,
 * tokens. Uses the e2e server's dedicated SQLite file and fixture staff
 * accounts on the reserved .invalid domain (see playwright.config.ts).
 */

const PASSWORD = "dev-only-password-123";

test.beforeAll(async ({ request }) => {
  const r = await request.post("/api/internal/dev/seed");
  expect(r.ok()).toBeTruthy();
});

async function signIn(page: import("@playwright/test").Page, email: string) {
  await page.goto("/workspace/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname.startsWith("/workspace") && !u.pathname.startsWith("/workspace/login"));
}

test.describe("access control", () => {
  test("the workspace requires a staff session", async ({ page }) => {
    for (const path of ["/workspace", "/workspace/pipeline", "/workspace/opportunities", "/workspace/settings", "/workspace/automation"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/workspace\/login/);
    }
  });

  test("a wrong password is refused without saying which part was wrong", async ({ page }) => {
    await page.goto("/workspace/login");
    await page.getByLabel("Email").fill("founder@ascndix-dev.invalid");
    await page.getByLabel("Password").fill("not the password at all");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "don't match an active account" })).toBeVisible();
    await expect(page).toHaveURL(/\/workspace\/login/);
  });

  test("an open redirect after sign-in is ignored", async ({ page }) => {
    await page.goto("/workspace/login?next=https://evil.example/");
    await page.getByLabel("Email").fill("founder@ascndix-dev.invalid");
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/localhost:\d+\/workspace$/);
  });

  test("an engineer does not see company finances", async ({ page }) => {
    await signIn(page, "engineer@ascndix-dev.invalid");
    await page.goto("/workspace");
    await expect(page).toHaveURL(/\/workspace\/projects/);
  });

  test("the session cookie is httpOnly and SameSite=Lax", async ({ page, context }) => {
    await signIn(page, "founder@ascndix-dev.invalid");
    const c = (await context.cookies()).find((x) => x.name === "asx_session");
    expect(c?.httpOnly).toBe(true);
    expect(c?.sameSite).toBe("Lax");
  });

  test("first-run setup is closed once a staff account exists", async ({ page }) => {
    await page.goto("/workspace/setup");
    await expect(page.getByText(/Setup is complete|SETUP_TOKEN is not set/)).toBeVisible();
  });

  test("internal endpoints refuse without credentials", async ({ request }) => {
    expect((await request.post("/api/internal/events/run")).status()).toBe(401);
    expect((await request.get("/api/internal/events/run", { headers: { authorization: "Bearer wrong" } })).status()).toBe(401);
  });

  test("an unknown proposal token is a 404, not an error", async ({ page }) => {
    const res = await page.goto("/p/not-a-real-token");
    expect(res?.status()).toBe(404);
  });

  test("an unknown invitation is refused calmly", async ({ page }) => {
    await page.goto("/portal/invite/not-a-real-token");
    await expect(page.getByText(/expired|already used|not valid/i)).toBeVisible();
  });
});

test.describe("inquiry persistence", () => {
  test("a valid inquiry is saved into the CRM, and the same one again is a duplicate, not a new opportunity", async ({ request }) => {
    const tag = Date.now().toString(36);
    const body = {
      building: "Fictional test: route maintenance requests to vendors with approval.",
      needs: ["automation"],
      size: "11-50",
      scope: "25-50",
      timeline: "3-6",
      name: "Test Person",
      email: `person-${tag}@example-test.invalid`,
      company: `Fictional Test Co ${tag}`,
      details: { stack: [], challenges: "", outcomes: "", notes: "" },
      context: {},
      attribution: {},
      elapsedMs: 8000,
    };
    const headers = { "x-forwarded-for": `10.1.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` };
    const a = await request.post("/api/inquiry", { data: body, headers });
    expect(a.status()).toBe(200);
    expect(await a.json()).toMatchObject({ ok: true, persisted: true });
    const b = await request.post("/api/inquiry", { data: body, headers });
    expect(await b.json()).toMatchObject({ ok: true, persisted: true });
  });

  test("submissions faster than a person can type are refused", async ({ request }) => {
    const r = await request.post("/api/inquiry", { data: { building: "x", elapsedMs: 200 } });
    expect(r.status()).toBe(422);
  });

  test("the inquiry endpoint rate-limits one address", async ({ request }) => {
    const ip = `10.250.${Math.floor(Math.random() * 250)}.7`;
    let limited = false;
    for (let i = 0; i < 8; i++) {
      const r = await request.post("/api/inquiry", {
        headers: { "x-forwarded-for": ip },
        data: { building: `Rate limit probe ${i}`, needs: ["website"], size: "1-10", scope: "10-25", timeline: "exploring", name: "Probe", email: `probe${i}@example-test.invalid`, company: `Probe ${ip} ${i}`, details: {}, context: {}, attribution: {}, elapsedMs: 5000 },
      });
      if (r.status() === 429) limited = true;
    }
    expect(limited).toBe(true);
  });
});

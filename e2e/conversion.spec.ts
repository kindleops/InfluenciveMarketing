import { test, expect, type APIRequestContext } from "@playwright/test";

/**
 * Commercial conversion paths. Every public call to action must lead to a
 * working next step, and no inquiry may disappear: when the alert to the
 * studio fails (the e2e server points INQUIRY_WEBHOOK_URL at a fixture that
 * always answers 500), the inquiry is still saved, visible in the CRM with its
 * attribution, and operators are told the alert failed.
 */
const RUN = Date.now().toString(36);

/** CTA targets from the server-rendered HTML (fast; what crawlers and no-JS visitors get too). */
async function ctaTargets(request: APIRequestContext, path: string) {
  const html = await (await request.get(path)).text();
  return [...new Set([...html.matchAll(/href="(\/(?:start|architect)[^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&")))];
}

async function firstDetail(request: APIRequestContext, hub: string) {
  const html = await (await request.get(hub)).text();
  return html.match(new RegExp(`href="(${hub}/[a-z0-9-/]+)"`))?.[1] ?? null;
}

test("every public call to action leads to a working intake or planner", async ({ page, request }) => {
  const pages = ["/", "/build", "/automate", "/grow", "/services", "/work", "/automations", "/approach", "/about", "/answers"];
  // Add one detail page from each of these hubs, whatever is published.
  for (const hub of ["/services", "/work", "/answers", "/automations"]) {
    const first = await firstDetail(request, hub);
    if (first) pages.push(first);
  }
  const seen = new Map<string, string[]>();
  for (const p of pages) {
    expect((await request.get(p)).status(), p).toBe(200);
    for (const t of await ctaTargets(request, p)) seen.set(t, [...(seen.get(t) ?? []), p]);
  }
  expect(seen.size, "public pages offer at least one way to start").toBeGreaterThan(0);
  for (const [target, from] of seen) {
    const r = await request.get(target);
    expect(r.status(), `${target} (linked from ${from.join(", ")})`).toBe(200);
  }
  // The intake opens with a real first question; the planner with its first step.
  await page.goto("/start");
  await expect(page.getByRole("textbox", { name: "What are you building, or trying to change?" })).toBeVisible();
  await page.goto("/architect");
  await expect(page.locator("#planner")).toBeVisible();
  // Mobile: the menu reaches the intake.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const start = page.getByRole("link", { name: /start a project|start/i }).first();
  await expect(start).toBeVisible();
});

test("an inquiry whose alert fails is still saved, attributed, and flagged to operators", async ({ page, request }) => {
  expect((await request.post("/api/internal/dev/seed")).ok()).toBeTruthy();
  const company = `Alert Failure Test ${RUN}`;
  const res = await request.post("/api/inquiry", {
    headers: { "x-forwarded-for": `10.88.${Math.floor(Math.random() * 250)}.7` },
    data: {
      building: "A fictional dental group wants online booking and automated reminders.",
      needs: ["website"],
      size: "11-50",
      scope: "25-50",
      timeline: "1-3",
      name: "Robin Test",
      email: `robin@alert-${RUN}.invalid`,
      company,
      details: {},
      context: { from: "services" },
      attribution: { utm_source: "e2e-newsletter", utm_campaign: `launch-${RUN}` },
      elapsedMs: 9000,
    },
  });
  const body = await res.json();
  expect(res.status()).toBe(200);
  expect(body).toMatchObject({ ok: true, persisted: true, delivered: false });

  // Validation failures are explicit, never a silent success.
  const bad = await request.post("/api/inquiry", { headers: { "x-forwarded-for": "10.89.1.1" }, data: { building: "x", needs: [], name: "", email: "not-an-email", company: "", details: {}, context: {}, attribution: {}, elapsedMs: 9000 } });
  expect(bad.status()).toBe(422);

  await page.goto("/workspace/login");
  await page.getByLabel("Email").fill("founder@ascndix-dev.invalid");
  await page.getByLabel("Password").fill("dev-only-password-123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/workspace/login"));

  await page.goto(`/workspace/opportunities?q=${encodeURIComponent(company)}`);
  await page.getByRole("link", { name: new RegExp(RUN) }).first().click();
  await page.waitForURL(/\/workspace\/opportunities\/opp_/);
  await expect(page.getByRole("main")).toContainText("e2e-newsletter");

  await page.goto("/workspace/notifications");
  await expect(page.getByRole("main")).toContainText("An inquiry alert could not be delivered");
});

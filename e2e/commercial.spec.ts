import { test, expect, type Page } from "@playwright/test";

/*
 * The commercial architecture: business systems, managed services, the
 * staff-only capability catalog, and the industry worlds. Server-rendered
 * content, honest readiness labels, no prices anywhere public, and pricing
 * authority visible only to staff.
 */
test.describe.configure({ mode: "serial" });

async function staffSignIn(page: Page) {
  await page.goto("/workspace/login");
  await page.getByLabel("Email").fill("founder@ascndix-dev.invalid");
  await page.getByLabel("Password").fill("dev-only-password-123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname.startsWith("/workspace") && !u.pathname.startsWith("/workspace/login"));
}

const PRICE = /\$\s?\d|\b\d+\s?k\b|per month\s+\$/i;

test("solutions: ten business systems, each with parts, evidence and an honest readiness label", async ({ request }) => {
  const html = await (await request.get("/solutions")).text();
  expect((html.match(/<article[^>]*aria-labelledby="[a-z-]+-name"/g) ?? []).length).toBe(10);
  for (const label of ["Available now", "By arrangement"]) expect(html).toContain(label);
  expect(html).not.toMatch(PRICE);
  expect(html).toContain('href="/managed-services#');
});

test("managed services: fourteen services, cadence and what is watched, no prices", async ({ request }) => {
  const html = await (await request.get("/managed-services")).text();
  expect((html.match(/<article[^>]*aria-labelledby="[a-z-]+-name"/g) ?? []).length).toBe(14);
  expect(html).toContain("What we watch");
  expect(html).not.toMatch(PRICE);
});

test("both pages fit a phone", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  for (const url of ["/solutions", "/managed-services"]) {
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), url).toBeLessThanOrEqual(1);
  }
  await ctx.close();
});

test("the capability catalog is staff-only and carries authority, not unapproved prices", async ({ request, page }) => {
  expect((await request.post("/api/internal/dev/seed")).ok()).toBeTruthy();
  expect((await request.get("/api/workspace/capabilities")).status()).toBe(401);
  await staffSignIn(page);
  const res = await page.request.get("/api/workspace/capabilities");
  expect(res.status()).toBe(200);
  const cat = await res.json();
  expect(cat.counts.systems).toBe(10);
  expect(cat.counts.managed).toBe(14);
  expect(cat.counts.services).toBeGreaterThanOrEqual(18);
  expect(cat.authority.outbound).toMatch(/approval/);
  for (const entry of [...cat.services, ...cat.systems, ...cat.managed]) {
    expect(entry.pricing.method).toBeTruthy();
    if (entry.pricing.status !== "approved") expect(entry.pricing.rangeCents).toBeUndefined();
  }
  expect(res.headers()["cache-control"]).toMatch(/no-store/);
});

const WORLDS = ["real-estate", "professional-services", "home-services", "b2b-saas", "ecommerce", "hospitality-luxury"];

test("each flagship industry has its own world: a bespoke hero and a system chapter", async ({ request }) => {
  for (const slug of WORLDS) {
    const res = await request.get(`/industries/${slug}`);
    expect(res.status(), slug).toBe(200);
    const html = await res.text();
    expect(html, slug).toContain('id="system"');
    expect(html, slug).toContain("Try it");
    expect(html, slug).not.toContain("The numbers that matter");
  }
});

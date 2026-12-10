import { test, expect, type Page } from "@playwright/test";
import { createHmac } from "node:crypto";

/**
 * Phase IV account security, through the real UI:
 * MFA enrolment + challenge (codes computed here from the shown key, the way
 * an authenticator app would), recovery without account enumeration,
 * session revocation, security headers and crawler rules.
 */
const PASSWORD = "dev-only-password-123";
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function totp(secret: string, step = Math.floor(Date.now() / 30000)) {
  const clean = secret.replace(/\s/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const c of clean) {
    value = (value << 5) | B32.indexOf(c);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", Buffer.from(bytes)).update(msg).digest();
  const off = h[h.length - 1] & 15;
  return String((((h[off] & 0x7f) << 24) | (h[off + 1] << 16) | (h[off + 2] << 8) | h[off + 3]) % 1_000_000).padStart(6, "0");
}

async function signIn(page: Page, email: string) {
  await page.goto("/workspace/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/workspace/login") || u.pathname.startsWith("/workspace/login/verify"));
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ request }) => {
  expect((await request.post("/api/internal/dev/seed")).ok()).toBeTruthy();
});

test("executive enrols in two-step verification and is challenged at the next sign-in", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await signIn(page, "executive@ascndix-dev.invalid");
  await page.goto("/workspace/account/security");
  await expect(page.getByRole("heading", { name: "Account security" })).toBeVisible();
  await page.getByRole("button", { name: /Set up an authenticator app|Show a new setup key/ }).click();
  const key = page.locator("code").first();
  await expect(key).toContainText("otpauth://totp/");
  const secret = ((await key.textContent()) ?? "").split("\n")[0].replace(/\s/g, "");
  expect(secret).toMatch(/^[A-Z2-7]{32}$/);
  const step = Math.floor(Date.now() / 30000);
  await page.getByLabel("6-digit code from the app").fill(totp(secret, step));
  await page.getByRole("button", { name: "Turn on two-step verification" }).click();
  await expect(page.getByRole("region", { name: "Recovery codes" })).toBeVisible();
  await page.reload();
  await expect(page.getByText(/On since/)).toBeVisible();
  await ctx.close();

  // Fresh browser: password alone is not enough.
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await signIn(p2, "executive@ascndix-dev.invalid");
  await expect(p2).toHaveURL(/\/workspace\/login\/verify/);
  // The session grants nothing before the second factor.
  await p2.goto("/workspace/pipeline");
  await expect(p2).toHaveURL(/\/workspace\/login\/verify/);
  await p2.getByLabel("Code").fill("000000");
  await p2.getByRole("button", { name: "Verify" }).click();
  await expect(p2.getByRole("main").getByRole("alert")).toContainText(/didn't work/);
  // The enrolment code's step was consumed; the next step's code is accepted once.
  await p2.getByLabel("Code").fill(totp(secret, step + 1));
  await p2.getByRole("button", { name: "Verify" }).click();
  await p2.waitForURL((u) => u.pathname.startsWith("/workspace") && !u.pathname.startsWith("/workspace/login"));
  await ctx2.close();
});

test("password recovery never reveals whether an account exists", async ({ page }) => {
  const answer = async (email: string) => {
    await page.goto("/account/forgot");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Send reset link" }).click();
    const status = page.getByRole("status");
    await expect(status).toBeVisible();
    return (await status.textContent())?.trim();
  };
  const known = await answer("sales@ascndix-dev.invalid");
  const unknown = await answer("nobody-at-all@ascndix-dev.invalid");
  expect(known).toBe(unknown);
  await page.goto("/account/reset/not-a-real-token");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(/expired or was already used/);
});

test("signing out other sessions ends them immediately", async ({ browser }) => {
  const a = await browser.newContext();
  const b = await browser.newContext();
  const pa = await a.newPage();
  const pb = await b.newPage();
  await signIn(pa, "sales@ascndix-dev.invalid");
  await signIn(pb, "sales@ascndix-dev.invalid");
  await pb.goto("/workspace/pipeline");
  await expect(pb).toHaveURL(/\/workspace\/pipeline/);
  await pa.goto("/workspace/account/security");
  await pa.getByRole("button", { name: "Sign out all other sessions" }).click();
  await expect(pa.getByRole("button", { name: "Sign out all other sessions" })).toHaveCount(0);
  await pb.goto("/workspace/pipeline");
  await expect(pb).toHaveURL(/\/workspace\/login/);
  await a.close();
  await b.close();
});

test("security headers, noindex on private surfaces, and crawler rules", async ({ request }) => {
  const home = await request.get("/");
  const h = home.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["content-security-policy"]).toContain("object-src 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["referrer-policy"]).toBeTruthy();
  for (const path of ["/workspace/login", "/portal/access", "/account/forgot", "/p/unknown-token"]) {
    const r = await request.get(path, { maxRedirects: 0 });
    expect(r.headers()["x-robots-tag"], path).toContain("noindex");
    // Private surfaces: strict per-request nonce policy, no 'unsafe-inline' scripts
    const csp = r.headers()["content-security-policy"] ?? "";
    const scripts = csp.split(";").find((d) => d.trim().startsWith("script-src")) ?? "";
    expect(scripts, path).toMatch(/'nonce-[A-Za-z0-9+/=]{16,}'/);
    expect(scripts, path).toContain("'strict-dynamic'");
    expect(scripts, path).not.toContain("'unsafe-inline'");
    expect(csp, path).toContain("frame-ancestors 'none'");
  }
  const n1 = (await request.get("/workspace/login")).headers()["content-security-policy"];
  const n2 = (await request.get("/workspace/login")).headers()["content-security-policy"];
  expect(n1, "a fresh nonce per response").not.toBe(n2);
  const robots = await (await request.get("/robots.txt")).text();
  // Non-production deployments disallow everything; production lists the private paths.
  if (!/^Disallow: \/\s*$/m.test(robots)) for (const p of ["/workspace", "/portal", "/p/", "/account/", "/api/"]) expect(robots).toContain(`Disallow: ${p}`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(/\/(workspace|portal|account)\b|\/p\//);
});

test("an injected inline script does not run on private surfaces", async ({ page }) => {
  // Simulates stored XSS: the server's HTML arrives with an extra inline script
  // that has no nonce. The response's own CSP header is kept.
  const inject = async (path: string) => {
    await page.route(`**${path}`, async (route) => {
      const res = await route.fetch();
      const html = (await res.text()).replace("</body>", "<script>window.__xss=1</script></body>");
      await route.fulfill({ response: res, body: html });
    });
    const violations: string[] = [];
    page.on("console", (m) => /Content Security Policy/i.test(m.text()) && violations.push(m.text()));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const ran = await page.evaluate(() => (window as unknown as { __xss?: number }).__xss === 1);
    const hydrated = await page.evaluate(() => document.documentElement.classList.contains("js"));
    await page.unroute(`**${path}`);
    return { ran, hydrated, violations };
  };
  for (const path of ["/workspace/login", "/portal/access"]) {
    const r = await inject(path);
    expect(r.ran, `${path}: injected script blocked`).toBe(false);
    expect(r.hydrated, `${path}: the legitimate boot script still runs`).toBe(true);
  }
  // The login form still works under the strict policy (client JS hydrated)
  await page.goto("/workspace/login");
  await expect(page.getByRole("button", { name: /sign in/i })).toBeEnabled();
});

import { defineConfig, devices } from "@playwright/test";
import { accessHeaders } from "./e2e/global-setup";

/**
 * Acceptance suite against a deployed (preview) environment.
 *
 *   E2E_BASE_URL=https://<preview-host> E2E_SEED_TOKEN=<SEED_TOKEN>
 *   CF_ACCESS_CLIENT_ID=… CF_ACCESS_CLIENT_SECRET=…   (Cloudflare Access service token)
 *   npx playwright test -c playwright.deployed.config.ts
 *
 * No local server is started. Global setup verifies /api/health (preview
 * environment, Postgres, commit) before any test. Secrets come from the
 * environment only.
 */
const base = process.env.E2E_BASE_URL;
if (!base) throw new Error("Set E2E_BASE_URL");
process.env.E2E_DEPLOYED = "1";
process.env.E2E_DATABASE_URL ??= "postgres://deployed";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  timeout: 180_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: base,
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 900 },
    extraHTTPHeaders: {
      ...accessHeaders(),
      ...(process.env.E2E_BYPASS ? { "x-vercel-set-bypass-cookie": "true" } : {}),
      ...(process.env.E2E_SEED_TOKEN ? { "x-seed-token": process.env.E2E_SEED_TOKEN } : {}),
    },
    launchOptions: { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] },
  },
});

import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end regression suite. Runs against the production build:
 *   npm run build && npm run test:e2e
 * (the web server is started automatically, or reused if already running).
 */
const PORT = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      // Software WebGL for headless machines without a GPU.
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
    },
  },
  webServer: [
    {
      // The portal suite runs on the developer fixtures (never enabled in a
      // production deployment; see src/portal/source/index.ts). Phase III
      // suites use a dedicated SQLite file, the labelled test adapters and a
      // fictional company site for the public audit. None of these flags is
      // ever set on a real deployment.
      command: `PORTAL_DATA=fixtures DATABASE_URL=${process.env.E2E_DATABASE_URL ?? "file:.data/e2e.sqlite"} MFA_ENFORCEMENT=off AI_PROVIDER=test ALLOW_DEV_SEED=1 AUDIT_TEST_MODE=1 AUDIT_ALLOW_PRIVATE_HOSTS=127.0.0.1:3199 AGREEMENT_TEST_ADAPTER=1 WORKFORCE_ADAPTER=test INSECURE_COOKIES=1 npx next start -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: "node e2e/fixtures/test-site.mjs",
      url: "http://127.0.0.1:3199/robots.txt",
      reuseExistingServer: true,
      timeout: 30_000,
    },
  ],
});

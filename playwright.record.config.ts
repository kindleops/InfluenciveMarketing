import base from "./playwright.config";
import { defineConfig } from "@playwright/test";

/* Recording run: the acceptance spec, slowed for a viewer, with video on. */
export default defineConfig({
  ...base,
  testDir: "./e2e",
  outputDir: process.env.RECORD_DIR ?? "test-results/recordings",
  timeout: 600_000,
  use: {
    ...base.use,
    viewport: { width: 1440, height: 900 },
    video: { mode: "on", size: { width: 1440, height: 900 } },
    launchOptions: { ...(base.use?.launchOptions ?? {}), slowMo: 180 },
  },
});

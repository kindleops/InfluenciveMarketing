import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";

/*
 * Service demonstrations: the same contract for every demo, wherever it is
 * placed. Server-rendered, plays once in view without moving the page,
 * honours reduced motion, can be stepped by keyboard and pointer, fits a
 * phone, has no serious accessibility violations and logs no errors.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];

/** Page → number of demos on it (pages on the shared demo shell). */
const PAGES: Record<string, number> = {
  "/services/frontend-development": 1,
  "/services/ai-agent-development": 1,
  "/services/workflow-automation": 1,
  // /services/seo is the SEO benchmark page; its search console hero has no
  // demo shell and is held to the same contract in seo-flagship.spec.ts.
  "/services/ai-automation": 1,
  "/services/web-app-development": 2,
  // /services/marketing-analytics, /services/email-marketing, /services/cro
  // and /services/local-seo are growth pages now, like /services/paid-media:
  // each hero is a film of the client's tools with its own controls, held to
  // the same contract in growth-services.spec.ts.
  "/services/web-design": 1,
  "/services/branding": 1,
  // /services/paid-media is a growth page now: its film is held to the same
  // contract in growth-services.spec.ts, its own figures in paid-media.spec.ts.
  "/services/social-media": 1,
  "/services/content-marketing": 1,
  "/services/marketing-automation": 1,
  "/services/custom-ai-development": 1,
  // Industry worlds follow the same contract.
  "/industries/real-estate": 1,
  "/industries/professional-services": 1,
  "/industries/home-services": 1,
  "/industries/b2b-saas": 1,
  "/industries/ecommerce": 1,
  // /industries/hospitality-luxury is the industry hub now: its service map
  // has its own contract in hospitality.spec.ts.
};

/**
 * Pages whose demonstration is the page's own instrument rather than the
 * shared demo shell (no step rail, no "Step N of M"): they get their own
 * contract below, and the same phone and accessibility checks.
 */
const OWN_DEMOS = ["/services/backend-development"];

function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (m: ConsoleMessage) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    if (ENV_NOISE.some((r) => r.test(m.text()))) return;
    problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

async function open(page: Page, url: string) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto(url, { waitUntil: "networkidle" });
}

test.describe("service demonstrations", () => {
  for (const [url, count] of Object.entries(PAGES)) {
    test(`${url}: server-rendered, plays without layout shift, steps, and stays clean`, async ({ page, request }) => {
      // Server HTML carries the demo and its plain-language explanation.
      const html = await (await request.get(url)).text();
      expect((html.match(/data-demo=""/g) ?? []).length, "demos in server HTML").toBe(count);
      // One quiet line on where to begin, above the demo (the old "Try it" list is retired).
      expect(html).toContain("data-demo-cue");
      expect(html).toContain("Simulation");

      const problems = watchConsole(page);
      await open(page, url);
      const demos = page.locator("[data-demo]");
      await expect(demos).toHaveCount(count);

      for (let n = 0; n < count; n++) {
        const demo = demos.nth(n);
        // Measure layout shifts caused while the demo plays.
        await page.evaluate(() => {
          (window as unknown as { __shift: number }).__shift = 0;
          new PerformanceObserver((l) => {
            for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
          }).observe({ type: "layout-shift" });
        });
        // Approach the way a visitor does: the demo comes within reach first
        // (it rewinds there, off screen), then into view (it plays).
        await page.evaluate((top) => window.scrollTo(0, Math.max(0, top - window.innerHeight - 200)), await demo.evaluate((el) => el.getBoundingClientRect().top + window.scrollY));
        await page.waitForTimeout(400);
        await demo.scrollIntoViewIfNeeded();
        const box1 = await demo.boundingBox();
        await page.waitForTimeout(3500);
        const box2 = await demo.boundingBox();
        expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "demo height is stable while playing").toBeLessThan(2);
        const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
        expect(shift, "layout shift while the demo plays").toBeLessThan(0.02);

        // Pause, step forward and back, replay.
        const pause = demo.getByRole("button", { name: /^(Pause|Play|Play again)$/ });
        await expect(pause).toBeVisible();
        if ((await pause.getAttribute("aria-label")) === "Pause") await pause.click();
        await expect(demo.getByRole("button", { name: /^(Play|Play again)$/ })).toBeVisible();
        const live = demo.locator("[data-demo-step]");
        const before = await live.textContent();
        const next = demo.getByRole("button", { name: "Next step" });
        if (await next.isEnabled()) {
          await next.click();
          await expect(live).not.toHaveText(before ?? "");
          await demo.getByRole("button", { name: "Previous step" }).click();
        }
        await demo.getByRole("button", { name: "Replay from the start" }).click();
        await expect(demo.getByRole("button", { name: "Pause" })).toBeVisible();

        // Tabs inside the demo respond to the keyboard.
        const tablist = demo.getByRole("tablist").first();
        if (await tablist.count()) {
          const first = tablist.getByRole("tab").first();
          await first.click();
          await page.keyboard.press("ArrowRight");
          await expect(tablist.getByRole("tab").nth(1)).toHaveAttribute("aria-selected", "true");
        }
      }
      expect(problems, problems.join("\n")).toEqual([]);
    });
  }
});

test.describe("back-end engineering instrument", () => {
  test("server-rendered and populated, plays without layout shift, scenarios and spans step, and stays clean", async ({ page, request }) => {
    // Server HTML carries the whole model and the instrument, already populated.
    const html = await (await request.get("/services/backend-development")).text();
    expect((html.match(/data-demo=""/g) ?? []).length, "demos in server HTML").toBe(1);
    expect(html).toContain("data-demo-cue");
    expect(html).toContain("Simulated");
    for (const part of ["Caller", "Edge", "Auth", "Handler", "Postgres", "Outbox relay", "Queue", "Delivery", "Partner endpoint"]) expect(html, `hero model part ${part}`).toContain(`>${part}<`);
    expect(html).toContain("Call stack");

    const problems = watchConsole(page);
    await open(page, "/services/backend-development");
    // The hero model is complete at load: every block is drawn and opaque.
    const blocks = page.locator('svg [data-node]:visible');
    await expect(blocks).toHaveCount(9);
    const faint = await blocks.evaluateAll((els) => els.filter((el) => Number(getComputedStyle(el).opacity) < 0.3).length);
    expect(faint, "hero blocks hidden at load").toBe(0);

    const demo = page.locator("[data-demo]");
    await page.evaluate(() => {
      (window as unknown as { __shift: number }).__shift = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
      }).observe({ type: "layout-shift" });
    });
    await demo.scrollIntoViewIfNeeded();
    const box1 = await demo.boundingBox();
    await page.waitForTimeout(3500);
    const box2 = await demo.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "instrument height is stable while playing").toBeLessThan(2);
    const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
    expect(shift, "layout shift while the instrument plays").toBeLessThan(0.02);

    // Pause and play.
    const toggle = demo.getByRole("button", { name: /^(Pause|Play) the simulation$/ });
    if ((await toggle.getAttribute("aria-label")) === "Pause the simulation") await toggle.click();
    await expect(demo.getByRole("button", { name: "Play the simulation" })).toBeVisible();

    // Choosing a scenario sends it now; the arrow keys move between scenarios.
    const scenarios = demo.getByRole("radiogroup");
    await scenarios.getByRole("radio", { name: /Missing auth/ }).click();
    await expect(scenarios.getByRole("radio", { name: /Missing auth/ })).toHaveAttribute("aria-checked", "true");
    await expect(demo.getByText("401 Unauthorized").first()).toBeVisible({ timeout: 8000 });
    await page.keyboard.press("ArrowRight");
    await expect(scenarios.getByRole("radio", { name: /Webhook down/ })).toHaveAttribute("aria-checked", "true");

    // Spans step: selecting one stops the clock there.
    const span = demo.getByRole("button", { name: /^edge, / }).first();
    await span.click();
    await expect(demo.getByRole("button", { name: "Play the simulation" })).toBeVisible();
    expect(problems, problems.join("\n")).toEqual([]);
  });
});

test.describe("back-end engineering instrument · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("the finished run is shown and nothing plays on its own; scenarios still work", async ({ page }) => {
    await open(page, "/services/backend-development");
    const demo = page.locator("[data-demo]").first();
    await demo.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await expect(demo.getByRole("button", { name: "Pause the simulation" })).toHaveCount(0);
    await expect(demo.getByText("201 Created").first()).toBeVisible();
    await demo.getByRole("radio", { name: /Bad payload/ }).click();
    await expect(demo.getByText("422").first()).toBeVisible();
    await expect(demo.getByRole("button", { name: "Pause the simulation" })).toHaveCount(0);
  });
});

test.describe("service demonstrations · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing plays on its own; steps still work", async ({ page }) => {
    await open(page, "/services/web-app-development");
    const demo = page.locator("[data-demo]").first();
    await demo.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await expect(demo.getByRole("button", { name: "Pause" })).toHaveCount(0);
    await expect(demo.getByRole("button", { name: /^Play/ })).toHaveCount(0);
    await demo.getByRole("button", { name: "Validate the input" }).click();
    await expect(demo.locator("[data-demo-step]")).toContainText("Validate the input");
  });
});

test.describe("service demonstrations · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  for (const url of [...Object.keys(PAGES), ...OWN_DEMOS]) {
    test(`${url} fits a phone`, async ({ page }) => {
      await open(page, url);
      const demo = page.locator("[data-demo]").first();
      await demo.scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(1);
      const width = (await demo.boundingBox())?.width ?? 0;
      expect(width).toBeLessThanOrEqual(390);
    });
  }
});

test.describe("service demonstrations · accessibility", () => {
  for (const url of [...Object.keys(PAGES), ...OWN_DEMOS]) {
    test(`${url} demo has no serious or critical axe violations`, async ({ page }) => {
      await open(page, url);
      const demo = page.locator("[data-demo]").first();
      await demo.scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);
      // The back-end instrument names its toggle "Pause the simulation"; a bounded timeout keeps a missing toggle from eating the test.
      await demo.getByRole("button", { name: /^(Pause|Play|Play again)( the simulation)?$/ }).first().click({ timeout: 3000 }).catch(() => undefined);
      await page.addScriptTag({ path: AXE_PATH });
      const result = await page.evaluate(async () => {
        const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
        return axe.run({ include: [["[data-demo]"]] }, { resultTypes: ["violations"] });
      });
      const serious = result.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
    });
  }
});

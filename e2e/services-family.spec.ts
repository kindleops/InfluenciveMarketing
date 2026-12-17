import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicesMenu } from "@/config/navigation";

/*
 * The AI and engineering service pages, built to the SEO benchmark
 * (docs/creative/VISUAL-SYSTEM.md), and the /services index. Each service
 * page's hero is a three-act film (src/components/bench/eng/Film.tsx): it
 * is server-rendered, plays once in view without moving the page, pauses,
 * steps by keyboard and pointer, rests on every act's end under reduced
 * motion, fits a phone and has no serious accessibility violations once
 * it has finished. The contract the demo shell and the back-end instrument
 * had in demos.spec.ts is held here for these pages.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];

/** Page → its h1, its acts (tab names) and the section its hero links to. */
const PAGES: Record<string, { h1: RegExp; acts: string[]; feature: string }> = {
  "/services/ai-automation": { h1: /Automate the busywork/, acts: ["Inbox", "Check", "Approve"], feature: "#worth-it" },
  "/services/ai-agent-development": { h1: /Agents that finish/, acts: ["Trace", "Guardrails", "Evals"], feature: "#limits" },
  "/services/workflow-automation": { h1: /Map the process first/, acts: ["Run", "Retry", "Executions"], feature: "#platform" },
  "/services/custom-ai-development": { h1: /Models built on your data/, acts: ["Ask", "Evaluate", "Fine-tune"], feature: "#access" },
  "/services/web-app-development": { h1: /Software your team owns/, acts: ["Pull request", "Preview", "Ship"], feature: "#handover" },
  "/services/frontend-development": { h1: /Fast interfaces/, acts: ["Components", "Performance", "Accessibility"], feature: "#viewport" },
  "/services/backend-development": { h1: /The part nobody sees/, acts: ["Retry", "Outage", "Migration"], feature: "#load" },
};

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

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const a = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return a.run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

test.describe("engineering service pages", () => {
  for (const [url, spec] of Object.entries(PAGES)) {
    test(`${url}: server-rendered, one h1, plays without layout shift, pauses and steps`, async ({ page, request }) => {
      // Server HTML: one h1, the film with every act already in it, the page's own section.
      const html = await (await request.get(url)).text();
      expect(html.match(/<h1[\s>]/g)?.length ?? 0, "one h1").toBe(1);
      expect(html).toContain('id="demo"');
      for (const act of spec.acts) expect(html, `act ${act}`).toContain(`>${act}<`);
      expect(html).toContain(`id="${spec.feature.slice(1)}"`);

      const problems = watchConsole(page);
      await open(page, url);
      await expect(page.getByRole("heading", { level: 1, name: spec.h1 })).toBeVisible();
      const film = page.locator("#demo");

      await page.evaluate(() => {
        (window as unknown as { __shift: number }).__shift = 0;
        new PerformanceObserver((l) => {
          for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
        }).observe({ type: "layout-shift" });
      });
      await film.scrollIntoViewIfNeeded();
      const box1 = await film.boundingBox();
      // It plays once in view: the beat moves on its own.
      await expect(film).toHaveAttribute("data-playing", "");
      const where = async () => `${await film.getAttribute("data-act")}/${await film.getAttribute("data-beat")}`;
      const start = await where();
      await expect.poll(where, { timeout: 6_000 }).not.toBe(start);
      await page.waitForTimeout(2500);
      const box2 = await film.boundingBox();
      expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "film height is stable while playing").toBeLessThan(2);
      const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
      expect(shift, "layout shift while the film plays").toBeLessThan(0.02);

      // Pause holds the beat.
      await film.getByRole("button", { name: "Pause" }).click();
      await expect(film).not.toHaveAttribute("data-playing", "");
      const held = await film.getAttribute("data-beat");
      await page.waitForTimeout(1500);
      expect(await film.getAttribute("data-beat"), "paused film does not move").toBe(held);
      await expect(film.getByRole("button", { name: /^(Play|Replay)$/ })).toBeVisible();

      // The acts are tabs: pointer and arrow keys move between them.
      const tabs = film.getByRole("tab");
      await expect(tabs).toHaveCount(spec.acts.length);
      await tabs.first().click();
      await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("ArrowRight");
      await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
      await expect(tabs.nth(1)).toBeFocused();
      await page.keyboard.press("End");
      await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
      // Only the chosen act is reachable; the others are inert.
      await expect(film.locator('[role="tabpanel"]:not([inert])')).toHaveCount(1);

      expect(problems, problems.join("\n")).toEqual([]);
    });
  }
});

test.describe("engineering service pages · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  for (const [url, spec] of Object.entries(PAGES)) {
    test(`${url}: rests on every act's end, nothing plays`, async ({ page }) => {
      await open(page, url);
      const film = page.locator("#demo");
      await film.scrollIntoViewIfNeeded();
      await expect(film).toHaveAttribute("data-still", "");
      await page.waitForTimeout(1200);
      await expect(film).not.toHaveAttribute("data-playing", "");
      await expect(film.getByRole("button", { name: /^(Pause|Play|Replay)$/ })).toHaveCount(0);
      // Each act shows its last beat at once.
      const tabs = film.getByRole("tab");
      for (let i = 0; i < spec.acts.length; i++) {
        await tabs.nth(i).click();
        const beat = await film.getAttribute("data-beat");
        await page.waitForTimeout(300);
        expect(await film.getAttribute("data-beat")).toBe(beat);
      }
    });
  }
});

test.describe("engineering service pages · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  for (const url of Object.keys(PAGES)) {
    test(`${url} fits a phone`, async ({ page }) => {
      await open(page, url);
      const film = page.locator("#demo");
      await film.scrollIntoViewIfNeeded();
      for (const tab of await film.getByRole("tab").all()) {
        await tab.click();
        await page.waitForTimeout(700);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(0);
      }
      expect((await film.boundingBox())?.width ?? 0).toBeLessThanOrEqual(390);
      // Tabs are big enough to tap.
      for (const tab of await film.getByRole("tab").all()) expect((await tab.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    });
  }
});

test.describe("engineering service pages · accessibility", () => {
  // After the end state: reduced motion puts every act at its end at once.
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  for (const width of [1440, 390]) {
    for (const url of [...Object.keys(PAGES), "/services"]) {
      test(`${url} has no serious or critical axe violations at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width > 500 ? 900 : 844 });
        await open(page, url);
        const film = page.locator("#demo");
        if (await film.count()) {
          await film.scrollIntoViewIfNeeded();
          await film.getByRole("tab").last().click();
          await page.waitForTimeout(800);
        }
        expect(await axe(page)).toEqual([]);
      });
    }
  }
});

test.describe("services index", () => {
  test("one h1, a working film of the three pillars, and every service listed once", async ({ page, request }) => {
    const html = await (await request.get("/services")).text();
    expect(html.match(/<h1[\s>]/g)?.length ?? 0, "one h1").toBe(1);
    expect(html).toContain('id="demo"');
    for (const act of ["Build", "Automate", "Grow"]) expect(html, `act ${act}`).toContain(`>${act}<`);
    // No engagement models, durations or terms on the index.
    expect(html).not.toMatch(/Ways to engage|Retainer|2–6 weeks|weekly budget pacing/);

    const problems = watchConsole(page);
    await open(page, "/services");
    await expect(page.getByRole("heading", { level: 1, name: /Build it\. Automate it\. Grow it\./ })).toBeVisible();

    // Every service in the Build, Automate and Grow menus is linked exactly once in main.
    const hrefs = servicesMenu.filter((g) => ["Build", "Automate", "Grow"].includes(g.title)).flatMap((g) => g.items.map((i) => i.href).filter((h) => h.startsWith("/services/")));
    expect(hrefs.length).toBeGreaterThanOrEqual(18);
    const all = page.locator("#all");
    for (const h of hrefs) {
      await expect(all.locator(`a[href="${h}"]`), h).toHaveCount(1);
      await expect(page.locator(`main a[href="${h}"]`), `${h} once in main`).toHaveCount(1);
    }

    // Pointing at a service lights the piece of the demo's system it built.
    await all.locator('a[href="/services/backend-development"]').hover();
    await expect(page.locator('[data-piece="backend-development"][data-on]')).toHaveCount(1);

    // The film plays once in view, pauses, and its acts are tabs.
    const film = page.locator("#demo");
    await film.scrollIntoViewIfNeeded();
    await expect(film).toHaveAttribute("data-playing", "");
    const where = async () => `${await film.getAttribute("data-act")}/${await film.getAttribute("data-beat")}`;
    const start = await where();
    await expect.poll(where, { timeout: 6_000 }).not.toBe(start);
    await film.getByRole("button", { name: "Pause" }).click();
    const held = await where();
    await page.waitForTimeout(1500);
    expect(await where(), "paused film does not move").toBe(held);
    const tabs = film.getByRole("tab");
    await expect(tabs).toHaveCount(3);
    await tabs.last().click();
    await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
    await expect(film.locator('[role="tabpanel"]:not([inert])')).toHaveCount(1);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("fits a phone with the film on the first screen, and rests under reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const page = await context.newPage();
    await open(page, "/services");
    const film = page.locator("#demo");
    expect((await film.boundingBox())?.y ?? 9999, "the film starts on the first screen").toBeLessThan(844 - 200);
    await expect(film).toHaveAttribute("data-still", "");
    await expect(film.getByRole("button", { name: /^(Pause|Play|Replay)$/ })).toHaveCount(0);
    for (const tab of await film.getByRole("tab").all()) {
      await tab.click();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect((await tab.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    for (const a of await page.locator("#all a").all()) expect((await a.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(height / 844, "phone screens").toBeLessThanOrEqual(6.6);
    await context.close();
  });
});

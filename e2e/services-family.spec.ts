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
  "/services/ai-agent-development": { h1: /Agents that finish the task/, acts: ["Trace", "Guardrails", "Evals"], feature: "#limits" },
  "/services/workflow-automation": { h1: /Map the process first/, acts: ["Run", "Retry", "Executions"], feature: "#platform" },
  "/services/custom-ai-development": { h1: /grounded in your data/, acts: ["Ask", "Evaluate", "Fine-tune"], feature: "#access" },
  "/services/web-app-development": { h1: /Software your team can own/, acts: ["Pull request", "Preview", "Ship"], feature: "#handover" },
  "/services/frontend-development": { h1: /Interfaces that feel fast/, acts: ["Components", "Performance", "Accessibility"], feature: "#viewport" },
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
  test("one h1, every service on the board and on its group's sheet, the tour stops", async ({ page, request }) => {
    const html = await (await request.get("/services")).text();
    expect(html.match(/<h1[\s>]/g)?.length ?? 0, "one h1").toBe(1);
    const hrefs = servicesMenu.filter((g) => ["Build", "Automate", "Grow"].includes(g.title)).flatMap((g) => g.items.map((i) => i.href).filter((h) => h.startsWith("/services/")));
    for (const h of hrefs) expect((html.match(new RegExp(`href="${h}"`, "g")) ?? []).length, h).toBeGreaterThanOrEqual(1);
    // No engagement models, durations or terms on the index.
    expect(html).not.toMatch(/Ways to engage|Retainer|2–6 weeks/);

    const problems = watchConsole(page);
    await open(page, "/services");
    await expect(page.getByRole("heading", { level: 1, name: /Build it\. Automate it\. Grow it\./ })).toBeVisible();
    const board = page.locator("#board");
    await board.scrollIntoViewIfNeeded();
    const pressed = () => board.locator('button[aria-pressed="true"]').textContent();
    const first = await pressed();
    await expect.poll(pressed, { timeout: 6_000 }).not.toBe(first);
    await board.getByRole("button", { name: "Stop the tour" }).click();
    const held = await pressed();
    await page.waitForTimeout(3200);
    expect(await pressed()).toBe(held);
    // Choosing a service shows its work and a link to its page.
    await board.getByRole("button", { name: "Back-end & APIs" }).click();
    await expect(board.getByRole("link", { name: "Open the back-end & APIs page" })).toHaveAttribute("href", "/services/backend-development");
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("fits a phone, and nothing tours under reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const page = await context.newPage();
    await open(page, "/services");
    const board = page.locator("#board");
    await board.scrollIntoViewIfNeeded();
    await expect(board).toHaveAttribute("data-still", "");
    await expect(board.getByRole("button", { name: "Stop the tour" })).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    for (const b of await board.getByRole("button").all()) expect((await b.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    await context.close();
  });
});

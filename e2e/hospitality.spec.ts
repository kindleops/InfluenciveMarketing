import path from "node:path";
import { test, expect, type Page, type ConsoleMessage, type Locator } from "@playwright/test";
import { industryPages } from "@/content/commercial/industries";

/*
 * /industries/hospitality-luxury: the approved hospitality flagship, live.
 * It replaced the shared industry template, so the template's demo contract
 * (demos.spec.ts: one demo shell with Play / Next step / Replay) and the
 * "world" check (commercial.spec.ts: id="system", data-demo-cue) are carried
 * here for the page's own four demos: server-rendered, a demo that plays
 * without layout shift, controls that step, reduced motion, a phone, axe and
 * no console errors. The live page's SEO furniture is checked too.
 */

const URL = "/industries/hospitality-luxury";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const industry = industryPages.find((p) => p.slug === "hospitality-luxury")!;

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

async function open(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto(URL, { waitUntil: "networkidle" });
}

/** The four demos, in page order. */
const demo = (page: Page, n: 0 | 1 | 2 | 3): Locator => page.locator("[data-demo]").nth(n);

test.describe("hospitality flagship · server HTML", () => {
  test("the flagship, its four demos and the live page's SEO furniture are in the server HTML", async ({ request }) => {
    const res = await request.get(URL);
    expect(res.status()).toBe(200);
    const html = await res.text();
    // The four demos: reservations, concierge, one stay, behind the door.
    expect((html.match(/data-demo=""/g) ?? []).length, "demos in server HTML").toBe(4);
    for (const text of ["The stay begins long before arrival.", "Tonight at the house", "Reservations example", "Write as the guest", "Play the stay", "Run the evening", "Example data", "Simulation"]) {
      expect(html, text).toContain(text.replace(/'/g, "&#x27;"));
    }
    // The retired template is gone: accent line, signal panel, shared world chapter.
    expect(html).not.toContain("So should the service.");
    expect(html).not.toContain("The numbers that matter");
    // No regulation is asserted as fact; the page says what to check with counsel.
    expect(html).not.toMatch(/Federal Trade Commission|in force since|by EU law/);
    expect(html).toContain("with its own counsel");

    // One h1, breadcrumbs, canonical, and the same JSON-LD as the template.
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).toMatch(/\/industries\/hospitality-luxury$/);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(ld.map((d) => d["@type"])).toEqual(["Service", "BreadcrumbList", "FAQPage"]);
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(industry.faqs.map((f) => f.q));
    // Every FAQ in the markup is on the page.
    for (const f of industry.faqs) expect(html).toContain(f.q.replace(/'/g, "&#x27;"));
    // The shared close (its choices travel into /start) and "Keep reading".
    expect(html).toContain('data-close="project"');
    expect(html).toContain('href="/start?from=industries"');
    expect(html).toContain("Keep reading");
  });
});

test.describe("hospitality flagship · demos", () => {
  test("one stay plays without layout shift, steps, and the other demos respond; no console errors", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    await expect(page.locator("[data-demo]")).toHaveCount(4);

    // "Tonight at the house" steps.
    const line = page.locator("[class*=tickLine]");
    const first = await line.textContent();
    await page.getByRole("button", { name: "Next note" }).click();
    await expect(line).not.toHaveText(first ?? "");
    await page.getByRole("button", { name: "Previous note" }).click();
    await expect(line).toHaveText(first ?? "");

    // I. Reservations: a hold a person confirms, and it can be released.
    const res = demo(page, 0);
    await res.scrollIntoViewIfNeeded();
    const hold = res.getByRole("button", { name: /^Hold the / });
    if (!(await hold.isEnabled().catch(() => false))) await res.getByRole("button", { name: /^Free / }).first().click();
    await res.getByRole("button", { name: /^Hold the / }).click();
    await expect(res.getByText(/^Held ·/)).toBeVisible();
    await res.getByRole("button", { name: "Release the hold" }).click();
    await expect(res.getByRole("button", { name: /^Hold the / })).toBeVisible();

    // II. Concierge: a request becomes an arrangement a person confirms.
    const con = demo(page, 1);
    await con.scrollIntoViewIfNeeded();
    await con.getByRole("button", { name: "Could we have a picnic on Saturday?" }).click();
    await expect(con.getByRole("heading", { name: "A picnic for two" })).toBeVisible();
    await con.getByRole("button", { name: "Confirm as head chef" }).click();
    await expect(con.getByText("Confirmed by the head chef")).toBeVisible();

    // III. One stay: plays in place without moving the page, then steps.
    const jour = demo(page, 2);
    await jour.scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      (window as unknown as { __shift: number }).__shift = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
      }).observe({ type: "layout-shift" });
    });
    const status = jour.getByRole("status");
    await jour.getByRole("button", { name: /^I\s*The enquiry/ }).click();
    const box1 = await jour.boundingBox();
    const startText = await status.textContent();
    await jour.getByRole("button", { name: "Play the stay" }).click();
    await expect(jour.getByRole("button", { name: "Pause" })).toBeVisible();
    await page.waitForTimeout(4800);
    await expect(status).not.toHaveText(startText ?? "");
    const box2 = await jour.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "demo height is stable while playing").toBeLessThan(2);
    const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
    expect(shift, "layout shift while the demo plays").toBeLessThan(0.02);
    await jour.getByRole("button", { name: "Pause" }).click();
    const paused = await status.textContent();
    await jour.getByRole("button", { name: "Next moment" }).click();
    await expect(status).not.toHaveText(paused ?? "");
    await jour.getByRole("button", { name: "Previous moment" }).click();
    await expect(status).toHaveText(paused ?? "");
    // Her first letter is the visitor's to change, and the stay follows it.
    const diet = jour.getByRole("radiogroup", { name: "Diet" });
    await diet.getByRole("radio", { name: "Vegetarian" }).click();
    await page.keyboard.press("ArrowRight");
    await expect(diet.getByRole("radio", { name: "Nothing to note" })).toHaveAttribute("aria-checked", "true");

    // IV. Behind the door: the evening runs, and a late flight rewrites it.
    const back = demo(page, 3);
    await back.scrollIntoViewIfNeeded();
    const clock = back.locator("[class*=clock] [class*=mono]").first();
    const t0 = await clock.textContent();
    await back.getByRole("button", { name: "Run the evening" }).click();
    await expect(clock).not.toHaveText(t0 ?? "");
    await back.getByRole("button", { name: "Pause" }).click();
    await back.getByRole("button", { name: "Her flight lands two hours late" }).click();
    await expect(back.getByRole("button", { name: "Her flight lands two hours late" })).toHaveAttribute("aria-pressed", "true");
    await expect(back.getByText("Revised").first()).toBeVisible();

    expect(problems, problems.join("\n")).toEqual([]);
  });
});

test.describe("hospitality flagship · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing plays on its own; every control still steps", async ({ page }) => {
    await open(page);
    // The ticker holds its line and offers no pause.
    await expect(page.getByRole("button", { name: /^(Pause|Resume) the notes$/ })).toHaveCount(0);
    const line = page.locator("[class*=tickLine]");
    const first = await line.textContent();
    await page.waitForTimeout(6000);
    await expect(line).toHaveText(first ?? "");
    // One stay: "Play" steps once instead of playing.
    const jour = demo(page, 2);
    await jour.scrollIntoViewIfNeeded();
    const status = jour.getByRole("status");
    const before = await status.textContent();
    await jour.getByRole("button", { name: "Play the stay" }).click();
    await expect(status).not.toHaveText(before ?? "");
    await expect(jour.getByRole("button", { name: "Pause" })).toHaveCount(0);
    // Behind the door: "Run" shows the whole evening at once.
    const back = demo(page, 3);
    await back.scrollIntoViewIfNeeded();
    await back.getByRole("button", { name: "Run the evening" }).click();
    await expect(back.getByRole("button", { name: "Run it again" })).toBeVisible();
  });
});

test.describe("hospitality flagship · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test("the page and every demo fit a phone", async ({ page }) => {
    await open(page);
    for (const n of [0, 1, 2, 3] as const) {
      const d = demo(page, n);
      await d.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(1);
      expect((await d.boundingBox())?.width ?? 0).toBeLessThanOrEqual(390);
    }
  });
});

test.describe("hospitality flagship · accessibility", () => {
  test("no serious or critical axe violations on the hero or any demo", async ({ page }) => {
    // Audit the page at rest. "One stay" plays on its own and each scene fades
    // in over 520 ms, so a sample taken mid-step measures brass small caps
    // part-way through their fade. Under reduced motion nothing plays on its
    // own and nothing fades, so every colour is read at its resting value; the
    // reduced-motion test above already proves every control still steps.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    await page.waitForTimeout(500);
    await page.addScriptTag({ path: AXE_PATH });
    const result = await page.evaluate(async () => {
      const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
      return axe.run({ include: [["[data-demo]"], ["section[aria-labelledby='hosp-title']"]] }, { resultTypes: ["violations"] });
    });
    const serious = result.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  });
});

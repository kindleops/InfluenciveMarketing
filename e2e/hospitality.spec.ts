import path from "node:path";
import { test, expect, type Page, type ConsoleMessage, type Locator } from "@playwright/test";
import { industryPages } from "@/content/commercial/industries";
import { resolveRelated } from "@/seo/registry";

/*
 * /industries/hospitality-luxury: the hospitality benchmark page. One compact
 * page whose hero is a hotel's own booking flow (Wrenmoor House, fictional)
 * in three states: choose, reserve, arrive. This spec carries the contract
 * the earlier flagship's spec held for its four demos: server-rendered, a
 * demo that plays once without layout shift and then steps under the
 * visitor's control, reduced motion, a phone, axe and no console errors. The
 * page's SEO furniture is checked too.
 */

const URL = "/industries/hospitality-luxury";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const industry = industryPages.find((p) => p.slug === "hospitality-luxury")!;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;");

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

/** Sums layout shift from the first paint on, so the load and the demo's own play are both measured. */
async function open(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("intro-seen", "1");
    const w = window as unknown as { __shift: number };
    w.__shift = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__shift += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(URL, { waitUntil: "networkidle" });
}

const shift = (page: Page) => page.evaluate(() => (window as unknown as { __shift: number }).__shift);
const demo = (page: Page): Locator => page.locator("[data-demo]");
const step = (page: Page, name: "Choose" | "Reserve" | "Arrive") => demo(page).getByRole("group", { name: "Booking steps" }).getByRole("button", { name, exact: true });

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

test.describe("hospitality benchmark · server HTML", () => {
  test("the page, its booking example and its SEO furniture are in the server HTML", async ({ request }) => {
    const res = await request.get(URL);
    expect(res.status()).toBe(200);
    const html = await res.text();
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));

    // One demonstration, with all three of its states rendered on the server.
    expect((html.match(/data-demo=""/g) ?? []).length, "demos in server HTML").toBe(1);
    expect(html).toContain('data-step="choose"');
    for (const text of ["The stay begins", "long before arrival.", "Wrenmoor House", "The Garden Room", "Your room is reserved.", "Room 304", "The front desk", "What you get", "What we build for a house", "Questions"]) {
      expect(html, text).toContain(esc(text));
    }
    // The dates are real controls with labels.
    for (const label of ["Arrive", "Depart", "Guests"]) expect(html).toMatch(new RegExp(`<label[^>]*>${label}</label><select`));

    // One disclosure, once. The fictional house is never presented as evidence.
    expect(main.match(/Example data/g)?.length, "disclosure lines").toBe(1);
    expect(main).toContain("Wrenmoor House is a fictional hotel.");
    expect(main).not.toMatch(/illustrative|simulat/i);

    // The retired template and the earlier flagship are gone from this URL.
    for (const gone of ["So should the service.", "The numbers that matter", "Tonight at the house", "Play the stay", "Run the evening"]) expect(html, gone).not.toContain(gone);
    // No regulation is asserted as fact, and nothing is claimed for the house.
    expect(main).not.toMatch(/Federal Trade Commission|in force since|by EU law|\bFTC\b|state law/);
    expect(main).not.toMatch(/\baward|\bfive-star|\b5-star|\brated\b|\breviews?\b/i);

    // One h1, the breadcrumb trail (kept for assistive technology, no visual row), canonical, JSON-LD.
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).toMatch(/\/industries\/hospitality-luxury$/);
    expect(html).toContain(`<title>${esc(industry.metaTitle)}`);
    expect(html.match(/<meta name="description" content="([^"]*)"/)?.[1]).toBe(esc(industry.metaDescription));
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(ld.map((d) => d["@type"])).toEqual(["Service", "BreadcrumbList", "FAQPage"]);
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(industry.faqs.map((f) => f.q));
    // Every FAQ in the markup is on the page, question and answer, unchanged.
    for (const f of industry.faqs) {
      expect(main).toContain(esc(f.q));
      expect(main).toContain(esc(f.a));
    }

    // The way in carries the need and the page; the related pages are all linked.
    expect(main.match(/href="\/start\?need=website&amp;from=\/industries\/hospitality-luxury"/g)?.length, "start links").toBe(2);
    for (const e of resolveRelated(industry.related, URL)) expect(main, e.path).toContain(`href="${e.path}"`);
    expect(main).toContain('href="/industries"');
  });
});

test.describe("hospitality benchmark · the booking example", () => {
  test("plays its first change once without layout shift, then steps under the visitor's control; no console errors", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const d = demo(page);
    await expect(d).toHaveCount(1);
    const box1 = await d.boundingBox();
    // Visible without scrolling at 1440 × 900, and no taller than the system allows.
    expect((box1?.y ?? 0) + (box1?.height ?? 0), "the whole demonstration is in the first screen").toBeLessThanOrEqual(900);
    expect(box1?.height ?? 0).toBeLessThanOrEqual(560);

    // Seen, it makes its first change on its own, once, and then rests.
    await expect(d).toHaveAttribute("data-step", "reserve", { timeout: 4000 });
    await expect(d.getByText("Your room is reserved.")).toBeVisible();
    await expect(step(page, "Reserve")).toHaveAttribute("aria-current", "step");
    await page.waitForTimeout(2500);
    await expect(d).toHaveAttribute("data-step", "reserve");

    // Arrive: the key, the room number and one message from the house.
    await step(page, "Arrive").click();
    await expect(d.getByText("Room 304", { exact: true })).toBeVisible();
    await expect(d.getByText(/^Welcome back\./)).toBeVisible();
    await expect(d.getByRole("img", { name: /brass key/ })).toHaveCSS("opacity", "1");
    await expect(d.getByText("Your room is reserved.")).toBeHidden();
    await d.getByRole("button", { name: "Book another stay" }).click();
    await expect(d).toHaveAttribute("data-step", "choose");

    // Choose: the dates are real controls, and the stay follows them.
    await expect(d.getByText("£770 for 2 nights")).toBeVisible();
    await d.getByLabel("Arrive", { exact: true }).selectOption({ label: "Mon 17 May" });
    await expect(d.getByLabel("Depart", { exact: true })).toHaveValue(/\d+/);
    await d.getByLabel("Depart", { exact: true }).selectOption({ label: "Thu 20 May" });
    await expect(d.getByText("£1,155 for 3 nights")).toBeVisible();
    await d.getByLabel("Guests", { exact: true }).selectOption({ label: "1 guest" });
    await d.getByRole("button", { name: "Reserve", exact: true }).last().click();
    await expect(d).toHaveAttribute("data-step", "reserve");
    await expect(d.getByText("3 nights with breakfast, £1,155. Pay at the house.")).toBeVisible();
    const facts = d.getByRole("group", { name: "Your reservation" });
    for (const t of ["Mon 17 May", "Thu 20 May", "Room, 1 guest", "Garden Room"]) await expect(facts.getByText(t, { exact: true })).toBeVisible();
    await expect(facts.getByText(/^WH \d{5}$/)).toBeVisible();
    await expect(d.getByRole("status")).toHaveText(/Reserved: the Garden Room, Mon 17 May to Thu 20 May\./);
    await d.getByRole("button", { name: "See the day you arrive" }).click();
    await expect(d.getByText("Monday 17 May", { exact: true })).toBeVisible();
    await d.getByRole("button", { name: "Book another stay" }).click();
    await d.getByRole("button", { name: "Reserve", exact: true }).last().click();
    await d.getByRole("button", { name: "Change dates" }).click();
    await expect(d).toHaveAttribute("data-step", "choose");

    // Nothing moved: the frame is the same size in every state, and the page never shifted.
    await page.waitForTimeout(500);
    const box2 = await d.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "demo height is stable across states").toBeLessThan(1);
    expect(Math.abs((box2?.y ?? 0) - (box1?.y ?? 0)), "demo position is stable across states").toBeLessThan(1);
    expect(await shift(page), "layout shift from load through every state").toBeLessThan(0.02);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("a visitor who starts first is not interrupted", async ({ page }) => {
    // A short window: the frame is less than 60 percent in view, so it has not played yet.
    await page.setViewportSize({ width: 1440, height: 420 });
    await open(page);
    const d = demo(page);
    await page.waitForTimeout(1500);
    await expect(d).toHaveAttribute("data-step", "choose");
    // Changing a field brings the frame into view and is the visitor's first move.
    await d.getByLabel("Guests", { exact: true }).selectOption({ label: "1 guest" });
    await page.waitForTimeout(2500);
    await expect(d).toHaveAttribute("data-step", "choose");
  });
});

test.describe("hospitality benchmark · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing plays on its own; every control still steps", async ({ page }) => {
    await open(page);
    const d = demo(page);
    await page.waitForTimeout(3000);
    await expect(d).toHaveAttribute("data-step", "choose");
    await d.getByRole("button", { name: "Reserve", exact: true }).last().click();
    await expect(d.getByText("Your room is reserved.")).toBeVisible();
    await step(page, "Arrive").click();
    await expect(d.getByText("Room 304", { exact: true })).toBeVisible();
    await expect(d.getByRole("img", { name: /brass key/ })).toHaveCSS("opacity", "1");
    await step(page, "Choose").click();
    await expect(d.getByText("The Garden Room", { exact: true })).toBeVisible();
    expect(await shift(page)).toBeLessThan(0.02);
  });
});

test.describe("hospitality benchmark · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test("the booking example is a phone flow: it fits one screen, its controls are thumb-sized and nothing overflows", async ({ page }) => {
    await open(page);
    const d = demo(page);
    const box = await d.boundingBox();
    expect(box?.y ?? 0, "its top shows in the first screen").toBeLessThan(844 - 120);
    expect(box?.height ?? 0, "all of it fits one screen").toBeLessThanOrEqual(560);
    expect(box?.width ?? 0).toBeLessThanOrEqual(390);
    await d.scrollIntoViewIfNeeded();
    for (const name of ["Choose", "Reserve", "Arrive"] as const) {
      await step(page, name).tap();
      await expect(d).toHaveAttribute("data-step", name.toLowerCase());
      await page.waitForTimeout(450);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(1);
      // Everything in the visible state sits inside the frame, and every control is at least 44px tall.
      const report = await d.evaluate((el) => {
        const frame = el.getBoundingClientRect();
        const panel = el.querySelector("[data-on]")!;
        const pr = panel.getBoundingClientRect();
        const shown = (e: Element) => getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0;
        const clipped = [...panel.querySelectorAll("p, dt, dd, button, select, footer")].filter(shown).filter((e) => {
          const r = e.getBoundingClientRect();
          return r.bottom > pr.bottom + 0.5 || r.right > pr.right + 0.5 || r.left < pr.left - 0.5;
        }).length;
        const small = [...el.querySelectorAll("button, select")].filter((e) => !e.closest("[inert]")).filter(shown).filter((e) => e.getBoundingClientRect().height < 44).length;
        return { clipped, small, width: frame.width };
      });
      expect(report, name).toEqual({ clipped: 0, small: 0, width: box?.width });
    }
    expect((await d.boundingBox())?.height, "the frame never changes size").toBe(box?.height);
  });

  for (const width of [320, 375, 430]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      expect((await demo(page).boundingBox())?.height ?? 0).toBeLessThanOrEqual(560);
    });
  }
});

test.describe("hospitality benchmark · accessibility", () => {
  for (const [label, viewport] of [["1440", { width: 1440, height: 900 }], ["390", { width: 390, height: 844 }]] as const) {
    test(`no axe violations at ${label}, at rest after the demo has played`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page);
      await demo(page).scrollIntoViewIfNeeded();
      await expect(demo(page)).toHaveAttribute("data-step", "reserve", { timeout: 5000 });
      await page.waitForTimeout(700);
      expect(await axe(page)).toEqual([]);
    });

    test(`no axe violations at ${label} with reduced motion, in every state`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page);
      for (const name of ["Choose", "Reserve", "Arrive"] as const) {
        await step(page, name).click();
        await page.waitForTimeout(150);
        expect(await axe(page), name).toEqual([]);
      }
    });
  }
});

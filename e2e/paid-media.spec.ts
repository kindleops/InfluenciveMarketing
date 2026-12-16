import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";
import { answersForService, publishedCombos, resolveRelated } from "@/seo/registry";

/*
 * /services/paid-media: the benchmark page and its creative review board,
 * held to the same contract as the service demonstrations in demos.spec.ts
 * (which covered this page's shell demo until the benchmark replaced it):
 * server-rendered, plays once in view without moving the page, honours
 * reduced motion, steps by pointer and keyboard, fits a phone, has no
 * accessibility violations and logs no errors. Plus what the page must keep
 * from the shared template: metadata, the three JSON-LD blocks, the registry
 * FAQ, the onward links, the intake link and the nested industry routes.
 */

const URL = "/services/paid-media";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const service = servicePages.find((p) => p.slug === "paid-media")!;
const combos = publishedCombos.filter((c) => c.service === "paid-media");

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

const board = (page: Page) => page.getByRole("region", { name: "Creative review for Hesper" });
const stage = (page: Page, name: string) => board(page).getByRole("group", { name: "Campaign stage" }).getByRole("radio", { name });

async function axeViolations(page: Page) {
  // Contrast is judged on the resting colours, not on a frame part-way through a control's colour change.
  await page.waitForFunction(() => document.getAnimations().every((a) => !(a instanceof CSSTransition) || a.playState !== "running"));
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return axe.run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

test.describe("paid media benchmark", () => {
  test("server HTML carries the page, the board at launch, the FAQ, the structured data and the links", async ({ request }) => {
    const res = await request.get(URL);
    expect(res.status()).toBe(200);
    const html = await res.text();

    // One h1; the title, description and canonical come from the registry entry.
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(html).toContain(`<title>${service.metaTitle.replace(/&/g, "&amp;")} — `);
    expect(html).toContain(`<meta name="description" content="${service.metaDescription}"`);
    expect(new globalThis.URL(html.match(/<link rel="canonical" href="([^"]+)"/)![1]).pathname).toBe(URL);

    // The board is server-rendered at its first stage, with all three ads.
    expect(html).toContain('aria-label="Creative review for Hesper"');
    expect(html).toContain('data-stage="launch"');
    for (const ad of ["Story", "Feed post", "Search ad"]) expect(html, ad).toContain(`role="group" aria-label="${ad}"`);
    for (const figure of ["$46.90", "$24.60", "$29.50", "$31.25"]) expect(html, figure).toContain(figure);
    expect(html).toContain("Golden hour,");
    expect(html).toContain("Hesper Sparkling Citrus | No Sugar, Real Peel");
    // The shared demo shell is gone from this page, and the example is disclosed once.
    expect(html.split('data-demo=""').length - 1).toBe(0);
    const visible = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "").replace(/<(script|style)[\s\S]*?<\/\1>/g, " ");
    expect(visible.split("Example data. Hesper is a fictional company.").length - 1).toBe(1);
    expect(visible.match(/fictional|illustrative|simulat/gi)?.length, "one disclosure, not several").toBe(1);

    // Structured data: the same three blocks, and the FAQ shown is the FAQ described.
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(ld.map((d) => d["@type"]).sort()).toEqual(["BreadcrumbList", "FAQPage", "Service"]);
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(service.faqs.map((f) => f.q));
    for (const f of service.faqs) {
      expect(html).toContain(f.q.replace(/'/g, "&#x27;"));
      expect(html).toContain(f.a.replace(/'/g, "&#x27;"));
    }
    expect(html).not.toContain('aria-label="Breadcrumb"');

    // The way into intake carries the need and where the visitor came from.
    expect(html).toContain('href="/start?need=growth&amp;from=%2Fservices%2Fpaid-media"');
    // Internal links the template had: industry pages, related pages, answers.
    expect(combos.length).toBeGreaterThan(0);
    for (const c of combos) expect(html).toContain(`href="/services/paid-media/${c.industry}"`);
    for (const e of resolveRelated(service.related, URL)) expect(html, e.path).toContain(`href="${e.path}"`);
    for (const a of answersForService("paid-media")) expect(html, a.slug).toContain(`href="/answers/${a.slug}"`);
  });

  test("industry pages under this URL still resolve through the shared route", async ({ request }) => {
    for (const c of combos) expect((await request.get(`/services/paid-media/${c.industry}`)).status(), c.industry).toBe(200);
    expect((await request.get("/services/paid-media/not-an-industry")).status()).toBe(404);
  });

  test("the board moves once from Launch to Learn in view, without layout shift, and logs no errors", async ({ page }) => {
    const problems = watchConsole(page);
    await page.addInitScript(() => {
      (window as unknown as { __shift: number }).__shift = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await open(page);
    const b = board(page);
    await expect(b).toBeInViewport();
    const box1 = await b.boundingBox();
    // Seen: the weakest ad gives up budget and a new cut replaces it.
    await expect(stage(page, "Learn")).toBeChecked({ timeout: 4000 });
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$160 a day");
    await expect(b.getByRole("group", { name: "Story" })).toContainText("Still learning");
    await expect(b.getByRole("group", { name: "Feed post" })).toContainText("$640 a day");
    await expect(b.getByRole("img", { name: /^Story ad, new cut/ })).toBeVisible();
    // It rests there: nothing loops.
    await page.waitForTimeout(2500);
    await expect(stage(page, "Learn")).toBeChecked();
    const box2 = await b.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "board height is stable while it plays").toBeLessThan(2);
    const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
    expect(shift, "layout shift from load through the sequence").toBeLessThan(0.02);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the stages step by pointer and by keyboard, and the figures settle", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const b = board(page);
    const box1 = await b.boundingBox();

    await stage(page, "Scale").check();
    await expect(b).toHaveAttribute("data-stage", "scale");
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$520 a day");
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$26.30 per purchase");
    await expect(b.getByRole("group", { name: "Feed post" })).toContainText("$860 a day");
    await expect(b.getByRole("group", { name: "Search ad" })).toContainText("New headline");
    await expect(b.getByText("$1,800 a day")).toBeVisible();
    await expect(b.getByText("$26.50 per purchase")).toBeVisible();

    // Arrow keys move between stages, as in any radio group.
    await stage(page, "Scale").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(stage(page, "Learn")).toBeChecked();
    await expect(b.getByRole("group", { name: "Story" })).toContainText("Still learning");
    await page.keyboard.press("ArrowLeft");
    await expect(stage(page, "Launch")).toBeChecked();
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$46.90 per purchase");
    await expect(b.getByRole("img", { name: /^Story ad, first cut/ })).toBeVisible();
    await expect(b.getByText("$31.25 per purchase")).toBeVisible();

    // Chosen by the visitor, it stays chosen: the opening sequence does not take over.
    await page.waitForTimeout(1500);
    await expect(stage(page, "Launch")).toBeChecked();
    const box2 = await b.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "board height is stable across stages").toBeLessThan(2);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("no accessibility violations in the page body, in every stage", async ({ page }) => {
    await open(page);
    await expect(stage(page, "Learn")).toBeChecked({ timeout: 4000 });
    expect(await axeViolations(page)).toEqual([]);
    await stage(page, "Scale").check();
    await page.waitForTimeout(700);
    expect(await axeViolations(page)).toEqual([]);
  });
});

test.describe("paid media benchmark · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing plays on its own; the stages still work and change at once", async ({ page }) => {
    await open(page);
    const b = board(page);
    await page.waitForTimeout(1800);
    await expect(stage(page, "Launch")).toBeChecked();
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$46.90 per purchase");
    expect(await axeViolations(page)).toEqual([]);
    await stage(page, "Scale").check();
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$26.30 per purchase", { timeout: 300 });
    await expect(b.getByRole("img", { name: /^Story ad, new cut/ })).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
  });
});

test.describe("paid media benchmark · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("fits a phone: one ad at a time, thumbnails to choose, stages within reach", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const b = board(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), "no horizontal page overflow").toBeLessThanOrEqual(1);
    const box = (await b.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(390);
    expect(box.height, "the whole board fits one screen").toBeLessThanOrEqual(560);
    expect(box.y, "the board starts in the first screen").toBeLessThan(844);

    // One ad is shown large; the other two are a tap away.
    await expect(b.getByRole("group", { name: "Story" })).toBeVisible();
    await expect(b.getByRole("group", { name: "Feed post" })).toBeHidden();
    const shown = b.getByRole("group", { name: "Ad shown" });
    await shown.getByRole("radio", { name: "Feed post" }).check();
    await expect(b.getByRole("group", { name: "Feed post" })).toBeVisible();
    await expect(b.getByRole("group", { name: "Story" })).toBeHidden();
    await shown.getByRole("radio", { name: "Search ad" }).check();
    await expect(b.getByRole("group", { name: "Search ad" })).toContainText("Sponsored");

    // Controls are thumb-sized and still step the board.
    for (const name of ["Launch", "Learn", "Scale"]) {
      const r = (await stage(page, name).boundingBox())!;
      expect(Math.min(r.width, r.height), `${name} target`).toBeGreaterThanOrEqual(44);
    }
    for (const name of ["Story", "Feed post", "Search ad"]) {
      const r = (await shown.getByRole("radio", { name }).boundingBox())!;
      expect(Math.min(r.width, r.height), `${name} thumbnail target`).toBeGreaterThanOrEqual(44);
    }
    await stage(page, "Scale").check();
    await expect(b.getByRole("group", { name: "Search ad" })).toContainText("$420 a day");
    expect((await b.boundingBox())!.height, "board height is stable across ads and stages").toBeLessThanOrEqual(560);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("no accessibility violations on a phone", async ({ page }) => {
    await open(page);
    await expect(stage(page, "Learn")).toBeChecked({ timeout: 4000 });
    expect(await axeViolations(page)).toEqual([]);
  });

  for (const width of [320, 375, 430]) {
    test(`no sideways scrolling at ${width}px`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await open(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      expect((await board(page).boundingBox())!.height).toBeLessThanOrEqual(560);
      await ctx.close();
    });
  }
});

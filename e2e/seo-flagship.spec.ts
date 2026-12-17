import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";
import { answersForService, combosFor, resolveRelated } from "@/seo/registry";

/*
 * /services/seo: the SEO benchmark page. Its hero is a search results page
 * for one example query, with an organic traffic chart and a three-step
 * plan. It is held to the same contract as the service demonstrations in
 * demos.spec.ts: server-rendered, plays once in view without moving the
 * page, honours reduced motion (no autoplay, rests on the finished plan),
 * its controls step, it fits a phone with its keys on the first screen at
 * 320, 375, 390 and 430, has no accessibility violations and logs no
 * errors. Below it, the plan the same fictional firm receives after its
 * audit, and who the work is not for. Plus what the page must keep: the
 * registry FAQ as FAQPage, the breadcrumb markup, the industry and related
 * links, the need on the way into /start, and the #demo-aeo anchor other
 * pages link to.
 */

const URL = "/services/seo";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const seo = servicePages.find((p) => p.slug === "seo")!;
const CLIENT = "Pennoway";
const BEFORE_TITLE = "Home - Pennoway Accountants";
const STEPS = ["Fix what blocks crawling", "Answer the question", "Earn the citations"];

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

async function open(page: Page, url = URL) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto(url, { waitUntil: "networkidle" });
}

const demo = (page: Page) => page.locator("#demo-aeo");
const stepButton = (page: Page, n: number) => demo(page).getByRole("button", { name: new RegExp(`^${STEPS[n - 1]}`) });
/** The fictional firm's place in the results, counted from one. */
const clientPosition = (page: Page) =>
  demo(page)
    .getByRole("list", { name: "Results" })
    .locator("> li")
    .evaluateAll((rows) => rows.findIndex((r) => r.hasAttribute("data-mine")) + 1);
const sources = (page: Page) => demo(page).getByRole("list", { name: "Sources" });

test.describe("seo benchmark", () => {
  test("server HTML carries the results page, the plan, the FAQ and the page's links", async ({ request }) => {
    const html = await (await request.get(URL)).text();
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    // The demonstration is server-rendered at "before": four results, the firm last and not cited.
    expect(main).toContain('id="demo-aeo"');
    expect(main).toContain('data-step="0"');
    expect(main).toContain("how to choose an accountant");
    expect(main).toContain("AI answer");
    expect(main).toContain(`${CLIENT} not cited`);
    expect(main).toContain(BEFORE_TITLE);
    expect(main.split('data-row="').length - 1).toBe(4);
    expect(main.indexOf('data-row="client"')).toBeGreaterThan(main.indexOf('data-row="rival"'));
    for (const s of STEPS) expect(main).toContain(s);
    expect(main).toContain("Organic visits");
    // Below the hero: how the work runs, beside the plan the firm receives after its
    // audit, staged as one sheet per demonstration step in the same months; then who it
    // is not for, beside the questions. Every sheet is in the server HTML.
    expect(main).toContain("How the work runs");
    expect(main.split('role="tabpanel"').length - 1).toBe(3);
    for (const [month, s] of [["February", STEPS[0]], ["May", STEPS[1]], ["September", STEPS[2]]]) {
      expect(main).toMatch(new RegExp(`Search plan · (<!-- -->)?${month}`));
      expect(main).toContain(`>${s}</h3>`);
    }
    expect(main).toContain("Citations");
    expect(main).toContain("Show it in the search");
    // No commercial terms the founder has not approved: no retainer lengths, minimum
    // terms or guarantees in the page's own copy.
    for (const term of [/retainer/i, /six months/i, /minimum term/i, /Guaranteed/]) expect(main).not.toMatch(term);
    expect(main).toContain("Not the right fit if you want");
    // The questions are a query console: every answer is in the server HTML, behind its
    // question; the close is set as a search result beside the firm's rank track.
    expect(main).toContain("Search the questions");
    for (const f of seo.faqs) expect(main).toContain(f.a.slice(0, 40).replace(/'/g, "&#x27;"));
    expect(main).toContain("Find out what is holding your site back.");
    expect(main).toContain("data-page-close");
    expect(main).toMatch(/aria-label="Pennoway&#x27;s position for/);
    expect(main).toContain('href="/services/paid-media"');
    // One disclosure for the example, and no shared demo shell.
    expect(main.split("is a fictional company").length - 1).toBe(1);
    expect(html.split('data-demo=""').length - 1).toBe(0);
    // One h1; the breadcrumb trail is in the markup, not in a visible row.
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(main).not.toContain('aria-label="Breadcrumb"');
    // The FAQ the page shows is the FAQ its markup describes.
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(seo.faqs.map((f) => f.q));
    for (const f of seo.faqs) expect(main).toContain(f.q.replace(/'/g, "&#x27;"));
    expect(ld.map((d) => d["@type"]).sort()).toEqual(["BreadcrumbList", "FAQPage", "Service"]);
    const crumbs = ld.find((d) => d["@type"] === "BreadcrumbList");
    expect(crumbs.itemListElement.map((i: { name: string }) => i.name)).toEqual(["Home", "Services", "SEO"]);
    // Every way into /start from the page body carries the need and where it came from.
    const starts = [...main.matchAll(/href="(\/start[^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
    expect(starts.length).toBeGreaterThanOrEqual(2);
    for (const s of starts) expect(s).toBe("/start?need=seo&from=/services/seo");
    // The industry pages and the related pages are still linked.
    const industries = combosFor({ service: "seo" });
    expect(industries.length).toBeGreaterThan(0);
    for (const c of industries) expect(main).toContain(`href="/services/seo/${c.industry}"`);
    const related = resolveRelated(seo.related, URL);
    expect(related.length).toBeGreaterThan(0);
    for (const e of related) expect(main).toContain(`href="${e.path}"`);
    for (const a of answersForService("seo").slice(0, 6)) expect(main).toContain(`href="/answers/${a.slug}"`);
    for (const href of ["/services", "/answers"]) expect(main).toContain(`href="${href}"`);
  });

  test("the first step plays once in view without layout shift, and logs no errors", async ({ page }) => {
    const problems = watchConsole(page);
    await page.addInitScript(() => {
      (window as unknown as { __shift: number }).__shift = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await open(page);
    const d = demo(page);
    // The whole demonstration is on the first screen at 1440 by 900.
    await expect(d).toBeInViewport({ ratio: 1 });
    const box1 = await d.boundingBox();
    expect(box1?.height ?? 0, "the demonstration is at most 560px tall").toBeLessThanOrEqual(560);
    // The first step plays: the firm moves from fourth to third and its snippet is rewritten.
    await expect(d).toHaveAttribute("data-step", "1", { timeout: 5_000 });
    expect(await clientPosition(page)).toBe(3);
    await expect(d.getByText("Accountants for small business")).toBeVisible();
    await expect(stepButton(page, 1)).toHaveAttribute("aria-pressed", "true");
    // Then it rests: nothing else plays on its own.
    await page.waitForTimeout(2_000);
    await expect(d).toHaveAttribute("data-step", "1");
    expect(await d.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length), "nothing is still animating").toBe(0);
    const box2 = await d.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "the frame's height is stable while the step plays").toBeLessThan(1);
    const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
    expect(shift, "layout shift from load through the first step").toBeLessThan(0.02);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("controls step: up the page, into the AI answer, back a step, reset, and by keyboard", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const d = demo(page);
    await expect(d).toHaveAttribute("data-step", "1", { timeout: 5_000 });
    // Its laid-out height: on a desktop the frame turns slightly with the pointer, which
    // changes its projected box but never its layout.
    const layoutHeight = () => d.evaluate((el) => (el as HTMLElement).offsetHeight);
    const height = await layoutHeight();

    // Step two: second place, a snippet that answers the question, more traffic.
    await stepButton(page, 2).click();
    await expect(d).toHaveAttribute("data-step", "2");
    expect(await clientPosition(page)).toBe(2);
    await expect(d.getByText("Choosing an accountant: a guide")).toBeVisible();
    await expect(d.getByText("3,380", { exact: true })).toBeVisible();
    await expect(sources(page).getByRole("listitem")).toHaveCount(2);
    await expect(d.getByText(`${CLIENT} not cited`)).toBeVisible();

    // Step three: cited in the AI answer.
    await stepButton(page, 3).click();
    await expect(d.getByText(`Cites ${CLIENT}`)).toBeVisible();
    await expect(sources(page).getByRole("listitem")).toHaveCount(3);
    await expect(sources(page).getByRole("listitem").last()).toContainText(CLIENT);
    await expect(d.getByText("4,840", { exact: true })).toBeVisible();
    // The citation is said by the answer and shown by its source, not repeated on the row.
    await expect(d.getByText("Cited in AI answer")).toHaveCount(0);
    await expect(d.locator('[data-row="client"]')).toContainText("Your page");
    for (const n of [1, 2, 3]) await expect(stepButton(page, n)).toHaveAttribute("aria-pressed", "true");
    await expect(d.getByRole("status")).toContainText("cited in the AI answer");

    // A step always goes to that step: pressing one already applied keeps it (only Reset
    // undoes), and pressing an earlier one goes back to it.
    await stepButton(page, 3).click();
    await page.waitForTimeout(600);
    await expect(d).toHaveAttribute("data-step", "3");
    await expect(sources(page).getByRole("listitem")).toHaveCount(3);
    await stepButton(page, 2).click();
    await expect(d).toHaveAttribute("data-step", "2");
    await expect(sources(page).getByRole("listitem")).toHaveCount(2);
    await stepButton(page, 2).click();
    await page.waitForTimeout(600);
    await expect(d).toHaveAttribute("data-step", "2");

    // Reset returns to where it started.
    await d.getByRole("button", { name: "Reset" }).click();
    await expect(d).toHaveAttribute("data-step", "0");
    expect(await clientPosition(page)).toBe(4);
    await expect(d.getByText(BEFORE_TITLE)).toBeVisible();
    await expect(d.getByText("1,180", { exact: true })).toBeVisible();
    await expect(d.getByRole("button", { name: "Reset" })).toBeDisabled();

    // Keyboard: the steps are buttons.
    await stepButton(page, 1).focus();
    await page.keyboard.press("Enter");
    await expect(d).toHaveAttribute("data-step", "1");
    await page.keyboard.press("Tab");
    await expect(stepButton(page, 2)).toBeFocused();
    await page.keyboard.press("Space");
    await expect(d).toHaveAttribute("data-step", "2");

    expect(Math.abs((await layoutHeight()) - height), "the frame never changes height").toBeLessThan(1);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the visits count only ever runs toward its new value", async ({ page }) => {
    await open(page);
    const d = demo(page);
    await expect(d).toHaveAttribute("data-step", "1", { timeout: 5_000 });
    await stepButton(page, 3).click();
    await expect(d.getByText("4,840", { exact: true })).toBeVisible();
    // Sample the figure on every frame while it counts down from 4,840 to 1,960, and
    // then from 1,960 down to 1,180 on Reset.
    for (const [act, from, to] of [
      [() => stepButton(page, 1).click(), 4840, 1960],
      [() => d.getByRole("button", { name: "Reset" }).click(), 1960, 1180],
    ] as const) {
      await page.evaluate(() => {
        const w = window as unknown as { __visits: number[] };
        w.__visits = [];
        // The visible figure: the aria-hidden span that holds a count in the thousands.
        const el = [...document.querySelectorAll("#demo-aeo span[aria-hidden='true']")].find((e) => /^\d{1,2},\d{3}$/.test((e.textContent ?? "").trim()));
        const t0 = performance.now();
        const read = () => {
          w.__visits.push(Number((el?.textContent ?? "").replace(/,/g, "")));
          if (performance.now() - t0 < 900) requestAnimationFrame(read);
        };
        requestAnimationFrame(read);
      });
      await act();
      await page.waitForTimeout(1_000);
      const seen = await page.evaluate(() => (window as unknown as { __visits: number[] }).__visits);
      expect(seen.length).toBeGreaterThan(10);
      expect(Math.max(...seen), "never above where it started").toBeLessThanOrEqual(from);
      expect(Math.min(...seen), "never below where it ends").toBeGreaterThanOrEqual(to);
      for (let i = 1; i < seen.length; i++) expect(seen[i], `frame ${i} does not turn back`).toBeLessThanOrEqual(seen[i - 1]);
      expect(seen.at(-1)).toBe(to);
    }
  });

  test("in-page links land: the anchor other pages use, and how it runs", async ({ page }) => {
    await open(page, `${URL}#demo-aeo`);
    await expect(demo(page)).toBeInViewport();
    await page.getByRole("link", { name: "How it runs" }).click();
    await expect(page).toHaveURL(/#how$/);
    await expect(page.getByRole("heading", { level: 2, name: "How the work runs" })).toBeInViewport();
  });
});

test.describe("seo benchmark · the plan", () => {
  test("each stage brings its sheet forward, and shows its step in the search", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const how = page.locator("#how");
    await how.scrollIntoViewIfNeeded();
    const tabs = how.getByRole("tab");
    await expect(tabs).toHaveCount(3);
    // The stages are how the work runs, not a timeline: no months on them. The months
    // belong to the fictional firm's own sheets ("Search plan · February").
    for (const tab of await tabs.all()) await expect(tab).not.toContainText(/January|February|March|April|May|June|July|August|September|October|November|December/);
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    // Only the sheet in front is readable; the ones behind are paper.
    await expect(how.getByRole("tabpanel")).toHaveCount(1);
    await expect(how.getByRole("tabpanel")).toContainText(STEPS[0]);
    await expect(how.getByRole("tabpanel")).toContainText("Home - Pennoway Accountants");
    const height = (await how.boundingBox())?.height ?? 0;

    await how.getByRole("tab", { name: /^Citations/ }).click();
    await expect(how.getByRole("tab", { name: /^Citations/ })).toHaveAttribute("aria-selected", "true");
    await expect(how.getByRole("tabpanel")).toContainText(STEPS[2]);
    expect(Math.abs(((await how.boundingBox())?.height ?? 0) - height), "the section keeps its height").toBeLessThan(1);

    // Arrow keys move between the stages.
    await page.keyboard.press("ArrowUp");
    await expect(how.getByRole("tab", { name: /^Answers/ })).toBeFocused();
    await expect(how.getByRole("tabpanel")).toContainText(STEPS[1]);

    // The finding's step, shown in the demonstration above.
    await how.getByRole("button", { name: "Show it in the search" }).click();
    await expect(demo(page)).toHaveAttribute("data-step", "2");
    await expect(demo(page)).toBeInViewport();
    expect(await clientPosition(page)).toBe(2);
    expect(problems, problems.join("\n")).toEqual([]);
  });
});

test.describe("seo benchmark · the lower run", () => {
  test("the questions can be searched, the index is one compact band, the close reads the rank track", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const faq = page.locator("#faq");
    const questions = faq.locator("details:not([hidden])");
    await expect(questions).toHaveCount(seo.faqs.length);
    await expect(faq.getByRole("status")).toHaveText(`${seo.faqs.length} of ${seo.faqs.length}`);
    // Typing narrows the questions to the ones that match, the match set bold.
    const field = faq.getByRole("searchbox", { name: "Search the questions" });
    await field.fill("audit");
    await expect(questions).toHaveCount(1);
    await expect(questions.first().locator("summary b")).toHaveText(/audit/i);
    await questions.first().locator("summary").click();
    await expect(questions.first().locator("p")).toBeVisible();
    // Nothing matches: a way to ask instead.
    await field.fill("zebra crossing");
    await expect(questions).toHaveCount(0);
    await expect(faq.getByRole("link", { name: "Ask us yours" })).toHaveAttribute("href", "/start?need=seo&from=/services/seo");
    await field.fill("");
    await expect(questions).toHaveCount(seo.faqs.length);

    // One magnifier, in the field; each question row carries only its chevron.
    await expect(faq.locator("summary svg")).toHaveCount(seo.faqs.length);

    // The index: its groups as one compact band, every link a plain link.
    const more = page.locator("#more");
    await expect(more.getByRole("navigation")).toHaveCount(3);
    expect((await more.boundingBox())?.height ?? 9999, "the index is a compact band").toBeLessThan(460);

    // The close: one heading on the H2 scale, the way in, and the firm's year for the
    // query, which reads out the month under the pointer and the step that moved it.
    const close = page.locator("[data-page-close]");
    await close.scrollIntoViewIfNeeded();
    const heading = close.getByRole("heading", { level: 2, name: "Find out what is holding your site back." });
    await expect(heading).toBeVisible();
    const size = await heading.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size, "the close heading is an H2 (26 to 40px)").toBeGreaterThanOrEqual(26);
    expect(size).toBeLessThanOrEqual(40);
    await expect(close).not.toContainText("› start");
    const track = close.getByRole("img", { name: /cited in the AI answer from September/ });
    await expect(track).toBeVisible();
    await page.waitForTimeout(1_200);
    const tb = (await track.boundingBox())!;
    // May sits four elevenths of the way along the plotted width (30 to 446 of 460).
    await page.mouse.move(tb.x + ((30 + (4 / 11) * 416) / 460) * tb.width, tb.y + tb.height / 2);
    await expect(close.locator("figure")).toContainText("in May");
    await expect(close.locator("figure")).toContainText("Answer the question");
    await expect(close.getByRole("link", { name: /Start a Project/ })).toHaveAttribute("href", "/start?need=seo&from=/services/seo");
    expect(problems, problems.join("\n")).toEqual([]);
  });
});

test.describe("seo benchmark · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing plays: it rests on the finished plan, and the steps still apply, at once", async ({ page }) => {
    await open(page);
    const d = demo(page);
    // The final state, with nothing animating towards it.
    await expect(d).toHaveAttribute("data-step", "3");
    expect(await d.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length), "no animation under reduced motion").toBe(0);
    expect(await clientPosition(page)).toBe(2);
    await expect(d.getByText(`Cites ${CLIENT}`)).toBeVisible();
    await expect(d.getByText("4,840", { exact: true })).toBeVisible();
    for (const n of [1, 2, 3]) await expect(stepButton(page, n)).toHaveAttribute("aria-pressed", "true");
    // It stays there.
    await page.waitForTimeout(2_000);
    await expect(d).toHaveAttribute("data-step", "3");
    // A step applies at once.
    await stepButton(page, 1).click();
    expect(await d.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length), "no animation under reduced motion").toBe(0);
    expect(await clientPosition(page)).toBe(3);
    await expect(d.getByText("1,960", { exact: true })).toBeVisible({ timeout: 1_000 });
    await d.getByRole("button", { name: "Reset" }).click();
    expect(await clientPosition(page)).toBe(4);
    await expect(d.getByText(BEFORE_TITLE)).toBeVisible({ timeout: 1_000 });
  });
});

test.describe("seo benchmark · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test("fits a phone: the demonstration in one screen, steps under the thumb", async ({ page }) => {
    await open(page);
    const d = demo(page);
    // The frame settles out of a slight tilt on arrival; measure it once it has.
    await d.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const box = await d.boundingBox();
    expect(box?.y ?? 9999, "the demonstration starts in the first screen").toBeLessThan(844);
    expect(box?.height ?? 9999, "and all of it fits one screen").toBeLessThanOrEqual(560);
    expect(box?.width ?? 9999).toBeLessThanOrEqual(390);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(1);
    await d.scrollIntoViewIfNeeded();
    // The query, the answer, four results, the traffic strip and the three steps.
    await expect(d.getByText("how to choose an accountant", { exact: true })).toBeVisible();
    await expect(d.getByText("AI answer", { exact: true })).toBeVisible();
    await expect(d.getByRole("list", { name: "Results" }).locator("> li")).toHaveCount(4);
    for (const row of await d.getByRole("list", { name: "Results" }).locator("> li").all()) await expect(row).toBeVisible();
    await expect(d.getByText("Organic visits a month")).toBeVisible();
    await expect(d.getByRole("img", { name: /Organic visits by month/ })).toBeHidden();
    for (const n of [1, 2, 3]) {
      const b = await stepButton(page, n).boundingBox();
      expect(b?.height ?? 0, `step ${n} is a thumb-sized target`).toBeGreaterThanOrEqual(44);
    }
    await stepButton(page, 3).tap();
    await expect(d.getByText(`Cites ${CLIENT}`)).toBeVisible();
    expect(await clientPosition(page)).toBe(2);
    expect((await d.boundingBox())?.height, "the frame keeps its height").toBe(box?.height);
  });

  // The demonstration and its keys are on the first screen at every phone width, without
  // scrolling; the traffic reads as a chart across the frame, with the year before drawn
  // for reference; no result title is cut; and a tap shows the key's own pressed state,
  // not the browser's highlight.
  for (const width of [320, 375, 390, 430]) {
    test(`at ${width}: the demonstration and its keys are on the first screen`, async ({ browser }) => {
      const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
      const page = await context.newPage();
      await open(page);
      const d = demo(page);
      await d.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const scrollY = await page.evaluate(() => window.scrollY);
      expect(scrollY).toBe(0);
      const box = await d.boundingBox();
      expect(box!.y, "the demonstration starts under the headline").toBeGreaterThan(0);
      expect(box!.y + box!.height, "and ends inside the first screen").toBeLessThanOrEqual(844);
      // The way in is on the first screen too (at 320 it follows the demonstration).
      const cta = (await page.locator("main section").first().getByRole("link", { name: /Start a Project/ }).boundingBox())!;
      expect(cta.y + cta.height, "the hero's Start a Project is on the first screen").toBeLessThanOrEqual(844);
      for (const n of [1, 2, 3]) {
        const b = (await stepButton(page, n).boundingBox())!;
        expect(b.y + b.height, `step ${n} is on the first screen`).toBeLessThanOrEqual(844);
        expect(b.height, `step ${n} is a thumb-sized target`).toBeGreaterThanOrEqual(44);
        expect(await stepButton(page, n).evaluate((el) => getComputedStyle(el).getPropertyValue("-webkit-tap-highlight-color")), "no browser tap highlight").toBe("rgba(0, 0, 0, 0)");
      }
      const chart = await d.evaluate((el) => {
        const svg = el.querySelector("svg[preserveAspectRatio='none']");
        const plot = svg?.getBoundingClientRect();
        // Its paths: the gain, the year before, the year with the work.
        const before = svg?.querySelectorAll("path")[1];
        return {
          width: plot?.width ?? 0,
          height: plot?.height ?? 0,
          frame: el.getBoundingClientRect().width,
          before: before ? getComputedStyle(before).strokeDasharray : "",
          legend: (el as HTMLElement).innerText.includes("Before"),
        };
      });
      expect(chart.width / chart.frame, "the chart spans the frame").toBeGreaterThan(0.8);
      expect(chart.height, "the chart is tall enough to read").toBeGreaterThanOrEqual(56);
      expect(chart.height).toBeLessThanOrEqual(80);
      expect(chart.before, "the year before is drawn dashed").not.toBe("none");
      expect(chart.legend, "and labelled").toBe(true);
      const cut = await d.evaluate((el) => [...el.querySelectorAll("li[data-row] p:nth-of-type(2)")].filter((t) => t.scrollWidth > t.clientWidth + 1).map((t) => t.textContent));
      expect(cut, "no result title is cut short").toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(1);
      await context.close();
    });
  }
});

test.describe("seo benchmark · accessibility", () => {
  for (const reduced of [false, true]) {
    test(`the page has no axe violations${reduced ? " under reduced motion" : ""}`, async ({ browser }) => {
      for (const viewport of [
        { width: 1440, height: 900 },
        { width: 390, height: 844 },
      ]) {
        const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, viewport, reducedMotion: reduced ? "reduce" : "no-preference" });
        const page = await context.newPage();
        await open(page);
        const scan = async () => {
          await page.addScriptTag({ path: AXE_PATH });
          return page.evaluate(async () => {
            const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
            const result = await axe.run({ include: [["main"]] }, { resultTypes: ["violations"] });
            return result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
          });
        };
        if (!reduced) await expect(demo(page)).toHaveAttribute("data-step", "1", { timeout: 5_000 });
        await page.waitForTimeout(900);
        expect(await scan(), `at ${viewport.width}, as loaded`).toEqual([]);
        // Again with every step applied and the questions open. (Under reduced motion
        // the plan is already finished.)
        if (!reduced) await stepButton(page, 3).click();
        await expect(demo(page)).toHaveAttribute("data-step", "3");
        await page.evaluate(() => document.querySelectorAll("details").forEach((el) => (el.open = true)));
        await page.waitForTimeout(900);
        expect(await scan(), `at ${viewport.width}, all steps applied`).toEqual([]);
        await context.close();
      }
    });
  }
});

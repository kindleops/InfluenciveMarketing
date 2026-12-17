import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";
import { answersForService, combosFor, resolveRelated } from "@/seo/registry";
import { HEALTH_START, ISSUES, NODES, QUERY, SITE, TRACKED, healthAt, top10, top3 } from "@/components/bench/seo/model";

/*
 * /services/seo: the SEO benchmark page (docs/handoff/PHASE-II-DIRECTIVE.md §L).
 * Its hero is our search workspace played as a short film in three acts (the
 * finished crawl and its fixes; the results page and its AI answer; a year of
 * rankings), which the visitor can take over: act tabs, pause, a month
 * scrubber and readings by pointer or by touch. Under it, "Check your own site" runs the public read-only audit
 * live through /api/seo-check (SEO_LIVE_CHECK=on in playwright.config.ts),
 * against the fixture site on 127.0.0.1:3199.
 *
 * The contract: server-rendered on a complete first frame; plays by
 * itself once, briskly, and stops, without moving the page; honours reduced motion (each act's finished state, still
 * navigable); fits a phone with the way in and the console's top on the
 * first screen; no
 * accessibility violations; no errors. Plus what the page must keep: the
 * registry FAQ as FAQPage, the breadcrumb markup, the industry, related and
 * answer links, the need on the way into /start, the #demo-aeo anchor. And
 * what it must not have: example-data captions, claimed client results or
 * business outcomes, any search engine's name, commercial terms.
 */

const URL = "/services/seo";
const START = "/start?need=seo&from=/services/seo";
const FIXTURE = "http://127.0.0.1:3199/";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const seo = servicePages.find((p) => p.slug === "seo")!;
/** A fresh visitor address for each API probe, so the per-address limit is the one under test.
 *  Sent as the edge would send it (cf-connecting-ip), which the route reads first. */
const visitor = () => `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;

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
const tab = (page: Page, name: "Crawl" | "Search" | "Tracking") => demo(page).getByRole("tab", { name });
const panel = (page: Page, key: "crawl" | "search" | "tracking") => page.locator(`#demo-aeo-${key}`);
const running = (page: Page) => demo(page).evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
const scrubber = (page: Page) => panel(page, "tracking").getByRole("slider", { name: "Month" });
const figure = (page: Page) => panel(page, "tracking").locator("[class*='_heroValue']");
const FIXED_NODES = ISSUES.flatMap((i) => i.nodes).length;

test.describe("seo benchmark", () => {
  test("server HTML carries the console, the live check, the FAQ and the page's links", async ({ request }) => {
    const html = await (await request.get(URL)).text();
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    // The workspace, server-rendered on the finished crawl with its problems flagged, all three acts present.
    expect(main).toContain('id="demo-aeo"');
    expect(main).toContain('data-act="crawl"');
    expect(main.split('role="tab"').length - 1).toBeGreaterThanOrEqual(3);
    for (const key of ["crawl", "search", "tracking"]) expect(main).toContain(`id="demo-aeo-${key}"`);
    expect(main.split('data-state="issue"').length - 1).toBe(FIXED_NODES);
    expect(main).toContain(`${ISSUES.length} of ${ISSUES.length} problems open`);
    expect(main).toMatch(new RegExp(`>${HEALTH_START}<`));
    expect(main).not.toMatch(/0 of \d+ URLs read/);
    expect(main).toContain(SITE.name);
    expect(main).toContain(SITE.host);
    for (const n of NODES) expect(main).toContain(n.path.replace(/&/g, "&amp;"));
    expect(main).toContain(QUERY);
    expect(main).toContain("AI answer");
    expect(main).toContain("Keywords in the top 3");
    expect(main).toContain("Rank tracking");
    // A US business, in US cities, with no example-data caption, no claimed client and no business outcomes.
    expect(main).toContain("Denver");
    for (const banned of [/fictional/i, /Example data/i, /our client/i, /£/, /Pennoway/, /Larkspur/, /retainer/i, /six months/i, /minimum term/i, /Guaranteed/, /Organic visits/, /calls and forms/, /Start a Project/]) expect(main).not.toMatch(banned);
    // The workspace imitates no search engine: no engine's name or its own label for an AI answer.
    const workspace = main.slice(main.indexOf('id="demo-aeo"'), main.indexOf('id="check"'));
    for (const banned of [/AI Overview/, /Google/, /Bing/]) expect(workspace).not.toMatch(banned);
    // Check your own site: server-rendered with the way into /start, so it works without script.
    expect(main).toContain('id="check"');
    expect(main).toContain("Check your own site.");
    expect(main).toContain("Check your site");
    // The questions: every answer in the server HTML, behind its question.
    expect(main).toContain("Search the questions");
    for (const f of seo.faqs) expect(main).toContain(f.a.slice(0, 40).replace(/'/g, "&#x27;"));
    expect(main).toContain("What the work covers");
    for (const area of ["Technical", "Architecture", "Content", "Local", "Authority", "Measurement"]) expect(main).toContain(`>${area}</h3>`);
    expect(main).toContain("Not the right fit if you want");
    // Who the work is not for sits with what it covers, not under the questions.
    const faqSection = main.slice(main.indexOf('id="faq"'));
    expect(faqSection.slice(0, faqSection.indexOf("</section>"))).not.toContain("Not the right fit");
    expect(main).toContain('href="/services/paid-media"');
    expect(main).toContain("Find out what is holding your site back.");
    expect(main).toContain("data-page-close");
    // No shared demo shell; one h1; the breadcrumb trail is in the markup, not in a visible row.
    expect(html.split('data-demo=""').length - 1).toBe(0);
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(main).not.toContain('aria-label="Breadcrumb"');
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(seo.faqs.map((f) => f.q));
    for (const f of seo.faqs) expect(main).toContain(f.q.replace(/'/g, "&#x27;"));
    expect(ld.map((d) => d["@type"]).sort()).toEqual(["BreadcrumbList", "FAQPage", "Service"]);
    const crumbs = ld.find((d) => d["@type"] === "BreadcrumbList");
    expect(crumbs.itemListElement.map((i: { name: string }) => i.name)).toEqual(["Home", "Services", "SEO"]);
    // Every way into /start from the page body carries the need and where it came from.
    const starts = [...main.matchAll(/href="(\/start[^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
    expect(starts.length).toBeGreaterThanOrEqual(3);
    for (const s of starts) expect(s).toBe(START);
    // The industry pages, the related pages and the answers are still linked.
    const industries = combosFor({ service: "seo" });
    expect(industries.length).toBeGreaterThan(0);
    for (const c of industries) expect(main).toContain(`href="/services/seo/${c.industry}"`);
    const related = resolveRelated(seo.related, URL);
    expect(related.length).toBeGreaterThan(0);
    for (const e of related) expect(main).toContain(`href="${e.path}"`);
    for (const a of answersForService("seo").slice(0, 6)) expect(main).toContain(`href="/answers/${a.slug}"`);
    for (const href of ["/services", "/answers"]) expect(main).toContain(`href="${href}"`);
  });

  test("the film opens complete, plays through the three acts briskly, then stops, without moving the page", async ({ page }) => {
    test.setTimeout(90_000);
    const problems = watchConsole(page);
    await page.addInitScript(() => {
      (window as unknown as { __shift: number }).__shift = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      // When the film starts and when it stops, for its running time.
      const w = window as unknown as { __film: number[] };
      w.__film = [];
      new MutationObserver(() => {
        const on = document.getElementById("demo-aeo")?.hasAttribute("data-playing") ?? false;
        if (on !== (w.__film.length % 2 === 1)) w.__film.push(performance.now());
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-playing"] });
    });
    await open(page);
    const d = demo(page);
    // The whole console is on the first screen at 1440 by 900, and no taller than 560.
    await expect(d).toBeInViewport({ ratio: 1 });
    const height = await d.evaluate((el) => (el as HTMLElement).offsetHeight);
    expect(height).toBeLessThanOrEqual(560);

    // Act one opens on the finished crawl (the server HTML test holds its first frame); the fixes ship, biggest first.
    const crawl = panel(page, "crawl");
    await expect(d).toHaveAttribute("data-playing", "");
    await expect(crawl.locator('[data-state="fixed"]')).toHaveCount(FIXED_NODES, { timeout: 4_000 });
    await expect(crawl.locator('[data-state="issue"]')).toHaveCount(0);
    await expect(crawl.getByText(String(healthAt(ISSUES.length)), { exact: true })).toBeVisible();

    // Act two: the results page. Into the top three, then cited in the AI answer.
    await expect(d).toHaveAttribute("data-act", "search", { timeout: 3_000 });
    const search = panel(page, "search");
    await expect(search.locator('[data-serp="1"]')).toBeVisible({ timeout: 2_000 });
    const rows = search.getByRole("list", { name: "Results" }).locator("> li");
    expect(await rows.evaluateAll((r) => r.findIndex((x) => x.hasAttribute("data-mine")) + 1)).toBe(3);
    await expect(search.locator('[data-serp="2"]')).toBeVisible({ timeout: 3_000 });
    await expect(search.getByRole("list", { name: "Sources" }).locator("> li").first()).toContainText(SITE.name);
    await expect(search.getByText("Cited", { exact: true })).toBeVisible();
    await expect(search.getByText("Page 1, top 3")).toBeVisible();

    // Act three: the year plays to December, then the film stops and rests.
    await expect(d).toHaveAttribute("data-act", "tracking", { timeout: 3_000 });
    await expect(scrubber(page)).toHaveValue("11", { timeout: 4_000 });
    await expect(d).not.toHaveAttribute("data-playing", "");
    const film = await page.evaluate(() => (window as unknown as { __film: number[] }).__film);
    expect(film.length, "the film played once").toBe(2);
    expect(film[1] - film[0], "the whole film runs in about ten seconds").toBeLessThan(11_000);
    await expect(demo(page).getByRole("button", { name: "Replay" })).toBeVisible();
    await page.waitForTimeout(1_500);
    expect(await running(page), "nothing is still animating").toBe(0);
    await expect(figure(page)).toHaveText(String(top3(11)));

    expect(await d.evaluate((el) => (el as HTMLElement).offsetHeight), "the console never changes height").toBe(height);
    const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
    expect(shift, "layout shift through the whole film").toBeLessThan(0.02);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the rank card's number and its page never disagree while it moves", async ({ page }) => {
    await open(page);
    await tab(page, "Search").click();
    const card = panel(page, "search").getByRole("group", { name: "Rank tracking" });
    const seen = new Set<string>();
    const end = Date.now() + 2_500;
    while (Date.now() < end) {
      const [n, where] = await card.evaluate((el) => [el.querySelector("[class*='_tPos']")?.textContent ?? "", el.querySelector("[class*='_tPage'] span:last-child")?.textContent ?? ""]);
      seen.add(`${n}|${where}`);
      const v = Number(n);
      expect(where, `position ${v}`).toBe(v > 10 ? "Page 2" : v <= 3 ? "Page 1, top 3" : "Page 1");
      await page.waitForTimeout(40);
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  test("the visitor takes over: act tabs, pause, the keyboard, hover readings and the month scrubber", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const d = demo(page);
    await expect(d).toHaveAttribute("data-playing", "");

    // Pause holds the film where it is.
    await d.getByRole("button", { name: "Pause" }).click();
    await expect(d).not.toHaveAttribute("data-playing", "");
    const fixed = await panel(page, "crawl").locator('[data-state="fixed"]').count();
    await page.waitForTimeout(1_000);
    expect(await panel(page, "crawl").locator('[data-state="fixed"]').count()).toBe(fixed);

    // A tab plays that act and rests there.
    await tab(page, "Search").click();
    await expect(d).toHaveAttribute("data-act", "search");
    await expect(tab(page, "Search")).toHaveAttribute("aria-selected", "true");
    await expect(panel(page, "search").locator('[data-serp="2"]')).toBeVisible({ timeout: 3_000 });
    await page.waitForTimeout(2_500);
    await expect(d).toHaveAttribute("data-act", "search");

    // Arrow keys move between the acts.
    await tab(page, "Search").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "Tracking")).toBeFocused();
    await expect(d).toHaveAttribute("data-act", "tracking");

    // The month axis is a slider: the keyboard steps it, and the figures follow.
    const slider = scrubber(page);
    await slider.focus();
    await page.keyboard.press("Home");
    await expect(slider).toHaveValue("0");
    await expect(d).not.toHaveAttribute("data-playing", "");
    // Each step moves every reading in the same frame as the scrubber: the figure, the dot and the bubble.
    for (let i = 1; i <= 5; i++) {
      await page.keyboard.press("ArrowRight");
      const at = await panel(page, "tracking").evaluate((el) => {
        const value = Number((el.querySelector("input[type=range]") as HTMLInputElement).value);
        const cursor = el.querySelector("[class$='_cursor']") as HTMLElement;
        const chart = cursor.parentElement!.getBoundingClientRect();
        const dot = el.querySelector("[class$='_cursorDot']")!.getBoundingClientRect();
        return { value, figure: el.querySelector("[class*='_heroValue']")!.textContent, bubble: el.querySelector("[class$='_bubble']")!.textContent, month: Math.round(((dot.left + dot.width / 2 - chart.left) / chart.width) * 11) };
      });
      expect(at.value).toBe(i);
      expect(at.figure).toBe(String(top3(i)));
      expect(at.bubble).toContain(`${top3(i)} in the top 3`);
      expect(at.month, "the dot is on the scrubber's month").toBe(i);
    }
    await expect(slider).toHaveValue("5");
    await expect(slider).toHaveAttribute("aria-valuetext", `June: ${top3(5)} keywords in the top 3, ${top10(5)} in the top 10, of ${TRACKED} tracked`);
    await expect(figure(page)).toHaveText(String(top3(5)), { timeout: 2_000 });

    // Pointing at the chart reads any month already drawn.
    const chart = panel(page, "tracking").locator("[class*='_chart']").first();
    const box = (await chart.boundingBox())!;
    await page.mouse.move(box.x + (2 / 11) * box.width, box.y + box.height / 2);
    await expect(chart).toContainText(`Mar · ${top3(2)} in the top 3`);

    // Back to the crawl: hovering a page that has been read opens its reading.
    await tab(page, "Crawl").click();
    await expect(d).toHaveAttribute("data-act", "crawl");
    await expect(panel(page, "crawl").locator('[data-state="fixed"]')).toHaveCount(FIXED_NODES, { timeout: 4_000 });
    // Each page's target is a finger-sized area round its dot; the pointer goes to the dot.
    const dot = (await panel(page, "crawl").locator('[data-node="cost"] [class$="_dot"]').boundingBox())!;
    await page.mouse.move(dot.x + dot.width / 2, dot.y + dot.height / 2);
    const reading = panel(page, "crawl").locator("[class$='_reading']");
    await expect(reading).toBeVisible();
    await expect(reading).toContainText("/roof-replacement/cost");
    await expect(reading).toContainText("Linked from /roof-replacement");
    await expect(reading).toContainText(ISSUES[0].fix);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("in-page links land: the anchor other pages use, the check, and the close", async ({ page }) => {
    await open(page, `${URL}#demo-aeo`);
    await expect(demo(page)).toBeInViewport();
    await page.locator("main section").first().getByRole("link", { name: "Check your site" }).click();
    await expect(page).toHaveURL(/#check$/);
    await expect(page.getByRole("heading", { level: 2, name: "Check your own site." })).toBeInViewport();
    const close = page.locator("[data-page-close]");
    await expect(close.getByRole("button")).toHaveCount(0);
    await expect(close.getByRole("link", { name: "Start a project" })).toHaveAttribute("href", START);
    await expect(page.locator("main section").first().getByRole("link", { name: "Start a project" })).toHaveAttribute("href", START);
  });

  test("a phone reads a page of the map and a month of the year by tapping", async ({ browser }) => {
    const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await open(page);
    await demo(page).getByRole("button", { name: "Pause" }).tap();
    const node = (await panel(page, "crawl").locator('[data-node="financing"]').boundingBox())!;
    await page.touchscreen.tap(node.x + 1, node.y + 1);
    const reading = panel(page, "crawl").locator("[class$='_reading']");
    await expect(reading).toBeVisible();
    await expect(reading).toContainText("/financing-options");
    await expect(reading).toContainText("Linked from /");
    await page.touchscreen.tap(node.x + 1, node.y + 1);
    await expect(reading).toHaveCount(0);
    await tab(page, "Tracking").tap();
    await expect(scrubber(page)).toHaveValue("11", { timeout: 5_000 });
    const chart = (await panel(page, "tracking").locator("[class*='_chart']").first().boundingBox())!;
    await page.touchscreen.tap(chart.x + (4 / 11) * chart.width, chart.y + chart.height / 2);
    await expect(figure(page)).toHaveText(String(top3(4)));
    await expect(panel(page, "tracking").locator("[class$='_bubble']")).toContainText(`May · ${top3(4)} in the top 3`);
    await context.close();
  });
});

test.describe("seo benchmark · check your own site", () => {
  test("the API says whether the check is on", async ({ request }) => {
    const r = await request.get("/api/seo-check");
    expect(r.status()).toBe(200);
    expect(r.headers()["cache-control"]).toContain("no-store");
    expect(await r.json()).toEqual({ live: true });
  });

  test("a real check of the fixture site, read by read, with findings, what passed and what is unknown", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page, `${URL}#check`);
    const check = page.getByTestId("live-check");
    const field = check.getByLabel("Website address");
    await expect(field).toBeVisible();
    await field.fill(FIXTURE);
    await check.getByRole("button", { name: "Run the check" }).click();
    await expect(check).toHaveAttribute("data-phase", "done", { timeout: 20_000 });
    const reads = check.getByRole("list", { name: "What was read" });
    await expect(reads).toContainText("robots.txt");
    await expect(reads).toContainText("Found · allows crawling · declares a sitemap");
    await expect(reads).toContainText("200 OK");
    await expect(reads).toContainText("Found · 2 URLs listed");
    await expect(reads).toContainText("Nothing was stored.");
    // Findings by area, each with a severity and its evidence: the fixture has no description,
    // an image without alt text and no HTTPS.
    await expect(check.getByRole("region", { name: "Metadata" })).toContainText("No meta description");
    // The count of findings is the sum of the counts by severity, notes included; none at zero is coloured.
    const total = Number((await check.getByRole("tab", { name: /^Findings/ }).textContent())!.replace(/\D+/g, ""));
    const counts = check.locator("[class*='_counts'] > span");
    const parts = (await counts.allTextContents()).map((s) => Number(s.split(" ")[0]));
    expect(parts.reduce((a, b) => a + b, 0)).toBe(total);
    for (const s of await counts.all()) if ((await s.textContent())!.startsWith("0 ")) expect(await s.getAttribute("data-sev")).toBeNull();
    await expect(check.getByRole("region", { name: "Transport security" })).toContainText("High");
    await expect(check.locator("code").first()).not.toBeEmpty();
    await check.getByRole("tab", { name: /^Passed/ }).click();
    await expect(check).toContainText("Page title present");
    await check.getByRole("tab", { name: /^Unknown/ }).click();
    await expect(check).toContainText("needs Search Console");
    await expect(check.getByRole("link", { name: "Go through it with us" })).toHaveAttribute("href", START);
    // The frame grows with the result: nothing in it scrolls inside the page.
    expect(await check.evaluate((el) => [...el.querySelectorAll("*")].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1).length)).toBe(0);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("a private or local address is refused in the page, plainly", async ({ page }) => {
    await open(page, `${URL}#check`);
    const check = page.getByTestId("live-check");
    await check.getByLabel("Website address").fill("http://localhost/");
    await check.getByRole("button", { name: "Run the check" }).click();
    await expect(check.getByRole("alert")).toHaveText(/can.t check that address/);
    await expect(check.getByRole("list", { name: "What was read" })).toContainText("Not read yet");
  });

  test("the API refuses private, invalid and cross-origin requests, and limits each address", async ({ request }) => {
    const post = (url: unknown, headers: Record<string, string> = {}) => request.post("/api/seo-check", { data: { url }, headers: { "cf-connecting-ip": visitor(), ...headers } });
    for (const url of ["http://127.0.0.1/", "http://10.0.0.8/", "http://169.254.169.254/latest/meta-data/", "http://[::1]/", "http://127.0.0.1:3199.evil/", "http://printer.local/"]) {
      const r = await post(url);
      expect(r.status(), url).toBe(422);
      expect((await r.json()).error, url).toMatch(/cannot_check|invalid_url/);
    }
    for (const url of ["", "not a url", "ftp://example.com/", 42, "https://" + "a".repeat(400) + ".com"]) {
      const r = await post(url);
      expect(r.status(), String(url)).toBe(422);
    }
    expect((await request.post("/api/seo-check", { data: "{nope", headers: { "content-type": "application/json", "cf-connecting-ip": visitor() } })).status()).toBe(400);
    expect((await post(FIXTURE, { origin: "https://evil.example" })).status()).toBe(403);
    expect((await request.post("/api/seo-check", { data: { url: FIXTURE, pad: "x".repeat(2000) }, headers: { "cf-connecting-ip": visitor() } })).status()).toBe(413);

    // One address: five checks in the window, then 429, whatever the forwarded chain claims. Another address still gets in.
    const ip = visitor();
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await post("http://10.9.9.9/", { "cf-connecting-ip": ip, "x-forwarded-for": visitor() })).status());
    expect(statuses.slice(0, 5)).toEqual([422, 422, 422, 422, 422]);
    expect(statuses[5]).toBe(429);
    const other = await post(FIXTURE);
    expect(other.status()).toBe(200);
    expect(other.headers()["content-type"]).toContain("application/x-ndjson");
    const events = (await other.text()).trim().split("\n").map((l) => JSON.parse(l));
    expect(events.filter((e) => e.type === "read").map((e) => e.read.file)).toEqual(["robots", "homepage", "sitemap"]);
    expect(events.at(-1).type).toBe("result");
    // What comes back is the trimmed result: short quoted evidence, never the page itself.
    const result = events.at(-1).result;
    for (const f of result.findings) expect(f.evidence.length).toBeLessThanOrEqual(220);
    expect(JSON.stringify(events)).not.toContain("<body");
    expect(JSON.stringify(events).length).toBeLessThan(12_000);
  });

  test("with the check off, the section offers it by way of /start", async ({ page }) => {
    await page.route("**/api/seo-check", (route) => (route.request().method() === "GET" ? route.fulfill({ json: { live: false } }) : route.abort()));
    await open(page, `${URL}#check`);
    const check = page.getByTestId("live-check");
    await expect(check.getByRole("link", { name: /Check your site/ })).toHaveAttribute("href", START);
    await expect(check.getByLabel("Website address")).toHaveCount(0);
    await expect(check.getByRole("list", { name: "What was read" })).toContainText("Not read yet");
  });
});

test.describe("seo benchmark · the lower run", () => {
  test("the questions can be searched, and the index is one compact band", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const faq = page.locator("#faq");
    const questions = faq.locator("details:not([hidden])");
    await expect(questions).toHaveCount(seo.faqs.length);
    await expect(faq.getByRole("status")).toHaveText(`${seo.faqs.length} of ${seo.faqs.length}`);
    const field = faq.getByRole("searchbox", { name: "Search the questions" });
    await field.fill("audit");
    await expect(questions).toHaveCount(1);
    await expect(questions.first().locator("summary b")).toHaveText(/audit/i);
    await questions.first().locator("summary").click();
    await expect(questions.first().locator("p")).toBeVisible();
    await field.fill("zebra crossing");
    await expect(questions).toHaveCount(0);
    await expect(faq.getByRole("link", { name: "Ask us yours" })).toHaveAttribute("href", START);
    await field.fill("");
    await expect(questions).toHaveCount(seo.faqs.length);
    const more = page.locator("#more");
    await expect(more.getByRole("navigation")).toHaveCount(3);
    expect((await more.boundingBox())?.height ?? 9999, "the index is a compact band").toBeLessThan(460);
    const close = page.locator("[data-page-close]");
    const size = await close.getByRole("heading", { level: 2 }).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size, "the close heading is an H2 (26 to 40px)").toBeGreaterThanOrEqual(26);
    expect(size).toBeLessThanOrEqual(40);
    expect(problems, problems.join("\n")).toEqual([]);
  });
});

test.describe("seo benchmark · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing plays: each act shows its finished state, and the tabs and scrubber still work", async ({ page }) => {
    await open(page);
    const d = demo(page);
    await expect(d).toHaveAttribute("data-still", "");
    await expect(d).not.toHaveAttribute("data-playing", "");
    await expect(d.getByRole("button", { name: /Play|Pause|Replay/ })).toHaveCount(0);
    expect(await running(page), "no animation under reduced motion").toBe(0);
    const crawl = panel(page, "crawl");
    await expect(crawl.locator('[data-state="fixed"]')).toHaveCount(FIXED_NODES);
    await expect(crawl.getByRole("list", { name: "Problems found" }).getByText("Fixed", { exact: true })).toHaveCount(ISSUES.length);
    await page.waitForTimeout(1_500);
    await expect(d).toHaveAttribute("data-act", "crawl");
    await tab(page, "Search").click();
    await expect(d).toHaveAttribute("data-act", "search");
    await expect(panel(page, "search").locator('[data-serp="2"]')).toBeVisible();
    await page.waitForTimeout(400); // the tabs' 200ms colour change, nothing that moves
    expect(await running(page)).toBe(0);
    await tab(page, "Tracking").click();
    await expect(scrubber(page)).toHaveValue("11");
    await scrubber(page).focus();
    await page.keyboard.press("Home");
    await expect(figure(page)).toHaveText(String(top3(0)));
    await page.waitForTimeout(400);
    expect(await running(page)).toBe(0);
  });
});

test.describe("seo benchmark · phone", () => {
  for (const width of [320, 375, 390, 430]) {
    test(`at ${width}: the way in and the console's top are on the first screen, readable, under the thumb`, async ({ browser }) => {
      const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
      const page = await context.newPage();
      await open(page);
      const d = demo(page);
      await d.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      const box = (await d.boundingBox())!;
      expect(box.y, "the console starts under the headline").toBeGreaterThan(0);
      expect(box.y + 120, "and its top is on the first screen").toBeLessThanOrEqual(844);
      expect(box.height).toBeLessThanOrEqual(560);
      const cta = (await page.locator("main section").first().getByRole("link", { name: "Start a project" }).boundingBox())!;
      expect(cta.y + cta.height, "the way in is on the first screen, above the console").toBeLessThanOrEqual(box.y);
      expect(box.width).toBeLessThanOrEqual(width);
      for (const name of ["Crawl", "Search", "Tracking"] as const) {
        const b = (await tab(page, name).boundingBox())!;
        expect(b.height, `${name} is a thumb-sized target`).toBeGreaterThanOrEqual(44);
        expect(await tab(page, name).evaluate((el) => getComputedStyle(el).getPropertyValue("-webkit-tap-highlight-color"))).toBe("rgba(0, 0, 0, 0)");
      }
      // Every act: nothing a reader needs under 11px, nothing spilling out of the frame.
      for (const name of ["Crawl", "Search", "Tracking"] as const) {
        await tab(page, name).tap();
        await page.waitForTimeout(260);
        // Mid-change, the outgoing act never spills past the console's edges.
        const spill = await d.evaluate((el) => {
          const c = el.getBoundingClientRect();
          const canvas = el.querySelector("[role=tabpanel]")!.parentElement!;
          return getComputedStyle(canvas).overflow === "hidden" && canvas.getBoundingClientRect().right <= c.right + 0.5 && canvas.getBoundingClientRect().left >= c.left - 0.5;
        });
        expect(spill, `${name}: the change is clipped to the console`).toBe(true);
        await page.waitForTimeout(900);
        const small = await d.evaluate((el) =>
          [...el.querySelectorAll("*")]
            .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim()) && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && !e.closest("[aria-hidden='true'][inert], [inert]"))
            .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 11)
            .map((e) => `${e.textContent?.trim().slice(0, 30)} (${getComputedStyle(e).fontSize})`),
        );
        expect(small, `${name}: text under 11px`).toEqual([]);
      }
      // The crawl at rest: the "not linked" corner stays inside the map and keeps its name, the
      // labels clear the next column, and the problem list shows whole rows only.
      await tab(page, "Crawl").tap();
      await expect(panel(page, "crawl").locator('[data-state="fixed"]')).toHaveCount(FIXED_NODES, { timeout: 5_000 });
      await page.waitForTimeout(600);
      const crawl = await panel(page, "crawl").evaluate((el) => {
        const r = (q: string) => el.querySelector(q)!.getBoundingClientRect();
        const list = el.querySelector("[class$='_issues']") as HTMLElement;
        const rows = [...list.children].map((li) => li.getBoundingClientRect());
        const top = list.getBoundingClientRect();
        const cut = rows.filter((b) => b.bottom > top.top + 1 && b.top < top.bottom - 1 && (b.top < top.top - 1 || b.bottom > top.bottom + 1)).length;
        return { apart: r("[class$='_apart']"), map: r("[class$='_map']"), name: (el.querySelector("[class$='_apart']") as HTMLElement).innerText.trim(), hail: r("[data-node='hail'] [class$='_label']"), cost: r("[data-node='cost'] [class$='_dot']"), cut };
      });
      expect(crawl.apart.bottom, "the not-linked corner ends inside the map").toBeLessThanOrEqual(crawl.map.bottom);
      expect(crawl.apart.right).toBeLessThanOrEqual(crawl.map.right);
      expect(crawl.name).toBe("Not linked");
      expect(crawl.hail.right, "/hail-damage clears the next column").toBeLessThan(crawl.cost.left);
      expect(crawl.hail.left).toBeGreaterThanOrEqual(crawl.map.left);
      expect(crawl.cut, "no half-shown row in the problem list").toBe(0);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(1);
      await context.close();
    });
  }
});

test.describe("seo benchmark · accessibility", () => {
  for (const reduced of [false, true]) {
    test(`the page has no axe violations${reduced ? " under reduced motion" : ""}`, async ({ browser }) => {
      test.setTimeout(120_000);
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
        if (!reduced) await demo(page).getByRole("button", { name: "Pause" }).click();
        await page.waitForTimeout(900);
        expect(await scan(), `at ${viewport.width}, as loaded`).toEqual([]);
        // Each act at rest, with the questions open.
        for (const name of ["Search", "Tracking"] as const) {
          await tab(page, name).click();
          await page.waitForTimeout(reduced ? 300 : 3_500);
          expect(await scan(), `at ${viewport.width}, ${name}`).toEqual([]);
        }
        await page.evaluate(() => document.querySelectorAll("details").forEach((el) => (el.open = true)));
        expect(await scan(), `at ${viewport.width}, questions open`).toEqual([]);
        await context.close();
      }
    });
  }
});

import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";
import { answersForService, publishedCombos, resolveRelated } from "@/seo/registry";

/*
 * /services/paid-media, on the growth page template: a film of one
 * retailer's accounts (Google Ads, Ads Manager, GA4), the bid-ceiling
 * instrument, the scope sheet, the questions, the onward index and the
 * close. The film's shared contract (plays once in view, pauses, reduced
 * motion, phone, accessibility) is in growth-services.spec.ts with the
 * rest of the family; this spec keeps what the page must carry from the
 * shared template (metadata, the three JSON-LD blocks, the registry FAQ,
 * the onward links, the intake link and the nested industry routes) and
 * checks the page's own figures: the budget that moves, the ad that is
 * paused, the purchases counted against the orders, and the instrument's
 * arithmetic.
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

const film = (page: Page) => page.getByRole("region", { name: /^Paid media demonstration/ });

async function axeViolations(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => !(a instanceof CSSTransition) || a.playState !== "running"));
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return axe.run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

test.describe("paid media page", () => {
  test("server HTML carries the page, the film's first frame, the instrument, the FAQ, the structured data and the links", async ({ request }) => {
    const res = await request.get(URL);
    expect(res.status()).toBe(200);
    const html = await res.text();

    // One h1; the title, description and canonical come from the registry entry.
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    // The headline's two tones each carry their premium ink (a span apiece); the words are unchanged.
    expect(html).toMatch(/<h1[^>]*>(<span[^>]*>)?Paid media that answers(<\/span>)?(<!-- -->)? <span[^>]*>to revenue.<\/span><\/h1>/);
    expect(html).toContain(`<title>${service.metaTitle.replace(/&/g, "&amp;")} — `);
    expect(html).toContain(`<meta name="description" content="${service.metaDescription}"`);
    expect(new globalThis.URL(html.match(/<link rel="canonical" href="([^"]+)"/)![1]).pathname).toBe(URL);

    // The film opens on Google Ads at its first frame: the account, its campaigns, the budget before it moves.
    expect(html).toContain('aria-label="Paid media demonstration: Kestova Outfitters');
    expect(html).toContain("kestova.example");
    expect(html).toContain('aria-label="Campaigns"');
    expect(html).toContain("Non-brand · Cookware");
    expect(html).toContain("$350.00");
    // The instrument, and its way to the reasoning behind it.
    expect(html).toMatch(/<section[^>]*id="tool"/);
    expect(html).toContain("What can you pay for a click?");
    expect(html).toContain('href="/research/paid-search-economics-high-ticket-services"');
    // The shared demo shell is gone from this page, and nothing calls itself fictional or claims a client.
    expect(html.split('data-demo=""').length - 1).toBe(0);
    const visible = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "")
      .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
      .replace(/<section[^>]*id="faq"[\s\S]*?<\/section>/, " ")
      .replace(/<[^>]+>/g, " ");
    expect(visible).not.toMatch(/our client|proven|guarantee|%/i);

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

    // The close is the page's own, and the footer still steps aside for it.
    expect(html).toMatch(/<section[^>]*aria-labelledby="close-title"[^>]*data-page-close=""/);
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

  test("the film does the work: a budget raised and saved, a tired ad paused, the claims counted against the orders", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const f = film(page);
    await f.scrollIntoViewIfNeeded();
    await expect(f.getByRole("button", { name: "Replay" })).toBeVisible({ timeout: 45_000 });

    await f.getByRole("tab", { name: /Google Ads/ }).click();
    await expect(f.getByRole("tabpanel")).toContainText("$470.00");
    await f.getByRole("tab", { name: /Ads Manager/ }).click();
    await expect(f.getByRole("tabpanel")).toContainText("Fireside pour");
    await f.getByRole("tab", { name: /GA4/ }).click();
    await expect(f.getByRole("tabpanel")).toContainText("277 claimed purchases have no order behind them");
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the bid ceiling works the visitor's numbers through", async ({ page }) => {
    await open(page);
    const tool = page.locator("#tool");
    await tool.scrollIntoViewIfNeeded();
    // The starting example: $84 orders costing $34, 0.6 repeat orders, 2.8 buyers in 100 clicks, $12 kept.
    await expect(tool.locator("[aria-live]")).toContainText("$80.00");
    await expect(tool.locator("[aria-live]")).toContainText("$1.90");
    await tool.getByLabel("Buyers in every 100 ad clicks").fill("5");
    await expect(tool.locator("[aria-live]")).toContainText("$3.40");
    await tool.getByRole("button", { name: "Reset" }).click();
    await expect(tool.locator("[aria-live]")).toContainText("$1.90");
  });

  test("no accessibility violations in the page body once the film has ended", async ({ page }) => {
    await open(page);
    const f = film(page);
    await f.scrollIntoViewIfNeeded();
    await expect(f.getByRole("button", { name: "Replay" })).toBeVisible({ timeout: 45_000 });
    expect(await axeViolations(page)).toEqual([]);
  });
});

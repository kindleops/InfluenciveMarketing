import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { BEATS } from "@/components/decisions/flagship/organic/model";
import { roofing } from "@/components/decisions/flagship/organic/site-roofing";
import { SITES as INDUSTRY_SITES } from "@/components/decisions/flagship/organic/sites";
import type { OrganicSite } from "@/components/decisions/flagship/organic/types";
import { VERSIONS } from "@/components/decisions/flagship/organic/panels";

/*
 * The Organic SEO flagship (src/components/decisions/flagship/organic): a
 * search engineering instrument on every /services/seo/<industry> page and on
 * /services/seo itself. One
 * example site per industry, drawn as a page graph that nine stages reframe:
 * crawl, intent, architecture, links, structured data, index and vitals, the
 * result, the expert revision and attribution.
 *
 * The contract: on every SEO industry page, server-rendered with every
 * stage's words and the example labelling; stages chosen by pointer and by
 * keyboard; a page inspected in the graph; the site's state, the search and
 * the page version switched; a guided run that starts on screen, pauses
 * off screen and stops for the visitor; reduced motion at rest; no
 * horizontal overflow from 320 to 1440; nothing that reads as a claim; axe
 * clean at desktop and phone widths.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
/* Every industry page, and "service": /services/seo itself. */
const SITES: Record<string, OrganicSite> = { ...INDUSTRY_SITES, service: roofing };
const INDUSTRIES = Object.keys(SITES);
const urlOf = (industry: string) => (industry === "service" ? "/services/seo" : `/services/seo/${industry}`);
const DENTAL = "/services/seo/dental-medical-practices";
const LABEL = "Example site · simulated crawl and data";
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /#1\b/, /\bnumber one\b/i, /\brank(s|ed)? first\b/i,
];

/** As React writes text into HTML. */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

const section = (page: Page) => page.locator("#search-engineering");
const region = (page: Page) => page.locator("#search-engineering [role=region]");
const tabs = (page: Page) => page.locator('#search-engineering [role=tablist][aria-label="Stages of the work"] [role=tab]');
const panel = (page: Page) => page.locator("#search-engineering [role=tabpanel]:not([hidden])");
const radio = (page: Page, group: string, name: string) => page.locator(`#search-engineering [role=radiogroup][aria-label="${group}"] [role=radio]`, { hasText: name });
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function open(page: Page, url = DENTAL) {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await expect(region(page)).toHaveAttribute("data-live", "", { timeout: 15_000 });
}

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe.run;
    return run({ include: [["#search-engineering"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

test.describe("search engineering, server-rendered", () => {
  for (const industry of INDUSTRIES) {
    test(`${urlOf(industry)}: the instrument, every stage and the example labelling are in the HTML`, async ({ request }) => {
      const site = SITES[industry];
      const res = await request.get(urlOf(industry));
      expect(res.status()).toBe(200);
      // React separates adjacent text with empty comments.
      const html = (await res.text()).replace(/<!-- -->/g, "");
      expect(html).toContain('id="search-engineering"');
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      expect(html).toContain(esc(LABEL));
      // Real products a site names are named as examples, with no tie implied.
      if (site.named) expect(html).toContain(esc(`${site.named} are named as examples only. No integration, partnership or endorsement is implied.`));
      for (const real of ["QuickBooks", "NetSuite"]) if (JSON.stringify(site).includes(real)) expect(site.named ?? "", industry).toContain(real);
      expect(html).toContain("Simulated, not a forecast");
      expect(html).toContain(site.host);
      expect(site.host.endsWith(".example")).toBe(true);
      expect(html).toContain(esc(`From the first crawl to ${site.outcome}.`));
      expect((html.match(/id="search-engineering-tab-\d+"[^>]*role="tab"|role="tab"[^>]*id="search-engineering-tab-\d+"/g) ?? []).length).toBe(BEATS.length);
      expect((html.match(/id="search-engineering-panel-\d+"/g) ?? []).length).toBe(BEATS.length);
      for (const b of BEATS) {
        expect(html, b.key).toContain(esc(b.title));
        expect(html, b.key).toContain(esc(b.line(site)));
      }
      // The graph's pages, the result preview's words and the reviewed page are all in the HTML.
      for (const p of Object.values(site.pages)) expect(html).toContain(esc(p.path));
      expect(html).toContain(esc(site.serp[0].title));
      expect(html).toContain(esc(site.revision.signed));
      expect(html).toContain("Result preview for an example site");
      // Existing conversion path stays.
      expect(html).toMatch(/href="\/start[^"]*"/);
    });
  }
});

test.describe("search engineering in the browser", () => {
  test("stages by pointer and keyboard; a page inspected; site state, search and version switched", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const site = SITES["dental-medical-practices"];
    await region(page).scrollIntoViewIfNeeded();

    // Pointer: the schema stage, then the site's state.
    await tabs(page).nth(4).click();
    await expect(tabs(page).nth(4)).toHaveAttribute("aria-selected", "true");
    await expect(panel(page)).toContainText(BEATS[4].title);
    await expect(region(page)).toHaveAttribute("data-manual", "");
    await expect(region(page)).not.toHaveAttribute("data-playing", "");
    await radio(page, "Site state", "Before").click();
    await expect(panel(page)).toContainText("2 errors · 1 warning");
    await radio(page, "Site state", "After the work").click();
    await expect(panel(page)).toContainText("Valid · 0 errors");

    // Keyboard: arrows move between stages and take focus with them.
    await tabs(page).nth(4).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs(page).nth(5)).toHaveAttribute("aria-selected", "true");
    await expect(tabs(page).nth(5)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(tabs(page).nth(0)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("End");
    await expect(tabs(page).nth(8)).toHaveAttribute("aria-selected", "true");

    // A page inspected in the graph: pointer, then keyboard, Escape closes.
    await tabs(page).nth(2).click();
    await page.waitForTimeout(1300);
    const orphan = page.locator('#search-engineering [data-node="orphan"] button');
    await orphan.click();
    const card = page.locator("#search-engineering [role=note]");
    await expect(card).toBeVisible();
    await expect(card).toContainText(site.pages.orphan.path);
    await expect(card).toContainText(site.pages.orphan.title);
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
    await orphan.focus();
    await page.keyboard.press("Enter");
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: "Close page details" }).click();
    await expect(card).toHaveCount(0);

    // The search in the result preview: pointer, then arrow keys.
    await tabs(page).nth(6).click();
    const serp = page.locator("#search-engineering [data-on]").filter({ hasText: "Result preview for an example site" });
    const q = (i: number) => site.clusters[site.serp[i].cluster].queries[0];
    await radio(page, "Search", q(1)).click();
    await expect(serp).toContainText(q(1));
    await expect(serp).toContainText(site.serp[1].title);
    await page.keyboard.press("ArrowDown");
    await expect(radio(page, "Search", q(2))).toHaveAttribute("aria-checked", "true");
    await expect(serp).toContainText(site.serp[2].title);

    // The page version in the expert revision.
    await tabs(page).nth(7).click();
    const paper = page.locator("#search-engineering [data-paper]");
    await radio(page, "Version of the page", VERSIONS[0]).click();
    await expect(paper).toContainText("Our implant specialists make the process painless.");
    await expect(paper).not.toContainText(site.revision.signed);
    await radio(page, "Version of the page", VERSIONS[2]).click();
    await expect(paper).toContainText("general dentist with advanced implant training");
    await expect(paper).toContainText(site.revision.signed);
    await page.keyboard.press("ArrowLeft");
    await expect(radio(page, "Version of the page", VERSIONS[1])).toHaveAttribute("aria-checked", "true");
    await expect(paper).toContainText(site.revision.comments[0].text);

    // Attribution paths.
    await tabs(page).nth(8).click();
    await radio(page, "Path from search", q(2)).click();
    await expect(radio(page, "Path from search", q(2))).toHaveAttribute("aria-checked", "true");
  });

  test("the guided run starts on screen, pauses off screen, and stops for the visitor", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await region(page).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await expect(region(page)).toHaveAttribute("data-playing", "", { timeout: 10_000 });
    // Off screen for longer than any stage lasts: whichever stage it had reached, it must not move on.
    const beat = () => region(page).getAttribute("data-beat");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    const left = await beat();
    await page.waitForTimeout(Math.max(...BEATS.map((x) => x.ms)) + 1500);
    expect(await beat()).toBe(left);
    // Back on screen it carries on to the next stage.
    await region(page).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await expect.poll(beat, { timeout: Math.max(...BEATS.map((x) => x.ms)) + 6000 }).not.toBe(left);
    // The pause button stops it, and the stage stays where it is.
    await page.getByRole("button", { name: "Pause the guided run" }).click();
    await expect(region(page)).not.toHaveAttribute("data-playing", "");
    const paused = await beat();
    await page.waitForTimeout(Math.max(...BEATS.map((x) => x.ms)) + 500);
    expect(await beat()).toBe(paused);
  });

  test("reduced motion: nothing plays, the crawl is finished, the controls answer at once", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await open(page);
    await region(page).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(1500);
    await expect(region(page)).not.toHaveAttribute("data-playing", "");
    await expect(region(page)).toHaveAttribute("data-beat", "crawl");
    const stats = panel(page).locator("dl").first();
    await expect(stats).toContainText(String(Object.keys(SITES["dental-medical-practices"].pages).length));
    await tabs(page).nth(8).click();
    await expect(region(page)).toHaveAttribute("data-beat", "attribution");
    await expect(page.locator('#search-engineering [data-node="goal"] button')).toBeVisible();
    await expect(page.locator('#search-engineering [data-node="goal"]')).toHaveCSS("opacity", "1");
    await ctx.close();
  });

  // One test for each width, so a busy machine's slow page loads do not share one time limit.
  for (const industry of ["dental-medical-practices", "law-firms", "ecommerce"]) {
    for (const width of [320, 390, 768, 1024, 1440]) {
      test(`${urlOf(industry)}: no horizontal overflow at any stage at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await open(page, urlOf(industry));
        for (let i = 0; i < BEATS.length; i++) {
          await tabs(page).nth(i).click();
          expect(await overflow(page), `${industry} at ${width}, stage ${i + 1}`).toBeLessThanOrEqual(0);
        }
        await page.waitForTimeout(1200);
        expect(await overflow(page), `${industry} at ${width}, settled`).toBeLessThanOrEqual(0);
      });
    }
  }

  for (const industry of INDUSTRIES) {
    test(`${urlOf(industry)}: labelled as an example, only .example domains, nothing that reads as a claim`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, urlOf(industry));
      await expect(section(page).getByText(LABEL)).toBeVisible();
      const text = await section(page).evaluate((m) => {
        const c = m.cloneNode(true) as HTMLElement;
        c.querySelectorAll("script, style, [aria-hidden='true']").forEach((x) => x.remove());
        return c.textContent ?? "";
      });
      for (const r of BANNED) expect(text, `${industry}: ${r}`).not.toMatch(r);
      const all = (await section(page).textContent()) ?? "";
      // Every domain is an .example one; schema.org is the vocabulary the markup cites, not a site.
      const domains = (all.match(/\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|io|co|us|ai|app)\b/gi) ?? []).filter((d) => d !== "schema.org");
      expect(domains, `${industry}: real-looking domains`).toEqual([]);
      expect(all).toContain(SITES[industry].host);
    });
  }

  for (const width of [1440, 390]) {
    test(`axe finds nothing serious at ${width}, across the stages`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      await open(page);
      for (const i of [0, 4, 6, 7, 8]) {
        await tabs(page).nth(i).click();
        await page.waitForTimeout(1300);
        expect(await axe(page), `stage ${i + 1} at ${width}`).toEqual([]);
      }
    });
  }
});

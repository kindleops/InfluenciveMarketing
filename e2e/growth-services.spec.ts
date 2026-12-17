import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";
import { answersForService, publishedCombos, resolveRelated } from "@/seo/registry";

/*
 * The growth service pages (paid media, local SEO, CRO, marketing
 * analytics, email), on the growth page template
 * (src/components/growth/GrowthPage.tsx). Each page's hero is a film of the
 * client's real tools in three acts; demos.spec.ts covered the shell demo
 * these pages had before, and this spec holds the films to the same
 * contract: server-rendered with one h1 and the template's metadata,
 * structured data, FAQ and links; plays once in view without moving the
 * page, pauses and resumes, steps by keyboard; rests on each act's end
 * state under reduced motion; fits a phone; no serious accessibility
 * violations once the film has ended; no console errors. Plus the page's
 * own instrument, which must answer to the visitor's input.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];

type GrowthPage = { slug: string; film: string; account: string; tabs: [string, string, string]; tool: string };
const PAGES: GrowthPage[] = [
  { slug: "paid-media", film: "Paid media demonstration", account: "Kestova Outfitters", tabs: ["Google Ads", "Ads Manager", "GA4"], tool: "What can you pay for a click?" },
  { slug: "local-seo", film: "Local SEO demonstration", account: "Tervale Plumbing &amp; Air", tabs: ["Business Profile", "Rank grid", "Reviews and listings"], tool: "Do your listings agree?" },
  { slug: "cro", film: "Conversion rate optimization demonstration", account: "Quenby Coffee Roasters", tabs: ["Heatmap", "Test plan", "Results"], tool: "How long does the test need?" },
  { slug: "marketing-analytics", film: "Marketing analytics demonstration", account: "Arvenna Cycles", tabs: ["BigQuery", "Looker Studio", "Attribution"], tool: "Who gets the credit?" },
  { slug: "email-marketing", film: "Email marketing demonstration", account: "Halvorne Tea Co.", tabs: ["Flow", "Segment", "Deliverability"], tool: "Will Gmail and Yahoo accept your mail?" },
];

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

const film = (page: Page, p: GrowthPage) => page.getByRole("region", { name: new RegExp(`^${p.film}`) });

async function axeViolations(page: Page) {
  // Contrast is judged on resting colors, not part-way through a transition.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || (a as Animation & { effect: { getTiming(): { iterations: number } } }).effect?.getTiming().iterations === Infinity));
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return axe.run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

/** Waits for the film, already in view, to play to its end and rest. */
async function playToEnd(page: Page, p: GrowthPage) {
  await expect(film(page, p).getByRole("button", { name: "Replay" })).toBeVisible({ timeout: 45_000 });
}

for (const p of PAGES) {
  const url = `/services/${p.slug}`;
  const service = servicePages.find((s) => s.slug === p.slug)!;
  const combos = publishedCombos.filter((c) => c.service === p.slug);

  test.describe(`growth page ${url}`, () => {
    test("server HTML: one h1, metadata, structured data, FAQ, the film, the instrument and the links", async ({ request }) => {
      const res = await request.get(url);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
      expect(html).toContain(`<title>${service.metaTitle.replace(/&/g, "&amp;")} — `);
      expect(html).toContain(`<meta name="description" content="${service.metaDescription.replace(/&/g, "&amp;")}"`);
      expect(new URL(html.match(/<link rel="canonical" href="([^"]+)"/)![1]).pathname).toBe(url);

      // The film is server-rendered on its first frame, with the client's account and all three tools.
      expect(html).toContain(`aria-label="${p.film}`);
      expect(html).toContain(p.account);
      for (const t of p.tabs) expect(html, t).toContain(`>${t}</span>`);
      expect(html.split('role="tab"').length - 1).toBe(3);
      // The page's own instrument, and the scope sheet.
      expect(html).toMatch(/<section[^>]*id="tool"/);
      expect(html).toContain(p.tool.replace(/'/g, "&#x27;"));
      expect(html).toMatch(/<section[^>]*id="scope"/);
      // The shared demo shell is gone from this page.
      expect(html.split('data-demo=""').length - 1).toBe(0);

      // Structured data and the FAQ shown are the FAQ described.
      const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      expect(ld.map((d) => d["@type"]).sort()).toEqual(["BreadcrumbList", "FAQPage", "Service"]);
      const faq = ld.find((d) => d["@type"] === "FAQPage");
      expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(service.faqs.map((f) => f.q));
      for (const f of service.faqs) expect(html).toContain(f.q.replace(/'/g, "&#x27;").replace(/&(?!#x27;)/g, "&amp;"));
      expect(html).not.toContain('aria-label="Breadcrumb"');

      // The way in, and every onward link the template had.
      expect(html).toContain(`from=%2Fservices%2F${p.slug}"`);
      for (const c of combos) expect(html).toContain(`href="/services/${p.slug}/${c.industry}"`);
      for (const e of resolveRelated(service.related, url)) expect(html, e.path).toContain(`href="${e.path}"`);
      for (const a of answersForService(p.slug)) expect(html, a.slug).toContain(`href="/answers/${a.slug}"`);

      // Copy rules: no percent signs or multipliers in what the page itself says (the FAQ is the registry's, checked elsewhere).
      const main = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "")
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
        .replace(/<section[^>]*id="faq"[\s\S]*?<\/section>/, " ")
        .replace(/<[^>]+>/g, " ");
      expect(main).not.toMatch(/%|\bpercent\b|\b\d+x\b|guarantee|award-winning|our clients/i);
    });

    test("industry pages under this URL still resolve through the shared route", async ({ request }) => {
      for (const c of combos) expect((await request.get(`${url}/${c.industry}`)).status(), c.industry).toBe(200);
      expect((await request.get(`${url}/not-an-industry`)).status()).toBe(404);
    });

    test("the film plays once in view without moving the page, pauses, resumes and ends", async ({ page }) => {
      const problems = watchConsole(page);
      await open(page, url);
      const f = film(page, p);
      // It starts once most of it is on screen (at once, where the first screen already shows it).
      await f.scrollIntoViewIfNeeded();
      await expect(f).toHaveAttribute("data-playing", "", { timeout: 4000 });
      const box = await f.boundingBox();
      const y = await page.evaluate(() => window.scrollY);

      // Pause holds the frame.
      await page.waitForTimeout(1200);
      await f.getByRole("button", { name: "Pause" }).click();
      await expect(f).not.toHaveAttribute("data-playing", "");
      const held = await f.getByRole("tabpanel").first().innerHTML();
      const act = await f.getAttribute("data-act");
      await page.waitForTimeout(2600);
      expect(await f.getByRole("tabpanel").first().innerHTML()).toBe(held);
      expect(await f.getAttribute("data-act")).toBe(act);

      // Play resumes and the film ends on the last tool, resting.
      await f.getByRole("button", { name: "Play" }).click();
      await expect(f).toHaveAttribute("data-playing", "");
      await playToEnd(page, p);
      await expect(f.getByRole("tab", { name: new RegExp(p.tabs[2]) })).toHaveAttribute("aria-selected", "true");
      await expect(f).not.toHaveAttribute("data-playing", "");
      expect((await f.boundingBox())!.height).toBeCloseTo(box!.height, 0);
      expect(await page.evaluate(() => window.scrollY)).toBe(y);
      expect(problems).toEqual([]);
    });

    test("the tools step by keyboard and by pointer", async ({ page }) => {
      await open(page, url);
      const f = film(page, p);
      await f.scrollIntoViewIfNeeded();
      const first = f.getByRole("tab", { name: new RegExp(p.tabs[0]) });
      await first.focus();
      await page.keyboard.press("ArrowRight");
      await expect(f.getByRole("tab", { name: new RegExp(p.tabs[1]) })).toHaveAttribute("aria-selected", "true");
      await f.getByRole("tab", { name: new RegExp(p.tabs[2]) }).click();
      await expect(f.getByRole("tab", { name: new RegExp(p.tabs[2]) })).toHaveAttribute("aria-selected", "true");
      await expect(f.getByRole("tabpanel")).toHaveCount(1);
    });

    test("the instrument answers to the visitor's input", async ({ page }) => {
      await open(page, url);
      const tool = page.locator("#tool");
      await tool.scrollIntoViewIfNeeded();
      const answer = tool.locator("[aria-live]").first();
      const before = await answer.innerText();
      const range = tool.locator('input[type="range"]').first();
      if (await range.count()) {
        await range.focus();
        for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowRight");
      } else {
        const input = tool.locator("input").last();
        await input.fill("(602) 555-0100");
      }
      await expect(answer).not.toHaveText(before);
    });

    test("no serious accessibility violations once the film has ended", async ({ page }) => {
      await open(page, url);
      await film(page, p).scrollIntoViewIfNeeded();
      await playToEnd(page, p);
      await page.waitForTimeout(800);
      expect(await axeViolations(page)).toEqual([]);
    });
  });

  test.describe(`growth page ${url} · reduced motion`, () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test("nothing plays; each tool shows its end state; the tabs still work", async ({ page }) => {
      await open(page, url);
      const f = film(page, p);
      await f.scrollIntoViewIfNeeded();
      await expect(f).toHaveAttribute("data-still", "");
      await page.waitForTimeout(1500);
      await expect(f).not.toHaveAttribute("data-playing", "");
      await expect(f.getByRole("button", { name: "Pause" })).toHaveCount(0);
      const rest = await f.getByRole("tabpanel").innerHTML();
      await page.waitForTimeout(1200);
      expect(await f.getByRole("tabpanel").innerHTML()).toBe(rest);
      await f.getByRole("tab", { name: new RegExp(p.tabs[1]) }).click();
      await expect(f.getByRole("tab", { name: new RegExp(p.tabs[1]) })).toHaveAttribute("aria-selected", "true");
    });
  });

  test.describe(`growth page ${url} · phone`, () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    test("fits a phone: no sideways scrolling, the film within the screen, its tabs within reach", async ({ page }) => {
      await open(page, url);
      const f = film(page, p);
      await f.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      const box = (await f.boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(390);
      expect(box.height).toBeLessThanOrEqual(600);
      for (const tab of await f.getByRole("tab").all()) expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    });

    test("no serious accessibility violations on a phone once the film has ended", async ({ page }) => {
      await open(page, url);
      await film(page, p).scrollIntoViewIfNeeded();
      await playToEnd(page, p);
      await page.waitForTimeout(800);
      expect(await axeViolations(page)).toEqual([]);
    });

    for (const width of [320, 430]) {
      test(`no sideways scrolling at ${width}px`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await open(page, url);
        await film(page, p).scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
        await ctx.close();
      });
    }
  });
}

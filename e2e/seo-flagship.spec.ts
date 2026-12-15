import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";

/*
 * /services/seo: the SEO flagship's audit workspace, held to the same
 * contract as the service demonstrations in demos.spec.ts (which covered
 * this page's two shell demos until the flagship replaced them):
 * server-rendered, plays once in view without moving the page, honours
 * reduced motion, its controls step, it fits a phone, has no serious
 * accessibility violations and logs no errors. Plus what the integration
 * must keep: the registry FAQ as FAQPage, breadcrumbs, and the mechanism
 * band's links into the issue register.
 */

const URL = "/services/seo";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const seo = servicePages.find((p) => p.slug === "seo")!;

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

const workspace = (page: Page) => page.getByRole("region", { name: "Search audit workspace, example data" });

test.describe("seo flagship", () => {
  test("server HTML carries the workspace, the files, the FAQ and breadcrumbs", async ({ request }) => {
    const html = await (await request.get(URL)).text();
    // The workspace is server-rendered with the crawl complete, labelled as example data.
    expect(html).toContain('aria-label="Search audit workspace, example data"');
    expect(html).toContain("Fictional property · example data");
    expect(html).toMatch(/24 URLs/);
    // The six files, and one register row per finding for the band to link to.
    for (const f of ["issue-register.csv", "redirects-and-canonicals.csv", "recrawl-verification.txt", "vitals-by-template.json", "query-to-url-map.csv"]) expect(html).toContain(f);
    for (let n = 1; n <= 6; n++) {
      expect(html).toContain(`id="seo-0${n}"`);
      expect(html).toContain(`href="#seo-0${n}"`);
    }
    // The flagship's own workspace does not use the shared demo shell. The one
    // shell left on the page is the answer-readiness demonstration below it
    // (#demo-aeo, linked from the services index), until Wave 2 rebuilds it.
    expect(html.split('data-demo=""').length - 1).toBe(1);
    expect(html).toContain('id="demo-aeo"');
    // Breadcrumbs, and the FAQ the page shows is the FAQ its markup describes.
    expect(html).toContain('aria-label="Breadcrumb"');
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(seo.faqs.map((f) => f.q));
    for (const f of seo.faqs) expect(html).toContain(f.q.replace(/'/g, "&#x27;"));
    expect(ld.map((d) => d["@type"]).sort()).toEqual(["BreadcrumbList", "FAQPage", "Service"]);
    // Every way into /start from the page body carries the need.
    expect(html).toContain('href="/start?need=seo"');
  });

  test("the crawl plays once in view without layout shift, and logs no errors", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const ws = workspace(page);
    await page.evaluate(() => {
      (window as unknown as { __shift: number }).__shift = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
      }).observe({ type: "layout-shift" });
    });
    await ws.scrollIntoViewIfNeeded();
    const box1 = await ws.boundingBox();
    // The crawl rewinds to the home page and plays (about five seconds).
    await expect(ws.getByText(/^\d+ \/ 24$/)).toBeVisible();
    await expect(ws.getByText("crawl complete", { exact: true })).toBeVisible({ timeout: 12_000 });
    await expect(ws.getByText("24 URLs", { exact: true })).toBeVisible();
    const box2 = await ws.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "workspace height is stable while the crawl plays").toBeLessThan(2);
    const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
    expect(shift, "layout shift while the crawl plays").toBeLessThan(0.02);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("controls step: views, URLs, a staged deploy verified by re-crawl, and revert", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const ws = workspace(page);
    await ws.scrollIntoViewIfNeeded();
    await expect(ws.getByText("crawl complete", { exact: true })).toBeVisible({ timeout: 12_000 });
    const views = ws.getByRole("navigation", { name: "Workspace views" });

    // Architecture: selecting a URL fills the inspector.
    await ws.getByRole("button", { name: /^\/services\/legionella-risk-assessment\/,/ }).click();
    await expect(ws.getByRole("heading", { name: "/services/legionella-risk-assessment/" })).toBeVisible();

    // Diagnosis: step through URLs.
    await views.getByRole("button", { name: /Diagnosis/ }).click();
    await expect(views.getByRole("button", { name: /Diagnosis/ })).toHaveAttribute("aria-current", "page");
    const pick = ws.getByRole("combobox", { name: "URL to diagnose" });
    const before = await pick.inputValue();
    await ws.getByRole("button", { name: "Next URL" }).click();
    await expect(pick).not.toHaveValue(before);
    await ws.getByRole("button", { name: "Previous URL" }).click();
    await expect(pick).toHaveValue(before);

    // Search intelligence: choose a query.
    await views.getByRole("button", { name: /Search intelligence/ }).click();
    await ws.getByRole("button", { name: /fire safety inspection manchester/ }).first().click();
    await expect(ws.getByRole("heading", { name: "fire safety inspection manchester" })).toBeVisible();

    // Remediation: deploy the staged fixes; the re-crawl verifies them.
    await views.getByRole("button", { name: /Remediation/ }).click();
    await ws.getByRole("button", { name: /^Deploy 3 fixes and re-crawl$/ }).click();
    await expect(ws.getByRole("table", { name: "Re-crawl verification" })).toBeVisible({ timeout: 8_000 });
    await expect(ws.getByText("re-crawl verified", { exact: true })).toBeVisible();
    await ws.getByRole("button", { name: "Revert deployment" }).click();
    await expect(ws.getByRole("table", { name: "Re-crawl verification" })).toHaveCount(0);

    await views.getByRole("button", { name: /Architecture/ }).click();
    await expect(views.getByRole("button", { name: /Architecture/ })).toHaveAttribute("aria-current", "page");
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the mechanism band links to its rows in the issue register", async ({ page }) => {
    await open(page);
    const band = page.getByRole("region", { name: "Where search problems actually live." });
    const links = band.getByRole("link");
    await expect(links).toHaveCount(6);
    await band.getByRole("link", { name: /SEO-02/ }).click();
    await expect(page).toHaveURL(/#seo-02$/);
    await expect(page.locator("#seo-02")).toBeInViewport();
    await expect(page.locator("#seo-02")).toContainText("Orphan service page");
  });
});

test.describe("seo flagship · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing plays on its own; the crawl is complete and fixes still deploy", async ({ page }) => {
    await open(page);
    const ws = workspace(page);
    await ws.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(ws.getByText("24 URLs", { exact: true })).toBeVisible();
    await expect(ws.getByText("crawl complete", { exact: true })).toBeVisible();
    await ws.getByRole("navigation", { name: "Workspace views" }).getByRole("button", { name: /Remediation/ }).click();
    await ws.getByRole("button", { name: /^Deploy 3 fixes and re-crawl$/ }).click();
    await expect(ws.getByRole("table", { name: "Re-crawl verification" })).toBeVisible({ timeout: 1_000 });
  });
});

test.describe("seo flagship · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test("fits a phone", async ({ page }) => {
    await open(page);
    const ws = workspace(page);
    await ws.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(1);
    expect((await ws.boundingBox())?.width ?? 0).toBeLessThanOrEqual(390);
    // The phone outline replaces the drawn tree.
    await expect(ws.getByRole("list", { name: "Site architecture as an outline" })).toBeVisible();
  });
});

test.describe("seo flagship · accessibility", () => {
  test("the workspace has no serious or critical axe violations", async ({ page }) => {
    await open(page);
    const ws = workspace(page);
    await ws.scrollIntoViewIfNeeded();
    await expect(ws.getByText("crawl complete", { exact: true })).toBeVisible({ timeout: 12_000 });
    await page.addScriptTag({ path: AXE_PATH });
    const result = await page.evaluate(async () => {
      const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
      return axe.run({ include: [['[aria-label="Search audit workspace, example data"]']] }, { resultTypes: ["violations"] });
    });
    const serious = result.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  });
});

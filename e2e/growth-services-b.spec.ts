import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";
import { publishedCombos } from "@/seo/registry";

/*
 * The growth service pages rebuilt on the /services/seo benchmark's pattern
 * (web design, social media, branding, content marketing, marketing
 * automation). Each one's hero is a product demonstration in the shared
 * growth workspace (src/components/growth-b/kit/Workspace.tsx), which
 * replaced the shared demo shell these pages had in demos.spec.ts. Held to
 * the same contract: server-rendered with the registry's metadata, JSON-LD
 * and FAQ; plays once in view and pauses on request; rests on a finished
 * view with reduced motion; fits a phone without sideways scrolling; has no
 * serious accessibility violations once each view has reached its end,
 * at desktop and phone widths; logs no errors. The nested industry routes
 * still resolve through the shared combo page.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];

const PAGES = [
  { slug: "web-design", demo: "demo-web", acts: ["Design", "Responsive", "Live"], middle: "tokens" },
  { slug: "social-media", demo: "demo-social", acts: ["Calendar", "Compose", "Inbox"], middle: "series" },
  { slug: "branding", demo: "demo-brand", acts: ["Identity", "Type & color", "Applications"], middle: "positioning" },
  { slug: "content-marketing", demo: "demo-content", acts: ["Plan", "Draft", "Distribute"], middle: "interview" },
  { slug: "marketing-automation", demo: "demo-automation", acts: ["Workflow", "Scoring", "Sequence"], middle: "register" },
] as const;

/** Text as React writes it into HTML. */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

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

async function seriousViolations(page: Page) {
  // Judged on resting colors, not on a frame part-way through a transition.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity));
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return axe.run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

for (const p of PAGES) {
  const url = `/services/${p.slug}`;
  const service = servicePages.find((s) => s.slug === p.slug)!;
  const combos = publishedCombos.filter((c) => c.service === p.slug);

  test.describe(`${url}`, () => {
    test("server HTML carries one h1, the registry metadata, the structured data, the FAQ, the demo and the links", async ({ request }) => {
      const res = await request.get(url);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
      expect(html).toContain(`<title>${service.metaTitle.replace(/&/g, "&amp;")} — `);
      expect(html).toContain(`<meta name="description" content="${esc(service.metaDescription)}"`);
      expect(new globalThis.URL(html.match(/<link rel="canonical" href="([^"]+)"/)![1]).pathname).toBe(url);

      const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      expect(ld.map((d) => d["@type"]).sort()).toEqual(["BreadcrumbList", "FAQPage", "Service"]);
      const faq = ld.find((d) => d["@type"] === "FAQPage");
      expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(service.faqs.map((f) => f.q));
      for (const f of service.faqs) expect(html).toContain(esc(f.q));

      // The demonstration is server-rendered with its views as tabs; the old shared shell is gone.
      expect(html).toContain(`id="${p.demo}"`);
      for (const a of p.acts) expect(html, a).toContain(esc(a));
      expect(html.split('data-demo=""').length - 1).toBe(0);
      expect(html).toContain(`id="${p.middle}"`);
      // No disclosure captions and no percent signs in what a visitor reads.
      const visible = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "").replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ");
      expect(visible).not.toMatch(/Example data|Illustrative/i);
      expect(visible).not.toContain("%");

      expect(html).toMatch(new RegExp(`href="/start\\?need=[a-z-]+&amp;from=/services/${p.slug}"`));
      for (const c of combos) expect(html).toContain(`href="/services/${p.slug}/${c.industry}"`);
    });

    test("industry pages under this URL still resolve through the shared route", async ({ request }) => {
      for (const c of combos) expect((await request.get(`/services/${p.slug}/${c.industry}`)).status(), c.industry).toBe(200);
      expect((await request.get(`/services/${p.slug}/not-an-industry`)).status()).toBe(404);
    });

    test("the demonstration plays once in view, pauses on request, and logs no errors", async ({ page }) => {
      const problems = watchConsole(page);
      await open(page, url);
      const demo = page.locator(`#${p.demo}`);
      await demo.scrollIntoViewIfNeeded();
      await expect(demo).toHaveAttribute("data-playing", "");
      // It moves on to the second view by itself.
      await expect(page.getByRole("tab", { name: p.acts[1] })).toHaveAttribute("aria-selected", "true", { timeout: 15_000 });
      await demo.getByRole("button", { name: "Pause" }).click();
      await expect(demo).not.toHaveAttribute("data-playing", "");
      const at = [await demo.getAttribute("data-act"), await demo.getAttribute("data-beat")];
      await page.waitForTimeout(2500);
      expect([await demo.getAttribute("data-act"), await demo.getAttribute("data-beat")]).toEqual(at);
      // A view can be chosen directly, and the keyboard moves between views.
      await page.getByRole("tab", { name: p.acts[2] }).click();
      await expect(demo).toHaveAttribute("data-act", /.+/);
      await expect(page.getByRole("tab", { name: p.acts[2] })).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("Home");
      await expect(page.getByRole("tab", { name: p.acts[0] })).toHaveAttribute("aria-selected", "true");
      expect(problems).toEqual([]);
    });

    test("the middle section's control changes what it shows", async ({ page }) => {
      await open(page, url);
      const radios = page.locator(`#${p.middle} [role="radio"]`);
      await radios.first().scrollIntoViewIfNeeded();
      const n = await radios.count();
      expect(n).toBeGreaterThan(1);
      const target = radios.nth(n - 1);
      await target.click();
      await expect(target).toHaveAttribute("aria-checked", "true");
      const box = await target.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    });

    test("no serious accessibility violations at 1440px once each view has finished", async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      await open(page, url);
      const problems: string[] = [];
      for (const a of p.acts) {
        await page.getByRole("tab", { name: a }).click();
        await expect(page.locator(`#${p.demo}`)).not.toHaveAttribute("data-playing", "");
        problems.push(...(await seriousViolations(page)).map((v) => `${a}: ${v}`));
      }
      expect(problems).toEqual([]);
      await ctx.close();
    });
  });

  test.describe(`${url} · reduced motion`, () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test("rests on a finished view and does not play", async ({ page }) => {
      await open(page, url);
      const demo = page.locator(`#${p.demo}`);
      await demo.scrollIntoViewIfNeeded();
      await expect(demo).toHaveAttribute("data-still", "");
      const beat = await demo.getAttribute("data-beat");
      expect(Number(beat)).toBeGreaterThan(0);
      await page.waitForTimeout(2000);
      await expect(demo).not.toHaveAttribute("data-playing", "");
      await expect(page.getByRole("tab", { name: p.acts[0] })).toHaveAttribute("aria-selected", "true");
      // No play control when nothing plays.
      await expect(demo.getByRole("button", { name: /Pause|Play|Replay/ })).toHaveCount(0);
    });
  });

  test.describe(`${url} · phone`, () => {
    for (const width of [320, 390, 430]) {
      test(`no sideways scrolling and the demonstration fits at ${width}px`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await open(page, url);
        const demo = page.locator(`#${p.demo}`);
        await demo.scrollIntoViewIfNeeded();
        const box = (await demo.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        // Every view's tab is a full-size target.
        for (const a of p.acts) expect((await page.getByRole("tab", { name: a }).boundingBox())!.height, a).toBeGreaterThanOrEqual(44);
        await ctx.close();
      });
    }

    test("no serious accessibility violations at 390px once each view has finished", async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      await open(page, url);
      const problems: string[] = [];
      for (const a of p.acts) {
        await page.getByRole("tab", { name: a }).click();
        problems.push(...(await seriousViolations(page)).map((v) => `${a}: ${v}`));
      }
      expect(problems).toEqual([]);
      await ctx.close();
    });
  });
}

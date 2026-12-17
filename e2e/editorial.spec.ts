import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { published } from "@/seo/registry";

/*
 * The reading pages (src/components/reading): answers, guides, playbooks,
 * research, essays, markets and the legal pages, with their indexes. An
 * article opens on its own interface figure (a "plate") that plays once
 * from a first state to a second when it comes into view, can be replayed,
 * and rests at the second state with reduced motion. The text sits on a
 * paper sheet at a reading measure.
 *
 * This spec holds that contract: every page renders with one h1; plates
 * play and rest; reduced motion shows the end state at once; the answers
 * index filters; phones at 390 (and the narrowest at 320) fit without
 * overflow; text in plates is at least 12px; tap targets in the controls
 * are 44px; axe finds nothing serious at 1440 and 390 once plates are at
 * their end state.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");

const ARTICLES = [
  ...published.guides.map((g) => `/guides/${g.slug}`),
  ...published.playbooks.map((p) => `/playbooks/${p.slug}`),
  ...published.research.map((r) => `/research/${r.slug}`),
  "/insights/connected-systems",
  "/insights/ai-is-infrastructure",
  "/insights/website-as-operating-system",
];
const INDEXES = ["/answers", "/guides", "/playbooks", "/research", "/insights", "/locations"];
const ONE_EACH = [
  "/guides/technical-seo-audit",
  "/playbooks/speed-to-lead",
  "/research/paid-search-economics-high-ticket-services",
  "/insights/connected-systems",
  `/answers/${published.answers[0].slug}`,
  `/locations/${published.locations[0].slug}`,
  "/privacy",
  "/terms",
];

async function open(page: Page, url: string) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto(url, { waitUntil: "networkidle" });
}

/** Scrolls the whole page so every figure has come into view, then back to the top. */
async function readThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string; failureSummary?: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 120)} ${n.failureSummary ?? ""}`).slice(0, 3).join(", ")}`);
}

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe("reading pages render", () => {
  test("every article, index, answer, market and legal page has one h1 and its trail", async ({ request }) => {
    test.setTimeout(240_000);
    const pages = [...ARTICLES, ...INDEXES, ...published.answers.map((a) => `/answers/${a.slug}`), ...published.locations.map((l) => `/locations/${l.slug}`), "/privacy", "/terms"];
    const problems: string[] = [];
    for (const p of pages) {
      const res = await request.get(p);
      if (res.status() !== 200) {
        problems.push(`${p}: ${res.status()}`);
        continue;
      }
      const html = await res.text();
      const h1s = html.match(/<h1[\s>]/g)?.length ?? 0;
      if (h1s !== 1) problems.push(`${p}: ${h1s} h1`);
      if (!/aria-label="Breadcrumb"/.test(html)) problems.push(`${p}: no breadcrumb`);
    }
    expect(problems).toEqual([]);
  });

  test("the legal pages keep their text and their template notice", async ({ request }) => {
    const privacy = await (await request.get("/privacy")).text();
    expect(privacy).toContain("Template text. Have this document reviewed by counsel");
    expect(privacy).toContain("Information you give us");
    const terms = await (await request.get("/terms")).text();
    expect(terms).toContain("These terms govern your use of this website");
  });

  test("market pages claim no premises and no engagement cadence", async ({ request }) => {
    for (const l of published.locations) {
      const html = await (await request.get(`/locations/${l.slug}`)).text();
      const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
      expect(main, l.slug).not.toMatch(/our office|our team here|on the ground/i);
      if (l.howWeWork) expect(main, l.slug).not.toContain(l.howWeWork.heading.replace(/&/g, "&amp;").replace(/'/g, "&#x27;"));
    }
  });
});

test.describe("plates", () => {
  test("an article's plate plays from its first state to its second, and replays", async ({ page }) => {
    await open(page, "/guides/technical-seo-audit");
    const plate = page.locator("[data-plate]").first();
    await expect(plate).toHaveAttribute("data-phase", "b", { timeout: 5000 });
    const replay = plate.getByRole("button", { name: /^Replay/ });
    await replay.click();
    await expect(plate).not.toHaveAttribute("data-phase", "b");
    await expect(plate).toHaveAttribute("data-phase", "b", { timeout: 5000 });
  });

  test("a plate waits until it is in view", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/playbooks/speed-to-lead");
    const plate = page.locator("[data-plate]").first();
    // On a phone the plate sits below the opener: still at its first state.
    const box = (await plate.boundingBox())!;
    if (box.y > 844) await expect(plate).toHaveAttribute("data-phase", "a");
    await plate.scrollIntoViewIfNeeded();
    await expect(plate).toHaveAttribute("data-phase", "b", { timeout: 5000 });
  });

  test("with reduced motion every plate shows its end state at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const url of ARTICLES) {
      await open(page, url);
      const plate = page.locator("[data-plate]").first();
      await plate.scrollIntoViewIfNeeded();
      await expect(plate, url).toHaveAttribute("data-phase", "b", { timeout: 1500 });
    }
  });

  test("index covers are pictures, at rest and out of the tab order", async ({ page }) => {
    await open(page, "/guides");
    const covers = page.locator("[data-plate]");
    expect(await covers.count()).toBeGreaterThan(0);
    for (const c of await covers.all()) {
      await expect(c).toHaveAttribute("data-phase", "b");
      expect(await c.evaluate((el) => !!el.closest("[inert][aria-hidden='true']"))).toBe(true);
    }
  });

  test("text in plates is at least 12px", async ({ page }) => {
    for (const w of [1440, 390]) {
      await page.setViewportSize({ width: w, height: w > 1000 ? 900 : 844 });
      for (const url of ARTICLES) {
        await open(page, url);
        await page.locator("[data-plate]").first().scrollIntoViewIfNeeded();
        const small = await page.locator("[data-plate]").first().evaluate((root) => {
          const out: string[] = [];
          for (const el of root.querySelectorAll<HTMLElement>("*")) {
            const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
            if (!own || !el.checkVisibility({ checkOpacity: true })) continue;
            const size = parseFloat(getComputedStyle(el).fontSize);
            if (size < 12) out.push(`${el.textContent!.trim().slice(0, 30)} ${size}px`);
          }
          return out;
        });
        expect(small, `${url} at ${w}`).toEqual([]);
      }
    }
  });
});

test.describe("answers index", () => {
  test("lists every question in the server HTML and filters as you type and by topic", async ({ page, request }) => {
    const html = await (await request.get("/answers")).text();
    for (const a of published.answers) expect(html, a.slug).toContain(`href="/answers/${a.slug}"`);
    await open(page, "/answers");
    const search = page.getByRole("searchbox", { name: "Search the questions" });
    await search.fill("google ads");
    const visible = page.locator("[data-sheet] a[href^='/answers/']:visible");
    const n = await visible.count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(published.answers.length);
    for (const t of await visible.allTextContents()) expect(t.toLowerCase()).toMatch(/google|ads/);
    await search.fill("");
    await page.getByRole("button", { name: "Local SEO", exact: true }).click();
    await expect(page.getByRole("button", { name: "Local SEO", exact: true })).toHaveAttribute("aria-pressed", "true");
    const local = published.answers.filter((a) => a.topic === "Local SEO").length;
    await expect(page.locator("main section[id] li:visible a[href^='/answers/']")).toHaveCount(local);
  });

  test("a topic's anchor opens that topic in full", async ({ page }) => {
    const seo = published.answers.filter((a) => a.topic === "SEO");
    await open(page, "/answers#seo");
    await expect(page.locator("#seo li:visible")).toHaveCount(seo.length);
  });
});

test.describe("phones", () => {
  for (const width of [390, 320]) {
    test(`no horizontal overflow at ${width}px, and controls are 44px targets`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width, height: 800 });
      for (const url of [...INDEXES, ...ONE_EACH, ...ARTICLES]) {
        await open(page, url);
        await readThrough(page);
        expect(await overflow(page), `${url} at ${width}`).toBeLessThanOrEqual(0);
        const small = await page.locator("main").evaluate((m) =>
          [...m.querySelectorAll<HTMLElement>("[data-plate] button, main input[type=search], [aria-pressed]")]
            .filter((b) => b.checkVisibility() && !b.closest("[inert]"))
            .map((b) => ({ t: (b.getAttribute("aria-label") ?? b.textContent ?? "").trim().slice(0, 30), h: b.getBoundingClientRect().height }))
            .filter((b) => b.h < 43.5),
        );
        expect(small, `${url} at ${width}`).toEqual([]);
      }
    });
  }
});

test.describe("accessibility", () => {
  const pages = [...new Set([...INDEXES, ...ONE_EACH, ...ARTICLES])];
  for (const [label, width, height] of [
    ["1440", 1440, 900],
    ["390", 390, 844],
  ] as const) {
    for (const url of pages) {
      test(`no serious axe violations on ${url} at ${label}, with plates at their end state`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await open(page, url);
        await readThrough(page);
        for (const p of await page.locator("[data-plate]").all()) await expect(p).toHaveAttribute("data-phase", "b", { timeout: 5000 });
        await page.waitForTimeout(900);
        expect(await axe(page)).toEqual([]);
      });
    }
  }
});

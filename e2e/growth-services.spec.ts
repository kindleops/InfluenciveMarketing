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

/** `instrument`: the section the page's large instrument stands in, whose words are counted apart from the page's own. */
type GrowthPage = { slug: string; film: string; account: string; tabs: [string, string, string]; tool: string; instrument?: string };
const PAGES: GrowthPage[] = [
  { slug: "paid-media", film: "Paid media demonstration", account: "Kestova Outfitters", tabs: ["Google Ads", "Ads Manager", "GA4 and Looker"], tool: "What can you pay for a click?", instrument: "#season" },
  { slug: "local-seo", film: "Local SEO demonstration", account: "Tervale Plumbing &amp; Air", tabs: ["Business Profile", "Rank grid", "Reviews and listings"], tool: "Do your listings agree?", instrument: "#local-intelligence" },
  { slug: "cro", film: "Conversion rate optimization demonstration", account: "Quenby Coffee Roasters", tabs: ["Heatmap", "Test plan", "Results"], tool: "How long does the test need?", instrument: "#tool" },
  { slug: "marketing-analytics", film: "Marketing analytics demonstration", account: "Arvenna Cycles", tabs: ["BigQuery", "Looker Studio", "Attribution"], tool: "Who gets the credit?", instrument: "#tool" },
  { slug: "email-marketing", film: "Email marketing demonstration", account: "Merrivane Tea Co.", tabs: ["Flow", "Segment", "Deliverability"], tool: "Will Gmail and Yahoo accept your mail?", instrument: "#tool" },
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
      // The film's own tabs: those of a larger instrument after it are its spec's to count.
      const upTo = p.instrument ? html.indexOf(`id="${p.instrument.slice(1)}"`) : html.length;
      expect(upTo).toBeGreaterThan(0);
      expect(html.slice(0, upTo).split('role="tab"').length - 1).toBe(3);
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

    if (p.slug === "paid-media")
      test("a pause in the middle of a count holds the figure, and play finishes it", async ({ page }) => {
        await open(page, url);
        const f = film(page, p);
        const total = f.locator("[data-total] [role=cell]").nth(1);
        const before = await total.textContent();
        // Pressed from inside the page, on the count's first step: a click from out here lands after it is over.
        await f.evaluate((el) => {
          const row = el.querySelector("[data-total]")!;
          const o = new MutationObserver(() => {
            o.disconnect();
            el.querySelector<HTMLButtonElement>('button[aria-label="Pause"]')?.click();
          });
          o.observe(row, { characterData: true, childList: true, subtree: true });
        });
        await f.scrollIntoViewIfNeeded();
        await expect(f.getByRole("button", { name: "Play" })).toBeVisible({ timeout: 15_000 });
        const held = await total.textContent();
        await page.waitForTimeout(900);
        expect(await total.textContent()).toBe(held);
        await f.getByRole("button", { name: "Play" }).click();
        await expect(total).not.toHaveText(held!);
        expect(await total.textContent()).not.toBe(before);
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

/* Round-two rules for the family: the hero reads as one block above the
   fold, the onward guide sits with the other reading, no reader-facing text
   on a phone is drawn under 12px, and the email film shows Postmaster
   Tools as it is now (compliance status; the reputation dashboards are
   retired). */
test.describe("growth pages: hero, reading, phone text", () => {
  for (const p of PAGES) {
    test(`${p.slug}: a two-line headline, its lead beside it, and the whole film above the fold at 1440`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, `/services/${p.slug}`);
      const m = await page.evaluate(() => {
        const h1 = document.querySelector("h1")!;
        const lead = h1.nextElementSibling!.getBoundingClientRect();
        const r = h1.getBoundingClientRect();
        return { lines: Math.round(r.height / parseFloat(getComputedStyle(h1).lineHeight)), words: h1.innerText.trim().split(/\s+/).length, leadTop: lead.top, h1Bottom: r.bottom, film: document.querySelector("#demo")!.getBoundingClientRect().bottom };
      });
      expect(m.lines).toBe(2);
      expect(m.words).toBeLessThanOrEqual(9);
      expect(m.leadTop).toBeLessThan(m.h1Bottom);
      expect(m.film).toBeLessThanOrEqual(900);
    });

    test(`${p.slug}: how to choose a partner is under Keep reading, not left under the fit list`, async ({ page }) => {
      await open(page, `/services/${p.slug}`);
      const href = 'a[href="/guides/how-to-choose-a-marketing-agency"]';
      await expect(page.locator(`#scope ${href}`)).toHaveCount(0);
      await expect(page.locator(`#more ${href}`)).toHaveCount(1);
    });

    for (const width of [320, 390]) {
      test(`${p.slug}: every act's words are at least 12px on a ${width}px phone`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        await open(page, `/services/${p.slug}`);
        const f = film(page, p);
        await f.scrollIntoViewIfNeeded();
        for (const tab of await f.getByRole("tab").all()) {
          await tab.click();
          await page.waitForTimeout(300);
          const small = await f.getByRole("tabpanel").evaluate((panel) => {
            const out: string[] = [];
            const clip = panel.getBoundingClientRect();
            const walk = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
            for (let n = walk.nextNode(); n; n = walk.nextNode()) {
              const el = n.parentElement!;
              const cs = getComputedStyle(el);
              if (cs.visibility === "hidden" || cs.display === "none") continue;
              const range = document.createRange();
              range.selectNodeContents(n);
              const r = range.getBoundingClientRect();
              if (!n.textContent!.trim() || r.width === 0 || r.bottom <= clip.top || r.top >= clip.bottom || r.right <= clip.left || r.left >= clip.right) continue;
              // Rendered size: the computed size times any scale on the way up
              // (a drawing's viewBox, or a transform on an ancestor).
              const svg = el instanceof SVGGraphicsElement ? el.getScreenCTM() : null;
              const scale = svg ? Math.abs(svg.d) : el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1;
              const px = parseFloat(cs.fontSize) * scale;
              // A logo's letter is a mark, not words; under 11.5 allows for rounding.
              if (el.hasAttribute("data-glyph")) continue;
              if (px < 11.5) out.push(`${px.toFixed(1)}px: ${n.textContent!.trim().slice(0, 40)}`);
            }
            return out;
          });
          expect(small, small.join("\n")).toEqual([]);
        }
      });
    }
  }

  test("email: Postmaster Tools shows compliance status, not the retired reputation dashboard", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/services/email-marketing");
    const f = film(page, PAGES[4]);
    await f.getByRole("tab", { name: /Deliverability/ }).click();
    const panel = f.getByRole("tabpanel");
    await expect(panel).toContainText("Compliance status");
    await expect(panel).toContainText("meets Gmail’s sender requirements");
    // The shared FAQ copy may use the word in its general sense; the film must not.
    await expect(f).not.toContainText(/reputation/i);
  });
});

/* Round-three rules: the page stays inside its word budget whichever act
   is showing; the film's tool names fit their tabs at 320; Kestova's ads
   carry one brand system with Meta's video and carousel marks and open in
   the preview pane; the CRO film obeys the page's own calculator and its
   phone crops keep the change and the finding readable; Postmaster uses
   Google's own rows and words with its list inset from the window; the
   BigQuery act checks the model in Dataform, not in invented tabs. */
test.describe("growth pages: budget, brand, fidelity", () => {
  for (const p of PAGES) {
    test(`${p.slug}: 700 words or fewer at 1440 beside its instrument, whichever act is showing`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, `/services/${p.slug}`);
      for (const tab of await film(page, p).getByRole("tab").all()) {
        await tab.click();
        await page.waitForTimeout(300);
        // The page's own words, and its large instrument's (labels, figures, the example's data) counted apart:
        // each has its own limit, so neither can grow unnoticed.
        const { copy, instrument } = await page.evaluate((id) => {
          const count = (el: HTMLElement | null) => el?.innerText.split(/\s+/).filter(Boolean).length ?? 0;
          const inside = id ? count(document.querySelector<HTMLElement>(`main ${id}`)) : 0;
          return { copy: count(document.querySelector("main")) - inside, instrument: inside };
        }, p.instrument);
        expect(copy, await tab.innerText()).toBeLessThanOrEqual(700);
        expect(instrument, "instrument").toBeLessThanOrEqual(400);
      }
    });

    test(`${p.slug}: each tool's name fits its tab at 320`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await open(page, `/services/${p.slug}`);
      const over = await film(page, p).evaluate((el) =>
        [...el.querySelectorAll('[role="tab"]')].flatMap((t) => {
          const box = t.getBoundingClientRect();
          return [...t.querySelectorAll("span")].filter((s) => getComputedStyle(s).display !== "none" && s.getBoundingClientRect().width > 0 && s.getBoundingClientRect().right > box.right + 0.5).map((s) => s.textContent);
        }),
      );
      expect(over).toEqual([]);
    });
  }

  test("paid: every ad carries the Kestova wordmark; the video shows its length, the carousel its cards; the new ad opens in the preview pane", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/services/paid-media");
    const f = film(page, PAGES[0]);
    await f.getByRole("tab", { name: /Ads Manager/ }).click();
    const panel = f.getByRole("tabpanel");
    const cards = panel.getByRole("list", { name: "Ads, by creative" }).getByRole("listitem");
    await expect(cards).toHaveCount(5);
    for (const card of await cards.all()) await expect(card.locator("svg text", { hasText: "KESTOVA" })).toHaveCount(1);
    await expect(cards.nth(1)).toContainText("0:15");
    await expect(cards.nth(3).getByLabel("Carousel, card 1 of 4")).toBeVisible();
    const preview = panel.getByRole("region", { name: "Ad preview" });
    await expect(preview).toBeVisible();
    expect((await preview.locator("svg").boundingBox())!.width).toBeGreaterThanOrEqual(260);
    const [ring, frame] = await Promise.all([cards.nth(4).boundingBox(), panel.boundingBox()]);
    expect(ring!.x + ring!.width + 2).toBeLessThanOrEqual(frame!.x + frame!.width);
  });

  test("cro: the film plans the sample the page's calculator gives, in full weeks", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/services/cro");
    const f = film(page, PAGES[2]);
    await f.getByRole("tab", { name: /Test plan/ }).click();
    await expect(f.getByRole("tabpanel")).toContainText("26,500");
    await expect(f.getByRole("tabpanel")).toContainText("21 days");
    await f.getByRole("tab", { name: /Results/ }).click();
    await expect(f.getByRole("button", { name: "Day 21" })).toBeVisible();
    await expect(f.getByRole("tabpanel")).toContainText("Planned sample, day 21");
  });

  for (const width of [320, 390]) {
    test(`cro at ${width}: the change stays in view, and the heatmap keeps its margin, its finding and its last band`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await open(page, "/services/cro");
      const f = film(page, PAGES[2]);
      await f.scrollIntoViewIfNeeded();
      await playToEnd(page, PAGES[2]);
      await f.getByRole("tab", { name: /Clicks|Heatmap/ }).click();
      // A chosen act rests on its end state once the film has played.
      await expect(f.getByRole("button", { name: /^(Play|Replay)$/ })).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(800);
      const heat = await f.getByRole("tabpanel").evaluate((panel) => {
        const box = panel.querySelector("[data-focus]")!.parentElement!.getBoundingClientRect();
        const ship = panel.querySelector("[data-ship]")!;
        const bands = [...panel.querySelectorAll('[data-reach] b')].map((b) => b.getBoundingClientRect());
        const crumb = [...panel.querySelectorAll("p")].find((x) => x.textContent === "Huila, Colombia")!.getBoundingClientRect();
        return { margin: crumb.left - box.left, shipBg: getComputedStyle(ship).backgroundColor, last: bands[bands.length - 1], boxBottom: box.bottom };
      });
      expect(heat.margin).toBeGreaterThanOrEqual(8);
      expect(heat.shipBg).toBe("rgb(255, 255, 255)");
      expect(heat.last.bottom).toBeLessThanOrEqual(heat.boxBottom);
      await f.getByRole("tab", { name: /Test/ }).click();
      // A chosen act rests on its end state once the film has played.
      await expect(f.getByRole("button", { name: /^(Play|Replay)$/ })).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(800);
      const clip = await f.getByRole("tabpanel").evaluate((panel) => {
        const fig = [...panel.querySelectorAll("figure")].find((x) => getComputedStyle(x).display !== "none")!;
        const crop = fig.querySelector("figcaption + div")!.getBoundingClientRect();
        const ship = fig.querySelector("[data-ship]")!.getBoundingClientRect();
        return { top: ship.top - crop.top, bottom: crop.bottom - ship.bottom };
      });
      expect(clip.top).toBeGreaterThanOrEqual(0);
      expect(clip.bottom).toBeGreaterThanOrEqual(0);
    });
  }

  for (const width of [1440, 390, 320]) {
    test(`email at ${width}: Postmaster lists Google's own requirements and statuses, inset from the window`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, "/services/email-marketing");
      const f = film(page, PAGES[4]);
      await f.getByRole("tab", { name: /Deliverability|Inbox/ }).click();
      const pm = f.getByRole("region", { name: "Postmaster Tools compliance status" });
      const rows = await pm.getByRole("listitem").allInnerTexts();
      expect(rows.map((r) => r.split("\n")[0].trim())).toEqual(["SPF and DKIM authentication", "DNS records", "Message formatting", "Encryption", "User-reported spam rate", "DMARC authentication", "One-click unsubscribe", "Honor-unsubscribe"]);
      for (const r of rows) expect(["Compliant", "Needs work", "No data found"]).toContain(r.split("\n").at(-1)!.trim());
      const edges = await pm.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [...el.querySelectorAll("li")].map((li) => ({ left: li.firstElementChild!.getBoundingClientRect().left - box.left, right: box.right - li.lastElementChild!.getBoundingClientRect().right }));
      });
      for (const e of edges) {
        expect(e.left).toBeGreaterThanOrEqual(10);
        expect(e.right).toBeGreaterThanOrEqual(10);
      }
    });
  }

  test("analytics: the model is checked in Dataform, under BigQuery's own result tabs", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/services/marketing-analytics");
    const panel = film(page, PAGES[3]).getByRole("tabpanel");
    await expect(panel.getByRole("region", { name: "Dataform workflow execution" })).toContainText("revenue_matches_shopify");
    await expect(panel).not.toContainText("Transfers");
    await expect(panel).not.toContainText("Checks");
  });
});

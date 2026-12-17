import path from "node:path";
import { test, expect, type Page, type ConsoleMessage, type Locator } from "@playwright/test";
import { industryPages } from "@/content/commercial/industries";
import { published, publishedCombos, resolveRelated } from "@/seo/registry";

/*
 * The industry hubs that follow the hospitality benchmark
 * (src/components/industry-hub, held in hospitality.spec.ts): fintech, law
 * firms, real estate, multi-location and dental and medical practices,
 * each with its own definition and its own fictional business, and the
 * industries index, set as they are, with a map whose stops are the
 * eleven industries.
 *
 * This spec holds the same contract for each: server-rendered (every
 * moment, every service linked, the FAQ and the structured data), the
 * tour that plays and pauses, reduced motion at rest, every moment ending
 * with nothing cropped, phones without overflow, the artefact under the
 * map answering the visitor, and axe at 1440 and 390 after the moments end.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const decode = (t: string) =>
  t.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

type Hub = {
  slug: string;
  title: string;
  moments: string[];
  business: RegExp;
  artefact: { name: string; group?: string; press: string };
};

const HUBS: Hub[] = [
  {
    slug: "fintech",
    title: "Trust is the conversion rate. Build every part to earn it.",
    moments: ["website", "search", "paid", "lifecycle", "agents", "automation", "analytics", "apps", "brand"],
    business: /Tolvane/,
    artefact: { name: "The approved claims library", group: "Where a claim is used", press: "Ads" },
  },
  {
    slug: "law-firms",
    title: "Clients choose in minutes. Be the firm that answers.",
    moments: ["website", "local", "paid", "agents", "automation", "lifecycle", "analytics", "apps", "brand"],
    business: /Orrindale/,
    artefact: { name: "The intake record", group: "Practice area", press: "Injury" },
  },
  {
    slug: "real-estate",
    title: "Buyers look for months. Be there at the offer.",
    moments: ["website", "search", "paid", "agents", "automation", "lifecycle", "analytics", "apps", "brand"],
    business: /Vennholt/,
    artefact: { name: "One buyer's record", group: "Month", press: "Nov" },
  },
  {
    slug: "multi-location",
    title: "One brand, sixty doors. Each wins its own street.",
    moments: ["website", "local", "paid", "agents", "automation", "lifecycle", "analytics", "apps", "brand"],
    business: /Halcyra/,
    artefact: { name: "A location's master record", press: "Close Mon, May 25 for Memorial Day" },
  },
  {
    slug: "dental-medical-practices",
    title: "Fill the chair. Then help them say yes.",
    moments: ["website", "local", "paid", "agents", "automation", "lifecycle", "analytics", "apps", "brand"],
    business: /Marenhill/,
    artefact: { name: "The week's consults", group: "Procedure", press: "Aligners" },
  },
];

const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i,
];
const BRITISH = [/enquir/i, /colour/i, /\bcentre/i, /programme/i, /optimis/i, /favourite/i, /organis/i, /\bcheque/i, /\bgrey\b/i, /licence/i];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DATED = /\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?/g;
/** The stories run in spring 2026: a date without a year is in 2026. */
const day = (m: RegExpMatchArray) => new Date(Date.UTC(Number(m[4] ?? 2026), MONTHS.indexOf(m[2]), Number(m[3])));
const wrongWeekdays = (text: string) => [...text.matchAll(DATED)].filter((m) => DAYS[day(m).getUTCDay()] !== m[1]).map((m) => m[0]);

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
  await page.addInitScript(() => {
    sessionStorage.setItem("intro-seen", "1");
    const w = window as unknown as { __shift: number };
    w.__shift = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__shift += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await expect(map(page)).toHaveAttribute("data-ready", "");
}

const shift = (page: Page) => page.evaluate(() => (window as unknown as { __shift: number }).__shift);
const map = (page: Page): Locator => page.locator("[data-map]");
const panel = (page: Page, id: string) => map(page).locator(`[data-moment="${id}"]`);
const onMoment = (page: Page) => map(page).locator("[data-moment][data-on]").getAttribute("data-moment");
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const away = (page: Page) => page.mouse.move(2, 2);
const choose = (page: Page, ids: string[], id: string) => map(page).locator("[role=tab]").nth(ids.indexOf(id)).click();

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string; failureSummary?: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 120)} ${n.failureSummary ?? ""}`).slice(0, 3).join(", ")}`);
}

/** Text in the moment on view that runs outside its frame. A moment may crop a picture, never a word. */
async function clipped(page: Page) {
  return map(page).locator("[data-moment][data-on] [data-frame]").evaluate((frame) => {
    const f = frame.getBoundingClientRect();
    const out: string[] = [];
    for (const el of frame.querySelectorAll<HTMLElement>("*")) {
      const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
      if (!own) continue;
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || el.closest("[aria-hidden='true']")) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const x = (Math.max(r.left, f.left) + Math.min(r.right, f.right)) / 2;
      const y = (Math.max(r.top, f.top) + Math.min(r.bottom, f.bottom)) / 2;
      const top = x > f.left && x < f.right && y > f.top && y < f.bottom ? document.elementFromPoint(x, y) : null;
      if (top && !el.contains(top) && !top.contains(el)) continue;
      // Text wholly hidden by a clipping box inside the frame (a carousel's off-screen slide) is not cropped by the frame.
      let hidden = false;
      for (let a = el.parentElement; a && a !== frame && !hidden; a = a.parentElement) {
        if (getComputedStyle(a).overflow === "visible") continue;
        const c = a.getBoundingClientRect();
        hidden = r.right <= c.left || r.left >= c.right || r.bottom <= c.top || r.top >= c.bottom;
      }
      if (hidden) continue;
      if (r.left < f.left - 1 || r.right > f.right + 1 || r.top < f.top - 1 || r.bottom > f.bottom + 1) out.push(`${el.textContent!.trim().slice(0, 40)} [${Math.round(r.left - f.left)}, ${Math.round(r.right - f.right)}, ${Math.round(r.bottom - f.bottom)}]`);
    }
    return out;
  });
}

/** The words of the server HTML's main, without markup. */
function words(main: string) {
  return decode(main.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
}

for (const hub of HUBS) {
  const URL = `/industries/${hub.slug}`;
  const industry = industryPages.find((p) => p.slug === hub.slug)!;
  const SERVICES = published.services.map((p) => ({
    slug: p.slug,
    href: publishedCombos.some((c) => c.service === p.slug && c.industry === hub.slug) ? `/services/${p.slug}/${hub.slug}` : `/services/${p.slug}`,
  }));

  test.describe(`${hub.slug} hub`, () => {
    test("server HTML: every moment, every service, the FAQ and the SEO furniture", async ({ request }) => {
      const res = await request.get(URL);
      expect(res.status()).toBe(200);
      const html = await res.text();
      const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
      const text = words(main);

      expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
      expect(text).toContain(hub.title);
      expect((main.match(/data-map=""/g) ?? []).length, "one service map").toBe(1);
      expect((main.match(/role="tab"/g) ?? []).length, "a tab per moment").toBe(hub.moments.length);
      for (const id of hub.moments) expect(main, id).toContain(`data-moment="${id}"`);
      expect(main.match(new RegExp(`data-moment="${hub.moments[0]}" data-on=""`)), "the first moment is on").toBeTruthy();

      // Every published service is applied in a moment and offered, linked to the page for this industry where there is one.
      for (const s of SERVICES) {
        const item = main.match(new RegExp(`<a[^>]*data-service="${s.slug}"[^>]*>`))?.[0];
        expect(item, `${s.slug} in the offer`).toContain(`href="${s.href}"`);
      }
      for (const section of ['id="connect"', 'id="offer"', 'id="questions"']) expect(main).toContain(section);

      const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      expect(ld.map((d) => d["@type"])).toEqual(["Service", "BreadcrumbList", "FAQPage"]);
      expect(ld[2].mainEntity.map((q: { name: string }) => q.name)).toEqual(industry.faqs.map((f) => f.q));
      for (const f of industry.faqs) {
        expect(main).toContain(esc(f.q));
        expect(main).toContain(esc(f.a));
      }

      expect(main.match(new RegExp(`href="/start\\?from=/industries/${hub.slug}"`, "g"))?.length, "start links").toBeGreaterThanOrEqual(2);
      for (const e of resolveRelated(industry.related, URL)) if (e.kind !== "service") expect(main, e.path).toContain(`href="${e.path}"`);
      expect(main).toContain('href="/industries"');
      // The key markets for this industry and, where the old page had it, the paid-search report stay linked.
      for (const loc of published.locations.filter((l) => l.sectors.some((x) => x.industry === hub.slug))) expect(main, loc.slug).toContain(`href="/locations/${loc.slug}"`);
      if (["law-firms", "dental-medical-practices", "real-estate"].includes(hub.slug)) expect(main).toContain('href="/research/paid-search-economics-high-ticket-services"');
      expect(html).not.toContain('aria-label="Breadcrumb"');
      expect(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).toMatch(new RegExp(`/industries/${hub.slug}$`));
      expect(html).toContain(`<title>${esc(industry.metaTitle)}`);
      expect(html.match(/<meta name="description" content="([^"]*)"/)?.[1]).toBe(esc(industry.metaDescription));

      // The business is named inside the screens, never in the line under a frame; the old template is gone.
      expect(text).toMatch(hub.business);
      const settings = [...main.matchAll(/<p class="[^"]*setting[^"]*">([^<]*)<\/p>/g)].map((m) => decode(m[1]));
      expect(settings.length, "a line under every moment").toBe(hub.moments.length);
      for (const line of settings) expect(line, line).not.toMatch(hub.business);
      expect(main).not.toContain("data-demo=");

      expect(wrongWeekdays(text), "weekdays that match their dates").toEqual([]);
      expect(text).not.toMatch(/Example data|fictional|illustrative|simulat/i);
      for (const r of BRITISH) expect(text, String(r)).not.toMatch(r);
      for (const r of BANNED) expect(text, String(r)).not.toMatch(r);
      // The FAQ may discuss testimonials as a topic; the screens and the copy around them never show one.
      const demo = words(main.slice(main.indexOf("data-map"), main.indexOf('id="questions"')));
      expect(demo).not.toMatch(/\btestimonial|\bour client|\bclients include|\baward/i);
      expect(text).not.toMatch(/\bretainer|\bminimum term|\bper month\b|\/mo\b|\bwithin \d+ (days|weeks)|\bin \d+ weeks\b|\bfixed fee/i);
      // Example addresses only.
      for (const m of text.matchAll(/\b([a-z0-9-]+\.(?:com|net|org|io|co))\b/gi)) expect(m[1], "a real-looking domain").toBe("");
    });

    test("the tour plays, pauses and keeps a chosen moment, without layout shift or console errors", async ({ page }) => {
      const problems = watchConsole(page);
      await open(page, URL);
      await away(page);
      expect(await onMoment(page)).toBe(hub.moments[0]);
      expect(await page.locator("main").evaluate((el) => (el as HTMLElement).innerText.split(/\s+/).filter(Boolean).length), "visible words").toBeLessThan(700);
      await expect.poll(() => onMoment(page), { timeout: 12_000 }).toBe(hub.moments[1]);
      await map(page).getByRole("button", { name: "Pause the tour" }).click();
      await away(page);
      await page.waitForTimeout(8000);
      expect(await onMoment(page), "paused").toBe(hub.moments[1]);
      await map(page).getByRole("button", { name: "Play the tour" }).click();
      await away(page);
      await expect.poll(() => onMoment(page), { timeout: 12_000 }).toBe(hub.moments[2]);
      const last = hub.moments[hub.moments.length - 1];
      await choose(page, hub.moments, last);
      await away(page);
      await page.waitForTimeout(8000);
      expect(await onMoment(page), "a chosen moment stays").toBe(last);
      expect(await clipped(page), `${last}: nothing cropped at its end`).toEqual([]);
      expect(await shift(page), "cumulative layout shift").toBeLessThan(0.02);
      expect(await overflow(page)).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });

    test("with reduced motion every moment is at rest, finished, with nothing cropped", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, URL);
      await expect(map(page).getByRole("button", { name: /the tour/ })).toHaveCount(0);
      for (const id of hub.moments) {
        await choose(page, hub.moments, id);
        await expect(panel(page, id)).toHaveAttribute("data-on", "");
        const running = await panel(page, id).evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
        expect(running, `${id}: animations running`).toBe(0);
        expect(await clipped(page), id).toEqual([]);
      }
    });

    test("the artefact under the map answers the visitor", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, URL);
      const art = page.getByRole("article", { name: hub.artefact.name });
      await art.scrollIntoViewIfNeeded();
      const scope = hub.artefact.group ? art.getByRole("group", { name: hub.artefact.group }) : art;
      const btn = scope.getByRole("button", { name: hub.artefact.press, exact: true });
      await expect(btn).toHaveAttribute("aria-pressed", "false");
      await btn.click();
      await expect(btn).toHaveAttribute("aria-pressed", "true");
      expect(await overflow(page)).toBeLessThanOrEqual(1);
    });

    test("on a phone: the map is in the first screen, fits, and no moment overflows", async ({ page }) => {
      for (const width of [320, 390, 430]) {
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        await open(page, URL);
        expect(await overflow(page), `${width}: page overflow`).toBeLessThanOrEqual(1);
        const frame = (await panel(page, hub.moments[0]).locator("[data-frame]").boundingBox())!;
        expect(frame.y, `${width}: the moment begins in the first screen`).toBeLessThan(844 - 200);
        expect(frame.height, `${width}: a moment fits a phone screen`).toBeLessThanOrEqual(560);
        expect(frame.x + frame.width).toBeLessThanOrEqual(width);
        if (width !== 390) continue;
        for (const id of hub.moments) {
          const t = map(page).locator("[role=tab]").nth(hub.moments.indexOf(id));
          await t.click();
          await expect(panel(page, id)).toHaveAttribute("data-on", "");
          expect((await t.boundingBox())!.height, `${id}: tab height`).toBeGreaterThanOrEqual(44);
          expect(await clipped(page), `${id}: text inside its frame`).toEqual([]);
          for (const h of await panel(page, id).getByRole("link").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(h, `${id}: link height`).toBeGreaterThanOrEqual(44);
          // Text in the frame is 12px or larger.
          const small = await panel(page, id).locator("[data-frame]").evaluate((f) =>
            [...f.querySelectorAll<HTMLElement>("*")]
              .filter((el) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim()) && el.checkVisibility({ checkVisibilityCSS: true }))
              .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 12)
              .map((el) => el.textContent!.trim().slice(0, 30)),
          );
          expect(small, `${id}: text under 12px`).toEqual([]);
        }
        expect(await overflow(page)).toBeLessThanOrEqual(1);
      }
    });

    for (const [label, viewport] of [["1440", { width: 1440, height: 900 }], ["390", { width: 390, height: 844 }]] as const) {
      test(`no axe violations at ${label} after the moments end`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await open(page, URL);
        await choose(page, hub.moments, "agents");
        await away(page);
        await page.waitForTimeout(8000);
        expect(await axe(page), "agents, finished").toEqual([]);
        await page.emulateMedia({ reducedMotion: "reduce" });
        for (const id of hub.moments) {
          await choose(page, hub.moments, id);
          await expect(panel(page, id)).toHaveAttribute("data-on", "");
          await page.waitForTimeout(300);
          expect(await axe(page), id).toEqual([]);
        }
      });
    }
  });
}

test.describe("industries index", () => {
  const URL = "/industries";
  const STOPS = published.industries.map((p) => p.slug);

  test("server HTML: one heading, a stop for every industry, every industry linked, the JSON-LD", async ({ request }) => {
    const res = await request.get(URL);
    expect(res.status()).toBe(200);
    const html = await res.text();
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    const text = words(main);
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(text).toContain("Eleven industries. Every service, built for each.");
    expect(STOPS.length).toBe(11);
    expect((main.match(/role="tab"/g) ?? []).length, "a stop per industry").toBe(STOPS.length);
    for (const slug of STOPS) {
      expect(main, slug).toContain(`data-moment="${slug}"`);
      expect(main, slug).toContain(`href="/industries/${slug}"`);
    }
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])["@type"]);
    expect(ld).toContain("BreadcrumbList");
    expect(ld).toContain("CollectionPage");
    expect(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).toMatch(/\/industries$/);
    expect(main).toContain('href="/start?from=/industries"');
    // Below the map, every industry in one line each, and the same close as the hubs.
    expect(text).toContain("Every industry, one line each.");
    expect(text).toContain("Tell us about the business.");
    expect(main).not.toMatch(/\(10\) START A PROJECT|01 \| Index/i);
    for (const r of BANNED) expect(text, String(r)).not.toMatch(r);
    for (const r of BRITISH) expect(text, String(r)).not.toMatch(r);
    expect(text).not.toMatch(/Example data|fictional|illustrative|simulat/i);
  });

  test("the map plays, every stop ends with nothing cropped, and reduced motion is still", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page, URL);
    await away(page);
    expect(await onMoment(page)).toBe(STOPS.includes("hospitality-luxury") ? "hospitality-luxury" : STOPS[0]);
    expect(await page.locator("main").evaluate((el) => (el as HTMLElement).innerText.split(/\s+/).filter(Boolean).length), "visible words").toBeLessThan(700);
    const first = await onMoment(page);
    await expect.poll(() => onMoment(page), { timeout: 12_000 }).not.toBe(first);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    await expect(map(page)).toHaveAttribute("data-ready", "");
    const ids = await map(page).locator("[data-moment]").evaluateAll((els) => els.map((e) => e.getAttribute("data-moment")!));
    for (const id of ids) {
      await choose(page, ids, id);
      await expect(panel(page, id)).toHaveAttribute("data-on", "");
      expect(await panel(page, id).evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length), id).toBe(0);
      expect(await clipped(page), id).toEqual([]);
    }
    expect(problems).toEqual([]);
  });

  test("on a phone the map is in the first screen and nothing overflows", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, URL);
    const ids = await map(page).locator("[data-moment]").evaluateAll((els) => els.map((e) => e.getAttribute("data-moment")!));
    const frame = (await panel(page, ids[0]).locator("[data-frame]").boundingBox())!;
    expect(frame.y).toBeLessThan(844 - 200);
    expect(frame.height).toBeLessThanOrEqual(560);
    for (const id of ids) {
      await choose(page, ids, id);
      expect(await clipped(page), id).toEqual([]);
    }
    expect(await overflow(page)).toBeLessThanOrEqual(1);
  });

  for (const [label, viewport] of [["1440", { width: 1440, height: 900 }], ["390", { width: 390, height: 844 }]] as const) {
    test(`no axe violations at ${label}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page, URL);
      await page.waitForTimeout(5000);
      expect(await axe(page)).toEqual([]);
    });
  }
});

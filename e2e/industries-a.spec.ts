import path from "node:path";
import { test, expect, type Page, type ConsoleMessage, type Locator } from "@playwright/test";
import { industryPages } from "@/content/commercial/industries";
import { published, publishedCombos, resolveRelated } from "@/seo/registry";

/*
 * Five industry pages on the industry hub (src/components/industry-hub), each
 * with its own static route and definition: ecommerce, B2B SaaS, healthcare,
 * professional services and home services. Each is held to the hospitality
 * hub's contract (hospitality.spec.ts): server-rendered moments, every
 * published service linked, the FAQ and its structured data unchanged, the
 * tour that plays and pauses, reduced motion at rest, phones without
 * overflow or cropped words, and axe clean at 1440 and 390.
 */

type Hub = { slug: string; moments: string[]; title: string; businesses: RegExp; connect: string; artefact: string; group: string };
const HUBS: Hub[] = [
  {
    slug: "ecommerce",
    moments: ["store", "search", "paid", "social", "brand", "agents", "automation", "lifecycle", "cro", "analytics", "apps"],
    title: "Every order, from search",
    businesses: /Hartwold|Corrowan/,
    connect: "One order, read to the dollar.",
    artefact: "One Hartwold customer's orders, read to the dollar",
    group: "Which order",
  },
  {
    slug: "b2b-saas",
    moments: ["website", "search", "paid", "content", "social", "agents", "automation", "lifecycle", "cro", "analytics", "apps"],
    title: "From the first search",
    businesses: /Trellicor|Pemberline/,
    connect: "One account, from first visit to renewal.",
    artefact: "One Pemberline Foods account, from first visit to renewal",
    group: "Moments on the account",
  },
  {
    slug: "healthcare",
    moments: ["booking", "local", "paid", "content", "social", "agents", "automation", "lifecycle", "cro", "analytics", "apps"],
    title: "Easy to find and book.",
    businesses: /Tollenby/,
    connect: "What each system is allowed to see.",
    artefact: "What each system is allowed to see",
    group: "System",
  },
  {
    slug: "professional-services",
    moments: ["website", "search", "paid", "brand", "content", "agents", "automation", "lifecycle", "cro", "analytics", "apps"],
    title: "Clients choose people.",
    businesses: /Wexcombe/,
    connect: "One engagement, one file.",
    artefact: "One engagement file, from first visit to first-year fees",
    group: "Section of the file",
  },
  {
    slug: "home-services",
    moments: ["booking", "local", "paid", "brand", "social", "agents", "automation", "lifecycle", "cro", "analytics", "apps"],
    title: "From the first call",
    businesses: /Kilnmoor/,
    connect: "The day\u2019s board, by where each job came from.",
    artefact: "One day's dispatch board, by where each job came from",
    group: "Where the job came from",
  },
];

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const decode = (t: string) =>
  t.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i,
];
const BRITISH = [/enquir/i, /colour/i, /\bcentre/i, /programme/i, /traveller/i, /optimis/i, /favourite/i, /organis/i, /\bcheque/i, /\bholiday(s)? let/i, /private hire/i, /\bgrey\b/i];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DATED = /\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?/g;
/** The stories run in 2027: a date without a year is in 2027. */
const day = (m: RegExpMatchArray) => new Date(Date.UTC(Number(m[4] ?? 2027), MONTHS.indexOf(m[2]), Number(m[3])));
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

const map = (page: Page): Locator => page.locator("[data-map]");
const panel = (page: Page, id: string) => map(page).locator(`[data-moment="${id}"]`);
const onMoment = (page: Page) => map(page).locator("[data-moment][data-on]").getAttribute("data-moment");
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const away = (page: Page) => page.mouse.move(2, 2);

async function open(page: Page, url: string) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto(url, { waitUntil: "networkidle" });
  await expect(map(page)).toHaveAttribute("data-ready", "");
}

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string; failureSummary?: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 120)} ${n.failureSummary ?? ""}`).slice(0, 3).join(", ")}`);
}

/** Text in the moment on view that runs outside its frame, read at rest. */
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
      if (r.left < f.left - 1 || r.right > f.right + 1 || r.top < f.top - 1 || r.bottom > f.bottom + 1) out.push(`${el.textContent!.trim().slice(0, 40)} [${Math.round(r.left - f.left)}, ${Math.round(r.right - f.right)}, ${Math.round(r.bottom - f.bottom)}]`);
    }
    return out;
  });
}

/** Visible text in the moment on view set smaller than 12px. */
async function tinyText(page: Page) {
  return map(page).locator("[data-moment][data-on] [data-frame]").evaluate((frame) => {
    const out: string[] = [];
    for (const el of frame.querySelectorAll<HTMLElement>("*")) {
      const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
      if (!own || el.closest("svg") || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 11.9) out.push(`${el.textContent!.trim().slice(0, 30)} (${size}px)`);
    }
    return out;
  });
}

for (const hub of HUBS) {
  const URL = `/industries/${hub.slug}`;
  const industry = industryPages.find((p) => p.slug === hub.slug)!;
  const SERVICES = published.services.map((p) => ({
    slug: p.slug,
    href: publishedCombos.some((c) => c.service === p.slug && c.industry === hub.slug) ? `/services/${p.slug}/${hub.slug}` : `/services/${p.slug}`,
  }));

  test.describe(`${hub.slug} hub · server HTML`, () => {
    test("every moment, every service, the FAQ and the SEO furniture are in the server HTML", async ({ request }) => {
      const res = await request.get(URL);
      expect(res.status()).toBe(200);
      const html = await res.text();
      const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
      const words = decode(main.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");

      expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
      expect(words).toContain(hub.title);
      expect((main.match(/data-map=""/g) ?? []).length, "one service map").toBe(1);
      expect((main.match(/role="tab"/g) ?? []).length, "a tab per moment").toBe(hub.moments.length);
      for (const id of hub.moments) expect(main, id).toContain(`data-moment="${id}"`);
      expect(main.match(new RegExp(`data-moment="${hub.moments[0]}" data-on=""`)), "the first moment is on").toBeTruthy();

      // Every published service is shown applied and linked, in the map and in the offer.
      for (const s of SERVICES) {
        const item = main.match(new RegExp(`<a[^>]*data-service="${s.slug}"[^>]*>`))?.[0];
        expect(item, `${s.slug} in the offer`).toContain(`href="${s.href}"`);
      }
      const shown = new Set([...main.matchAll(/data-moment="[^"]+"[\s\S]*?(?=data-moment="|id="connect")/g)].flatMap((m) => [...m[0].matchAll(/href="\/services\/([^"/]+)/g)].map((x) => x[1])));
      for (const s of SERVICES) expect(shown.has(s.slug), `${s.slug} applied in a moment`).toBe(true);
      for (const section of ['id="connect"', 'id="offer"', 'id="questions"']) expect(main).toContain(section);
      expect(words).toContain(hub.connect);

      // FAQ in the markup and on the page, unchanged; structured data in order.
      const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      expect(ld.map((d) => d["@type"])).toEqual(["Service", "BreadcrumbList", "FAQPage"]);
      const faq = ld.find((d) => d["@type"] === "FAQPage");
      expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(industry.faqs.map((f) => f.q));
      for (const f of industry.faqs) {
        expect(main).toContain(esc(f.q));
        expect(main).toContain(esc(f.a));
      }

      // Onward links, one close, no breadcrumb row; canonical, title, description.
      expect(main.match(new RegExp(`href="/start\\?from=/industries/${hub.slug}"`, "g"))?.length, "start links").toBeGreaterThanOrEqual(2);
      for (const e of resolveRelated(industry.related, URL)) expect(main, e.path).toContain(`href="${e.path}"`);
      expect(main).toContain('href="/industries"');
      expect(main.match(/data-page-close=""/g)?.length, "one close").toBe(1);
      expect(html).not.toContain('aria-label="Breadcrumb"');
      expect(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).toMatch(new RegExp(`/industries/${hub.slug}$`));
      expect(html).toContain(`<title>${esc(industry.metaTitle)}`);
      expect(html.match(/<meta name="description" content="([^"]*)"/)?.[1]).toBe(esc(industry.metaDescription));
      // The old template's demo shell is gone from this URL.
      expect(html).not.toContain("data-demo=");

      // The line under each frame names no business.
      const settings = [...main.matchAll(/<p class="[^"]*setting[^"]*">([^<]*)<\/p>/g)].map((m) => decode(m[1]));
      expect(settings.length, "a line under every moment").toBe(hub.moments.length);
      for (const line of settings) expect(line, line).not.toMatch(hub.businesses);

      // The offer is a set of names, under this industry's own line, not hospitality's.
      const offer = main.slice(main.indexOf('id="offer"'), main.indexOf('id="questions"'));
      const offerWords = decode(offer.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
      expect(offerWords).not.toContain("Every course is at work in the map above.");
      expect(offerWords).toMatch(/Every service here is at work in the tour above/);
      for (const a of offer.matchAll(/<a[^>]*data-service="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
        expect(decode(a[2].replace(/<[^>]+>/g, "")).trim().split(/\s+/).length, `${a[1]}: a name`).toBeLessThanOrEqual(5);
      }

      // US English, no captions, nothing claimed, no commitments, real weekdays. The FAQ answers are the
      // industry's existing copy, kept word for word for search (checked above), and some of them name
      // what is not promised ("We don't guarantee positions"), so the page's own words are read without them.
      const own = industry.faqs.reduce((w, f) => w.split(f.q).join(" ").split(f.a).join(" "), words);
      expect(own.length, "the FAQ text was found and set aside").toBeLessThan(words.length);
      expect(own).not.toMatch(/Example data|fictional|illustrative|simulat/i);
      for (const r of BRITISH) expect(own, String(r)).not.toMatch(r);
      for (const r of BANNED) expect(own, String(r)).not.toMatch(r);
      expect(own).not.toMatch(/\btestimonial|\bour client|\bclients include|\baward|\bfive-star|\b5-star/i);
      expect(own).not.toMatch(/\bretainer|\bminimum term|\bper month\b|\/mo\b|\bwithin \d+ (days|weeks)|\bin \d+ weeks\b|\bfixed fee/i);
      expect(wrongWeekdays(words), "weekdays that match their dates").toEqual([]);
    });

    test("every link on the page resolves", async ({ request }) => {
      const html = await (await request.get(URL)).text();
      const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
      const hrefs = [...new Set([...main.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))];
      for (const href of hrefs) {
        const r = await request.get(href, { maxRedirects: 0 });
        expect(r.status(), href).toBe(200);
      }
    });
  });

  test.describe(`${hub.slug} hub · the service map`, () => {
    test("the tour plays on its own and pauses, without console errors", async ({ page }) => {
      const problems = watchConsole(page);
      await open(page, URL);
      await away(page);
      expect(await onMoment(page)).toBe(hub.moments[0]);
      await expect.poll(() => onMoment(page), { timeout: 12_000 }).toBe(hub.moments[1]);
      await map(page).getByRole("button", { name: "Pause the tour" }).click();
      await away(page);
      await expect(map(page).getByRole("button", { name: "Play the tour" })).toBeVisible();
      await page.waitForTimeout(8500);
      expect(await onMoment(page), "paused").toBe(hub.moments[1]);
      await map(page).getByRole("button", { name: "Play the tour" }).click();
      await away(page);
      await expect.poll(() => onMoment(page), { timeout: 12_000 }).toBe(hub.moments[2]);
      expect(await overflow(page)).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });

    test("the connecting artefact answers its controls", async ({ page }) => {
      await open(page, URL);
      const art = page.getByRole("article", { name: hub.artefact });
      await art.scrollIntoViewIfNeeded();
      const buttons = art.getByRole("group", { name: hub.group }).getByRole("button");
      expect(await buttons.count()).toBeGreaterThanOrEqual(2);
      const before = await art.innerText();
      const target = (await buttons.nth(0).getAttribute("aria-pressed")) === "true" ? buttons.nth(1) : buttons.nth(0);
      await target.click();
      await expect(target).toHaveAttribute("aria-pressed", "true");
      await expect.poll(() => art.innerText()).not.toBe(before);
    });
  });

  test.describe(`${hub.slug} hub · reduced motion`, () => {
    test("nothing plays on its own, and every moment is finished, legible and uncropped", async ({ page }) => {
      const problems = watchConsole(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, URL);
      await expect(map(page).getByRole("button", { name: /the tour/ })).toHaveCount(0);
      await page.waitForTimeout(8000);
      expect(await onMoment(page), "no autoplay").toBe(hub.moments[0]);
      for (const [i, id] of hub.moments.entries()) {
        await map(page).locator("[role=tab]").nth(i).click();
        await expect(panel(page, id)).toHaveAttribute("data-on", "");
        expect(await panel(page, id).locator("[data-frame] > span[aria-hidden='true']").count(), `${id}: pointer`).toBe(0);
        const running = await panel(page, id).evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
        expect(running, `${id}: animations running`).toBe(0);
        expect(await clipped(page), id).toEqual([]);
        expect(await tinyText(page), `${id}: text under 12px`).toEqual([]);
      }
      expect(problems).toEqual([]);
    });
  });

  test.describe(`${hub.slug} hub · phone`, () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    for (const width of [320, 390, 430]) {
      test(`at ${width}px: the map starts in the first screen and no moment overflows`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        await open(page, URL);
        expect(await overflow(page), "no horizontal page overflow").toBeLessThanOrEqual(1);
        const frame = (await panel(page, hub.moments[0]).locator("[data-frame]").boundingBox())!;
        expect(frame.y, "the moment begins in the first screen").toBeLessThan(844 - 200);
        expect(frame.height).toBeLessThanOrEqual(560);
        expect(frame.x + frame.width).toBeLessThanOrEqual(width);
        for (const [i, id] of hub.moments.entries()) {
          const t = map(page).locator("[role=tab]").nth(i);
          await t.tap();
          await expect(panel(page, id)).toHaveAttribute("data-on", "");
          expect((await t.boundingBox())!.height, `${id}: tab height`).toBeGreaterThanOrEqual(44);
          expect(await overflow(page), `${id}: page overflow`).toBeLessThanOrEqual(1);
          expect(await clipped(page), `${id}: text inside its frame`).toEqual([]);
          expect(await tinyText(page), `${id}: text under 12px`).toEqual([]);
          for (const h of await panel(page, id).getByRole("link").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(h, `${id}: link height`).toBeGreaterThanOrEqual(44);
        }
        // The page is no longer than the hospitality benchmark's on a phone (8.78, 8.01 and 7.76 screens).
        const screens = await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
        expect(screens, "phone screens").toBeLessThanOrEqual(({ 320: 8.7, 390: 7.9, 430: 7.7 } as Record<number, number>)[width]);
      });
    }
  });

  test.describe(`${hub.slug} hub · accessibility`, () => {
    for (const [label, viewport] of [["1440", { width: 1440, height: 900 }], ["390", { width: 390, height: 844 }]] as const) {
      test(`no axe violations at ${label}: playing, and on every finished moment`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await open(page, URL);
        await page.waitForTimeout(800);
        expect(await axe(page)).toEqual([]);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.reload({ waitUntil: "networkidle" });
        await expect(map(page)).toHaveAttribute("data-ready", "");
        for (const [i, id] of hub.moments.entries()) {
          await map(page).locator("[role=tab]").nth(i).click();
          await expect(panel(page, id)).toHaveAttribute("data-on", "");
          await page.waitForTimeout(300);
          expect(await axe(page), id).toEqual([]);
        }
      });
    }
  });
}

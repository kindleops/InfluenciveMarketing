import path from "node:path";
import { test, expect, type Page, type ConsoleMessage, type Locator } from "@playwright/test";
import { industryPages } from "@/content/commercial/industries";
import { published, publishedCombos, resolveRelated } from "@/seo/registry";

/*
 * /industries/hospitality-luxury: the industry hub (src/components/industry-hub),
 * the benchmark for every industry page. The hero is a service map: a chooser
 * of every service and, beside it, that service applied to a hospitality
 * business as a moving product moment, linked on to the service. The
 * moments are set at group scale (a hotel group, a restaurant group, a club
 * network, a luxury house); the line under each says what the service does,
 * without naming a business or claiming a result. Below: one guest record
 * under every service, the whole offer (every published service, linked,
 * set as a menu card), questions, related pages and the close.
 *
 * This spec holds its contract: server-rendered (every moment, every service
 * link, the FAQ and its structured data), every service link resolving, the
 * tour that plays on its own and pauses, the chooser by pointer and keyboard,
 * reduced motion at rest, phones and tablets without overflow, layout
 * stability, axe and no console errors.
 */

const URL = "/industries/hospitality-luxury";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const industry = industryPages.find((p) => p.slug === "hospitality-luxury")!;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const decode = (t: string) =>
  t.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

/** Where each published service should link from this hub: its page for this industry where one exists, else the service page. */
const SERVICES = published.services.map((p) => ({
  slug: p.slug,
  href: publishedCombos.some((c) => c.service === p.slug && c.industry === industry.slug) ? `/services/${p.slug}/${industry.slug}` : `/services/${p.slug}`,
}));
const MOMENTS = ["website", "search", "paid", "social", "agents", "automation", "lifecycle", "cro", "analytics", "apps", "brand"];

const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i,
];
const BRITISH = [/enquir/i, /colour/i, /\bcentre/i, /programme/i, /traveller/i, /optimis/i, /favourite/i, /organis/i, /\bcheque/i, /\bholiday(s)? let/i, /private hire/i, /\bgrey\b/i];
/** The fictional businesses in the moments: named inside the screens only, never in the line under a frame. */
const BUSINESSES = /Vellamy|Wrenmoor|Sea Myrtle|Hemlock Rise|Quillon|Tessaly|Corvane|Tansy Court|Ostler/;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DATED = /\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?/g;
/** The page's story runs from spring 2027: a date without a year is in 2027. */
const day = (m: RegExpMatchArray) => new Date(Date.UTC(Number(m[4] ?? 2027), MONTHS.indexOf(m[2]), Number(m[3])));
/** Dates written with a weekday whose weekday is wrong for that date. */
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

/** Opens the page and sums layout shift from the first paint on, so the load and the tour are both measured. */
async function open(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("intro-seen", "1");
    const w = window as unknown as { __shift: number };
    w.__shift = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__shift += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(URL, { waitUntil: "networkidle" });
  // Hydrated, with the visitor's motion setting read.
  await expect(map(page)).toHaveAttribute("data-ready", "");
}

const shift = (page: Page) => page.evaluate(() => (window as unknown as { __shift: number }).__shift);
const map = (page: Page): Locator => page.locator("[data-map]");
const tab = (page: Page, name: string) => map(page).getByRole("tab", { name, exact: true });
const panel = (page: Page, id: string) => map(page).locator(`[data-moment="${id}"]`);
const onMoment = (page: Page) => map(page).locator("[data-moment][data-on]").getAttribute("data-moment");
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const away = (page: Page) => page.mouse.move(2, 2);

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string; failureSummary?: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 120)} ${n.failureSummary ?? ""}`).slice(0, 3).join(", ")}`);
}

/**
 * Text in the moment on view that runs outside its frame, read at rest. A
 * product moment may crop a photograph, never a word.
 */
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
      // Covered where it is inside the frame (under a sheet that has come over it): not on view, so not cropped.
      const x = (Math.max(r.left, f.left) + Math.min(r.right, f.right)) / 2;
      const y = (Math.max(r.top, f.top) + Math.min(r.bottom, f.bottom)) / 2;
      const top = x > f.left && x < f.right && y > f.top && y < f.bottom ? document.elementFromPoint(x, y) : null;
      if (top && !el.contains(top) && !top.contains(el)) continue;
      if (r.left < f.left - 1 || r.right > f.right + 1 || r.top < f.top - 1 || r.bottom > f.bottom + 1) out.push(`${el.textContent!.trim().slice(0, 40)} [${Math.round(r.left - f.left)}, ${Math.round(r.right - f.right)}, ${Math.round(r.bottom - f.bottom)}]`);
    }
    return out;
  });
}

test.describe("hospitality hub · server HTML", () => {
  test("every moment, every service, the FAQ and the SEO furniture are in the server HTML", async ({ request }) => {
    const res = await request.get(URL);
    expect(res.status()).toBe(200);
    const html = await res.text();
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    const words = decode(main.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");

    // The hero: one heading, the service map with every moment rendered on the server, each linked on.
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(words).toContain("Everything guests touch, built as one system.");
    expect((main.match(/data-map=""/g) ?? []).length, "one service map").toBe(1);
    expect((main.match(/role="tab"/g) ?? []).length, "a tab per moment").toBe(MOMENTS.length);
    for (const id of MOMENTS) expect(main, id).toContain(`data-moment="${id}"`);
    expect(main.match(/data-moment="website" data-on=""/), "the first moment is on").toBeTruthy();

    // The whole offer: every published service, linked to the page for this industry where there is one.
    for (const s of SERVICES) {
      expect(main, s.slug).toContain(`href="${s.href}"`);
      const item = main.match(new RegExp(`<a[^>]*data-service="${s.slug}"[^>]*>`))?.[0];
      expect(item, `${s.slug} in the offer`).toContain(`href="${s.href}"`);
    }
    for (const section of ['id="connect"', 'id="offer"', 'id="questions"']) expect(main).toContain(section);
    expect(words).toContain("One guest record under every service.");
    expect(words).toContain("The whole offer, for hospitality.");

    // FAQ: in the markup and on the page, question and answer, unchanged.
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(ld.map((d) => d["@type"])).toEqual(["Service", "BreadcrumbList", "FAQPage"]);
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(industry.faqs.map((f) => f.q));
    for (const f of industry.faqs) {
      expect(main).toContain(esc(f.q));
      expect(main).toContain(esc(f.a));
    }

    // Onward: the way in carries the page, every related page is linked, and the industries index.
    expect(main.match(/href="\/start\?from=\/industries\/hospitality-luxury"/g)?.length, "start links").toBeGreaterThanOrEqual(2);
    // A related service is linked through its page for this industry where one is published.
    for (const e of resolveRelated(industry.related, URL)) {
      const forIndustry = e.kind === "service" && publishedCombos.some((c) => c.service === e.slug && c.industry === "hospitality-luxury");
      const href = forIndustry ? `/services/${e.slug}/hospitality-luxury` : e.path;
      expect(main, href).toContain(`href="${href}"`);
    }
    expect(main).toContain('href="/industries"');
    expect(main.match(/data-page-close=""/g)?.length, "one close").toBe(1);

    // No visible breadcrumb row (the trail is in the JSON-LD), canonical, title, description.
    expect(html).not.toContain('aria-label="Breadcrumb"');
    expect(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).toMatch(/\/industries\/hospitality-luxury$/);
    expect(html).toContain(`<title>${esc(industry.metaTitle)}`);
    expect(html.match(/<meta name="description" content="([^"]*)"/)?.[1]).toBe(esc(industry.metaDescription));

    // The rejected booking-widget page is gone from this URL, and so is the single-hotel opening.
    for (const gone of ["data-demo=", "The stay begins", "Your room is reserved.", "Dear Mrs Hart", "Tell us about your property.", "You’re booked.", "$868.00"]) expect(html, gone).not.toContain(gone);

    // Group scale: the opening moment searches a portfolio, and one hotel is named in no more than three moments.
    const moment = (id: string) => {
      const at = main.indexOf(`data-moment="${id}"`);
      // A moment runs to the next one; the last runs to the end of the hero.
      const next = MOMENTS.map((m) => main.indexOf(`data-moment="${m}"`)).filter((i) => i > at).sort((a, b) => a - b)[0] ?? main.indexOf('id="connect"');
      return decode(main.slice(at, next).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
    };
    expect(moment("website")).toContain("6 hotels in Coastal South");
    expect(MOMENTS.filter((id) => moment(id).includes("Wrenmoor")).length, "moments naming Wrenmoor").toBeLessThanOrEqual(3);
    expect(moment("brand"), "a luxury-brand moment").toContain("Corvane");
    // No case-study framing: the line under each frame names no business; no claimed outcome figures anywhere.
    const settings = [...main.matchAll(/<p class="[^"]*setting[^"]*">([^<]*)<\/p>/g)].map((m) => decode(m[1]));
    expect(settings.length, "a line under every moment").toBe(MOMENTS.length);
    for (const line of settings) expect(line, line).not.toMatch(BUSINESSES);
    for (const gone of ["Larkspur", "Calloway", "Calder Club", "ROAS", "Ship variant B", "41.2", "30.7", "$1.37M", "29,260"]) expect(words, gone).not.toContain(gone);

    // One guest story: Lifecycle and the guest record agree on where she stayed in April, and every date is a real one.
    const record = decode(main.slice(main.indexOf('id="connect"'), main.indexOf('id="offer"')).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
    expect(moment("lifecycle")).toContain("Before Charleston");
    expect(moment("lifecycle")).toContain("Thank you for staying with us in Charleston");
    expect(moment("lifecycle"), "her April stay was in Charleston").not.toContain("Savannah");
    expect(record).toContain("Arrived at Wrenmoor House");
    expect(wrongWeekdays(words), "weekdays that match their dates").toEqual([]);
    const firstTouch = [...record.matchAll(DATED)][0];
    const welcome = [...moment("lifecycle").matchAll(DATED)][0];
    expect(firstTouch && welcome, "dated first touch and welcome").toBeTruthy();
    expect(day(welcome!).getTime(), "the welcome follows the first touch").toBeGreaterThanOrEqual(day(firstTouch!).getTime());

    // Each picture belongs to one business: the restaurant group never shows a hotel, and no image serves two companies.
    const pictures = (id: string) => {
      const at = main.indexOf(`data-moment="${id}"`);
      const next = MOMENTS.map((m) => main.indexOf(`data-moment="${m}"`)).filter((i) => i > at).sort((a, b) => a - b)[0] ?? main.indexOf('id="connect"');
      return new Set([...main.slice(at, next).matchAll(/(?:src|srcset)="([^"]+)"/gi)].map((m) => m[1].replace(/.*\//, "").replace(/(-(?:800|1200))?\.(jpg|avif|webp)$/, "")));
    };
    const OWNERS: Record<string, string[]> = { website: ["vellamy"], paid: ["vellamy"], social: ["quillon"], apps: ["tessaly"], brand: ["corvane"] };
    const SEEN: Record<string, string> = {};
    for (const [id, [owner]] of Object.entries(OWNERS)) {
      for (const pic of pictures(id)) {
        expect(SEEN[pic] ?? owner, `${pic} is shown for one business`).toBe(owner);
        SEEN[pic] = owner;
      }
    }
    for (const pic of pictures("social")) expect(["dish", "dining", "bar"], `${pic}: the restaurant group's own pictures`).toContain(pic);
    expect(pictures("brand")).toEqual(new Set(["bottle"]));
    expect(pictures("website")).toContain("porch");
    for (const gone of ["flatlay", "facade-land-dusk", "Ash, Nashville", "leather"]) expect(main, gone).not.toContain(gone);
    // A hotel's price for the dates does not change as the destination narrows: each is written once.
    for (const price of ["$778", "$1,224"]) expect(moment("website").split(price).length - 1, price).toBe(1);
    // The analytics totals are the same money as the bars: revenue, not room nights.
    expect(moment("analytics")).toContain("Rooms revenue");
    expect(moment("analytics")).not.toContain("Room nights");

    // The offer is a set of names, no description line per service.
    const offer = main.slice(main.indexOf('id="offer"'), main.indexOf('id="questions"'));
    for (const a of offer.matchAll(/<a[^>]*data-service="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const text = decode(a[2].replace(/<[^>]+>/g, "")).trim();
      expect(text.split(/\s+/).length, `${a[1]}: a name, not a description`).toBeLessThanOrEqual(5);
    }


    // The words: US English, no disclaimers presented as captions, nothing claimed, no banned phrasing.
    expect(words).not.toMatch(/Example data|fictional|illustrative|simulat/i);
    for (const r of BRITISH) expect(words, String(r)).not.toMatch(r);
    for (const r of BANNED) expect(words, String(r)).not.toMatch(r);
    expect(words).not.toMatch(/\btestimonial|\bour client|\bclients include|\baward|\bfive-star|\b5-star/i);
    // No commercial commitments: prices for the work, terms, retainers or timelines.
    expect(words).not.toMatch(/\bretainer|\bminimum term|\bper month\b|\/mo\b|\bwithin \d+ (days|weeks)|\bin \d+ weeks\b|\bfixed fee/i);
  });

  test("every service link on the page resolves", async ({ request }) => {
    const html = await (await request.get(URL)).text();
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    const hrefs = [...new Set([...main.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))];
    expect(hrefs.filter((h) => h.startsWith("/services/")).length).toBeGreaterThanOrEqual(SERVICES.length);
    for (const href of hrefs) {
      const r = await request.get(href, { maxRedirects: 0 });
      expect(r.status(), href).toBe(200);
    }
  });
});

test.describe("hospitality hub · the service map", () => {
  test("the tour plays on its own, without layout shift or console errors, and a chosen service stays", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    await away(page);
    const stage = (await map(page).locator("[data-moment][data-on]").boundingBox())!;
    expect(await onMoment(page)).toBe("website");
    // Under 700 words on view (the moments not on view, and closed answers, are not read).
    expect(await page.locator("main").evaluate((el) => (el as HTMLElement).innerText.split(/\s+/).filter(Boolean).length), "visible words").toBeLessThan(700);
    // The first moment hands over to the next when its time is up.
    await expect.poll(() => onMoment(page), { timeout: 12_000 }).toBe("search");
    await expect(tab(page, "Search & AI answers")).toHaveAttribute("aria-selected", "true");

    // Choosing a service shows it, links it on and stops the tour there.
    await tab(page, "Analytics").click();
    await away(page);
    await expect(panel(page, "analytics")).toHaveAttribute("data-on", "");
    await expect(tab(page, "Analytics")).toHaveAttribute("aria-selected", "true");
    await expect(panel(page, "analytics").getByRole("link", { name: /Marketing Analytics/ })).toBeVisible();
    await expect(map(page).getByRole("button", { name: "Play the tour" })).toBeVisible();
    await page.waitForTimeout(8500);
    expect(await onMoment(page), "a chosen service is not taken away").toBe("analytics");

    // Every moment comes on in turn; the stage never changes size; only the one on view is exposed.
    for (const id of MOMENTS) {
      await map(page).locator(`[role=tab]`).nth(MOMENTS.indexOf(id)).click();
      await expect(panel(page, id)).toHaveAttribute("data-on", "");
      await expect(panel(page, id)).not.toHaveAttribute("aria-hidden", "true");
      expect(await map(page).locator("[data-moment]:not([data-on])[aria-hidden='true']").count()).toBe(MOMENTS.length - 1);
      await expect(panel(page, id).getByRole("link").first()).toBeVisible();
      const box = (await panel(page, id).boundingBox())!;
      expect(Math.abs(box.height - stage.height), `${id}: stage height`).toBeLessThanOrEqual(1);
      await page.waitForTimeout(500);
    }
    expect(await shift(page), "cumulative layout shift").toBeLessThan(0.02);
    expect(await overflow(page)).toBeLessThanOrEqual(1);
    expect(problems).toEqual([]);
  });

  test("the tour can be paused and played again", async ({ page }) => {
    await open(page);
    await away(page);
    const pause = map(page).getByRole("button", { name: "Pause the tour" });
    const bar = map(page).locator("[role=tab][aria-selected=true] span[aria-hidden] > span");
    const scale = () => bar.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).d);
    await page.waitForTimeout(1500);
    await pause.click();
    await away(page);
    await expect(map(page).getByRole("button", { name: "Play the tour" })).toBeVisible();
    // Paused, the progress bar keeps how far the moment had run; it is not emptied.
    const held = await scale();
    expect(held, "progress kept on pause").toBeGreaterThan(0.05);
    await page.waitForTimeout(8500);
    expect(await onMoment(page), "paused").toBe("website");
    expect(Math.abs((await scale()) - held), "progress holds while paused").toBeLessThan(0.02);
    await map(page).getByRole("button", { name: "Play the tour" }).click();
    await away(page);
    await expect(map(page).getByRole("button", { name: "Pause the tour" })).toBeVisible();
    await expect.poll(() => onMoment(page), { timeout: 12_000 }).toBe("search");
  });

  test("the tour holds while a pointer rests on the moment", async ({ page }) => {
    await open(page);
    const frame = panel(page, "website").locator("[data-frame]");
    await frame.hover();
    await page.waitForTimeout(9000);
    expect(await onMoment(page)).toBe("website");
    await away(page);
    await expect.poll(() => onMoment(page), { timeout: 12_000 }).toBe("search");
  });

  test("from the keyboard the chooser is a tab list: arrows, Home and End", async ({ page }) => {
    await open(page);
    const first = tab(page, "Website & booking");
    await first.focus();
    await page.keyboard.press("ArrowDown");
    await expect(tab(page, "Search & AI answers")).toBeFocused();
    await expect(tab(page, "Search & AI answers")).toHaveAttribute("aria-selected", "true");
    await expect(panel(page, "search")).toHaveAttribute("data-on", "");
    await page.keyboard.press("End");
    await expect(tab(page, "Brand & content")).toBeFocused();
    await expect(panel(page, "brand")).toHaveAttribute("data-on", "");
    await page.keyboard.press("ArrowRight");
    await expect(first).toBeFocused();
    await page.keyboard.press("Home");
    await expect(first).toHaveAttribute("aria-selected", "true");
    // Only the selected tab is in the tab order; Tab moves on to the tour toggle.
    expect(await map(page).locator("[role=tab][tabindex='0']").count()).toBe(1);
    await page.keyboard.press("Tab");
    await expect(map(page).getByRole("button", { name: /the tour/ })).toBeFocused();
  });

  test("each moment ends on its finished state, with nothing cropped", async ({ page }) => {
    await open(page);
    await tab(page, "Website & booking").click();
    await away(page);
    // The portfolio search ends with one hotel's room held on the group's site.
    await expect(panel(page, "website").getByText("Wrenmoor House, Garden Room")).toBeVisible({ timeout: 10_000 });
    await expect(panel(page, "website").getByText("6 hotels in Coastal South")).toBeVisible();
    await expect.poll(() => clipped(page), { timeout: 10_000 }).toEqual([]);
  });

  test("the guest record filters by part of the guest's year", async ({ page }) => {
    await open(page);
    const record = page.getByRole("article", { name: "A guest's record across Vellamy Hotels" });
    await record.scrollIntoViewIfNeeded();
    const filters = record.getByRole("group", { name: "Part of the guest's year" });
    await expect(filters.getByRole("button", { name: "Whole year" })).toHaveAttribute("aria-pressed", "true");
    expect(await record.locator("li[data-dim]").count()).toBe(0);
    await filters.getByRole("button", { name: "Booking" }).click();
    await expect(filters.getByRole("button", { name: "Booking" })).toHaveAttribute("aria-pressed", "true");
    await expect(filters.getByRole("button", { name: "Whole year" })).toHaveAttribute("aria-pressed", "false");
    expect(await record.locator("li[data-dim]").count()).toBeGreaterThan(0);
    await expect(record.locator("li:not([data-dim])").filter({ hasText: "booked Wrenmoor House direct" })).toHaveCount(1);
    await filters.getByRole("button", { name: "Whole year" }).click();
    expect(await record.locator("li[data-dim]").count()).toBe(0);
  });
});

test.describe("hospitality hub · the offer card", () => {
  test("its courses are set down in turn as it comes into view", async ({ page }) => {
    await open(page);
    const card = page.locator("#offer [data-entry]");
    await expect(card).toHaveAttribute("data-entry", "armed");
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute("data-entry", "seen");
    const delays = await card.evaluate((el) =>
      [...el.querySelectorAll("h3")].map((h) => parseFloat(getComputedStyle(h.parentElement!).animationDelay) * 1000),
    );
    expect(delays.length).toBeGreaterThanOrEqual(4);
    for (let i = 1; i < delays.length; i++) {
      expect(delays[i] - delays[i - 1], "courses 40 to 60ms apart").toBeGreaterThanOrEqual(40);
      expect(delays[i] - delays[i - 1], "courses 40 to 60ms apart").toBeLessThanOrEqual(60);
    }
    // Everything is set down: nothing left faint.
    await expect.poll(() => card.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length), { timeout: 3000 }).toBe(0);
  });

  test("a service under the pointer names its moment in the map and takes the visitor there", async ({ page }) => {
    await open(page);
    const card = page.locator("#offer [data-entry]");
    await card.scrollIntoViewIfNeeded();
    await page.locator('#offer a[data-service="seo"]').hover();
    await expect(card).toContainText("Search & AI answers");
    // The services the same moment shows are lit with it; others are not.
    await expect(page.locator('#offer a[data-service="local-seo"]')).toHaveAttribute("data-lit", "");
    await expect(page.locator('#offer a[data-service="paid-media"]')).not.toHaveAttribute("data-lit", "");
    await card.getByRole("button", { name: "Show Search & AI answers" }).click();
    await expect.poll(() => onMoment(page)).toBe("search");
    await expect(tab(page, "Search & AI answers")).toBeFocused();
    await expect(map(page)).toBeInViewport({ ratio: 0.5 });
    // Chosen, so it stays.
    await page.waitForTimeout(7500);
    expect(await onMoment(page)).toBe("search");
  });

  test("with reduced motion the card is simply there", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    const card = page.locator("#offer [data-entry]");
    await expect(card).toHaveAttribute("data-entry", "rest");
  });
});

test.describe("hospitality hub · reduced motion", () => {
  test("nothing plays on its own, there is no pointer, and every moment is at its finished state", async ({ page }) => {
    const problems = watchConsole(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    await expect(map(page).getByRole("button", { name: /the tour/ })).toHaveCount(0);
    await page.waitForTimeout(9000);
    expect(await onMoment(page), "no autoplay").toBe("website");
    await expect(panel(page, "website").getByText("Wrenmoor House, Garden Room")).toBeVisible();
    for (const id of MOMENTS) {
      await map(page).locator("[role=tab]").nth(MOMENTS.indexOf(id)).click();
      await expect(panel(page, id)).toHaveAttribute("data-on", "");
      // No pointer, nothing running: the moment is complete as it comes on.
      expect(await panel(page, id).locator("[data-frame] > span[aria-hidden='true']").count(), `${id}: pointer`).toBe(0);
      const running = await panel(page, id).evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
      expect(running, `${id}: animations running`).toBe(0);
      expect(await clipped(page), id).toEqual([]);
    }
    // The guest record is complete without playing.
    const record = page.getByRole("article", { name: "A guest's record across Vellamy Hotels" });
    await expect(record).toHaveAttribute("data-stage", /rest|seen/);
    expect(problems).toEqual([]);
  });
});

test.describe("hospitality hub · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  for (const width of [320, 375, 390, 430]) {
    test(`at ${width}px: the map starts in the first screen, the chooser scrolls in its own row, and no moment overflows`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page);
      expect(await overflow(page), "no horizontal page overflow").toBeLessThanOrEqual(1);
      const frame = (await panel(page, "website").locator("[data-frame]").boundingBox())!;
      expect(frame.y, "the moment begins in the first screen").toBeLessThan(844 - 200);
      expect(frame.height, "a moment fits a phone screen").toBeLessThanOrEqual(560);
      expect(frame.x).toBeGreaterThanOrEqual(0);
      expect(frame.x + frame.width).toBeLessThanOrEqual(width);
      // The first screen: two hotels, each Select whole on its card, and the held room in the flow under them, clear of every Select.
      const fit = await panel(page, "website").locator("[data-frame]").evaluate((f) => {
        const frameBox = f.getBoundingClientRect();
        const tray = [...f.querySelectorAll("strong")].find((e) => e.textContent?.includes("Garden Room"))!.closest("div")!.getBoundingClientRect();
        const cards = [...f.querySelectorAll<HTMLElement>("ul[role=list] > li")].filter((li) => li.checkVisibility({ checkVisibilityCSS: true }));
        const selects = cards.map((li) => {
          const c = li.getBoundingClientRect();
          // The button is the outermost element whose words are only "Select".
          let btn = [...li.querySelectorAll<HTMLElement>("span")].find((e) => e.textContent?.trim() === "Select" && e.children.length === 0)!;
          while (btn.parentElement && btn.parentElement.textContent?.trim() === "Select") btn = btn.parentElement;
          const b = btn.getBoundingClientRect();
          return { inCard: b.left >= c.left - 0.5 && b.right <= c.right + 0.5 && b.top >= c.top - 0.5 && b.bottom <= c.bottom + 0.5, gap: tray.top - b.bottom };
        });
        const lastCard = cards.length ? cards[cards.length - 1].getBoundingClientRect().bottom : 0;
        return { cards: cards.length, selects, trayInFrame: tray.bottom <= frameBox.bottom + 0.5, belowCards: tray.top - lastCard };
      });
      expect(fit.cards, "two hotel cards on a phone, no sliver of a third").toBe(2);
      for (const sel of fit.selects) {
        expect(sel.inCard, "Select inside its card").toBe(true);
        expect(sel.gap, "the held room is clear of Select").toBeGreaterThanOrEqual(12);
      }
      expect(fit.trayInFrame, "the held room inside the frame").toBe(true);
      expect(fit.belowCards, "the held room under the cards, not over them").toBeGreaterThanOrEqual(0);
      const row = map(page).getByRole("tablist");
      expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth), "the chooser is a scrolling row").toBe(true);
      // The row fades at its edge, so it reads as running on past two services.
      expect(await row.evaluate((el) => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage), "edge fade").toContain("gradient");
      for (const id of MOMENTS) {
        const t = map(page).locator("[role=tab]").nth(MOMENTS.indexOf(id));
        await t.tap();
        await expect(panel(page, id)).toHaveAttribute("data-on", "");
        expect((await t.boundingBox())!.height, `${id}: tab height`).toBeGreaterThanOrEqual(44);
        expect(await overflow(page), `${id}: page overflow`).toBeLessThanOrEqual(1);
        expect(await clipped(page), `${id}: text inside its frame`).toEqual([]);
        // The way on to the service is on the phone too, a fingertip tall.
        await expect(panel(page, id).getByRole("link").first()).toBeVisible();
        for (const h of await panel(page, id).getByRole("link").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(h, `${id}: link height`).toBeGreaterThanOrEqual(44);
      }
      expect(await overflow(page)).toBeLessThanOrEqual(1);
    });
  }

  test("with motion, the tour plays on a phone without layout shift, and the way in is in reach", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    await expect(map(page).getByRole("button", { name: "Pause the tour" })).toBeVisible();
    await expect.poll(() => onMoment(page), { timeout: 12_000 }).toBe("search");
    expect(await overflow(page)).toBeLessThanOrEqual(1);
    await page.mouse.wheel(0, 1800);
    await page.waitForTimeout(1200);
    await page.mouse.wheel(0, 2400);
    await page.waitForTimeout(1200);
    expect(await shift(page), "cumulative layout shift").toBeLessThan(0.02);
    expect(await overflow(page)).toBeLessThanOrEqual(1);
    // The offer and the close are reachable and every target is a fingertip tall.
    const items = page.locator("#offer a[data-service]");
    expect(await items.count()).toBe(SERVICES.length);
    for (const h of await items.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(Math.round(h)).toBeGreaterThanOrEqual(44);
    await expect(page.locator("[data-page-close]").getByRole("link", { name: /Start a project/ })).toHaveCount(1);
    expect(problems).toEqual([]);
  });
});

test.describe("hospitality hub · tablet and laptop", () => {
  for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1280, height: 800 }]) {
    test(`at ${viewport.width} × ${viewport.height} the map begins in the first screen and nothing overflows`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page);
      const frame = (await panel(page, "website").locator("[data-frame]").boundingBox())!;
      expect(frame.y).toBeLessThan(viewport.height - 200);
      for (const id of MOMENTS) {
        await map(page).locator("[role=tab]").nth(MOMENTS.indexOf(id)).click();
        expect(await clipped(page), id).toEqual([]);
      }
      expect(await overflow(page)).toBeLessThanOrEqual(1);
    });
  }
});

test.describe("hospitality hub · accessibility", () => {
  for (const [label, viewport] of [["1440", { width: 1440, height: 900 }], ["390", { width: 390, height: 844 }]] as const) {
    test(`no axe violations at ${label}, with the tour playing and on a chosen service`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page);
      await page.waitForTimeout(800);
      expect(await axe(page)).toEqual([]);
      await map(page).locator("[role=tab]").nth(MOMENTS.indexOf("agents")).click();
      await page.waitForTimeout(8000);
      expect(await axe(page), "agents, finished").toEqual([]);
    });

    test(`no axe violations at ${label} with reduced motion, on every moment`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page);
      for (const id of MOMENTS) {
        await map(page).locator("[role=tab]").nth(MOMENTS.indexOf(id)).click();
        await expect(panel(page, id)).toHaveAttribute("data-on", "");
        await page.waitForTimeout(400);
        expect(await axe(page), id).toEqual([]);
      }
    });
  }
});

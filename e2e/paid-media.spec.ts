import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";
import { answersForService, publishedCombos, resolveRelated } from "@/seo/registry";

/*
 * /services/paid-media: the benchmark page and its creative review board,
 * held to the same contract as the service demonstrations in demos.spec.ts
 * (which covered this page's shell demo until the benchmark replaced it):
 * server-rendered, plays once in view without moving the page, rests on
 * the result with reduced motion, steps by pointer and keyboard, fits a
 * phone's first screen with its control and sentence, has no
 * accessibility violations and logs no errors. Plus what the page must keep
 * from the shared template: metadata, the three JSON-LD blocks, the registry
 * FAQ, the onward links, the intake link and the nested industry routes.
 * And the page's own lower half: the monthly account laid across the paper
 * section, how an engagement runs beside the story ad's cuts on the
 * lightbox, the questions with the index beside them, and the close with
 * the round's proof sheet across the width.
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

const board = (page: Page) => page.getByRole("region", { name: "Creative review for Hesper" });
const stage = (page: Page, name: string) => board(page).getByRole("group", { name: "Campaign week" }).getByRole("radio", { name });

async function axeViolations(page: Page) {
  // Contrast is judged on the resting colours, not on a frame part-way through a control's colour change.
  await page.waitForFunction(() => document.getAnimations().every((a) => !(a instanceof CSSTransition) || a.playState !== "running"));
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return axe.run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

test.describe("paid media benchmark", () => {
  test("server HTML carries the page, the board at week 1, the account, the FAQ, the structured data and the links", async ({ request }) => {
    const res = await request.get(URL);
    expect(res.status()).toBe(200);
    const html = await res.text();

    // One h1; the title, description and canonical come from the registry entry.
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(html).toContain(`<title>${service.metaTitle.replace(/&/g, "&amp;")} — `);
    expect(html).toContain(`<meta name="description" content="${service.metaDescription}"`);
    expect(new globalThis.URL(html.match(/<link rel="canonical" href="([^"]+)"/)![1]).pathname).toBe(URL);

    // The board is server-rendered at its first stage, with all three ads, and again resting on
    // week 3 for reduced motion and no scripting (the stylesheet shows one of the two).
    expect(html).toContain('aria-label="Creative review for Hesper"');
    expect(html).toContain('data-stage="launch"');
    expect(html).toContain('data-stage="learn"');
    for (const ad of ["Story", "Feed post", "Search ad"]) expect(html, ad).toContain(`role="group" aria-label="${ad}"`);
    for (const figure of ["$46.90", "$24.60", "$29.50", "$31.25"]) expect(html, figure).toContain(figure);
    expect(html).toContain("Golden hour,");
    expect(html).toContain("Hesper Sparkling Citrus | No Sugar, Real Peel");
    // The control reads as dates in a product, not as a process.
    for (const week of ["Week 1", "Week 3", "Week 6"]) expect(html, week).toContain(`<span>${week}</span>`);
    for (const word of [">Launch<", ">Learn<", ">Scale<"]) expect(html, word).not.toContain(word);
    // The lower page's artefact: the month's account, platforms' claims against the orders, and the sums agree.
    expect(html).toMatch(/Ad platforms grade <span[^>]*>their own homework.<\/span>/);
    expect(html).toContain('aria-label="Hesper, paid media account for August"');
    for (const figure of ["$55,800", "2,790", "$20.00", "2,106", "$26.50", "684 claimed purchases were counted by both platforms"]) expect(html, figure).toContain(figure);
    // How it runs: three moments beside three cuts of the story ad, the first moment chosen; plain words, not "the signal".
    expect(html).toMatch(/<section[^>]*id="how"[^>]*aria-labelledby="how-title"/);
    for (const t of ["Audit the account", "Count the right sales, then test", "Move the money"]) expect(html, t).toContain(t);
    expect(html).not.toContain("Fix the signal");
    expect(html).toContain('aria-pressed="true">Audit the account</button>');
    for (const cut of ["Cut A", "Cut B", "Cut C"]) expect(html, cut).toContain(`>${cut}</span>`);
    expect(html).toContain("$46.90 a purchase");
    // The close is the page's own, staged with the round's proof sheet, and the footer still steps aside for it.
    expect(html).toMatch(/<section[^>]*aria-labelledby="close-title"[^>]*data-page-close=""/);
    const close = html.slice(html.indexOf('aria-labelledby="close-title"'));
    expect(close).toContain("Summer launch, week 6");
    expect(close.split(">Approved<").length - 1, "one approval tab, not one per print").toBe(1);
    // No promise about what stays with whom: the creative answer says what the client gets.
    expect(html).not.toContain("learning log");
    // The hero's table: next round's proofs under the board, hidden from assistive technology.
    expect(html).toMatch(/>HESPER<\/span><span>Week 7<\/span>/);
    // The shared demo shell is gone from this page, and the example is disclosed once.
    expect(html.split('data-demo=""').length - 1).toBe(0);
    const visible = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "").replace(/<(script|style)[\s\S]*?<\/\1>/g, " ");
    expect(visible.split("Example data. Hesper is a fictional company.").length - 1).toBe(1);
    expect(visible.match(/fictional|illustrative|simulat/gi)?.length, "one disclosure, not several").toBe(1);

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

  test("the board moves once from week 1 to week 3 in view, without layout shift, and logs no errors", async ({ page }) => {
    const problems = watchConsole(page);
    await page.addInitScript(() => {
      (window as unknown as { __shift: number }).__shift = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __shift: number }).__shift += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await open(page);
    const b = board(page);
    await expect(b).toBeInViewport();
    const box1 = await b.boundingBox();
    // Seen: the weakest ad gives up budget and a new cut replaces it.
    await expect(stage(page, "Week 3")).toBeChecked({ timeout: 4000 });
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$160 a day");
    await expect(b.getByRole("group", { name: "Story" })).toContainText("Still learning");
    await expect(b.getByRole("group", { name: "Feed post" })).toContainText("$640 a day");
    await expect(b.getByRole("img", { name: /^Story ad, new cut/ })).toBeVisible();
    // It rests there: nothing loops.
    await page.waitForTimeout(2500);
    await expect(stage(page, "Week 3")).toBeChecked();
    const box2 = await b.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "board height is stable while it plays").toBeLessThan(2);
    const shift = await page.evaluate(() => (window as unknown as { __shift: number }).__shift);
    expect(shift, "layout shift from load through the sequence").toBeLessThan(0.02);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the stages step by pointer and by keyboard, and the figures settle", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const b = board(page);
    const box1 = await b.boundingBox();

    await stage(page, "Week 6").check();
    await expect(b).toHaveAttribute("data-stage", "scale");
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$520 a day");
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$26.30 per purchase");
    await expect(b.getByRole("group", { name: "Feed post" })).toContainText("$860 a day");
    await expect(b.getByRole("group", { name: "Search ad" })).toContainText("New headline");
    await expect(b.getByText("$1,800 a day")).toBeVisible();
    await expect(b.getByText("$26.50 per purchase")).toBeVisible();
    // The day's budget is one bar split three ways: the shares follow the spend and fill the bar.
    await page.waitForTimeout(700);
    const shares = await b.locator('[aria-hidden="true"] > span[data-slot]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
    const track = await b.locator('[aria-hidden="true"]:has(> span[data-slot])').evaluate((e) => e.getBoundingClientRect().width);
    expect(shares).toHaveLength(3);
    expect(Math.abs(shares.reduce((x, y) => x + y, 0) - track), "the shares fill the bar").toBeLessThanOrEqual(3);
    expect(Math.abs(shares[1] / track - 860 / 1800), "the feed post's share").toBeLessThan(0.02);

    // Arrow keys move between stages, as in any radio group.
    await stage(page, "Week 6").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(stage(page, "Week 3")).toBeChecked();
    await expect(b.getByRole("group", { name: "Story" })).toContainText("Still learning");
    await page.keyboard.press("ArrowLeft");
    await expect(stage(page, "Week 1")).toBeChecked();
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$46.90 per purchase");
    await expect(b.getByRole("img", { name: /^Story ad, first cut/ })).toBeVisible();
    await expect(b.getByText("$31.25 per purchase")).toBeVisible();

    // Chosen by the visitor, it stays chosen: the opening sequence does not take over.
    await page.waitForTimeout(1500);
    await expect(stage(page, "Week 1")).toBeChecked();
    const box2 = await b.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "board height is stable across stages").toBeLessThan(2);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("a week change never runs a figure backwards and never blanks a week label", async ({ page }) => {
    await open(page);
    await expect(stage(page, "Week 3")).toBeChecked({ timeout: 4000 });
    await page.waitForTimeout(800);
    // Record every frame of the change from week 3 to week 6: each ad's daily spend only rises.
    await page.evaluate(() => {
      const w = window as unknown as { __frames: { spends: number[]; labels: string[] }[] };
      w.__frames = [];
      const t0 = performance.now();
      const grab = () => {
        const board = document.querySelector("[data-board]")!;
        const spends = [...board.querySelectorAll('[role="group"][aria-label] p:first-child > span:last-child')].map((e) => Number(e.textContent!.replace(/[^0-9.]/g, "")));
        const labels = [...board.querySelector("fieldset")!.querySelectorAll("label > span")].map((e) => getComputedStyle(e).color);
        w.__frames.push({ spends, labels });
        if (performance.now() - t0 < 900) requestAnimationFrame(grab);
      };
      requestAnimationFrame(grab);
    });
    await stage(page, "Week 6").check();
    await page.waitForTimeout(1000);
    const frames = await page.evaluate(() => (window as unknown as { __frames: { spends: number[]; labels: string[] }[] }).__frames);
    expect(frames.length).toBeGreaterThan(10);
    for (let i = 1; i < frames.length; i++) {
      for (let k = 0; k < 3; k++) expect(frames[i].spends[k], `ad ${k}, frame ${i}`).toBeGreaterThanOrEqual(frames[i - 1].spends[k]);
      // The week labels under the sliding fill stay in the board's dark ink throughout (resting or hovered): none fades toward the ground.
      expect(frames[i].labels, `labels, frame ${i}`).toHaveLength(3);
      for (const c of frames[i].labels) {
        const [r, g, bl, alpha = 1] = c.match(/[\d.]+/g)!.map(Number);
        expect(Math.max(r, g, bl), `label ink, frame ${i}: ${c}`).toBeLessThan(60);
        expect(alpha, `label opacity, frame ${i}: ${c}`).toBeGreaterThanOrEqual(0.69);
      }
    }
    expect(frames.at(-1)!.spends).toEqual([520, 860, 420]);
  });

  test("how it runs: choosing a moment marks its cuts and turns the slip to its figures", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const how = page.locator("#how");
    await how.scrollIntoViewIfNeeded();
    const marked = how.locator("[data-cut][data-marked]");
    const slip = how.locator("dl[aria-live]");
    await expect(marked).toHaveCount(1);
    await expect(slip).toContainText("$46.90 a purchase");

    const test = how.getByRole("button", { name: "Count the right sales, then test" });
    await test.click();
    await expect(test).toHaveAttribute("aria-pressed", "true");
    await expect(how.getByRole("button", { name: "Audit the account" })).toHaveAttribute("aria-pressed", "false");
    await expect(marked).toHaveCount(2);
    await expect(slip).toContainText("$41.10 a purchase");
    await expect(slip).toContainText("$26.30 a purchase");

    // By keyboard, and the figures agree with the board: the new cut's budget from week 3 to week 6.
    await how.getByRole("button", { name: "Move the money" }).focus();
    await page.keyboard.press("Enter");
    await expect(marked).toHaveCount(1);
    await expect(how.locator('[data-cut="c"]')).toHaveAttribute("data-marked", "");
    await expect(slip).toContainText("$160 a day");
    await expect(slip).toContainText("$520 a day");
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the proofs' head under the board reads in full, and each moment in how it runs is a full-size target", async ({ page }) => {
    await open(page);
    // The board lies over the sheet's right side; the sheet's head is at its left, so no word is cut.
    const week7 = page.locator('[aria-hidden="true"] span', { hasText: /^Week 7$/ }).first();
    const covered = await week7.evaluate((e) => {
      const r = e.getBoundingClientRect();
      return [r.left + 2, r.right - 2].map((x) => {
        const top = document.elementFromPoint(x, r.top + r.height / 2);
        return !!top && top !== e && !e.contains(top) && !!top.closest("[data-board]");
      });
    });
    expect(covered, "neither end of the proofs' week label is under the board").toEqual([false, false]);

    const how = page.locator("#how");
    await how.scrollIntoViewIfNeeded();
    for (const b of await how.getByRole("button").all()) expect((await b.boundingBox())!.height, await b.innerText()).toBeGreaterThanOrEqual(44);
  });

  test("the close lays the round's proofs across the width, the three approved ones ruled off under one tab", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const close = page.locator("[data-page-close]");
    await close.scrollIntoViewIfNeeded();
    await expect(close.getByRole("heading", { level: 2 })).toHaveText("Show us the account.");
    await expect(close.getByRole("link", { name: "Start a project" })).toBeVisible();
    const sheet = close.locator('[aria-hidden="true"] > div').first();
    await expect(sheet).toHaveAttribute("data-seen", "", { timeout: 3000 });
    await expect(close.locator("figure[data-approved]")).toHaveCount(3);
    await expect(close.locator("figure")).toHaveCount(5);
    // Across the width: wider than the line above it, not an object at one side.
    const w = (await sheet.boundingBox())!.width;
    expect(w, "the sheet runs the width of the column").toBeGreaterThan(1000);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the account settles when seen: the platforms' claim shrinks to the purchases found in the orders", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const found = page.locator('#account [style*="--found"]');
    const ratio = () => found.evaluate((e) => e.getBoundingClientRect().width / e.parentElement!.getBoundingClientRect().width);
    await page.locator("#account").scrollIntoViewIfNeeded();
    await page.locator('#account article[aria-label^="Hesper"]').evaluate((e) => e.scrollIntoView({ block: "center" }));
    await expect.poll(ratio, { timeout: 3000 }).toBeCloseTo(2106 / 2790, 2);
    // Pointing at the orders line quiets the claim.
    await page.locator("#account tbody").nth(1).hover();
    await expect.poll(() => page.locator("#account tbody").first().evaluate((e) => Number(getComputedStyle(e).opacity))).toBeLessThan(0.6);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("no accessibility violations in the page body, in every stage", async ({ page }) => {
    await open(page);
    await expect(stage(page, "Week 3")).toBeChecked({ timeout: 4000 });
    expect(await axeViolations(page)).toEqual([]);
    await stage(page, "Week 6").check();
    await page.waitForTimeout(700);
    expect(await axeViolations(page)).toEqual([]);
  });
});

test.describe("paid media benchmark · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("the board rests on the result at once, nothing plays, and the weeks change at once", async ({ page }) => {
    await open(page);
    const b = board(page);
    // The result, not the starting point: week 3, with the recut live and the budget moved.
    await expect(stage(page, "Week 3")).toBeChecked({ timeout: 500 });
    await expect(b.getByRole("group", { name: "Feed post" })).toContainText("$640 a day");
    await expect(b.getByRole("img", { name: /^Story ad, new cut/ })).toBeVisible();
    await page.waitForTimeout(1800);
    await expect(stage(page, "Week 3")).toBeChecked();
    expect(await axeViolations(page)).toEqual([]);
    await stage(page, "Week 1").check();
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$46.90 per purchase", { timeout: 300 });
    await stage(page, "Week 6").check();
    await expect(b.getByRole("group", { name: "Story" })).toContainText("$26.30 per purchase", { timeout: 300 });
    await expect(b.getByRole("img", { name: /^Story ad, new cut/ })).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
    // The account is already settled, before it is ever seen.
    const found = page.locator('#account [style*="--found"]');
    const ratio = await found.evaluate((e) => e.getBoundingClientRect().width / e.parentElement!.getBoundingClientRect().width);
    expect(ratio).toBeCloseTo(2106 / 2790, 2);
  });
});

// Without scripting there is no move to watch, with or without reduced motion: the first paint is the result.
for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`without scripting (${reducedMotion} motion) the board's first and only frame is week 3`, async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, reducedMotion });
    const page = await ctx.newPage();
    await page.goto(URL);
    await expect(board(page)).toHaveCount(1);
    await expect(board(page)).toHaveAttribute("data-stage", "learn");
    await expect(stage(page, "Week 3")).toBeChecked();
    await expect(board(page).getByRole("group", { name: "Feed post" })).toContainText("$640 a day");
    await ctx.close();
  });
}

test.describe("paid media benchmark · reduced motion, first frame", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("the board is never painted at week 1: the resting board is the one shown from the first frame", async ({ page }) => {
    // Every frame from the first paint: which week the visible board shows.
    await page.addInitScript(() => {
      const w = window as unknown as { __weeks: string[] };
      w.__weeks = [];
      const grab = () => {
        const shown = [...document.querySelectorAll<HTMLElement>("[data-board]")].filter((e) => e.offsetParent !== null);
        if (shown.length) w.__weeks.push(shown.map((e) => e.dataset.stage).join(","));
        if (w.__weeks.length < 200) requestAnimationFrame(grab);
      };
      requestAnimationFrame(grab);
    });
    await open(page);
    await page.waitForTimeout(600);
    const weeks = await page.evaluate(() => (window as unknown as { __weeks: string[] }).__weeks);
    expect(weeks.length).toBeGreaterThan(5);
    expect([...new Set(weeks)], "only week 3 is ever shown").toEqual(["learn"]);
  });
});

test.describe("paid media benchmark · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("fits a phone: one ad at a time, thumbnails to choose, stages within reach", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const b = board(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), "no horizontal page overflow").toBeLessThanOrEqual(1);
    const box = (await b.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(390);
    expect(box.height, "the whole board fits one screen").toBeLessThanOrEqual(560);
    expect(box.y, "the board starts in the first screen").toBeLessThan(844);

    // One ad is shown large; the other two are a tap away.
    await expect(b.getByRole("group", { name: "Story" })).toBeVisible();
    await expect(b.getByRole("group", { name: "Feed post" })).toBeHidden();
    const shown = b.getByRole("group", { name: "Ad shown" });
    await shown.getByRole("radio", { name: "Feed post" }).check();
    await expect(b.getByRole("group", { name: "Feed post" })).toBeVisible();
    await expect(b.getByRole("group", { name: "Story" })).toBeHidden();
    await shown.getByRole("radio", { name: "Search ad" }).check();
    await expect(b.getByRole("group", { name: "Search ad" })).toContainText("Sponsored");
    // The search ad keeps its query on a phone, and its thumbnail is a results card, not a lone icon.
    await expect(b.getByRole("group", { name: "Search ad" }).getByText("sparkling water no sugar")).toBeVisible();
    await expect(shown.locator('[data-slot="search"] svg rect')).not.toHaveCount(0);

    // Controls are thumb-sized and still step the board.
    for (const name of ["Week 1", "Week 3", "Week 6"]) {
      const r = (await stage(page, name).boundingBox())!;
      expect(Math.min(r.width, r.height), `${name} target`).toBeGreaterThanOrEqual(44);
    }
    for (const name of ["Story", "Feed post", "Search ad"]) {
      const r = (await shown.getByRole("radio", { name }).boundingBox())!;
      expect(Math.min(r.width, r.height), `${name} thumbnail target`).toBeGreaterThanOrEqual(44);
    }
    await stage(page, "Week 6").check();
    await expect(b.getByRole("group", { name: "Search ad" })).toContainText("$420 a day");
    expect((await b.boundingBox())!.height, "board height is stable across ads and stages").toBeLessThanOrEqual(560);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("no accessibility violations on a phone", async ({ page }) => {
    await open(page);
    await expect(stage(page, "Week 3")).toBeChecked({ timeout: 4000 });
    expect(await axeViolations(page)).toEqual([]);
  });

  // The account keeps its ledger shape on a phone: each line's head stays on one line, never a column of single words.
  for (const width of [320, 390]) {
    test(`the account's lines keep to one line each at ${width}px`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await open(page);
      const sheet = page.locator('#account article[aria-label^="Hesper"]');
      await sheet.scrollIntoViewIfNeeded();
      // The height of each head's text, padding aside, against its line height.
      const heads = await sheet.locator("tbody th").evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          return [e.textContent, e.getBoundingClientRect().height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), parseFloat(cs.lineHeight) || 20] as const;
        }),
      );
      expect(heads).toHaveLength(6);
      for (const [text, h, lh] of heads) expect(h, `${text}: one line`).toBeLessThan(lh * 1.6);
      // The two heads still read in full to assistive technology.
      await expect(sheet.getByRole("rowheader", { name: "Claimed by the platforms" })).toHaveCount(1);
      await expect(sheet.getByRole("rowheader", { name: "Found in your orders" })).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      await ctx.close();
    });
  }

  for (const width of [320, 375, 430]) {
    test(`no sideways scrolling at ${width}px`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await open(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      expect((await board(page).boundingBox())!.height).toBeLessThanOrEqual(560);
      await ctx.close();
    });
  }

  // The whole demonstration, its week control and its sentence included, is on the first screen.
  for (const width of [320, 375, 390, 430]) {
    test(`the board, its control and its sentence sit in the first screen at ${width}px`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await open(page);
      const b = board(page);
      const fits = async () => {
        const box = (await b.boundingBox())!;
        expect(box.y, "board top").toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, "board bottom inside 844px").toBeLessThanOrEqual(844);
        for (const name of ["Week 1", "Week 3", "Week 6"]) {
          const r = (await stage(page, name).boundingBox())!;
          expect(r.y + r.height, `${name} control inside the first screen`).toBeLessThanOrEqual(844);
        }
        const note = (await b.locator("p[aria-live]").boundingBox())!;
        expect(note.y + note.height, "the sentence inside the first screen").toBeLessThanOrEqual(844);
        // The way in stays in the first screen too, above the board.
        const cta = (await page.locator("main section").first().getByRole("link", { name: "Start a project" }).boundingBox())!;
        expect(cta.y + cta.height, "Start a project inside the first screen").toBeLessThanOrEqual(844);
        expect(cta.height, "Start a project target").toBeGreaterThanOrEqual(44);
        // Room is made by re-composing, not by shrinking the headline under the system's floor.
        expect(await page.locator("h1").evaluate((e) => parseFloat(getComputedStyle(e).fontSize)), "headline size").toBeGreaterThanOrEqual(40);
      };
      await expect(stage(page, "Week 3")).toBeChecked({ timeout: 4000 });
      await fits();
      // Every ad and every week keeps the same footprint.
      const shown = b.getByRole("group", { name: "Ad shown" });
      for (const ad of ["Feed post", "Search ad"]) {
        await shown.getByRole("radio", { name: ad }).check();
        for (const week of ["Week 1", "Week 6"]) {
          await stage(page, week).check();
          await fits();
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      await ctx.close();
    });
  }
});

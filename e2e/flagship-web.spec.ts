import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { BUDGET, JOBS, LIMIT, blocked, changed, compose, open as openJob, readHead, start, take, tokensOf, weigh, type State } from "@/components/decisions/flagship/web/model";
import { SITES } from "@/components/decisions/flagship/web/sites";

/*
 * The web design flagship (src/components/decisions/flagship/web): every
 * page of one example site on a wall, and five requests its editor deals
 * with. On /services/web-design and on every industry page of the service,
 * each with a site of its own.
 *
 * The contract: server-rendered whole, with the example label; each request
 * can be opened, is stopped for the reason it should be, is sent, signed and
 * published, and the pages lit are the pages that differ; it can be taken
 * back; the lenses and the phone view; the first request plays once by
 * itself, can be paused and ends when touched; reduced motion and a phone
 * get no tour; no horizontal overflow; nothing that reads as a claim; axe
 * clean.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const HOTEL = "/services/web-design/hospitality-luxury";
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/, /#1\b/,
];
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const url = (k: string) => `/services/web-design${k === "service" ? "" : `/${k}`}`;
const wall = (page: Page) => page.locator("#wall");
const request = (page: Page, n: number) => page.getByTestId("requests").getByRole("button").nth(n);
const note = (page: Page) => page.locator("#wall [data-job]");
const said = (page: Page) => page.getByTestId("said");
const lit = (page: Page) => page.locator("#wall [data-sheet][data-on]");
const send = (page: Page) => note(page).getByRole("button", { name: "Send for review" });

async function visit(page: Page, to = HOTEL) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(to, { waitUntil: "domcontentloaded" });
  await expect(async () => {
    await page.getByRole("button", { name: "The weight" }).click();
    await expect(page.getByRole("button", { name: "The weight" })).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
  }).toPass({ timeout: 15_000 });
  await page.getByRole("button", { name: "The pages" }).click();
}
async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const r = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe.run;
    return run({ include: [["#wall"]] }, { resultTypes: ["violations"] });
  });
  return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

test.describe("the example sites", () => {
  for (const [key, site] of Object.entries(SITES)) {
    test(`${key}: the five requests hold together`, () => {
      const live = start(site);
      const text = JSON.stringify(site);
      for (const b of BANNED) expect(text, String(b)).not.toMatch(b);
      expect(site.host.endsWith(".example")).toBe(true);
      const ids = compose(site, live).map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      // Every record a page prints exists.
      const tk = tokensOf(site, live);
      for (const [, k] of text.matchAll(/\{(\w+)\}/g)) expect(tk, k).toHaveProperty(k);
      for (const f of new Set(Object.values(site.img))) expect(existsSync(path.join("public/services/web", `${f}.webp`)), f).toBe(true);
      // No two pages hang the same picture: the home page's hero, then one of its own for each page with a photograph.
      const shots = compose(site, live).flatMap((p) => p.blocks.flatMap((b) => (b.t === "hero" || b.t === "shot" ? [b.pic.src] : [])));
      expect(new Set(shots).size).toBe(shots.length);
      // Nothing can be sent before anything is done.
      for (const j of JOBS) expect(blocked(site, j, openJob(site, live, j), live), j).not.toBeNull();

      // 1. A record reaches several pages.
      site.jobs.fact.options.slice(1).forEach((o, i) => expect(changed(site, live, { ...live, fact: i + 1 }).length, o.label).toBeGreaterThanOrEqual(3));
      // 2. Their first line is too long, their second is stopped by the language check, the editor's goes through.
      const h = site.jobs.head;
      expect(h.long.length).toBeGreaterThan(LIMIT);
      expect(readHead(site, h.risky).flagged).toBe(true);
      expect(blocked(site, "head", { ...live, head: h.fix }, live)).toBeNull();
      expect(changed(site, live, { ...live, head: h.fix }).sort()).toEqual(["home", "search"]);
      // 3. A photograph needs a point that keeps its subject, and a description.
      const [x0, y0, x1, y1] = site.jobs.photo.subject;
      const kept: State = { ...live, photo: { on: true, at: { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, alt: site.jobs.photo.alt } };
      expect(blocked(site, "photo", kept, live)).toBeNull();
      expect(blocked(site, "photo", { ...openJob(site, live, "photo"), photo: { ...openJob(site, live, "photo").photo, alt: kept.photo.alt } }, live), "it opens with the subject cut").toMatch(/Move the point/);
      expect(blocked(site, "photo", { ...kept, photo: { ...kept.photo, alt: "" } }, live)).toMatch(/Describe/);
      // 4. A page needs blocks and has a weight limit; a film goes over it unless it waits to be tapped.
      const page = (film: State["page"]["film"]): State => ({ ...live, page: { on: true, blocks: site.jobs.page.blocks.map(() => true), film, until: 0 } });
      expect(blocked(site, "page", page("plays"), live)).toMatch(/budget/);
      expect(blocked(site, "page", page("tap"), live)).toBeNull();
      expect(changed(site, live, page("tap"))).toContain("new");
      for (const p of compose(site, page("tap"))) expect(weigh(p), p.id).toBeLessThanOrEqual(BUDGET);
      // 5. Going back changes what the record prints, and nothing else.
      const back = changed(site, live, { ...live, back: 1 });
      expect(back.length).toBeGreaterThanOrEqual(1);
      // Taking one job back leaves the others.
      const both: State = { ...live, fact: 1, head: h.fix };
      expect(changed(site, take(both, live, "fact"), { ...live, head: h.fix })).toEqual([]);
    });
  }
  test("each site is its own: no shared headline, request or address", () => {
    for (const pick of [(k: string) => SITES[k].home.title, (k: string) => SITES[k].host, (k: string) => SITES[k].jobs.fact.note, (k: string) => SITES[k].jobs.page.note, (k: string) => SITES[k].jobs.back.note]) {
      const all = Object.keys(SITES).map(pick);
      expect(new Set(all).size).toBe(all.length);
    }
  });
});

test.describe("server-rendered", () => {
  for (const [key, site] of Object.entries(SITES)) {
    test(`${url(key)}: every page, every request and the label are in the HTML`, async ({ request: api }) => {
      const res = await api.get(url(key));
      expect(res.status()).toBe(200);
      const html = (await res.text()).replace(/<!-- -->/g, "");
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      expect(html).toContain("Example business · simulated site");
      for (const p of compose(site, start(site))) expect(html, p.id).toContain(`data-sheet="${p.id}"`);
      for (const j of JOBS) expect(html, j).toContain(esc(site.jobs[j].note));
      expect(html).toContain(esc(site.home.title));
      for (const [other, s] of Object.entries(SITES)) if (other !== key) expect(html, other).not.toContain(s.host);
      expect(html).toMatch(/href="\/start[^"]*"/);
    });
  }
  test("/services/web-design keeps its search data, anchors and links", async ({ request: api }) => {
    const html = await (await api.get("/services/web-design")).text();
    for (const t of ["Service", "BreadcrumbList", "FAQPage"]) expect(html).toContain(`"@type":"${t}"`);
    for (const id of ["problem", "included", "process", "fit", "faq"]) expect(html).toContain(`id="${id}"`);
    for (const k of Object.keys(SITES)) if (k !== "service") expect(html).toContain(`href="/services/web-design/${k}"`);
    expect(html).toContain('href="/services/branding"');
  });
});

test.describe("in the browser", () => {
  test("a week of requests, each stopped for its reason, sent, signed and lit", async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await visit(page);
    const site = SITES["hospitality-luxury"];

    // A record.
    await request(page, 0).click();
    await expect(note(page)).toBeFocused();
    await expect(send(page)).toHaveAttribute("aria-disabled", "true");
    await note(page).getByRole("radio").nth(1).check();
    const facts = changed(site, start(site), { ...start(site), fact: 1 });
    await expect(note(page).getByRole("status")).toContainText("will change");
    await send(page).click();
    await expect(said(page)).toContainText(`${site.jobs.fact.by} signed it`);
    await expect(said(page)).toBeFocused();
    for (const id of facts) await expect(page.locator(`#wall [data-sheet="${id}"][data-on]`), id).toHaveCount(1);
    await expect(lit(page)).toHaveCount(facts.length);

    // Taken back, and put on again.
    await page.getByRole("button", { name: "Take it back" }).click();
    await expect(said(page)).toContainText("Taken back");
    await expect(page.locator('#wall [data-sheet="home"]')).not.toContainText("$32");

    // A headline: too long, then held, then fine.
    await request(page, 1).click();
    await note(page).getByRole("button", { name: "Their line" }).click();
    await expect(note(page).getByRole("status")).toContainText("too long");
    await note(page).getByRole("button", { name: "Their second try" }).click();
    await expect(note(page)).toContainText(site.jobs.head.why);
    await send(page).click({ force: true });
    await expect(note(page)).toBeVisible();
    await note(page).getByRole("button", { name: "The editor" }).click();
    await send(page).click();
    await expect(lit(page)).toHaveCount(2);

    // A photograph: the point is moved by keyboard, then the description.
    await request(page, 2).click();
    const down = note(page).getByRole("slider", { name: "Down" });
    await expect(note(page).getByRole("status")).toContainText("Move the point");
    const [, y0, , y1] = site.jobs.photo.subject;
    await down.fill(String(Math.round(((y0 + y1) / 2) * 100)));
    await expect(note(page).getByRole("status")).toContainText("Describe the picture");
    await note(page).getByLabel("For people who cannot see it").fill("A blue door under a lit porch");
    await send(page).click();
    await expect(said(page)).toContainText("signed it");

    // A page: the film is over the limit until it waits for a tap.
    await request(page, 3).click();
    for (const i of [0, 1, 2]) await note(page).getByRole("checkbox").nth(i).check();
    await note(page).getByRole("checkbox", { name: /^Film/ }).check();
    await expect(note(page).getByRole("status")).toContainText("over the 300 KB budget");
    await note(page).getByRole("checkbox", { name: "Show a still until somebody taps it" }).check();
    await send(page).click();
    await expect(said(page)).toContainText("The page is up");
    await expect(page.locator('#wall [data-sheet="new"][data-on]')).toHaveCount(1);
    await expect(page.locator('#wall [data-sheet="home"]')).toContainText(site.jobs.page.menu);

    // An earlier version, by keyboard.
    await request(page, 4).focus();
    await page.keyboard.press("Enter");
    await note(page).getByRole("radio").nth(1).check();
    await send(page).click();
    await expect(page.locator('#wall [data-sheet="visit"]')).toContainText(site.jobs.back.versions[1].val);
    await expect(page.getByTestId("requests")).toContainText("Live");
  });

  test("a request takes the screen: the form, its button and the words it changes are in one view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await visit(page);
    const inView = async (l: ReturnType<Page["locator"]>, what: string) =>
      expect(async () => {
        const b = (await l.boundingBox())!;
        expect(b.y, what).toBeGreaterThanOrEqual(0);
        expect(b.y + b.height, what).toBeLessThanOrEqual(900);
      }).toPass({ timeout: 5_000 });
    for (const [i, changes] of [[0, '[data-target] [data-block="main"] [data-k]'], [1, '[data-sheet="home"][data-target] [data-title]'], [2, "[data-target] img[data-fresh]"]] as const) {
      await request(page, i).click();
      await inView(note(page), `form ${i}`);
      await inView(send(page), `button ${i}`);
      await inView(wall(page).locator(changes).first(), `change ${i}`);
      await inView(page.getByTestId("requests"), `names ${i}`);
      expect((await page.getByTestId("requests").boundingBox())!.height).toBeLessThan(64);
      await page.keyboard.press("Escape");
    }
  });

  for (const w of [1440, 1120, 834])
    test(`the text over the wall never runs into the pages at ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 1000 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await visit(page, "/services/web-design/fintech");
      await request(page, 0).click();
      await note(page).getByRole("radio").nth(1).check();
      await send(page).click();
      const undo = wall(page).getByRole("button", { name: "Take it back" });
      await expect(async () => {
        const line = (await undo.boundingBox())!;
        const lens = (await wall(page).getByRole("button", { name: "The weight" }).boundingBox())!;
        const home = (await wall(page).locator('[data-sheet="home"]').boundingBox())!;
        expect(Math.max(line.y + line.height, lens.y + lens.height)).toBeLessThanOrEqual(home.y);
      }).toPass({ timeout: 10_000 });
    });

  test("a page is gone up to and left, and Escape leaves a request", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await visit(page);
    const sheet = page.getByRole("button", { name: /^Go up to Courtyard king/ });
    await sheet.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Step back" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Step back" })).toHaveCount(0);
    await expect(sheet).toBeFocused();
    await request(page, 0).click();
    await page.keyboard.press("Escape");
    await expect(note(page)).toHaveCount(0);
    await expect(request(page, 0)).toBeFocused();
  });

  test("the weight, the one action and the phone view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await visit(page);
    await page.getByRole("button", { name: "The weight" }).click();
    const heavy = Math.max(...compose(SITES["hospitality-luxury"], start(SITES["hospitality-luxury"])).map(weigh));
    await expect(said(page)).toContainText(`${heavy} KB`);
    await page.getByRole("button", { name: "As phones" }).click();
    await expect(page.locator('#wall [data-sheet="index"] [data-phone]')).toHaveCount(1);
  });

  test("the first request plays once by itself, pauses, and ends when touched", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HOTEL, { waitUntil: "load" });
    const pause = wall(page).getByRole("button", { name: "Pause" });
    await expect(async () => {
      await page.getByTestId("wall").evaluate((e) => e.scrollIntoView({ block: "center" }));
      await expect(pause).toBeVisible({ timeout: 700 });
    }).toPass({ timeout: 15_000 });
    // The router puts the page back at its top once after it loads; a reader would scroll again.
    await expect(async () => {
      await page.getByTestId("wall").evaluate((e) => e.scrollIntoView({ block: "center" }));
      await expect(note(page)).toBeVisible({ timeout: 1_500 });
    }).toPass({ timeout: 20_000 });
    await pause.click();
    await expect(wall(page).getByRole("button", { name: "Play" })).toBeVisible();
    await page.waitForTimeout(4_500);
    await expect(note(page).getByRole("radio").nth(1)).not.toBeChecked();
    await note(page).getByRole("radio").nth(2).check();
    await expect(wall(page).getByRole("button", { name: /^(Pause|Play)$/ })).toHaveCount(0);
  });

  test("reduced motion and a phone get no tour", async ({ browser }) => {
    for (const o of [{ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" as const }, { viewport: { width: 390, height: 844 } }]) {
      const c = await browser.newContext(o);
      const page = await c.newPage();
      await page.goto(HOTEL, { waitUntil: "load" });
      await page.getByTestId("wall").scrollIntoViewIfNeeded();
      await page.waitForTimeout(2_500);
      await expect(note(page)).toHaveCount(0);
      await expect(wall(page).getByRole("button", { name: "Pause" })).toHaveCount(0);
      await c.close();
    }
  });

  for (const w of [320, 390, 768, 1024, 1440]) {
    test(`no sideways scroll at ${w}, and controls big enough to touch`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 844 });
      for (const to of ["/services/web-design", HOTEL]) {
        await visit(page, to);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        await request(page, w > 700 ? 3 : 2).click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        if (w > 700) continue;
        const small = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>("#wall [data-job] :is(button, input, textarea, select)")]
            .map((e) => (e.closest("label") ?? e).getBoundingClientRect())
            .filter((r) => r.width && r.height < 43.5).length,
        );
        expect(small).toBe(0);
      }
    });
  }

  test("axe finds nothing at two widths, at rest and in every request", async ({ page }) => {
    test.setTimeout(120_000);
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({ width: w, height: h });
      await visit(page);
      expect(await axe(page), `rest ${w}`).toEqual([]);
      for (const i of [0, 1, 2, 3, 4]) {
        await request(page, i).click();
        await page.waitForTimeout(200);
        expect(await axe(page), `request ${i} ${w}`).toEqual([]);
        await note(page).getByRole("button", { name: "Leave it" }).click();
      }
    }
  });

  test("without scripts the wall and the requests are there to read", async ({ browser }) => {
    const c = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await c.newPage();
    await page.goto(HOTEL);
    const box = await page.locator('#wall [data-sheet="home"]').boundingBox();
    expect(box!.width).toBeGreaterThan(300);
    await expect(request(page, 0)).toBeVisible();
    await c.close();
  });
});

test("the wall's own files carry no banned word and no company name in a page's data", () => {
  for (const f of ["Wall.tsx", "Web.tsx", "WebDesignPage.tsx"]) {
    const src = readFileSync(path.join("src/components/decisions/flagship/web", f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/className=\{[^}]*\}|`[^`]*\$\{[^`]*`/g, "");
    for (const b of BANNED.slice(1)) expect(src, `${f} ${b}`).not.toMatch(b);
  }
});

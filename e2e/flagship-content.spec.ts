import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { ENOUGH, MINUTES, START, finished, got, held, left, linesOf, marksOn, reads, stageOf, type State } from "@/components/decisions/flagship/content/model";
import { PIECES } from "@/components/decisions/flagship/content/pieces";

/*
 * The content marketing flagship (src/components/decisions/flagship/content):
 * one article edited in place, from a draft anyone could have written to a
 * signed piece and three things made from it. On /services/content-marketing
 * and on every industry page of the service, each with an article of its own.
 *
 * The contract: server-rendered with its label; a competitor's name shows
 * which lines are anyone's; a poor question costs the time a good one
 * needed; nothing is signed with a mark open or a wrong line left in; each
 * version is made only of the article's lines and its own two; the name
 * changes by itself once, can be paused, and never under reduced motion; no
 * horizontal overflow; nothing that reads as a claim; axe clean.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/, /#1\b/,
];
const url = (k: string) => `/services/content-marketing${k === "service" ? "" : `/${k}`}`;
const ms = (page: Page) => page.locator("#manuscript");
const button = (page: Page, name: string) => ms(page).getByRole("button", { name, exact: true });
const line = (page: Page, id: string) => page.locator(`#manuscript [data-line="${id}"]:visible`);
const hand = (page: Page) => page.getByTestId("hand");
const name = (page: Page, i: number) => ms(page).locator('input[name="byline"]').nth(i);

async function visit(page: Page, key = "service") {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url(key), { waitUntil: "domcontentloaded" });
  // The page is alive once a competitor's name brings up the strike.
  await expect(async () => {
    await name(page, 0).check({ force: true });
    await name(page, 1).check({ force: true });
    await expect(button(page, "Strike them")).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 15_000 });
}
const strike = (page: Page) => button(page, "Strike them").click();
const askWell = async (page: Page, key: string, ids: number[]) => {
  for (const i of ids) await ms(page).getByRole("button", { name: PIECES[key].gaps[i].real.q }).click();
};
async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const r = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run;
    return run({ include: [["#manuscript"]] }, { resultTypes: ["violations"] });
  });
  return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
}

test.describe("the four articles", () => {
  for (const [key, p] of Object.entries(PIECES)) {
    test(`${key}: the decisions hold together`, () => {
      const text = JSON.stringify(p);
      for (const re of BANNED) expect(text, String(re)).not.toMatch(re);
      // One line is theirs; two of the others carry whatever name is on the byline.
      expect(p.draft.filter((d) => d.own)).toHaveLength(1);
      expect(p.draft.filter((d) => d.text.includes("{us}")).length).toBeGreaterThanOrEqual(2);
      expect(p.draft.find((d) => d.own)!.text).not.toContain("{us}");
      // Everything asked well just fits; one poor question means something is lost.
      const all: State = { ...START, tried: true, struck: true, asked: p.gaps.map((g) => `${g.id}.real`) };
      expect(left(p, all)).toBe(0);
      for (const g of p.gaps) expect(left(p, { ...all, asked: [`${g.id}.easy`] })).toBeLessThan(MINUTES);
      expect(held(p, { ...START, struck: true })).toMatch(/only one line/);
      expect(held(p, { ...START, struck: true, asked: p.gaps.slice(0, ENOUGH).map((g) => `${g.id}.real`) })).toBeNull();
      expect(held(p, { ...START, struck: true, asked: p.gaps.map((g) => `${g.id}.easy`) })).not.toBeNull();
      // The marks: open holds it, refused holds it, taken lets it go.
      const wrote: State = { ...all, written: true };
      expect(marksOn(p, wrote).length).toBeGreaterThan(0);
      expect(held(p, wrote)).toMatch(/still open/);
      const no = Object.fromEntries(marksOn(p, wrote).map((g) => [g.id, false]));
      expect(held(p, { ...wrote, marks: no })).toContain(p.signer);
      const done = finished(p);
      expect(held(p, { ...done, signed: false })).toBeNull();
      expect(stageOf(done)).toBe("out");
      for (const g of p.gaps) {
        const c = g.real.check;
        if (!c) continue;
        expect(g.real.gives).toContain(c.was);
        expect(reads(g, done)).toContain(c.now);
        expect(reads(g, done)).not.toContain(c.was);
      }
      // Each version is the article's own lines, fewer of them.
      for (const c of p.cuts) {
        const lines = linesOf(p, done, c.key);
        expect(lines).toEqual(linesOf(p, done, "piece").filter((x) => c.lines.includes(x)));
        expect(lines.length).toBe(c.lines.length);
        expect(lines.length).toBeLessThan(5);
      }
      expect(got(p, done)).toHaveLength(4);
    });
  }
  test("no two articles share a sentence or a name", () => {
    const seen = new Set<string>();
    for (const p of Object.values(PIECES)) for (const t of [p.business, ...p.rivals, p.title, ...p.gaps.flatMap((g) => [g.real.q, g.real.gives]), ...p.draft.map((d) => d.text)]) {
      expect(seen.has(t), t).toBe(false);
      seen.add(t);
    }
  });
});

test.describe("before any script", () => {
  for (const key of Object.keys(PIECES))
    test(`${key} is served with its article and its label`, async ({ request }) => {
      const html = await (await request.get(url(key))).text();
      expect(html).toContain('id="manuscript"');
      expect(html).toContain("Example business and conversation");
      expect(html).toContain(PIECES[key].title);
      expect(html).toContain(PIECES[key].draft.find((d) => d.own)!.text);
      expect(html.match(/<h1/g)).toHaveLength(1);
    });
  test("the service page keeps its data, links and questions", async ({ request }) => {
    const html = await (await request.get(url("service"))).text();
    for (const t of ["Service", "BreadcrumbList", "FAQPage"]) expect(html).toContain(`"@type":"${t}"`);
    for (const id of ["problem", "included", "process", "fit", "faq", "related"]) expect(html, id).toContain(`id="${id}"`);
    for (const k of ["b2b-saas", "fintech", "healthcare"]) expect(html).toContain(`/services/content-marketing/${k}"`);
    expect(html).toContain("/start?need=");
    expect(html).toContain("How much time do you need from our experts?");
  });
});

test.describe("in the browser", () => {
  test.beforeAll(() => expect(existsSync(AXE_PATH) && readFileSync(AXE_PATH).length > 0).toBe(true));

  for (const key of Object.keys(PIECES))
    test(`${key}: from the draft to the signed piece and what is made from it`, async ({ page }) => {
      const p = PIECES[key];
      await visit(page, key);
      await expect(ms(page).locator("del:visible")).toHaveCount(6);
      await expect(hand(page)).toHaveText("Six of seven lines are still true.");
      await strike(page);
      await expect(line(page, "draft")).toHaveCount(0);
      await expect(line(page, "own")).toBeVisible();
      await askWell(page, key, [0, 1, 2, 3]);
      await expect(hand(page)).toHaveText("0 minutes left");
      await button(page, "Write it up").click();
      const send = button(page, "Send it to be signed");
      await expect(send).toHaveAttribute("aria-disabled", "true");
      const fixes = button(page, "Correct it");
      for (let i = 0; i < (await fixes.count()); i++) await fixes.nth(i).click();
      await expect(send).toHaveAttribute("aria-disabled", "false");
      await send.click();
      await expect(hand(page)).toHaveText(`Signed by the ${p.signer}.`);
      await expect(ms(page).getByRole("img")).toBeVisible();
      for (const c of p.cuts) {
        await ms(page).getByRole("radio", { name: c.name }).check({ force: true });
        await expect(ms(page).getByRole("heading", { level: 3 })).toHaveText(c.title);
        for (const id of ["own", ...p.gaps.map((g) => g.id)]) await expect(line(page, id), `${c.key} ${id}`).toHaveCount(c.lines.includes(id) ? 1 : 0);
        await expect(ms(page).getByText(c.close)).toBeVisible();
      }
    });

  test("a poor question costs the time a good one needed", async ({ page }) => {
    const p = PIECES.service;
    await visit(page);
    await strike(page);
    await ms(page).getByRole("button", { name: p.gaps[1].easy.q }).click();
    await expect(hand(page)).toHaveText("16 minutes left");
    await expect(ms(page).getByText("True of anyone. 4 minutes gone.")).toBeVisible();
    await askWell(page, "service", [1, 0, 2]);
    const last = ms(page).getByRole("button", { name: p.gaps[3].real.q });
    await expect(last).toHaveAttribute("aria-disabled", "true");
    await last.click({ force: true });
    await expect(line(page, p.gaps[3].id)).toHaveCount(0);
    await button(page, "Write it up").click();
    await expect(line(page, p.gaps[0].id)).toBeVisible();
    await button(page, "Leave it").first().click();
    await button(page, "Correct it").nth(1).click();
    await expect(ms(page).getByRole("status")).toContainText("will not sign it");
  });

  for (const [w, h] of [[1440, 900], [834, 1112], [390, 844]])
    test(`each step lands with the section's heading in view or out of it, never cut, at ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await visit(page);
      const heading = page.locator("#manuscript-title");
      const whole = async (at: string) => {
        await page.waitForTimeout(250);
        const b = (await heading.boundingBox())!;
        expect(b.y >= 0 || b.y + b.height <= 0, `${at}: ${Math.round(b.y)} to ${Math.round(b.y + b.height)}`).toBe(true);
      };
      // The reader has scrolled so far that the heading is half gone.
      await heading.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2));
      await strike(page);
      await whole("the interview");
      await askWell(page, "service", [0, 1, 2]);
      await button(page, "Write it up").click();
      await whole("the marks");
      await button(page, "Skip to the finished piece").click();
      await whole("the piece");
      if (w > 767) return;
      const title = (await ms(page).getByRole("heading", { level: 3 }).boundingBox())!;
      const figure = (await ms(page).getByRole("img").boundingBox())!;
      expect(title.y + title.height, "the title comes before the drawing").toBeLessThan(figure.y);
    });

  for (const [w, h] of [[1440, 900], [390, 844]])
    test(`with motion on, the desk stays where it landed when lines and the drawing come and go, at ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await visit(page);
      const desktop = page.getByTestId("manuscript");
      const desk = async (at: string) =>
        expect(async () => {
          const y = await desktop.evaluate((e) => e.getBoundingClientRect().top);
          expect(y, at).toBeGreaterThan(60);
          expect(y, at).toBeLessThan(100);
        }).toPass({ timeout: 5_000 });
      // Pressed in place, so that nothing but the page itself moves the page.
      const press = (n: string) => button(page, n).evaluate((e: HTMLElement) => e.click());
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.waitForLoadState("load");
      const place = () => desktop.evaluate((e) => (window.scrollBy({ top: e.getBoundingClientRect().top - 84, behavior: "instant" }), e.getBoundingClientRect().top));
      // The router puts the page back at its top once after it loads: place it until it stays.
      await expect(async () => {
        await place();
        await page.waitForTimeout(700);
        expect(Math.abs((await place()) - 84)).toBeLessThan(2);
        expect(Math.abs((await desktop.evaluate((e) => e.getBoundingClientRect().top)) - 84)).toBeLessThan(2);
      }).toPass({ timeout: 10_000 });
      await press("Strike them");
      await page.waitForTimeout(1_200);
      await desk("the interview");
      await press("Skip to the finished piece");
      await page.waitForTimeout(1_200);
      await desk("the piece");
      for (const v of ["The reply", "The newsletter", "The talk", "The article"]) {
        await ms(page).getByRole("radio", { name: v }).evaluate((e: HTMLElement) => e.click());
        await page.waitForTimeout(900);
        await desk(v);
      }
    });

  test("skipping, starting again and the keyboard", async ({ page }) => {
    await visit(page);
    await button(page, "Skip to the finished piece").focus();
    await page.keyboard.press("Enter");
    await expect(hand(page)).toContainText("Signed by");
    await expect(hand(page)).toBeFocused();
    await button(page, "Start again").click();
    await expect(hand(page)).toHaveText("Nothing here is wrong.");
    await expect(ms(page).locator("del:visible")).toHaveCount(0);
    await name(page, 0).focus();
    await page.keyboard.press("ArrowDown");
    await expect(hand(page)).toContainText("still true");
  });

  test("the name changes once by itself, and can be paused", async ({ page }) => {
    const pause = button(page, "Pause");
    // A slow machine can miss the moment there is to pause: start again with a fresh page.
    await expect(async () => {
      if (page.url() === "about:blank" || (await name(page, 1).isChecked())) await page.goto(url("service"), { waitUntil: "load" });
      await page.getByTestId("manuscript").evaluate((e) => e.scrollIntoView({ block: "center" }));
      await expect(pause).toBeVisible({ timeout: 700 });
      await pause.click({ timeout: 700 });
    }).toPass({ timeout: 25_000 });
    await page.waitForTimeout(3_500);
    await expect(name(page, 0)).toBeChecked();
    await button(page, "Play").click();
    await expect(async () => {
      await page.getByTestId("manuscript").evaluate((e) => e.scrollIntoView({ block: "center" }));
      await expect(name(page, 1)).toBeChecked({ timeout: 1_500 });
    }).toPass({ timeout: 15_000 });
    await expect(ms(page).getByRole("button", { name: /^(Pause|Play)$/ })).toHaveCount(0);
  });

  test("under reduced motion nothing changes by itself", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url("service"), { waitUntil: "load" });
    await page.getByTestId("manuscript").scrollIntoViewIfNeeded();
    await page.waitForTimeout(3_800);
    await expect(name(page, 0)).toBeChecked();
    await expect(button(page, "Pause")).toHaveCount(0);
  });

  for (const w of [320, 390, 768, 1024, 1440])
    test(`no sideways scroll at ${w}, readable text and controls big enough to touch`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 844 });
      await visit(page, "b2b-saas");
      const check = async (at: string) => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), at).toBeLessThanOrEqual(0);
        const small = await ms(page).evaluate((root) =>
          [...root.querySelectorAll<HTMLElement>("p, span, b, i, label, button, figcaption, legend")].filter((e) => e.checkVisibility() && e.textContent && parseFloat(getComputedStyle(e).fontSize) < 11).map((e) => e.textContent),
        );
        expect(small, at).toEqual([]);
        if (w > 700) return;
        const low = await ms(page).evaluate((root) =>
          [...root.querySelectorAll<HTMLElement>("button, label")].filter((e) => e.checkVisibility({ opacityProperty: true }) && !e.closest("[inert]")).map((e) => [e.textContent, e.getBoundingClientRect().height] as const).filter(([, h]) => h < 43.5),
        );
        expect(low, at).toEqual([]);
      };
      await check("the names");
      await strike(page);
      await check("the interview");
      await askWell(page, "b2b-saas", [0, 1]);
      await button(page, "Write it up").click();
      await check("the marks");
      await button(page, "Skip to the finished piece").click();
      await check("the piece");
      await ms(page).getByRole("radio", { name: "The talk" }).check({ force: true });
      await check("the talk");
    });

  for (const w of [1440, 390])
    test(`axe finds nothing at ${w}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width: w, height: 900 });
      await visit(page, "healthcare");
      expect(await axe(page), "the names").toEqual([]);
      await strike(page);
      await askWell(page, "healthcare", [0, 1]);
      expect(await axe(page), "the interview").toEqual([]);
      await button(page, "Write it up").click();
      expect(await axe(page), "the marks").toEqual([]);
      await button(page, "Skip to the finished piece").click();
      expect(await axe(page), "the piece").toEqual([]);
    });

  test("without scripts the whole draft can be read", async ({ browser }) => {
    const c = await browser.newContext({ javaScriptEnabled: false });
    const page = await c.newPage();
    await page.goto(url("fintech"));
    await expect(line(page, "own")).toBeVisible();
    await expect(line(page, "draft")).toHaveCount(6);
    await expect(ms(page).getByRole("button")).toHaveCount(0);
    await c.close();
  });
});

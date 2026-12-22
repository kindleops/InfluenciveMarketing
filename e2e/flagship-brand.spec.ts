import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { IDENTITIES } from "@/components/decisions/flagship/brand/identities";
import { SETS } from "@/components/decisions/flagship/brand/sets";
import { serviceBySlug } from "@/seo/registry";

/*
 * /services/branding and its studio table
 * (src/components/decisions/flagship/brand): three identities for three
 * invented companies, created from a sentence and put to work.
 *
 * The contract: the page keeps its FAQ words, structured data, anchors and
 * start path; the studio is server-rendered with its heading and its honest
 * label; company, position, correction, size, voice, colour pair and rule
 * work by pointer and by keyboard, and each changes what is drawn; a choice
 * made before the script arrives is kept; reduced motion arrives at once and
 * nothing runs off screen; no overflow from 320 to 1440; no serious axe
 * violations; nothing banned in the copy.
 */

const URL = "/services/branding";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/,
];
const LABEL = "These companies are invented and this is example work. None of them is a client.";
const squash = (s: string) => s.replace(/\s+/g, " ").trim();
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const board = (page: Page, name: string) => page.locator(`#demo [data-board="${name}"]`);
const company = (page: Page, id: string) => board(page, "sheets").locator(`label[data-id="${id}"]`);
/** The outlines of the mark on the drafting sheet. */
const drawn = (page: Page) => board(page, "table").locator("svg").first().evaluate((el) => [...el.querySelectorAll("g[fill] path")].map((p) => `${p.getAttribute("d")}${p.getAttribute("transform")}`).join());
const open = async (page: Page, width = 1440) => {
  await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
  await page.goto(URL, { waitUntil: "networkidle" });
  await board(page, "sheets").scrollIntoViewIfNeeded();
};

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 100)}`).slice(0, 3).join(", ")}`);
}

test("server HTML: the page's facts, and the studio complete without script", async ({ request }) => {
  const res = await request.get(URL);
  expect(res.status()).toBe(200);
  const html = await res.text();
  const entry = serviceBySlug("branding")!;
  for (const id of ["problem", "demo", "included", "process", "fit", "faq", "related"]) expect(html, id).toContain(`id="${id}"`);
  for (const t of ["Service", "BreadcrumbList", "FAQPage"]) expect(html).toContain(`"@type":"${t}"`);
  expect(html).toContain("/start?need=");
  const text = squash(decode(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ")));
  for (const f of entry.faqs) {
    expect(text).toContain(squash(f.q));
    expect(text).toContain(squash(f.a));
  }
  const studio = decode(html.slice(html.indexOf('id="demo"'), html.indexOf('id="included"')));
  expect(squash(studio.replace(/<[^>]+>/g, " "))).toContain(LABEL);
  for (const b of IDENTITIES) expect(studio).toContain(b.name);
  const first = IDENTITIES[0];
  for (const p of first.positions) expect(studio).toContain(p.line);
  for (const c of first.colors) expect(studio).toContain(c.role);
  for (const x of SETS[first.id].spread) expect(studio).toContain(x.thing.about);
});

test("three identities: each its own mark, words, colors and applications", async ({ page }) => {
  await open(page);
  const seen = new Set<string>();
  for (const b of [...IDENTITIES.slice(1), IDENTITIES[0]]) {
    await company(page, b.id).click({ position: { x: 60, y: 60 } });
    await expect(company(page, b.id).getByRole("radio")).toBeChecked();
    seen.add(await drawn(page));
    for (const p of b.positions) await expect(board(page, "table")).toContainText(p.line);
    for (const c of b.colors) await expect(board(page, "color")).toContainText(c.name);
    await expect(board(page, "spread").locator("figure")).toHaveCount(SETS[b.id].spread.length);
    for (const x of SETS[b.id].spread) await expect(board(page, "spread")).toContainText(x.thing.name);
  }
  expect(seen.size).toBe(3);
});

test("a position moves the mark, the type and the words together", async ({ page }) => {
  await open(page);
  const b = IDENTITIES[0];
  await board(page, "table").scrollIntoViewIfNeeded();
  const before = await drawn(page);
  const speech = board(page, "voice").locator("[aria-live]");
  const font = () => speech.evaluate((el) => getComputedStyle(el).fontVariationSettings + getComputedStyle(el).fontWeight + getComputedStyle(el).fontStretch + getComputedStyle(el).textTransform);
  const type = await font();
  await board(page, "table").locator("label").filter({ hasText: b.positions[1].line }).click();
  await expect.poll(() => drawn(page)).not.toBe(before);
  await expect(speech).toHaveText(b.positions[1].says.news);
  expect(await font()).not.toBe(type);
  // As measured: the corrections come off the drawing.
  await page.waitForTimeout(700);
  const corrected = await drawn(page);
  await board(page, "table").locator("label").filter({ hasText: "As measured" }).click();
  await expect.poll(() => drawn(page)).not.toBe(corrected);
  // The loupe goes to a correction, and can be carried by hand.
  const loupe = board(page, "table").locator("[class*='_loupe']").first();
  const at = await loupe.getAttribute("style");
  await board(page, "table").getByRole("button", { name: b.fixes[1].title }).click();
  await expect(loupe).not.toHaveAttribute("style", at!);
  // It glides there: measured on the way, the press would land where it used to be.
  let last = "";
  await expect
    .poll(async () => {
      const was = last;
      last = JSON.stringify(await loupe.boundingBox());
      return last === was;
    }, { intervals: [200] })
    .toBe(true);
  const r = (await loupe.boundingBox())!;
  const fixed = await loupe.getAttribute("style");
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 - 90, r.y + r.height / 2 + 60, { steps: 4 });
  await page.mouse.up();
  await expect(loupe).not.toHaveAttribute("style", fixed!);
});

test("the mark is cut again for its size, by ruler, stop and arrow key", async ({ page }) => {
  await open(page);
  const sizes = board(page, "sizes");
  await sizes.scrollIntoViewIfNeeded();
  const slider = sizes.getByRole("slider", { name: "Size of the mark" });
  await expect(sizes.locator("output")).toHaveText("100 mm");
  await sizes.getByRole("button", { name: /^Icon/ }).click();
  await expect(sizes.locator("output")).toHaveText("16 px");
  await expect(sizes).toContainText("The 16 pixel cut");
  // First step out of the smallest size once threw: the ruler starts from its end stop.
  await sizes.getByRole("button", { name: /^Card/ }).click();
  await expect(sizes).toContainText("The small print cut");
  await slider.focus();
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", "Line shed, 7.7 m");
  await expect(sizes).toContainText("The wall cut");
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuetext", "Tug No. 4, 2.6 m");
});

test("the drawing, its toggle and its notes share one view, and the loupe never rests on a dimension", async ({ page }) => {
  // Where the loupe comes to rest, without waiting for each glide.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await open(page, width);
    for (const b of IDENTITIES) {
      await company(page, b.id).click({ position: { x: 60, y: 60 } });
      const at = `${b.id} at ${width}`;
      const table = board(page, "table");
      const sheet = await table.locator("[class*='_paper']").boundingBox();
      const tray = await board(page, "docket").boundingBox();
      expect(sheet!.height + tray!.height, at).toBeLessThanOrEqual(height);
      for (const p of b.positions) {
        await table.locator("label").filter({ hasText: p.line }).click();
        for (const f of b.fixes) {
          await table.getByRole("button", { name: f.title }).click();
          const hidden = await table.evaluate((el) => {
            const l = el.querySelector("[class*='_loupe']")!.getBoundingClientRect();
            const [cx, cy, r] = [l.x + l.width / 2, l.y + l.height / 2, l.width / 2 + 8];
            return [...el.querySelectorAll("text[class*='_dim']")]
              .filter((t) => {
                const d = t.getBoundingClientRect();
                return Math.hypot(Math.max(d.left - cx, 0, cx - d.right), Math.max(d.top - cy, 0, cy - d.bottom)) < r;
              })
              .map((t) => t.textContent);
          });
          expect(hidden, `${at}, ${p.word}, ${f.title}`).toEqual([]);
        }
      }
    }
  }
});

test("the tray stands on its own ground, and only inside the studio", async ({ page }) => {
  for (const width of [1440, 390]) {
    await open(page, width);
    const tray = board(page, "docket");
    // Solid: nothing is read through it.
    const alpha = await tray.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(alpha).toMatch(/^rgb\(/);
    const seen = () => tray.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.top < innerHeight - 1 && r.bottom > 1;
    });
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(seen).toBe(false);
    await expect
      .poll(() =>
        page.locator("#included").evaluate((el) => {
          scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: "instant" });
          return Math.abs(el.getBoundingClientRect().top);
        }),
      )
      .toBeLessThan(2);
    await expect.poll(seen).toBe(false);
    // At the studio's end it lies under the last picture, not on it.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const spread = document.querySelector('#demo [data-board="spread"]')!.getBoundingClientRect();
          const t = document.querySelector('#demo [data-board="docket"]')!.getBoundingClientRect();
          return spread.bottom - t.top;
        }),
      )
      .toBeLessThanOrEqual(1);
    // A control reached by keyboard stops clear of it.
    const stop = board(page, "sizes").getByRole("button").last();
    await page.evaluate(() => scrollTo(0, 0));
    await stop.focus();
    await page.waitForTimeout(900);
    const box = (await stop.boundingBox())!;
    const top = (await tray.boundingBox())!.y;
    expect(box.y + box.height, `at ${width}`).toBeLessThanOrEqual(top + 1);
  }
});

test("voice, color pairs and broken rules answer the visitor", async ({ page }) => {
  await open(page);
  const b = IDENTITIES[0];
  const voice = board(page, "voice");
  await voice.locator("label").filter({ hasText: "Bad news" }).click();
  await expect(voice.locator("[aria-live]")).toHaveText(b.positions[0].says.delay);
  const status = board(page, "color").getByRole("status");
  await expect(status).toContainText("10.1 to 1");
  await board(page, "color").getByRole("radiogroup", { name: "Ink" }).locator("label").nth(2).click();
  await expect(status).toContainText("1.6 to 1");
  await expect(status).toContainText("Reading text: fails");
  const work = board(page, "work");
  const art = () => board(page, "spread").innerHTML();
  let last = await art();
  for (const rule of ["Stretch it", "Crowd it", "Wrong pair", "Wrong cut", "As drawn"]) {
    const said = await work.getByRole("status").textContent();
    await work.locator("label").filter({ hasText: rule }).click();
    await expect(work.getByRole("status")).not.toHaveText(said!);
    const now = await art();
    expect(now, rule).not.toBe(last);
    last = now;
  }
});

test("works by keyboard alone, and the docket follows", async ({ page }) => {
  await open(page);
  await company(page, "harbeck").getByRole("radio").focus();
  await page.keyboard.press("ArrowRight");
  await expect(company(page, "saggar").getByRole("radio")).toBeChecked();
  const docket = page.getByRole("radiogroup", { name: "Company on the table" });
  await expect(docket.getByRole("radio").nth(1)).toBeChecked();
  await docket.getByRole("radio").nth(1).focus();
  await page.keyboard.press("ArrowRight");
  await expect(company(page, "sordino").getByRole("radio")).toBeChecked();
  await page.getByRole("radiogroup", { name: "Position", exact: true }).getByRole("radio").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(board(page, "voice").locator("[aria-live]")).toHaveText(IDENTITIES[2].positions[1].says.news);
});

test("a company picked before the script arrives is kept", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  let go = () => {};
  const held = new Promise<void>((r) => (go = r));
  await page.route(/\.js(\?|$)/, async (r) => {
    await held;
    await r.continue();
  });
  await page.goto(URL, { waitUntil: "commit" });
  await company(page, "sordino").getByRole("radio").check({ force: true });
  go();
  await expect(company(page, "sordino")).toHaveAttribute("data-on", "");
  await expect(board(page, "table")).toContainText(IDENTITIES[2].positions[0].line);
});

test("reduced motion arrives at once, and nothing runs when still or off screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(page.locator("#demo [data-motion]")).toBeHidden();
  const sizes = board(page, "sizes");
  await sizes.getByRole("button", { name: /^Shed/ }).click();
  expect(await sizes.locator("output").textContent()).toBe("7.7 m");
  const running = () => page.locator("#demo").evaluate((el) => el.getAnimations({ subtree: true }).filter((x) => x.playState === "running").length);
  expect(await running()).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload({ waitUntil: "networkidle" });
  await page.evaluate(() => scrollTo(0, 0));
  // One-shot fades may finish, however slow the frames; anything endless never reaches zero.
  await expect.poll(running, { timeout: 15_000, intervals: [500] }).toBe(0);
  await page.waitForTimeout(1200);
  expect(await running()).toBe(0);
});

test("labelled as an example, and nothing banned in the copy", async ({ page }) => {
  await open(page);
  await expect(page.getByText(LABEL)).toBeVisible();
  await expect(page.getByText("Invented companies, example work")).toBeVisible();
  for (const b of IDENTITIES) {
    await company(page, b.id).click({ position: { x: 60, y: 60 } });
    const text = await page.locator("#demo").evaluate((m) => {
      const c = m.cloneNode(true) as HTMLElement;
      c.querySelectorAll("style, noscript").forEach((x) => x.remove());
      return c.textContent ?? "";
    });
    for (const r of BANNED) expect(text, b.id).not.toMatch(r);
  }
});

test("no overflow from 320 to 1440; phone targets are tall enough; axe clean", async ({ page }) => {
  // Five widths, then axe over three companies at two of them.
  test.setTimeout(240_000);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await open(page, width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `at ${width}`).toBeLessThanOrEqual(0);
    if (width < 700) {
      const small = await page.locator("#demo").evaluate((el) =>
        [...el.querySelectorAll<HTMLElement>("button, label, input[type=range]")].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => `${x.textContent?.slice(0, 30)} ${x.getBoundingClientRect().height}`),
      );
      expect(small, `at ${width}`).toEqual([]);
    }
  }
  for (const width of [1440, 390]) {
    await open(page, width);
    for (const b of IDENTITIES) {
      await company(page, b.id).click({ position: { x: 60, y: 60 } });
      await page.waitForTimeout(900);
      expect(await axe(page), `${b.id} at ${width}`).toEqual([]);
    }
  }
});

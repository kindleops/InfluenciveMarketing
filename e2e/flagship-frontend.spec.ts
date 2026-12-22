import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { ACCENTS, CABINS, SHEETS, WORDS, inks, ratio, type Accent } from "@/components/decisions/flagship/frontend/model";

/*
 * Front-end development's flagship (src/components/decisions/flagship/frontend):
 * one screen of an example booking product, live, that comes apart into the
 * sheets it is made of and is used under conditions the visitor sets.
 *
 * The contract: the screen arrives in the HTML, whole; it works, by pointer
 * and by keyboard; in every width, language, text size and state it keeps
 * its own rules (nothing scrolls sideways, nothing is cut off, targets hold,
 * text can be read, every stop has a name); its tour stops for good on the
 * first touch; reduced motion stays whole until asked; no horizontal
 * overflow from 320 to 1440; no serious or critical axe violations; nothing
 * banned in its copy.
 */

const ID = "#viewport";
const PAGE = "/services/frontend-development";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/,
];
const squash = (s: string) => s.replace(/\s+/g, " ").trim();
const decode = (s: string) => s.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const errors = (page: Page) => {
  const list: string[] = [];
  page.on("pageerror", (e) => list.push(e.message));
  return list;
};

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async (id) => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string }[] }[] }> } }).axe.run;
    return run({ include: [[id]] }, { resultTypes: ["violations"] });
  }, ID);
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 100)}`).slice(0, 3).join(", ")}`);
}
/** Touch targets under 44px, by the label that carries a native control. */
const small = (page: Page) =>
  page.locator(ID).evaluate((root) =>
    [...root.querySelectorAll<HTMLElement>("button, select, input")]
      .filter((e) => !e.closest("[inert], [data-testid=viewport-page]") && e.getClientRects().length)
      .map((e) => {
        const r = (e.closest("label") ?? e).getBoundingClientRect();
        return { name: e.getAttribute("aria-label") ?? e.textContent ?? "", w: r.width, h: r.height };
      })
      .filter((r) => r.h < 43.5 || r.w < 43.5)
      .map((r) => `${r.name} ${Math.round(r.w)}x${Math.round(r.h)}`),
  );
const live = (page: Page) => page.getByTestId("viewport-page");
const button = (page: Page, name: string | RegExp) => page.locator(ID).getByRole("button", { name, exact: true });
const slot = (page: Page, label: string) => page.locator(ID).getByLabel(label, { exact: true });
const plates = (page: Page) => page.locator(`${ID} [data-plate]`);
/** The checks the page reports, as it reports them: true where the rule holds. */
const checks = (page: Page) => page.getByTestId("checks").locator("> div").evaluateAll((all) => all.map((d) => `${d.querySelector("dt")?.textContent}: ${d.hasAttribute("data-ok") ? "ok" : d.querySelector("dd")?.textContent}`));
async function open(page: Page, width = 1440, height = 1000, quiet = true) {
  if (quiet) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width, height });
  await page.goto(PAGE);
  await page.getByTestId("conditions").scrollIntoViewIfNeeded();
  await expect(plates(page)).toHaveCount(1 + SHEETS.length);
}

test("a derived ink can be read on every accent; the raw one cannot on Mist", () => {
  const rgb = (v: string) => (v.startsWith("#") ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : v.match(/\d+/g)!.map(Number)) as [number, number, number];
  for (const a of Object.keys(ACCENTS) as Accent[]) {
    const i = inks(a, true);
    expect(ratio(rgb(i.on), rgb(ACCENTS[a].hex)), a).toBeGreaterThanOrEqual(4.5);
    expect(ratio(rgb(i.as), [255, 255, 255]), a).toBeGreaterThanOrEqual(4.5);
  }
  expect(ratio([255, 255, 255], rgb(ACCENTS.mist.hex))).toBeLessThan(4.5);
});

test("arrives in the HTML: heading, label, the whole screen once, its tools and the disclaimer", async ({ request }) => {
  const html = await (await request.get(PAGE)).text();
  const from = html.indexOf('id="viewport"');
  expect(from).toBeGreaterThan(html.indexOf('id="demo"'));
  const part = html.slice(from, html.indexOf("Pinemark is an example product", from) + 260);
  const text = squash(decode(part));
  for (const t of ["Take it apart.", "It keeps working.", "Example product", "Window width", "Smallest target", "simulated", ...SHEETS.map((x) => x.name), ...CABINS.map((c) => c.name)]) expect(text).toContain(t);
  expect(part.split('data-testid="viewport-page"').length - 1).toBe(1);
  expect(part).not.toContain('data-plate="script"');
  for (const b of BANNED) expect(text).not.toMatch(b);
  for (const x of SHEETS) for (const b of BANNED) expect(x.line).not.toMatch(b);
});

test("the screen works: guests, filters, saving, checking dates, and an empty answer", async ({ page }) => {
  const errs = errors(page);
  await open(page);
  const s = live(page);
  await expect(s.getByRole("listitem")).toHaveCount(4);
  await s.getByRole("button", { name: "Add a guest" }).click();
  await expect(s.getByText("4 guests")).toBeVisible();
  await expect(s.getByRole("listitem")).toHaveCount(3);
  await s.getByRole("checkbox", { name: "Hot tub" }).check({ force: true });
  await s.getByRole("checkbox", { name: "Wood stove" }).check({ force: true });
  await s.getByRole("checkbox", { name: "Pets allowed" }).check({ force: true });
  await expect(s.getByText(WORDS.en.empty)).toBeVisible();
  // The sentence tells the truth about it.
  await expect(page.getByTestId("conditions")).toContainText("with nothing found");
  await s.getByRole("button", { name: WORDS.en.clear }).click();
  await expect(s.getByRole("listitem")).toHaveCount(4);
  const save = s.getByRole("button", { name: "Save Laurel Ridge A-frame" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await s.getByRole("button", { name: "Check dates" }).click();
  await expect(s.getByText("Looking for cabins")).toBeVisible();
  await expect(s.getByText("4 cabins")).toBeVisible();
  expect(errs).toEqual([]);
});

test("it comes apart and goes back; a sheet turns to face, and follows the screen", async ({ page }) => {
  await open(page);
  await button(page, "Take it apart").click();
  await expect(page.locator(ID).getByText(/Six sheets behind one screen/)).toBeVisible();
  const at = await plates(page).evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().left)));
  expect(new Set(at).size).toBe(at.length);
  for (const x of SHEETS) {
    await button(page, x.name).click();
    await expect(page.locator(`${ID} [data-plate="${x.key}"][data-front]`)).toHaveCount(1);
  }
  await slot(page, "Language").selectOption("de");
  await expect(page.locator(`${ID} [data-plate="type"]`)).toContainText(WORDS.de.check);
  await button(page, "Put it back").click();
  await expect(button(page, "Take it apart")).toBeVisible();
  // The sheets are drawings: out of the reading order and out of the Tab order.
  expect(await page.locator(`${ID} [data-plate]:not([data-plate=live])`).evaluateAll((all) => all.every((e) => (e as HTMLElement).inert && e.getAttribute("aria-hidden") === "true"))).toBe(true);
});

test("it keeps its rules in every width, language, text size and state", async ({ page }) => {
  test.setTimeout(240_000);
  await open(page);
  const width = slot(page, "Window width");
  for (const lang of ["en", "de", "ar"])
    for (const text of ["1", "2"]) {
      await slot(page, "Language").selectOption(lang);
      await slot(page, "Text size").selectOption(text);
      for (const data of ["ready", "loading", "empty", "error"]) {
        await slot(page, "State of the data").selectOption(data);
        for (const w of ["320", "560", "768", "1000", "1280"]) {
          await width.fill(w);
          await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30)))));
          const bad = (await checks(page)).filter((c) => !c.endsWith("ok"));
          expect(bad, `${lang}, text ${text}, ${data}, ${w}px`).toEqual([]);
        }
      }
    }
});

test("width: the edge, the common widths and the figures agree", async ({ page }) => {
  await open(page);
  await button(page, /Phone 375/).click();
  await expect(page.getByTestId("cols")).toHaveText("1");
  await expect(page.getByTestId("facts")).toContainText("Behind a button");
  await expect(live(page)).toHaveJSProperty("clientWidth", 375);
  await button(page, /Tablet 768/).click();
  await expect(page.getByTestId("cols")).toHaveText("2");
  await button(page, /Laptop/).click();
  await expect(page.getByTestId("cols")).toHaveText("4");
  await button(page, /Tablet/).click();
  const edge = page.locator(`${ID} [data-edge]`);
  await edge.scrollIntoViewIfNeeded();
  const b = (await edge.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 - 100, b.y + b.height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(live(page)).toHaveJSProperty("clientWidth", 568);
});

test("tokens: one change reaches every part, a failing accent is caught, and the fix fixes it", async ({ page }) => {
  await open(page);
  await slot(page, "Corner").fill("0");
  expect(await live(page).locator("[data-card]").evaluateAll((all) => all.map((e) => getComputedStyle(e).borderRadius))).toEqual(["0px", "0px", "0px", "0px"]);
  await page.locator(ID).getByLabel("Work out readable inks from the accent").setChecked(false, { force: true });
  await page.locator(ID).getByRole("radio", { name: "Mist" }).check({ force: true });
  await expect(page.getByTestId("checks")).toContainText("needs 4.5");
  await button(page, /Fix it/).click();
  await expect.poll(async () => (await checks(page)).filter((c) => !c.endsWith("ok"))).toEqual([]);
});

test("a slow connection: words first, photos into kept space, buttons last, nothing moves", async ({ page }) => {
  await open(page);
  await slot(page, "Connection").selectOption("slow");
  const says = page.getByTestId("spoken");
  await expect(says).toContainText("can be read");
  await expect(live(page).getByRole("button", { name: "Add a guest" })).toBeDisabled();
  await expect(says).toContainText("Nothing else moved: 0 px", { timeout: 8000 });
  await expect(live(page).getByRole("button", { name: "Add a guest" })).toBeEnabled();
});

test("a keyboard: the walk speaks each stop, and real Tab stops are spoken too", async ({ page }) => {
  await open(page);
  await slot(page, "Used by").selectOption("keyboard");
  const says = page.getByTestId("spoken");
  await expect(says).toContainText("link");
  await expect(says).toContainText("Remove a guest", { timeout: 9000 });
  await live(page).getByRole("link", { name: "Sign in" }).focus();
  await page.keyboard.press("Tab");
  await expect(live(page).getByRole("button", { name: "Remove a guest" })).toBeFocused();
  await expect(says).toContainText("4Remove a guestbutton");
});

test("the tour comes apart by itself, can be paused, and never returns after a touch", async ({ page }) => {
  await open(page, 1440, 1000, false);
  await page.locator(`${ID} [data-plate="live"]`).scrollIntoViewIfNeeded();
  await expect(button(page, "Pause")).toBeVisible();
  await expect(button(page, "Put it back")).toBeVisible({ timeout: 10_000 });
  await button(page, "Put it back").click();
  await expect(button(page, "Pause")).toHaveCount(0);
  await page.waitForTimeout(6000);
  await expect(button(page, "Take it apart")).toBeVisible();
});

test("left alone, the tour ends with the screen whole; its controls and the whole screen share a laptop's window", async ({ page }) => {
  test.setTimeout(60_000);
  await open(page, 1440, 900, false);
  const main = button(page, "Take it apart");
  await main.evaluate((e) => scrollBy({ top: e.getBoundingClientRect().top - 80, behavior: "instant" }));
  await expect(button(page, "Pause")).toBeVisible();
  await expect(button(page, "Put it back")).toBeVisible({ timeout: 15_000 });
  await expect(main).toBeVisible({ timeout: 40_000 });
  await expect(button(page, "Pause")).toHaveCount(0);
  await page.waitForTimeout(1500);
  for (const e of [main, button(page, "Grid"), page.locator(`${ID} [data-plate="live"]`)]) await expect(e).toBeInViewport({ ratio: 0.99 });
});

test("reduced motion: whole until asked, and nothing travels", async ({ page }) => {
  await open(page);
  await page.waitForTimeout(1500);
  await expect(button(page, "Take it apart")).toBeVisible();
  await expect(button(page, "Pause")).toHaveCount(0);
  expect(await plates(page).first().evaluate((e) => getComputedStyle(e).transitionDuration)).toBe("0s");
});

for (const width of [1440, 390]) {
  test(`axe is clean at ${width}, whole, apart and after an error`, async ({ page }) => {
    await open(page, width, 900);
    expect(await axe(page)).toEqual([]);
    await slot(page, "State of the data").selectOption("error");
    expect(await axe(page)).toEqual([]);
    await slot(page, "Language").selectOption("ar");
    await button(page, "Focus").click();
    expect(await axe(page)).toEqual([]);
  });
}

test("no horizontal overflow from 320 to 1440, and touch targets hold on a phone", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await open(page, width, 900);
    for (const name of ["Take it apart", "Focus"]) {
      await button(page, name).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width} ${name}`).toBe(0);
    }
    if (width < 500) expect(await small(page), String(width)).toEqual([]);
  }
});

import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { DAYS } from "@/components/decisions/flagship/ai/days";
import { asRead, lessons, preset, PRESETS, route, runDay, type Limits, type PresetKey } from "@/components/decisions/flagship/ai/model";

/*
 * The AI automation flagship (src/components/decisions/flagship/ai): one
 * working day under a pane of glass, on /services/ai-automation and each of its
 * industry pages, and on /services/ai-agent-development/healthcare. What is under the glass the system settles by itself; what
 * is outside waits for a person.
 *
 * The contract: a model that always gives the same day, never acts past its
 * limits, never settles what is always a person's, and pays for every setting
 * somewhere; the whole day and every reading server-rendered and labelled an
 * example; limits set by drag, keyboard, preset and switch; a piece of work
 * opened, read and closed; a tour that starts on screen, waits off screen and
 * stops for the visitor; reduced motion at rest; no claim; no overflow; axe
 * clean.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const KEYS = Object.keys(DAYS);
const url = (k: string) => (k === "service" ? "/services/ai-automation" : k === "healthcare" ? "/services/ai-agent-development/healthcare" : `/services/ai-automation/${k}`);
const LAW = url("law-firms");
const LABEL = "Example business, simulated day";
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /revolutioni[sz]/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /#1\b/, /\bnumber one\b/i, /\brank(s|ed)? first\b/i, /—/,
];
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const at = (k: string, key: PresetKey, more: Partial<Limits> = {}): Limits => ({ ...preset(DAYS[k], key), off: [], down: false, ...more });
const WORD = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven"];
const mistakes = (n: number) => `${WORD[n]} ${n === 1 ? "mistake" : "mistakes"} got out.`;

const root = (page: Page) => page.locator("#orchestration");
const stage = (page: Page) => root(page).getByRole("region", { name: /example business with simulated data/ });
const sure = (page: Page) => root(page).getByLabel("How sure it must be to act alone");
const stake = (page: Page) => root(page).getByLabel("The most a mistake may cost before it has to ask");
const limits = (page: Page, label: string) => root(page).getByRole("radio", { name: label });
const scrap = (page: Page, id: string) => root(page).locator(`[data-scrap="${id}"]`);
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function open(page: Page, to = LAW, reduced = true) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(to, { waitUntil: "domcontentloaded" });
  await expect(stage(page)).toHaveAttribute("data-live", "", { timeout: 15_000 });
}

test.describe("the day's model", () => {
  for (const k of KEYS) {
    test(`${k}: the same day every time, and every setting has its price`, () => {
      const d = DAYS[k];
      expect(d.work).toHaveLength(11);
      for (const p of PRESETS) expect(runDay(d, at(k, p.key))).toEqual(runDay(d, at(k, p.key)));

      const ask = runDay(d, at(k, "ask"));
      const start = runDay(d, at(k, "start"));
      const go = runDay(d, at(k, "run"));
      // Asking about everything: nothing alone, the most of a person's time, and it still costs something.
      expect(ask.alone).toBe(0);
      expect(ask.minutes).toBeGreaterThan(start.minutes);
      expect(start.minutes).toBeGreaterThan(go.minutes);
      expect(ask.lost + ask.waiting + ask.mistakes).toBeGreaterThan(0);
      // Letting it run makes more mistakes than where we would start.
      expect(go.mistakes).toBeGreaterThan(start.mistakes);
      // Yesterday's corrections are what tomorrow gets right.
      const taught = lessons(d, start);
      expect(taught.length).toBeGreaterThan(0);
      expect(runDay(d, at(k, "start"), taught).mistakes).toBe(0);
      expect(runDay(d, at(k, "run"), lessons(d, go)).mistakes).toBe(0);
    });

    test(`${k}: it never acts past a limit, and never on what is always a person's`, () => {
      const d = DAYS[k];
      for (let s = 50; s <= 100; s += 5) {
        for (let c = 0; c <= 100; c += 10) {
          const l: Limits = { sure: s, stake: c, off: [d.systems[0].id], down: false };
          const r = runDay(d, l);
          d.work.forEach((w, i) => {
            const e = r.each[i];
            if (w.never) expect(e.by).toBe("person");
            if (e.by !== "alone") return;
            expect(w.sure).toBeGreaterThanOrEqual(s);
            expect(w.stake).toBeLessThanOrEqual(c);
            expect(w.needs).not.toContain(d.systems[0].id);
          });
        }
      }
      // More freedom never means more of a person's time.
      const loose = d.work.filter((w) => route(w, at(k, "run")) === "alone").length;
      const tight = d.work.filter((w) => route(w, at(k, "start")) === "alone").length;
      expect(loose).toBeGreaterThan(tight);
      expect(d.work.every((w) => w.never || w.rule || asRead(w, []).sure >= 50)).toBe(true);
    });
  }
});

test.describe("the day, server-rendered", () => {
  for (const k of KEYS) {
    test(`${url(k)}: the day, every reading and the example labelling are in the HTML`, async ({ request }) => {
      const d = DAYS[k];
      const res = await request.get(url(k));
      expect(res.status()).toBe(200);
      const html = (await res.text()).replace(/<!-- -->/g, "");
      expect(html).toContain('id="orchestration"');
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      expect(html).toContain(LABEL);
      for (const w of d.work) {
        expect(html, w.id).toContain(esc(w.title));
        expect(html, w.id).toContain(esc(w.reads));
        for (const n of w.notes) expect(html, w.id).toContain(esc(n));
      }
      for (const y of d.systems) expect(html).toContain(esc(y.name));
      expect(html).toContain(mistakes(runDay(d, at(k, "start")).mistakes));
      expect(html).toMatch(/href="\/start[^"]*"/);
    });
  }
});

test("the clinic's day is office work: whatever the limits, a health question or an urgent call is a person's", async ({ page }) => {
  const d = DAYS.healthcare;
  const people = d.work.filter((w) => w.never).map((w) => w.id);
  expect(people).toEqual(["breath", "rash"]);
  for (const w of d.work.filter((w) => w.never)) expect(w.person).toMatch(/^A nurse /);
  await open(page, url("healthcare"));
  await limits(page, "Let it run").click();
  for (const id of people) {
    await scrap(page, id).click();
    const read = root(page).locator(`[data-case="${id}"]`);
    await expect(read).toContainText("It never acts on this");
    await expect(read.getByRole("button", { name: "Let it handle this one" })).toHaveCount(0);
    await page.keyboard.press("Escape");
  }
  // The film above it asks no questions about symptoms either.
  expect(await page.locator("main").innerText()).not.toMatch(/red flags\s+none reported/i);
  // A child who cannot breathe is not a card in a queue: the emergency line comes first.
  const urgent = d.work.find((w) => w.id === "breath")!;
  await expect(page.getByRole("button", { name: new RegExp(urgent.title) }).first()).toContainText("Told to call 911");
});

test.describe("the day in the browser", () => {
  test("limits by preset, keyboard, drag and switch; the day answers as the model says", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const d = DAYS["law-firms"];
    await stage(page).scrollIntoViewIfNeeded();
    for (const p of PRESETS) {
      await limits(page, p.label).click();
      await expect(limits(page, p.label)).toHaveAttribute("aria-checked", "true");
      await expect(stage(page)).toContainText(mistakes(runDay(d, at("law-firms", p.key)).mistakes));
      await expect(sure(page)).toHaveValue(String(preset(d, p.key).sure));
    }
    // The keyboard moves both limits, and arrows move between the presets.
    await sure(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(sure(page)).toHaveValue("51");
    await expect(stage(page)).toContainText("Acts alone from 51 in 100 sure");
    await stake(page).focus();
    await page.keyboard.press("Home");
    await expect(stake(page)).toHaveValue("0");
    await limits(page, "Ask every time").click();
    await page.keyboard.press("ArrowRight");
    await expect(limits(page, "Where we would start")).toBeFocused();

    // The glass's corner, dragged right and down: surer, and less at stake.
    const corner = root(page).locator("span:has(> svg > path[d^='M4 9V4h5'])");
    await corner.scrollIntoViewIfNeeded();
    const b = (await corner.boundingBox())!;
    const was = +(await sure(page).inputValue());
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + 140, b.y + 60, { steps: 5 });
    await page.mouse.up();
    expect(+(await sure(page).inputValue())).toBeGreaterThan(was);

    // A system goes down; another is put off limits.
    await limits(page, "Let it run").click();
    const out = root(page).getByRole("switch", { name: /down, / });
    await out.click();
    await expect(out).toHaveAttribute("aria-checked", "true");
    await out.click();
    const first = root(page).getByRole("switch", { name: d.systems[0].name, exact: true });
    await first.click();
    await expect(first).toHaveAttribute("aria-checked", "false");
    await expect(stage(page)).toContainText(mistakes(runDay(d, at("law-firms", "run", { off: [d.systems[0].id] })).mistakes));
  });

  test("a piece of work opens, is read closely, changes the limits and gives focus back; tomorrow is corrected", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const d = DAYS["law-firms"];
    await limits(page, "Let it run").click();
    const bad = d.work.find((w, i) => runDay(d, at("law-firms", "run")).each[i].state === "mistake" && (w.after?.sure ?? 0) >= 50)!;
    await scrap(page, bad.id).click();
    const read = root(page).locator(`[data-case="${bad.id}"]`);
    await expect(read).toBeVisible();
    await expect(read.locator("[data-close]")).toBeFocused();
    await expect(read).toContainText(`${bad.sure} in 100 sure.`);
    await expect(read).toContainText(bad.harm!);
    await read.getByRole("button", { name: "Ask a person instead" }).click();
    await expect(sure(page)).toHaveValue(String(bad.sure + 1));
    await expect(read).toContainText("Answered at");
    await page.keyboard.press("Escape");
    await expect(read).toBeHidden();
    await expect(scrap(page, bad.id)).toBeFocused();

    await limits(page, "Let it run").click();
    await root(page).getByRole("radio", { name: "Tomorrow, corrected" }).click();
    await expect(stage(page)).toContainText(mistakes(0));
    // What a correction sends to a person for good, no setting offers to take back.
    const kept = d.work.find((w) => (w.after?.sure ?? 99) < 50)!;
    await scrap(page, kept.id).click();
    const k = root(page).locator(`[data-case="${kept.id}"]`);
    await expect(k).toContainText("always goes to the intake attorney");
    await expect(k.getByRole("button", { name: "Let it handle this one" })).toHaveCount(0);
  });

  test("the tour starts on screen, waits off screen, and stops for the visitor", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, LAW, false);
    await expect(root(page).getByRole("button", { name: "Play the day" })).toBeVisible();
    const here = () => root(page).locator("[data-scrap][data-here]").count();
    await sure(page).evaluate((el) => el.scrollIntoView({ block: "end" }));
    const stop = root(page).getByRole("button", { name: "Stop" });
    await expect(stop).toBeVisible({ timeout: 10_000 });
    await expect.poll(here, { timeout: 10_000 }).toBeGreaterThan(1);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(400);
    const n = await here();
    await page.waitForTimeout(2500);
    expect(await here()).toBe(n);
    await stop.click();
    await expect(root(page).getByRole("button", { name: "Play the day" })).toBeVisible();
    expect(await here()).toBe(11);
    await sure(page).evaluate((el) => el.scrollIntoView({ block: "end" }));
    await page.waitForTimeout(1500);
    await expect(root(page).getByRole("button", { name: "Play the day" })).toBeVisible();
  });

  test("reduced motion: the day is already over, and nothing plays", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await sure(page).evaluate((el) => el.scrollIntoView({ block: "end" }));
    await page.waitForTimeout(1500);
    await expect(root(page).locator("[data-scrap][data-here]")).toHaveCount(11);
    await expect(root(page).getByRole("button", { name: /^(Stop|Play the day)$/ })).toHaveCount(0);
  });

  for (const k of KEYS) {
    test(`${url(k)}: labelled, only .example domains, nothing that reads as a claim, no overflow`, async ({ page }) => {
      await open(page, url(k));
      await expect(root(page).getByText(LABEL)).toBeVisible();
      const text = await root(page).evaluate((m) => {
        const c = m.cloneNode(true) as HTMLElement;
        c.querySelectorAll("script, style").forEach((x) => x.remove());
        return c.textContent ?? "";
      });
      for (const r of BANNED) expect(text, `${k}: ${r}`).not.toMatch(r);
      expect(text.match(/\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|io|co|us|ai|app)\b/gi) ?? []).toEqual([]);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await overflow(page), `${k} at ${width}`).toBeLessThanOrEqual(0);
      }
      await page.setViewportSize({ width: 320, height: 800 });
      await scrap(page, DAYS[k].work[0].id).click();
      expect(await overflow(page), `${k} at 320, reading`).toBeLessThanOrEqual(0);
    });
  }

  /* Every title can be read, today and tomorrow, wherever the glass is: no card and no handle over one, none cut short. */
  for (const k of KEYS) {
    test(`${url(k)}: no card covers another card's title, and none runs off the page, from a desktop to a small phone`, async ({ page }) => {
      test.setTimeout(90_000);
      await open(page, url(k));
      for (const width of [1440, 834, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        for (const p of PRESETS) {
          for (const day of ["Today", "Tomorrow, corrected"]) {
            await limits(page, p.label).click();
            await root(page).getByRole("radio", { name: day }).click();
            const wrong = await root(page).evaluate((el) => {
              const cards = [...el.querySelectorAll<HTMLElement>("[data-scrap]")];
              const inField = (c: Element) => !!c.parentElement?.querySelector(":scope > input[type=range]");
              const grip = el.querySelector("span:has(> svg > path[d^='M4 9V4h5'])")!.getBoundingClientRect();
              const out: string[] = [];
              // The section clips what runs past the page, so the page's own width says nothing about it.
              for (const b of el.querySelectorAll<HTMLElement>("button")) if (b.checkVisibility() && b.getBoundingClientRect().right > innerWidth + 1) out.push(`${b.textContent} runs off the page`);
              cards.forEach((c, i) => {
                const title = c.querySelector<HTMLElement>("[data-title]")!;
                if (!title.checkVisibility() || parseFloat(getComputedStyle(title).fontSize) < 14) out.push(`${c.dataset.scrap}: too small or hidden`);
                if (title.scrollHeight > title.clientHeight + 1) out.push(`${c.dataset.scrap}: cut short`);
                const words = document.createRange();
                words.selectNodeContents(title);
                for (const r of words.getClientRects()) {
                  cards.forEach((o, j) => {
                    if (j <= i || inField(o) !== inField(c)) return;
                    const b = o.getBoundingClientRect();
                    if (r.left < b.right && r.right > b.left && r.top < b.bottom - 1 && r.bottom - 2 > b.top + 1) out.push(`${o.dataset.scrap} over ${c.dataset.scrap}`);
                  });
                  const x = grip.left + grip.width / 2;
                  const y = grip.top + grip.height / 2;
                  const far = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top + 2 - y, 0, y - r.bottom + 2));
                  if (inField(c) && far < grip.width / 2 - 1) out.push(`the handle over ${c.dataset.scrap}`);
                }
              });
              return out;
            });
            expect(wrong, `${width}, ${p.label}, ${day}`).toEqual([]);
          }
        }
      }
    });
  }

  for (const width of [1440, 390]) {
    test(`axe finds nothing at ${width}; on a phone every control is big enough to touch`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      await open(page);
      await page.addScriptTag({ path: AXE_PATH });
      const axe = () =>
        page.evaluate(async () => {
          const a = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
          const r = await a.run({ include: [["#orchestration"]] }, { resultTypes: ["violations"] });
          return r.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
        });
      const small = () =>
        root(page).evaluate((el) =>
          [...el.querySelectorAll<HTMLElement>("button, input")].filter((b) => b.checkVisibility() && Math.min(b.offsetHeight, b.offsetWidth) < 43.5).map((b) => `${b.getAttribute("aria-label") ?? b.textContent} ${b.offsetWidth}×${b.offsetHeight}`),
        );
      expect(await axe()).toEqual([]);
      if (width < 500) expect(await small()).toEqual([]);
      await limits(page, "Let it run").click();
      expect(await axe(), "let it run").toEqual([]);
      await scrap(page, DAYS["law-firms"].work[2].id).click();
      expect(await axe(), "reading").toEqual([]);
      if (width < 500) expect(await small(), "reading").toEqual([]);
    });
  }
});

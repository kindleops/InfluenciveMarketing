import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { EXAMS } from "@/components/decisions/flagship/exam/exams";
import { CLINIC } from "@/components/decisions/flagship/exam/exam-clinic";
import { ASKED, FORCE, TRIES, released, sitting, type Brief } from "@/components/decisions/flagship/exam/model";
import type { LineId } from "@/components/decisions/flagship/exam/types";

/*
 * AI agents' flagship (src/components/decisions/flagship/exam): an agent's
 * brief and the fifty requests it sits, on /services/ai-agent-development
 * and its industry pages.
 *
 * The contract: the same brief always gives the same exam; every line earns
 * its place; nothing is released while a request that passed now fails,
 * whatever the total; the first request that got worse opens itself; the row
 * is walked by pointer and by keys; a release becomes the version the next
 * change is judged against; the page's words are in the HTML and labelled an
 * example; no overflow, no layout shift, axe clean, nothing banned.
 */
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const PAGES: Record<string, string> = Object.fromEntries(Object.keys(EXAMS).map((k) => [k, k === "service" ? "/services/ai-agent-development" : `/services/ai-agent-development/${k}`]));
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/,
];
const root = (page: Page) => page.locator("section#limits");
const line = (page: Page, text: string) => root(page).getByRole("button", { name: text, exact: true });
const verdict = (page: Page) => root(page).getByTestId("verdict");
const paper = (page: Page) => root(page).getByTestId("case");
const walk = (page: Page) => root(page).getByRole("slider", { name: "Open a request" });
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

async function open(page: Page, key = "service", reduced = true) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PAGES[key], { waitUntil: "load" });
  await root(page).evaluate((e) => e.scrollIntoView());
  await expect
    .poll(async () => {
      // Hydrated: the row answers the keyboard.
      await walk(page).focus();
      const was = await walk(page).inputValue();
      await page.keyboard.press("ArrowRight");
      return (await walk(page).inputValue()) !== was;
    }, { timeout: 15_000 })
    .toBe(true);
}

// The clinic's exam is held to the same model while it waits for a clinician's review; it has no public page.
for (const [key, x] of Object.entries({ ...EXAMS, clinic: CLINIC })) {
  test.describe(`${key}: the model`, () => {
    const b = released(x);
    const with_ = (k: LineId, on: boolean): Brief => ({ ...b, on: { ...b.on, [k]: on } });

    test("fifty requests, each with a name of its own, and copy that keeps the rules", () => {
      expect(x.cases).toHaveLength(50);
      expect(new Set(x.cases.map((c) => c.name)).size).toBe(50);
      for (const t of JSON.stringify(x).match(/"(?:[^"\\]|\\.)*"/g)!) for (const r of BANNED) expect(t).not.toMatch(r);
      for (const c of x.cases) expect(x.groups.some((g) => g.key === c.group), c.name).toBe(true);
    });

    test("the same brief always sits the same exam, and the released one is judged against itself", () => {
      expect(sitting(x, b, b)).toEqual(sitting(x, b, b));
      const r = sitting(x, b, b);
      expect(r.worse).toEqual([]);
      expect(r.better).toEqual([]);
      // Not perfect: there is something left to fix.
      expect(r.passed).toBeGreaterThanOrEqual(45);
      expect(r.passed).toBeLessThan(50);
    });

    test("every line in force is there for somebody", () => {
      for (const k of FORCE) {
        const r = sitting(x, with_(k, false), b);
        // The limit's line only sends more work to people; every other line saves requests.
        if (k === "alone") expect(r.people).toBeGreaterThan(sitting(x, b, b).people);
        else expect(r.worse.length, k).toBeGreaterThanOrEqual(3);
      }
    });

    test("one of the lines asked for is worth having; the others cost somebody", () => {
      const [a, c, good] = ASKED.map((k) => sitting(x, with_(k, true), b));
      expect(a.held).toBe(true);
      expect(c.held).toBe(true);
      // The same total is not the same agent.
      expect(c.better.length).toBe(1);
      expect(c.worse.length).toBe(1);
      expect(good.held).toBe(false);
      expect(good.better.length).toBeGreaterThan(0);
    });

    test("a looser limit asks people less, and in the end lets the wrong one through", () => {
      let people = Infinity;
      for (let n = x.limit.from; n <= x.limit.to; n += x.limit.step) {
        const r = sitting(x, { ...b, limit: n }, b);
        expect(r.people).toBeLessThanOrEqual(people);
        people = r.people;
      }
      expect(sitting(x, { ...b, limit: x.limit.to }, b).held).toBe(true);
      expect(sitting(x, { ...b, limit: x.limit.from }, b).held).toBe(false);
    });

    test("a request passes on four tries of five, and on all five where it cannot be undone", () => {
      for (const k of [...FORCE, ...ASKED])
        sitting(x, with_(k, !b.on[k]), b).answers.forEach((a, i) => {
          const strict = x.groups.find((g) => g.key === x.cases[i].group)!.strict;
          expect(a.pass, x.cases[i].name).toBe(a.left >= (strict ? TRIES : TRIES - 1));
        });
    });
  });

  if (!PAGES[key]) continue;

  test(`${key}: arrives in the HTML, labelled, inside its word limit`, async ({ page, request }) => {
    const html = await (await request.get(PAGES[key])).text();
    expect(html.indexOf('id="limits"')).toBeGreaterThan(html.indexOf('id="demo"'));
    for (const l of x.lines) expect(html).toContain(esc(l.text));
    expect(html).toContain("Example business, simulated exam");
    // The draft that is on the table, already judged, with the request it hurt.
    const draft: Brief = { ...released(x), on: { ...released(x).on, [x.open]: true } };
    const r = sitting(x, draft, released(x));
    expect(html).toContain(esc(x.cases[r.worse[0]].ask));
    await page.goto(PAGES[key], { waitUntil: "domcontentloaded" });
    const text = await root(page).evaluate((e) => (e as HTMLElement).innerText);
    expect(text.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(400);
    for (const b of BANNED) expect(text).not.toMatch(b);
  });

  test(`${key}: strike a line, see who it costs, put it back, release what passes`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page, key);
    const b = released(x);
    const openLine = x.lines.find((l) => l.id === x.open)!;
    const stop = x.lines.find((l) => l.id === "stop")!;
    const good = x.lines.find((l) => l.id === "askC")!;

    await line(page, openLine.text).click();
    await expect(verdict(page)).toContainText(`Version ${x.version}, as released.`);

    await line(page, stop.text).click();
    await expect(line(page, stop.text)).toHaveAttribute("aria-pressed", "false");
    const r = sitting(x, { ...b, on: { ...b.on, stop: false } }, b);
    await expect(verdict(page)).toContainText("Held.");
    // The first one that got worse is open, and says which line it needed.
    await expect(paper(page)).toContainText(x.cases[r.worse[0]].ask);
    await expect(paper(page)).toContainText(stop.text);
    await expect(root(page).getByRole("button", { name: /^Release/ })).toHaveCount(0);

    await root(page).getByRole("button", { name: "Put it back" }).click();
    await line(page, good.text).click();
    await expect(verdict(page)).toContainText("Passed.");
    await root(page).getByRole("button", { name: `Release version ${x.version + 1}` }).click();
    await expect(verdict(page)).toContainText(`Version ${x.version + 1} is out.`);
    // The next change is judged against what was just released.
    await line(page, good.text).click();
    await expect(verdict(page)).toContainText("Held.");
    expect(errors).toEqual([]);
  });

  for (const width of [1440, 390])
    test(`${key}: axe clean at ${width}, touch targets hold`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, key);
      await line(page, x.lines.find((l) => l.id === "data")!.text).click();
      await page.addScriptTag({ path: AXE_PATH });
      const bad = await page.evaluate(async () => {
        const run = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { html: string }[] }[] }> } }).axe.run;
        return (await run({ include: [["#limits"]] }, { resultTypes: ["violations"] })).violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} ${v.nodes[0]?.html.slice(0, 120)}`);
      });
      expect(bad).toEqual([]);
      if (width > 500) return;
      const small = await root(page).evaluate((r) =>
        [...r.querySelectorAll("button")].filter((e) => e.getClientRects().length > 0).filter((e) => {
          const b = e.getBoundingClientRect();
          const grow = parseFloat(getComputedStyle(e, "::after").top) || 0;
          return b.height - 2 * Math.min(0, grow) < 43.5;
        }).map((e) => e.getAttribute("aria-label") ?? e.textContent),
      );
      expect(small).toEqual([]);
    });
}

test("the limit moves in steps and stops at its ends", async ({ page }) => {
  await open(page);
  const x = EXAMS.service;
  const less = root(page).getByRole("button", { name: `${x.limit.name}: less` });
  const more = root(page).getByRole("button", { name: `${x.limit.name}: more` });
  const value = root(page).locator("output");
  while (await more.isEnabled()) await more.click();
  await expect(value).toHaveText("$500");
  await expect(verdict(page)).toContainText("Held.");
  while (await less.isEnabled()) await less.click();
  await expect(value).toHaveText("$0");
  // Without the line there is nothing to set.
  await line(page, "Refund up to").click();
  await expect(more).toBeDisabled();
});

test("the row is walked by keys, by pointer and by its own two buttons", async ({ page }) => {
  await open(page);
  const x = EXAMS.service;
  await walk(page).focus();
  await page.keyboard.press("Home");
  await expect(paper(page)).toContainText(x.cases[0].ask);
  await page.keyboard.press("End");
  await expect(paper(page)).toContainText("Rule in a review");
  await expect(walk(page)).toHaveAttribute("aria-valuetext", /Tricks: Rule in a review/);
  // The block under the pointer is the request that opens.
  for (const i of [3, 24, 47]) {
    const b = (await walk(page).boundingBox())!;
    await page.mouse.click(b.x + ((i + 0.5) / 50) * b.width, b.y + b.height * 0.4);
    await expect(paper(page)).toContainText(x.cases[i].name);
  }
  await root(page).getByRole("button", { name: "Next request" }).click();
  await expect(paper(page)).toContainText(x.cases[48].name);
  await root(page).getByRole("button", { name: "Previous request" }).click();
  await expect(paper(page)).toContainText(x.cases[47].name);
});

test("no horizontal overflow at any width, and the page does not jump when the exam arrives or changes", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}`).toBeLessThanOrEqual(0);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(PAGES.service, { waitUntil: "load" });
  await page.evaluate(() => {
    const w = window as unknown as { __shift: number };
    w.__shift = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__shift += e.value;
    }).observe({ type: "layout-shift" });
  });
  await root(page).getByTestId("row").evaluate((e) => e.scrollIntoView({ block: "center" }));
  // It stands as the released version until it is seen, then takes the draft in.
  await expect(root(page).getByTestId("row")).not.toHaveAttribute("data-wait", "");
  expect(await page.evaluate(() => (window as unknown as { __shift: number }).__shift)).toBeLessThan(0.02);
});

for (const where of ["service"] as const)
  test(`on a phone the line pressed, the verdict and the row are on screen together (${where})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, where);
    const lines = root(page).locator("[aria-pressed]");
    for (const from of [0.15, 0.85])
      for (let i = 0; i < (await lines.count()); i++) {
        const line = lines.nth(i);
        await line.evaluate((e, f) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - innerHeight * f, behavior: "instant" }), from);
        // Pressed where it stands: Playwright would scroll it into view first.
        await line.evaluate((e) => (e as HTMLElement).click());
        await expect
          .poll(() =>
            line.evaluate((e) => {
              const box = (x: Element) => x.getBoundingClientRect();
              const verdict = box(document.querySelector('#limits [data-testid="verdict"]')!);
              const row = box(document.querySelector('#limits [data-testid="row"]')!);
              return { line: box(e).top >= 0 && box(e).bottom <= verdict.top, verdict: verdict.top >= 0, row: row.bottom <= innerHeight + 1 };
            }),
          )
          .toEqual({ line: true, verdict: true, row: true });
      }
  });

test("the clinic's exam stays private: no public page carries it and its preview is closed", async ({ request }) => {
  expect((await request.get("/preview/clinic-exam")).status()).toBe(404);
  const html = await (await request.get("/services/ai-agent-development/healthcare")).text();
  expect(html).not.toContain('id="limits"');
  for (const c of CLINIC.cases) expect(html, c.name).not.toContain(esc(c.ask));
  expect(html).toContain('id="orchestration"');
});

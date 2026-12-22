import path from "node:path";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { ALL, CAUSES, CHANNELS, MODELS, MONTH, NONE, SYSTEMS, agreed, bench, changes, counts, credit, date, ledger, shares, visits, whole, type On } from "@/components/decisions/flagship/prism/model";
import { across, settle, spread } from "@/components/decisions/flagship/prism/light";
import { LEDGERS } from "@/components/decisions/flagship/prism/shops";

/*
 * The analytics flagship (src/components/decisions/flagship/prism): three
 * systems' counts of one month's ad orders, the five causes that part them,
 * and the credit for the orders they agree on, on /services/marketing-analytics
 * and its industry page.
 *
 * The contract: every count is a sum over one ledger of orders; what a pane
 * bends a beam by is the orders behind it, one for one; with all five settled
 * the three counts are the same orders, for any window; shoppers who said no
 * to tracking are never counted as known; the five models each hand out the
 * whole of every sale. Server-rendered and labelled an example; plays once,
 * pauses, rests under reduced motion; keyboard; phone; axe clean.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const PAGES = Object.entries(LEDGERS).map(([k, l]) => ({ k, l, url: k === "service" ? "/services/marketing-analytics" : `/services/marketing-analytics/${k}`, orders: ledger(l.shop), zone: l.shop.zone }));
const HOME = PAGES[0];
const BANNED = [/%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /our clients?\b/i, /\bproven\b/i, /studies show/i, /\bunlock/i, /\bleverage/i, /seamless/i, /—/];
const n0 = (n: number) => n.toLocaleString("en-US");

const tool = (page: Page) => page.locator("#tool");
const pane = (page: Page, name: string) => tool(page).getByRole("button", { name });
async function open(page: Page, url: string, reduced = true) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await expect(tool(page).locator("[data-live]")).toBeVisible({ timeout: 20_000 });
}
/** Clicks take once the instrument is hydrated: ask until it answers. */
async function takeOut(page: Page) {
  await expect(async () => {
    const b = tool(page).getByRole("button", { name: "Take them all out" });
    if (await b.count()) await b.click();
    await expect(pane(page, "Counted twice")).toHaveAttribute("aria-pressed", "false", { timeout: 500 });
  }).toPass();
}

/** A phone's screen, the control in it, and what it changes: on screen together, and neither over the other. */
async function together(page: Page, control: Locator, result: Locator, turn: () => Promise<unknown>) {
  for (const block of ["start", "center", "end"] as const) {
    await control.evaluate((e, b) => e.scrollIntoView({ block: b, behavior: "instant" }), block);
    const was = await result.innerText();
    await turn();
    if (block === "start") await expect.poll(() => result.innerText()).not.toBe(was);
    const c = (await control.boundingBox())!;
    const r = (await result.boundingBox())!;
    expect(r.y, block).toBeGreaterThanOrEqual(0);
    expect(r.y + r.height, block).toBeLessThanOrEqual(845);
    expect(c.y, block).toBeGreaterThanOrEqual(0);
    expect(c.y + c.height <= r.y + 1 || r.y + r.height <= c.y + 1, `${block}: ${c.y}+${c.height} against ${r.y}+${r.height}`).toBe(true);
  }
}

/** A busy page hands an observer several entries at once, the oldest first: always give the instrument a stale one ahead of the real one. */
const late = (page: Page) =>
  page.addInitScript(() => {
    const Real = window.IntersectionObserver;
    window.IntersectionObserver = class extends Real {
      constructor(cb: IntersectionObserverCallback, o?: IntersectionObserverInit) {
        super((all, io) => cb(all[0].target.closest("#tool") ? [{ target: all[0].target, isIntersecting: true, intersectionRatio: 0.1 } as unknown as IntersectionObserverEntry, ...all] : all, io), o);
      }
    };
  });

test.describe("the ledger and its three counts", () => {
  for (const { k, orders, zone, l } of PAGES) {
    test(`${k}: with every cause settled the three are the same orders, for every window`, () => {
      expect(ledger(l.shop)).toEqual(orders);
      for (let w = 1; w <= 30; w++) {
        const b = bench(orders, ALL, w, zone);
        expect(b.met).toBe(true);
        // What they agree on is what the words say: known, kept, real, of the month, and an ad clicked in time.
        const odd = orders.filter((o) => {
          const c = SYSTEMS.map((s) => counts(o, s, ALL, w, zone));
          const meant = o.known && !o.refunded && !o.test && o.at >= 0 && o.at < MONTH && visits(o).some((v) => (v.ch === "meta" || v.ch === "google") && v.before <= w * 1440);
          return c.some((n) => n !== (meant ? 1 : 0));
        });
        expect(odd).toEqual([]);
        if (w > 1) expect(b.ends[0]).toBeGreaterThanOrEqual(bench(orders, ALL, w - 1, zone).ends[0]);
      }
    });

    test(`${k}: a pane bends each beam by exactly the orders it lists`, () => {
      const some: On[] = [ALL, { ...ALL, twice: false }, { ...ALL, month: false, seen: false }, { ...NONE, click: true }];
      for (const on of some) {
        const b = bench(orders, on, 7, zone);
        CAUSES.forEach((c, i) => {
          SYSTEMS.forEach((s, j) => {
            const bend = b.beams[j].steps[i + 1] - b.beams[j].steps[i];
            const listed = changes(orders, c, on, 7, zone)
              .filter((x) => x.system === s)
              .reduce((a, x) => a + x.by, 0);
            expect(bend).toBe(on[c] ? listed : 0);
          });
        });
      }
    });

    test(`${k}: unsettled, the platforms claim most and the books least; each cause touches only who it should`, () => {
      const raw = bench(orders, NONE, 7, zone).ends;
      expect(raw[0]).toBeGreaterThan(raw[1] * 1.5);
      expect(raw[1]).toBeGreaterThan(raw[2]);
      const by = (c: (typeof CAUSES)[number]) => new Set(changes(orders, c, ALL, 7, zone).map((x) => x.system));
      expect([...by("seen")]).toEqual(["ads"]);
      for (const c of ["twice", "month", "refunds"] as const) expect(by(c).has("books")).toBe(false);
      expect(changes(orders, "refunds", ALL, 7, zone).every((x) => x.o.refunded || x.o.test)).toBe(true);
      expect(changes(orders, "seen", ALL, 7, zone).every((x) => x.o.touches.some((t) => t.seen))).toBe(true);
    });

    test(`${k}: every model gives out every sale once, and they disagree`, () => {
      const kept = agreed(orders, 7, zone);
      const all = MODELS.map((m) => whole(credit(kept, m.key)));
      for (const by of all) expect(CHANNELS.reduce((a, c) => a + by[c.key], 0)).toBe(kept.length);
      const meta = all.map((x) => x.meta);
      expect(Math.max(...meta)).toBeGreaterThan(Math.min(...meta) * 2);
    });
  }

  test("the five models' shares are the textbook's", () => {
    const d = [21, 7, 0].map((x) => x * 1440);
    expect(shares(d, "last")).toEqual([0, 0, 1]);
    expect(shares(d, "first")).toEqual([1, 0, 0]);
    expect(shares(d, "linear")).toEqual([1 / 3, 1 / 3, 1 / 3]);
    expect(shares(d, "position")).toEqual([0.4, 0.2, 0.4]);
    // Half for every seven days: 1/8, 1/2 and 1.
    shares(d, "decay").forEach((x, i) => expect(x).toBeCloseTo([0.125, 0.5, 1][i] / 1.625, 10));
    for (const m of MODELS) expect(shares([1440, 3], m.key).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
    expect(date(-1)).toBe("October 31");
    expect(date(0)).toBe("November 1");
    expect(date(30 * 1440)).toBe("December 1");
  });

  test("the drawing keeps the counts: height is linear, labels keep their order and never touch", () => {
    expect(across(0, 800, true) - across(400, 800, true)).toBeCloseTo(across(400, 800, true) - across(800, 800, true), 6);
    const at = spread([100, 105, 500], 128, 66, 900);
    expect(at[1] - at[0]).toBeGreaterThanOrEqual(127.9);
    expect(at[0]).toBeGreaterThanOrEqual(66);
    expect(at[2]).toBeGreaterThan(at[1]);
    // Names under the bands: in order, never touching, and dead centre when there is room.
    const half = [82, 68, 54, 74, 56];
    for (const xs of [[270, 640, 860, 905, 930], [120, 330, 520, 700, 880], [90, 116, 142, 168, 194]]) {
      const out = settle(xs, half, 22);
      out.forEach((x, i) => {
        expect(x - half[i]).toBeGreaterThanOrEqual(-0.01);
        expect(x + half[i]).toBeLessThanOrEqual(1000.01);
        if (i) expect(x - out[i - 1]).toBeGreaterThanOrEqual(half[i] + half[i - 1] + 21.9);
      });
    }
    expect(settle([120, 330, 520, 700, 880], half, 22)).toEqual([120, 330, 520, 700, 880]);
  });
});

test.describe("the bench, server-rendered", () => {
  for (const { l, url, orders, zone } of PAGES) {
    test(`${url}: the counts, the agreement, the credit and the labelling are in the HTML`, async ({ request }) => {
      const html = (await (await request.get(url)).text()).replace(/<!-- -->/g, "");
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      const words = html
        .match(/<section id="tool"[\s\S]*?<\/section>/)![0]
        .replace(/<[^>]+>/g, " ")
        .replace(/&#x27;/g, "'");
      const b = bench(orders, ALL, 7, zone);
      expect(words).toContain(l.name);
      expect(words).toContain("Example business, simulated orders");
      expect(words).toContain(`All three say ${n0(b.ends[0])}.`);
      expect(words).toContain(`Another ${n0(b.unknown)} nobody can place.`);
      for (const x of b.beams) expect(words).toContain(n0(x.steps[0]));
      expect(words).toContain("Who gets the credit?");
      expect(words).toContain("no partnership with the products named is implied");
      for (const w of BANNED) expect(words).not.toMatch(w);
    });
  }
});

test.describe("the bench in the browser", () => {
  test("take the panes out and the counts part; put them in and they meet", async ({ page }) => {
    await open(page, HOME.url);
    await takeOut(page);
    const raw = bench(HOME.orders, NONE, 7, HOME.zone).ends;
    await expect(tool(page)).toContainText(`${raw[0]}, ${raw[1]} or ${raw[2]}?`);
    await expect(tool(page)).toContainText("nothing to split yet. Choose who gets the credit and the panes go in.");
    await tool(page).getByRole("button", { name: "Put them all in" }).click();
    await expect(tool(page)).toContainText(`All three say ${bench(HOME.orders, ALL, 7, HOME.zone).ends[0]}.`);
  });

  test("one pane, by keyboard: its reason and three of its orders are shown", async ({ page }) => {
    await open(page, HOME.url);
    const p = pane(page, "Refunds and tests");
    await expect(async () => {
      await p.focus();
      if ((await p.getAttribute("aria-pressed")) === "true") await page.keyboard.press("Enter");
      await expect(p).toHaveAttribute("aria-pressed", "false", { timeout: 500 });
    }).toPass();
    await expect(tool(page).getByRole("heading", { name: "Refunds and tests" })).toBeVisible();
    const listed = tool(page).getByRole("list", { name: "Orders it changes" }).getByRole("listitem");
    await expect(listed).toHaveCount(3);
    const ids = new Set(changes(HOME.orders, "refunds", ALL, 7, HOME.zone).map((x) => String(x.o.id)));
    for (const t of await listed.locator("b").allInnerTexts()) expect(ids.has(t.trim())).toBe(true);
  });

  test("a longer window finds more; each model splits the same total its own way", async ({ page }) => {
    await open(page, HOME.url);
    const range = tool(page).getByRole("slider");
    await range.focus();
    await page.keyboard.press("End");
    const kept = agreed(HOME.orders, 30, HOME.zone);
    await expect(tool(page)).toContainText(`All three say ${kept.length}.`);
    for (const m of MODELS) {
      await tool(page).getByRole("radio", { name: m.label }).check({ force: true });
      const by = whole(credit(kept, m.key));
      const lands = tool(page).getByRole("list", { name: `Credit by channel, ${m.label.toLowerCase()}` });
      for (const c of CHANNELS) await expect(lands.getByRole("listitem").filter({ hasText: c.label })).toContainText(String(by[c.key]));
    }
    const one = await tool(page).getByText(/^Order \d+/).innerText();
    await tool(page).getByRole("button", { name: "Another" }).click();
    await expect(tool(page).getByText(/^Order \d+/)).not.toHaveText(one);
  });

  test("with every pane out, moving the window puts its own pane in and the counts answer", async ({ page }) => {
    await open(page, HOME.url);
    await takeOut(page);
    await tool(page).getByRole("slider").press("ArrowRight");
    await expect(pane(page, "Which click")).toHaveAttribute("aria-pressed", "true");
    const e = bench(HOME.orders, { ...NONE, click: true }, 8, HOME.zone).ends;
    await expect(tool(page)).toContainText(`${e[0]}, ${e[1]} or ${e[2]}?`);
  });

  test("the panes go in one by one on screen, pause, and are in already under reduced motion", async ({ page }) => {
    await late(page);
    await open(page, HOME.url, false);
    await pane(page, "Which month").scrollIntoViewIfNeeded();
    const pause = tool(page).getByRole("button", { name: "Pause" });
    await expect(pause).toBeVisible();
    await pause.click();
    await expect(pause).toHaveCount(0);
    const held = await tool(page).locator("[aria-live]").first().innerText();
    await page.evaluate(() => new Promise<void>((r) => { const t = performance.now(); const f = () => (performance.now() - t > 1600 ? r() : requestAnimationFrame(f)); f(); }));
    expect(await tool(page).locator("[aria-live]").first().innerText()).toBe(held);
    await open(page, HOME.url);
    await expect(tool(page)).toContainText("All three say");
    await expect(pause).toHaveCount(0);
  });

  test("with a pane out, choosing who gets the credit puts the panes in, the one already chosen too", async ({ page }) => {
    await open(page, HOME.url);
    for (const name of ["Last click", "Linear"]) {
      await takeOut(page);
      await tool(page).getByRole("radio", { name }).click({ force: true });
      await expect(tool(page)).toContainText(`All three say ${bench(HOME.orders, ALL, 7, HOME.zone).ends[0]}.`);
      await expect(tool(page).getByRole("radio", { name })).toBeChecked();
    }
  });

  test("on a phone, the counts and the split stay on screen with the window and the credit choices", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, HOME.url);
    const dock = tool(page).locator("[class*='_dock']");
    const range = tool(page).getByRole("slider");
    await together(page, range, dock, () => range.press("ArrowRight"));
    for (const m of [...MODELS].reverse()) {
      const chip = tool(page).locator("label", { hasText: m.label }).last();
      await together(page, chip, dock, () => chip.click());
    }
  });

  test("on a phone, each name hangs from its own band, whatever the model", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const { url } of PAGES) {
      await open(page, url);
      for (const m of MODELS) {
        await tool(page).locator("label", { hasText: m.label }).last().click();
        const off = await tool(page).evaluate((el) =>
          [...el.querySelectorAll<HTMLElement>('ul[aria-label^="Credit by channel"] li')].map((li) => {
            const thread = el.querySelector<SVGPathElement>(`[class*='_threads'] [data-ch="${li.dataset.ch}"]`)!;
            const end = thread.getPointAtLength(thread.getTotalLength()).matrixTransform(thread.getScreenCTM()!);
            const b = li.querySelector("b")!.getBoundingClientRect();
            return { ch: li.dataset.ch, across: Math.abs(end.x - (b.left + b.right) / 2), down: b.top - end.y, same: getComputedStyle(thread).stroke === getComputedStyle(li.querySelector("b")!).color };
          }),
        );
        expect(off).toHaveLength(5);
        for (const o of off) {
          expect(o.across, `${m.key} ${o.ch}`).toBeLessThan(1.5);
          expect(o.down, `${m.key} ${o.ch}`).toBeLessThan(10);
          expect(o.same).toBe(true);
        }
      }
    }
  });

  test("at 1440 by 900 the panes, the prism, the credit choices and the order are in one view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const { url } of PAGES) {
      await open(page, url);
      const top = (await tool(page).locator("[data-live]").boundingBox())!.y;
      const choices = (await tool(page).locator("fieldset").boundingBox())!;
      const order = (await tool(page).getByRole("listitem").filter({ hasText: "At the sale" }).boundingBox())!;
      // Room left for the site's own bar over the choices.
      expect(choices.y + choices.height - top).toBeLessThan(900 - 90);
      expect(order.y + order.height - top).toBeLessThan(892);
    }
  });

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`${width}: nothing runs off the side; phone targets are 44px; the section stays short enough`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const { url } of PAGES) {
        await open(page, url);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        if (width < 500) {
          expect((await tool(page).boundingBox())!.height).toBeLessThan(width < 380 ? 2250 : 2030);
          for (const b of [...(await tool(page).getByRole("button").all()), ...(await tool(page).getByRole("slider").all()), ...(await tool(page).locator("label:has([type=radio])").all())]) expect((await b.boundingBox())!.height, await b.innerText()).toBeGreaterThanOrEqual(43.5);
        }
      }
    });
  }

  for (const width of [390, 834, 1000, 1440]) {
    test(`${width}: whatever the model and window, no two labels on the bench touch and no button breaks its line`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const { url } of PAGES) {
        await open(page, url);
        for (const m of MODELS) {
          await tool(page).getByRole("radio", { name: m.label }).check({ force: true });
          await tool(page).getByRole("slider").press(m.key === "first" ? "Home" : "End");
          const lands = tool(page).getByRole("list", { name: `Credit by channel, ${m.label.toLowerCase()}` });
          await expect(lands.getByRole("listitem").first()).toBeVisible();
          const hit = await tool(page).evaluate((el) => {
            const text = [...el.querySelectorAll<HTMLElement>('ul[aria-label^="Credit by channel"] li, ul > li[data-system]')].flatMap((li) => {
              const out: { t: string; r: DOMRect; li: Element }[] = [];
              const w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
              for (let n = w.nextNode(); n; n = w.nextNode()) {
                if (!n.textContent!.trim()) continue;
                const range = document.createRange();
                range.selectNodeContents(n);
                out.push({ t: n.textContent!, r: range.getBoundingClientRect(), li });
              }
              return out;
            });
            // Line boxes carry air above and below the letters: a quarter of each is not ink.
            const ink = (r: DOMRect) => ({ l: r.left, r: r.right, t: r.top + r.height * 0.24, b: r.bottom - r.height * 0.24 });
            const bad: string[] = [];
            text.forEach((a, i) =>
              text.slice(i + 1).forEach((b) => {
                const x = ink(a.r);
                const y = ink(b.r);
                if (x.l < y.r && y.l < x.r && x.t < y.b && y.t < x.b) bad.push(`${a.t} / ${b.t}`);
              }),
            );
            return { bad, count: text.length, tall: [...el.querySelectorAll("button")].filter((b) => /Take|Put|Settle/.test(b.innerText) && b.getBoundingClientRect().height > 50).map((b) => b.innerText) };
          });
          expect(hit.count).toBeGreaterThanOrEqual(16);
          expect(hit.bad).toEqual([]);
          expect(hit.tall).toEqual([]);
        }
      }
    });
  }

  for (const width of [390, 1440]) {
    test(`${width}: axe finds nothing, met and parted; no text under 11px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, HOME.url);
      await page.addScriptTag({ path: AXE_PATH });
      const axe = () =>
        page.evaluate(async () => {
          const run = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe.run;
          return (await run({ include: [["#tool"]] }, { resultTypes: ["violations"] })).violations.map((v) => `${v.impact} ${v.id} ${v.nodes[0]?.target}`);
        });
      expect(await axe()).toEqual([]);
      const small = await tool(page).evaluate((el) => {
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const out: string[] = [];
        for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent!.trim() && parseFloat(getComputedStyle(n.parentElement!).fontSize) < 11) out.push(n.textContent!);
        return out;
      });
      expect(small).toEqual([]);
      await takeOut(page);
      expect(await axe()).toEqual([]);
    });
  }
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });
  test("the finished bench stands there", async ({ page }) => {
    await page.goto(HOME.url);
    await expect(tool(page)).toContainText("All three say");
    await expect(tool(page).getByRole("list", { name: /^Credit by channel/ }).getByRole("listitem").first()).toBeVisible();
  });
});

import path from "node:path";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { BULK, DAYS, FOUND, LIMIT, OURS, READERS, date, done, door, fixes, schedule, year, type Choices } from "@/components/decisions/flagship/inbox/model";
import { YEARS } from "@/components/decisions/flagship/inbox/years";

/*
 * The email flagship (src/components/decisions/flagship/inbox): one reader's
 * year of a business's mail, on /services/email-marketing and its industry
 * pages.
 *
 * The contract: the same choices always give the same year; the mailbox
 * providers' published rules decide whether mail is refused, filed as spam or
 * accepted, and what to fix; reports are counted per 1,000 and turn everyone's
 * mail to spam past the limit; nobody hears from a sender they left; what the
 * reader would have done anyway is always counted apart. Server-rendered and
 * labelled an example; walks once, pauses, rests under reduced motion; works
 * by keyboard; fits a phone; axe clean.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const PAGES = Object.entries(YEARS).map(([k, y]) => ({ k, y, url: k === "service" ? "/services/email-marketing" : `/services/email-marketing/${k}` }));
const BANNED = [/%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /our clients?\b/i, /\bproven\b/i, /studies show/i, /\bunlock/i, /\bleverage/i, /seamless/i, /—/];
const HOME = "/services/email-marketing";
const tea = YEARS.service;

const tool = (page: Page) => page.locator("#tool");
const day = (page: Page) => tool(page).getByRole("slider", { name: "Day of the year" });
const flip = (page: Page, name: RegExp) => tool(page).getByRole("switch", { name });

async function open(page: Page, url: string, reduced = true) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await expect(tool(page).locator("[data-live]")).toBeVisible({ timeout: 20_000 });
}
/** Clicks take once the instrument is hydrated: ask until it answers. */
async function ours(page: Page) {
  const b = tool(page).getByRole("button", { name: "As we would send it" });
  await expect(async () => {
    await b.click();
    await expect(b).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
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

test.describe("the year's model", () => {
  const all: Choices[] = [FOUND, OURS, { ...FOUND, on: OURS.on }, { ...OURS, aimed: false, pace: 5 }, { ...OURS, pace: 0 }, { ...OURS, on: { ...OURS.on, dmarc: false } }, { ...FOUND, stop: true }];

  for (const { k, y } of PAGES) {
    test(`${k}: every letter is within the year, in order, and never follows someone who left`, () => {
      for (const c of all) {
        const sent = schedule(y, c);
        for (const [i, m] of sent.entries()) {
          expect(m.day).toBeGreaterThanOrEqual(0);
          expect(m.day).toBeLessThan(DAYS);
          if (i) expect(m.day).toBeGreaterThanOrEqual(sent[i - 1].day);
        }
        const o = year(y, c);
        expect(year(y, c)).toEqual(o);
        if (o.left?.how === "unsubscribed") expect(o.mails.at(-1)!.day).toBeLessThanOrEqual(o.left.day);
        if (o.stopped != null) expect(o.mails.at(-1)!.day).toBe(o.stopped);
        if (o.flagged != null) expect(o.mails.filter((m) => m.day >= o.flagged! && m.fate !== "spam")).toEqual([]);
        expect(o.still + 0).toBeLessThanOrEqual(READERS - o.gone - o.reported);
        const d = done(y, o, DAYS - 1);
        expect(d.anyway).toBe(y.needs.filter((n) => n.anyway).length);
        expect(d.all).toBeGreaterThanOrEqual(d.anyway);
        expect(d.all).toBeLessThanOrEqual(d.due);
      }
    });

    test(`${k}: as found it ends in spam; as we would send it, fewer letters are opened more often`, () => {
      const a = year(y, FOUND);
      const b = year(y, OURS);
      expect(a.flagged).not.toBeNull();
      expect(a.worst).toBeGreaterThan(LIMIT);
      expect(b.flagged).toBeNull();
      expect(b.worst).toBeLessThan(1);
      expect(b.mails.length * 4).toBeLessThan(a.mails.length);
      const opened = (o: typeof a) => o.mails.filter((m) => m.fate === "opened").length;
      expect(opened(b)).toBeGreaterThan(opened(a) * 3);
      // Better mail does not get credit for what she would have done alone.
      expect(done(y, b, DAYS - 1).anyway).toBe(done(y, a, DAYS - 1).anyway);
      expect(done(y, b, DAYS - 1).all).toBeGreaterThan(done(y, a, DAYS - 1).all);
    });
  }

  test("the sender rules: refused unsigned, spam for a bulk sender missing one, and no more asked of a small one", () => {
    const on = OURS.on;
    expect(door(OURS)).toBe("open");
    expect(door({ ...OURS, on: { ...on, spf: false, dkim: false } })).toBe("refused");
    expect(door({ ...OURS, daily: 500, on: { ...on, spf: false, dkim: false } })).toBe("refused");
    for (const k of ["spf", "dkim", "dmarc", "aligned"] as const) {
      expect(door({ ...OURS, daily: BULK, on: { ...on, [k]: false } })).toBe("spam");
      expect(door({ ...OURS, daily: BULK - 1, on: { ...on, [k]: false } })).toBe("open");
      expect(fixes({ ...OURS, on: { ...on, [k]: false } }, 0)).toHaveLength(1);
    }
    expect(fixes({ ...OURS, on: { ...on, unsub: false } }, 0)[0]).toMatch(/one-click unsubscribe/);
    expect(fixes(OURS, 0)).toEqual([]);
    expect(fixes(OURS, LIMIT + 0.1)).toHaveLength(1);
  });

  test("dates", () => {
    expect(date(0)).toBe("January 1");
    expect(date(58)).toBe("February 28");
    expect(date(59)).toBe("March 1");
    expect(date(364)).toBe("December 31");
  });
});

test.describe("the year, server-rendered", () => {
  for (const { y, url } of PAGES) {
    test(`${url}: a day in May, the letter, the counts and the labelling are in the HTML`, async ({ request }) => {
      const html = (await (await request.get(url)).text()).replace(/<!-- -->/g, "");
      expect(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      const section = html.match(/<section id="tool"[\s\S]*?<\/section>/)![0];
      const words = section.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'");
      const o = year(y, FOUND);
      const come = o.mails.filter((m) => m.day <= 129);
      expect(words).toContain("Example business, simulated reader");
      expect(words).toContain("Will Gmail and Yahoo accept your mail?");
      expect(words).toContain(`${come.length} letters`);
      expect(words).toContain(come.at(-1)!.letter.body);
      expect(words).toContain(`Until ${date(o.flagged!)}.`);
      for (const b of BANNED) expect(words).not.toMatch(b);
    });
  }

  test("every letter written for the four readers keeps to the house's words", () => {
    for (const { y } of PAGES)
      for (const l of [y.welcome, y.last, ...y.reminder, ...y.campaigns, ...y.aimed, ...y.needs.flatMap((n) => n.letter ?? [])]) {
        for (const b of BANNED) expect(`${l.subject} ${l.body} ${l.act}`).not.toMatch(b);
        expect(l.subject.length).toBeLessThanOrEqual(52);
        expect(l.body.length).toBeLessThanOrEqual(130);
      }
  });
});

test.describe("the year in the browser", () => {
  test("sending less, and only what suits her, empties spam and fills the inbox", async ({ page }) => {
    await open(page, HOME);
    await expect(tool(page)).toContainText("In spam");
    await ours(page);
    await day(page).focus();
    await page.keyboard.press("End");
    const o = year(tea, OURS);
    await expect(tool(page)).toContainText(`${o.mails.length} letters. She opened ${o.mails.filter((m) => m.fate === "opened").length}.`);
    await expect(tool(page)).toContainText("Nothing in spam.");
    await expect(tool(page)).toContainText(`${done(tea, o, 364).all} orders, 8 of them ones she would have placed without you.`);
    await expect(tool(page)).toContainText(`${o.still} of 1,000 readers`);
    await expect(tool(page)).toContainText("Yes. Reports peak at");
  });

  test("the sender's records decide before anyone reads", async ({ page }) => {
    await open(page, HOME);
    await ours(page);
    await flip(page, /DMARC/).uncheck();
    await expect(tool(page)).toContainText("Every letter is filed as spam before anyone reads it.");
    await expect(tool(page).getByRole("listitem")).toHaveText(["Publish a DMARC record. A policy of none is enough to start."]);
    // Under the bulk line the same gap is allowed.
    await tool(page).getByRole("slider", { name: /Messages a day/ }).fill("3");
    await expect(tool(page)).toContainText("Yes. Under 5,000 a day fewer rules apply.");
    await flip(page, /SPF/).uncheck();
    await flip(page, /DKIM/).uncheck();
    await expect(tool(page)).toContainText("Nothing arrives.");
  });

  test("an unsubscribe is final, and the hall says so", async ({ page }) => {
    await open(page, HOME);
    await flip(page, /unsubscribe/).check();
    await day(page).focus();
    await page.keyboard.press("End");
    const o = year(tea, { ...FOUND, on: OURS.on });
    expect(o.left?.how).toBe("unsubscribed");
    await expect(tool(page)).toContainText(`Nothing since ${date(o.left!.day)}. She unsubscribed.`);
  });

  test("a letter further back is walked to by pointer and read", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, HOME);
    const now = await tool(page).getByRole("article").innerText();
    await tool(page).getByText("Our gift guide is here").first().click();
    await expect(tool(page).getByRole("article")).toContainText("Gifts for him, for her");
    expect(await tool(page).getByRole("article").innerText()).not.toBe(now);
  });

  test("it walks the year once on screen, pauses, and is at rest under reduced motion", async ({ page }) => {
    await late(page);
    await open(page, HOME, false);
    await tool(page).getByRole("article").scrollIntoViewIfNeeded();
    await expect(tool(page).getByRole("button", { name: "Pause" })).toBeVisible();
    await tool(page).getByRole("button", { name: "Pause" }).click();
    await expect(tool(page).getByRole("button", { name: "Play the year" })).toBeVisible();
    const held = await day(page).inputValue();
    await page.evaluate(() => new Promise<void>((r) => { let n = 0; const f = () => (++n > 40 ? r() : requestAnimationFrame(f)); f(); }));
    expect(await day(page).inputValue()).toBe(held);
    await open(page, HOME);
    await expect(day(page)).toHaveValue("129");
    await expect(tool(page).getByRole("button", { name: "Pause" })).toHaveCount(0);
  });

  test("on a phone, the count and the year stay on screen with every control that changes them", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, HOME);
    await day(page).fill("364");
    const dock = tool(page).locator("[class*='_dock']");
    const pace = tool(page).getByRole("slider", { name: /Campaigns/ });
    // The year's track ends where the text and the other sliders end.
    const ends = async (l: Locator) => { const b = (await l.boundingBox())!; return b.x + b.width; };
    expect(Math.abs((await ends(day(page))) - (await ends(pace)))).toBeLessThan(1);
    await together(page, pace, dock, () => pace.press("ArrowLeft"));
    for (const name of [/only when it is about/i, /tin runs low/, /stops opening/, /SPF/, /DKIM/, /DMARC/, /From address/, /unsubscribe/]) {
      const row = tool(page).locator("label", { has: page.getByRole("switch", { name }) });
      // Not every switch moves the count on its own; every one keeps the count in sight.
      await row.evaluate((e) => e.scrollIntoView({ block: "end", behavior: "instant" }));
      await flip(page, name).click();
      const r = (await dock.boundingBox())!;
      const c = (await row.boundingBox())!;
      expect(r.y).toBeGreaterThan(84);
      expect(r.y + r.height).toBeLessThanOrEqual(845);
      expect(c.y + c.height).toBeLessThanOrEqual(r.y + 1);
    }
  });

  test("on a phone, letters arriving while the year plays never cover the counts under them", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, HOME, false);
    await day(page).fill("90");
    // Every frame while the year plays on: how far the front letter reaches over the line of counts.
    await tool(page).evaluate((el) => {
      const w = window as unknown as { over: number; seen: Set<string> };
      w.over = -Infinity;
      w.seen = new Set();
      const look = () => {
        const front = el.querySelector("article");
        const counts = el.querySelector("[class*='_lanes'] span");
        if (front && counts) {
          w.over = Math.max(w.over, front.getBoundingClientRect().bottom - counts.getBoundingClientRect().top);
          w.seen.add(front.innerText);
        }
        requestAnimationFrame(look);
      };
      look();
    });
    await tool(page).getByRole("button", { name: /^Play/ }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { seen: Set<string> }).seen.size), { timeout: 20_000 }).toBeGreaterThan(8);
    expect(await page.evaluate(() => (window as unknown as { over: number }).over)).toBeLessThanOrEqual(1);
  });

  test("on a phone, inbox and spam are two places that never overlap", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const { url } of PAGES) {
      await open(page, url);
      for (const at of ["60", "129", "364"]) {
        await day(page).fill(at);
        const boxes = await tool(page).evaluate((el) => {
          const side = (lane: string) => [...el.querySelectorAll<HTMLElement>(`[data-lane="${lane}"]`)].filter((e) => !e.hasAttribute("data-hidden")).map((e) => e.getBoundingClientRect());
          return { inbox: Math.max(0, ...side("inbox").map((r) => r.right)), spam: Math.min(1e4, ...side("spam").map((r) => r.left)) };
        });
        expect(boxes.inbox, `${url} day ${at}`).toBeLessThanOrEqual(boxes.spam + 1);
      }
    }
  });

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`${width}: nothing runs off the side or out of a letter; phone targets are 44px; short enough`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const { url } of PAGES) {
        await open(page, url);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        if (width < 500) {
          expect((await tool(page).boundingBox())!.height).toBeLessThan(width < 380 ? 2250 : 2050);
          for (const b of [...(await tool(page).getByRole("button").all()), ...(await tool(page).getByRole("slider").all())]) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
          for (const l of await tool(page).locator("label:has([role=switch])").all()) expect((await l.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
        }
        await ours(page);
        // Whole letters fit their paper, at every stop of the year.
        for (const at of [0, 60, 129, 210, 300, 364]) {
          await day(page).fill(String(at));
          const over = await tool(page).locator("article").evaluateAll((a) => a.map((e) => ({ by: e.scrollHeight - e.clientHeight, text: e.textContent })));
          for (const o of over) expect(o.by, `${url} day ${at}: ${o.text}`).toBeLessThanOrEqual(1);
        }
      }
    });
  }

  for (const width of [390, 1440]) {
    test(`${width}: axe finds nothing, as found and as we would send it; no text under 11px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, HOME);
      await page.addScriptTag({ path: AXE_PATH });
      const axe = () =>
        page.evaluate(async () => {
          const run = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe.run;
          return (await run({ include: [["#tool"]] }, { resultTypes: ["violations"] })).violations.map((v) => `${v.impact} ${v.id} ${v.nodes[0]?.target}`);
        });
      const small = () =>
        tool(page).evaluate((el) => {
          const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          const out: string[] = [];
          for (let n = w.nextNode(); n; n = w.nextNode()) {
            const p = n.parentElement!;
            const k = +getComputedStyle(p).getPropertyValue("--k") || 1;
            if (n.textContent!.trim() && p.getClientRects().length && parseFloat(getComputedStyle(p).fontSize) * (p.closest("[data-day]") ? k : 1) < 11) out.push(n.textContent!);
          }
          return out;
        });
      expect(await axe()).toEqual([]);
      expect(await small()).toEqual([]);
      await ours(page);
      expect(await axe()).toEqual([]);
      expect(await small()).toEqual([]);
    });
  }
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });
  test("the day in May stands there, letters and all", async ({ page }) => {
    await page.goto(HOME);
    await expect(tool(page).getByRole("article")).toContainText("In spam");
    await expect(tool(page)).toContainText("Then spam reports pass 3 in 1,000");
  });
});

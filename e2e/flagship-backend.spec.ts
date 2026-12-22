import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { STEPS } from "@/components/decisions/flagship/backend/copy";
import * as sim from "@/components/decisions/flagship/backend/sim";

/*
 * Back-end development's flagship (src/components/decisions/flagship/backend):
 * an example orders service, simulated, written to a tape the visitor can
 * break, pause, wind back and read.
 *
 * The contract: whatever is done to it, no order is lost and none is written
 * twice (tested on the simulation itself); the section arrives in the HTML
 * with its heading, its label, its figures and one order's steps; every
 * control works by pointer and by keyboard; its own interventions stop for
 * good on the first touch; reduced motion runs no tape and every control
 * still answers; no horizontal overflow from 320 to 1440; no serious or
 * critical axe violations; nothing banned in its copy.
 */

const ID = "#load";
const PAGE = "/services/backend-development";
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
const ledger = (page: Page) => page.locator(ID).getByTestId("ledger");
const button = (page: Page, name: string | RegExp) => page.locator(ID).getByRole("button", { name });
async function open(page: Page, width = 1440, height = 1000) {
  await page.setViewportSize({ width, height });
  await page.goto(PAGE);
  await page.locator(ID).getByTestId("verdict").scrollIntoViewIfNeeded();
  await expect(page.locator(`${ID} [data-live]`)).toHaveCount(1);
}

test.describe("the simulation", () => {
  test("no order is lost or written twice, whatever is done to it", () => {
    const s = sim.opening();
    sim.setTraffic(s, 2400);
    sim.advance(s, s.t + 6000);
    sim.sendTwice(s);
    sim.setCrm(s, false);
    sim.migrate(s);
    for (let i = 0; i < 4; i++) {
      sim.advance(s, s.t + 1500);
      sim.stopWorker(s);
    }
    sim.setAuto(s, false);
    sim.advance(s, s.t + 9000);
    expect(s.dead).toBeGreaterThan(0);
    sim.setAuto(s, true);
    sim.setCrm(s, true);
    sim.replayDead(s);
    sim.setTraffic(s, 200);
    sim.advance(s, s.t + 25_000);
    expect(s.doubled).toBe(0);
    expect(sim.lost(s)).toBe(0);
    expect(s.dead).toBe(0);
    // What is left unanswered is what has just been sent.
    expect(s.sent - s.answered).toBeLessThan(10);
  });

  test("the same start gives the same run, so the server and the browser agree", () => {
    expect(JSON.stringify(sim.opening())).toBe(JSON.stringify(sim.opening()));
  });

  test("a full service turns requests away instead of failing, and a fixed one stays fixed", () => {
    const s = sim.opening();
    sim.setAuto(s, false);
    sim.setTraffic(s, 2400);
    sim.advance(s, s.t + 8000);
    expect(sim.running(s)).toBeLessThanOrEqual(sim.FIXED_W + 1);
    expect(s.samples[s.samples.length - 1].shed).toBeGreaterThan(0);
    expect(sim.wanted(2400, true)).toBe(sim.MAX_W);
  });
});

test("arrives in the HTML: heading, label, figures, one order's steps and the disclaimer", async ({ request }) => {
  const html = await (await request.get(PAGE)).text();
  const from = html.indexOf('id="load"');
  expect(from).toBeGreaterThan(html.indexOf('id="demo"'));
  const text = squash(decode(html.slice(from, html.indexOf("partnership is implied", from) + 30)));
  for (const t of ["Go on, break it.", "Then count the orders.", "Example service", "Orders sent", "Written twice", "Lost", "Stop a worker", "Run a migration", "No integration or partnership is implied"]) expect(text).toContain(t);
  for (const k of ["Check who is asking", "Claim the key", "Authorize the card", "Answer the shopper"]) expect(text).toContain(k);
  for (const b of BANNED) expect(text).not.toMatch(b);
  for (const step of Object.values(STEPS)) for (const b of BANNED) expect(JSON.stringify(step.note ?? "")).not.toMatch(b);
});

test("a visitor breaks it: the tape answers and the count holds", async ({ page }) => {
  const errs = errors(page);
  await open(page);
  const rps = page.locator(ID).getByLabel("Requests a second");
  await rps.focus();
  await page.keyboard.press("End");
  await expect(page.locator(ID).getByText(/a second turned away/).first()).toBeVisible();
  await button(page, "Stop a worker").click();
  const crm = button(page, /the CRM$/);
  if (/Take/.test((await crm.getAttribute("aria-label")) ?? "")) await crm.click();
  await expect(crm).toHaveText("Bring it back");
  await expect(page.locator(ID).getByText("Returning 503")).toBeVisible();
  await button(page, "Send one twice").click();
  await button(page, "Run a migration").click();
  await expect(button(page, /Migrating/)).toBeDisabled();
  await page.waitForTimeout(2500);
  await expect(ledger(page)).toContainText(/Written twice\s*0/);
  await expect(ledger(page)).toContainText(/Lost\s*0/);
  expect(errs).toEqual([]);
});

test("paused, wound back by keyboard, and an order opened and read step by step", async ({ page }) => {
  await open(page);
  await button(page, "Pause").click();
  await expect(page.locator(ID).getByRole("button", { name: "Run", exact: true })).toBeVisible();
  const id = await page.locator(ID).getByTestId("order").innerText();
  await button(page, "Earlier").click();
  await expect(page.locator(ID).getByTestId("order")).not.toHaveText(id);
  const back = page.locator(ID).getByLabel("Look back");
  await back.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator(ID).getByText(/ s ago/)).toBeVisible();
  const steps = page.locator(ID).getByRole("list", { name: /The steps of/ }).getByRole("button");
  const n = await steps.count();
  expect(n).toBeGreaterThan(5);
  await steps.nth(n - 1).focus();
  await page.keyboard.press("Enter");
  await expect(steps.nth(n - 1)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(`${ID} pre:visible`).first()).toBeVisible();
});

for (const width of [1440, 390]) {
  test(`at ${width}, what was done is named on the tape and no two names touch`, async ({ page }) => {
    await open(page, width, 900);
    await button(page, "Send one twice").click();
    for (const name of [/the CRM$/, "Stop a worker", "Run a migration", /the CRM$/]) {
      await button(page, name).click();
      const clash = await page.locator(ID).evaluate((root) => {
        const all = [...root.querySelectorAll<HTMLElement>("i[data-row]")].filter((e) => e.getClientRects().length).map((e) => ({ t: e.textContent, r: e.getBoundingClientRect() }));
        return { n: all.length, hits: all.flatMap((a, i) => all.slice(i + 1).filter((b) => a.r.left < b.r.right && b.r.left < a.r.right && a.r.top < b.r.bottom && b.r.top < a.r.bottom).map((b) => `${a.t} / ${b.t}`)) };
      });
      expect(clash.n).toBeGreaterThan(0);
      expect(clash.hits).toEqual([]);
    }
  });
}

test("on a phone the count stays in view while a control is used, and never lies over it", async ({ page }) => {
  await open(page, 390, 844);
  for (const name of ["Send one twice", "Stop a worker", "Run a migration", /the CRM$/]) {
    const b = button(page, name);
    await b.evaluate((e) => e.scrollIntoView({ block: "start", behavior: "instant" }));
    await b.focus();
    await page.waitForTimeout(500);
    await expect(ledger(page)).toBeInViewport({ ratio: 1 });
    const [line, key] = [await ledger(page).boundingBox(), await b.boundingBox()];
    expect(key!.y, String(name)).toBeGreaterThanOrEqual(line!.y + line!.height);
  }
});

test("reduced motion: no running tape, and a control still shows what follows", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const time = page.locator(`${ID} time`).first();
  const t = await time.innerText();
  await page.waitForTimeout(1200);
  await expect(time).toHaveText(t);
  await button(page, /Take it down/).click();
  await expect(time).not.toHaveText(t);
  await expect(page.locator(ID).getByText("Returning 503")).toBeVisible();
  await button(page, /Move on/).click();
  await expect(ledger(page)).toContainText(/Lost\s*0/);
});

for (const width of [1440, 390]) {
  test(`axe is clean at ${width}, and with the CRM down`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, width, 900);
    expect(await axe(page)).toEqual([]);
    await button(page, /Take it down/).click();
    expect(await axe(page)).toEqual([]);
  });
}

test("no horizontal overflow from 320 to 1440, and touch targets hold on a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await open(page, width, 900);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), String(width)).toBe(0);
    if (width < 500) expect(await small(page), String(width)).toEqual([]);
  }
});

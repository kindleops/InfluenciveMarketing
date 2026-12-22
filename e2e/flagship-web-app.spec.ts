import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { FREIGHT, waiting } from "@/components/decisions/flagship/record/freight";
import { PAYABLES, need, ready, type Bill } from "@/components/decisions/flagship/record/payables";

/*
 * Web app development's flagship (src/components/decisions/flagship/record):
 * four people's screens on one record, and the repository under them, on
 * /services/web-app-development and its industry pages.
 *
 * The contract: an action on one screen is on every screen that may see it;
 * no screen is sent a field its person may not have; a rule reaches the
 * screens when it ships and not before, and it can't ship while a test
 * fails; whoever enters a payment can't sign it, and a new bank account
 * clears the signatures; every file of the handover opens; words in the
 * HTML and labelled an example; no overflow, no layout shift, axe clean.
 */
const PAGES = { service: "/services/web-app-development", fintech: "/services/web-app-development/fintech" };
type Key = keyof typeof PAGES;
const WORLD = { service: FREIGHT, fintech: PAYABLES };
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/,
];
const root = (page: Page) => page.locator("section#record");
const screen = (page: Page, who: string) => root(page).locator(`[data-who="${who}"]`);
const record = (page: Page) => root(page).getByTestId("record");
const rule = (page: Page) => root(page).getByTestId("rule");
const press = (page: Page, name: string | RegExp) => root(page).getByRole("button", { name }).click();

async function open(page: Page, key: Key = "service") {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PAGES[key], { waitUntil: "load" });
  await root(page).evaluate((e) => e.scrollIntoView());
  // Hydrated: a file opens, and closes again.
  const file = root(page).getByRole("button", { name: /README\.md|Where your next developer starts/ });
  await expect(async () => {
    await file.click();
    await expect(file).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
  }).toPass({ timeout: 20_000 });
  await file.click();
  await expect(file).toHaveAttribute("aria-expanded", "false");
}

test.describe("the models", () => {
  test("waiting is charged by the minute after the free hours", () => {
    expect([1, 2, 3, 4].map(waiting)).toEqual([190, 130, 70, 10]);
    expect(waiting(5)).toBe(0);
  });

  test("a new bank account holds the payment, clears the signatures and waits for the call", () => {
    let s: Bill = PAYABLES.act(PAYABLES.start, "sign");
    expect(ready(s, 25_000)).toBe(true);
    s = PAYABLES.act(s, "bank");
    expect(s).toMatchObject({ held: true, signs: 0 });
    expect(PAYABLES.act(s, "sign")).toBe(s);
    expect(PAYABLES.act(s, "pay")).toBe(s);
    s = PAYABLES.act(s, "call");
    expect(ready(s, 25_000)).toBe(false);
    s = PAYABLES.act(PAYABLES.act(s, "sign"), "pay");
    expect(s.paid).toBe(true);
    // Sent once, whatever is pressed after.
    expect(PAYABLES.act(s, "pay")).toBe(s);
    expect(PAYABLES.act(s, "bank")).toBe(s);
    expect([need(5_000), need(10_000), need(25_000)]).toEqual([2, 2, 1]);
  });

  test("the rule somebody wants breaks a test until its exception is let in", () => {
    for (const w of [FREIGHT, PAYABLES]) {
      expect(w.rule.passes(w.rule.first, false)).toEqual([true, true, true]);
      expect(w.rule.passes(w.rule.wanted, false)).toContain(false);
      for (const n of w.rule.values) expect(w.rule.passes(n, true)).toEqual([true, true, true]);
    }
  });

  test("the copy keeps the rules", () => {
    for (const t of JSON.stringify([FREIGHT, PAYABLES]).match(/"(?:[^"\\]|\\.)*"/g)!) for (const r of BANNED) expect(t).not.toMatch(r);
  });
});

for (const key of Object.keys(PAGES) as Key[]) {
  test.describe(key, () => {
    test("the instrument, its label and the handover are in the HTML, in few words", async ({ page, request }) => {
      const html = await (await request.get(PAGES[key])).text();
      expect(html).toContain('id="handover"');
      expect(html).toContain("Example business, working model");
      expect(html).toContain(WORLD[key].record.id);
      for (const f of WORLD[key].files) expect(html).toContain(f.path);
      await open(page, key);
      expect((await root(page).innerText()).split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(400);
    });

    test("every file of the handover opens", async ({ page }) => {
      await open(page, key);
      for (const f of WORLD[key].files) {
        await root(page).getByTestId("files").getByRole("button", { name: f.why }).click();
        await expect(root(page).getByLabel(f.path, { exact: true })).toContainText(f.lines[0]);
      }
    });

    test("a rule ships only when its tests pass, and reaches the screens when it does", async ({ page }) => {
      await open(page, key);
      const w = WORLD[key];
      const before = await record(page).locator("dl").innerText();
      const up = w.rule.wanted > w.rule.first;
      await press(page, `${w.rule.name}: ${up ? "more" : "less"}`);
      await expect(rule(page).getByRole("listitem").filter({ hasText: "Fails:" })).toHaveCount(1);
      await expect(rule(page).getByRole("button", { name: /Ship/ })).toHaveCount(0);
      expect(await record(page).locator("dl").innerText()).toBe(before);
      await press(page, w.rule.except);
      await expect(rule(page).getByRole("listitem").filter({ hasText: "Fails:" })).toHaveCount(0);
      expect(await record(page).locator("dl").innerText()).toBe(before);
      await press(page, "Ship release 413");
      await expect(rule(page)).toContainText("Live on all four screens.");
      await expect(rule(page).getByRole("button", { name: "Release 413 is live" })).toBeDisabled();
      expect(await record(page).locator("dl").innerText()).not.toBe(before);
    });

    for (const width of [1440, 390])
      test(`axe clean at ${width}, touch targets hold`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await open(page, key);
        await press(page, `${WORLD[key].rule.name}: less`);
        await page.addScriptTag({ path: AXE_PATH });
        const bad = await page.evaluate(async () => {
          const run = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { html: string }[] }[] }> } }).axe.run;
          return (await run({ include: [["#record"]] }, { resultTypes: ["violations"] })).violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} ${v.nodes[0]?.html.slice(0, 120)}`);
        });
        expect(bad).toEqual([]);
        if (width > 500) return;
        const small = await root(page).evaluate((r) => [...r.querySelectorAll("button")].filter((e) => e.getClientRects().length > 0 && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent));
        expect(small).toEqual([]);
      });

    test("no horizontal overflow at any width, and the page does not jump as the record changes", async ({ page }) => {
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await open(page, key);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}`).toBeLessThanOrEqual(0);
      }
      const tall = () => root(page).evaluate((e) => Math.round(e.getBoundingClientRect().height));
      const was = await tall();
      for (const b of key === "service" ? ["Give it door 3", "Unloaded, I’m leaving", "Send the bill", "Question the wait", "Keep it"] : ["Sign it", "Change my bank account", "Call the number on file", "Sign it", "Send the payment", "The money is here"]) {
        await press(page, b);
        expect(await tall(), b).toBe(was);
      }
    });
  });
}

test("one load: each person’s act is on the other screens, and no screen is sent what it may not have", async ({ page }) => {
  await open(page);
  await press(page, "Give it door 3");
  await expect(screen(page, "driver")).toContainText("Door 3. Back in.");
  await press(page, "Unloaded, I’m leaving");
  await expect(screen(page, "billing")).toContainText("$1,610");
  await expect(screen(page, "shipper")).toContainText("Delivered 12:00");
  // Our cost is on one screen only; the driver and the dock get no price.
  await expect(screen(page, "shipper")).not.toContainText("$1,120");
  for (const who of ["driver", "dock"]) await expect(screen(page, who)).not.toContainText("$");
  await screen(page, "shipper").hover();
  await expect(record(page)).toContainText("The customer’s portal is never sent our cost.");
  await press(page, "Send the bill");
  await press(page, "Question the wait");
  await press(page, "Take $130 off");
  await expect(screen(page, "shipper")).toContainText("Settled $1,480");
  await expect(record(page)).toContainText("Last change: Billing, 4:05 PM");
  await press(page, "Start over");
  await expect(screen(page, "dock")).toContainText("Give it door 3");
});

test("billing alone may take off up to its limit; above it, a manager is asked", async ({ page }) => {
  await open(page);
  await press(page, "Free hours: less");
  await press(page, "Let contracts win");
  await press(page, "Ship release 413");
  for (const b of ["Give it door 3", "Unloaded, I’m leaving", "Send the bill", "Question the wait"]) await press(page, b);
  await expect(screen(page, "billing").getByRole("button", { name: "Ask the manager to drop $190" })).toBeVisible();
});

test("one bill: a changed account stops the payment, and the auditor’s tablet has no buttons", async ({ page }) => {
  await open(page, "fintech");
  await press(page, "Sign it");
  await expect(screen(page, "clerk").getByRole("button", { name: "Send the payment" })).toBeEnabled();
  await press(page, "Change my bank account");
  await expect(screen(page, "approver")).toContainText("On hold. New bank account.");
  await expect(screen(page, "clerk").getByRole("button", { name: "Send the payment" })).toHaveCount(0);
  await press(page, "Call the number on file");
  await expect(screen(page, "clerk").getByRole("button", { name: "Waiting for a signature" })).toBeDisabled();
  await press(page, "Sign it");
  await press(page, "Send the payment");
  await expect(screen(page, "clerk")).toContainText("Sent once. It can’t go twice");
  await expect(screen(page, "auditor")).toContainText("Paid it, once");
  await expect(screen(page, "auditor").getByRole("button")).toHaveCount(0);
  await expect(screen(page, "contractor")).not.toContainText(/manager|signature/i);
});

test("on a phone the screen whose move it is stands in the middle, and stays there when the window changes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const off = () => root(page).locator("[data-turn]").evaluate((e) => Math.abs(Math.round(e.getBoundingClientRect().left + e.getBoundingClientRect().width / 2 - innerWidth / 2)));
  for (const b of ["Give it door 3", "Unloaded, I’m leaving", "Send the bill", "Question the wait"]) {
    await root(page).getByRole("button", { name: b }).click();
    await expect.poll(off, { message: b }).toBeLessThanOrEqual(2);
  }
  for (const height of [700, 1900, 844]) {
    await page.setViewportSize({ width: 390, height });
    await expect.poll(off, { message: `${height}` }).toBeLessThanOrEqual(2);
  }
});

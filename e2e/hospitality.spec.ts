import path from "node:path";
import { test, expect, type Page, type ConsoleMessage, type Locator } from "@playwright/test";
import { industryPages } from "@/content/commercial/industries";
import { resolveRelated } from "@/seo/registry";

/*
 * /industries/hospitality-luxury: the hospitality benchmark page. One compact
 * page whose hero is a hotel's own booking flow (Wrenmoor House, fictional)
 * in three states: choose, reserve, arrive, then the same stay from the
 * house's side (its guest record and the note drafted from it), and a close
 * with the house's thank-you letter after the stay. This spec
 * carries the contract the earlier flagship's spec held for its four demos:
 * server-rendered, a demo that rests on the booking without layout shift and
 * steps only under the visitor's control with its own buttons, reduced
 * motion, a phone (every state at five widths, a seven-night stay included),
 * a tablet, axe and no console errors. The page's SEO furniture is checked
 * too.
 */

const URL = "/industries/hospitality-luxury";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];
const industry = industryPages.find((p) => p.slug === "hospitality-luxury")!;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/'/g, "&#x27;");

function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (m: ConsoleMessage) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    if (ENV_NOISE.some((r) => r.test(m.text()))) return;
    problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

/** Sums layout shift from the first paint on, so the load and the demo's own play are both measured. */
async function open(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("intro-seen", "1");
    const w = window as unknown as { __shift: number };
    w.__shift = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__shift += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(URL, { waitUntil: "networkidle" });
  // The hero's half-second entrance (the card rising, the light coming up) has finished.
  await expect
    .poll(() => page.locator("#hosp-title").evaluate((h) => h.closest("section")!.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).every((a) => a.playState !== "running")))
    .toBe(true);
}

const shift = (page: Page) => page.evaluate(() => (window as unknown as { __shift: number }).__shift);
const demo = (page: Page): Locator => page.locator("[data-demo]");
const record = (page: Page): Locator => page.getByRole("article", { name: /guest record/ });
const letter = (page: Page): Locator => page.getByRole("article", { name: /thank-you letter/ });
type State = "choose" | "reserve" | "arrive";

/**
 * Waits until the state on view has finished arriving (its staged parts and
 * the photograph at rest), as a person would before pressing its buttons. Pressing a
 * button mid-transition lets the automated click scroll the page to reach
 * it, which a real pointer does not do.
 */
async function settle(page: Page) {
  await expect
    .poll(() => demo(page).evaluate((el) => {
      const on = el.querySelector("[data-on]");
      if (!on) return false;
      const cs = getComputedStyle(on);
      const still = el.getAnimations({ subtree: true }).every((a) => a.playState !== "running");
      return still && cs.opacity === "1" && (cs.transform === "none" || cs.transform === "matrix(1, 0, 0, 1, 0, 0)");
    }))
    .toBe(true);
}

/** Moves the booking example to a state with its own in-flow buttons, as a visitor would. */
async function toState(page: Page, target: State, how: "click" | "tap" = "click") {
  const d = demo(page);
  const press = async (name: string) => {
    const b = d.getByRole("button", { name, exact: true });
    await (how === "tap" ? b.tap() : b.click());
  };
  for (let i = 0; i < 4; i++) {
    const now = (await d.getAttribute("data-step")) as State;
    if (now === target) return;
    if (now === "choose") await press("Reserve");
    else if (now === "reserve") await press(target === "arrive" ? "See the day you arrive" : "Change dates");
    else await press("Book another stay");
    await expect(d).not.toHaveAttribute("data-step", now);
    await settle(page);
  }
  await expect(d).toHaveAttribute("data-step", target);
}

/** Picks the longest stay the example offers: the last arrival day and seven nights. */
async function longStay(page: Page) {
  const d = demo(page);
  await d.getByLabel("Arrive", { exact: true }).selectOption({ index: 20 });
  const depart = d.getByLabel("Depart", { exact: true });
  await depart.selectOption({ index: (await depart.locator("option").count()) - 1 });
  await d.getByLabel("Guests", { exact: true }).selectOption({ label: "1 guest" });
  await expect(d.getByText("£2,695 for 7 nights")).toBeVisible();
}

/**
 * Collisions inside the visible state: every element sits inside the frame
 * and its state, no two overlap, the filled controls keep at least 8px from
 * anything else, and the photograph keeps a real height.
 */
async function collisions(d: Locator) {
  return d.evaluate((el) => {
    const frame = el.getBoundingClientRect();
    const panel = el.querySelector("[data-on]")!;
    const pr = panel.getBoundingClientRect();
    const shown = (e: Element) => getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0;
    const parts = [...panel.querySelectorAll("p, dt, dd, button, select, blockquote footer")].filter(shown);
    const problems: string[] = [];
    const name = (e: Element) => `${e.tagName.toLowerCase()} "${(e.textContent ?? "").trim().slice(0, 24)}"`;
    for (const e of parts) {
      const r = e.getBoundingClientRect();
      if (r.bottom > pr.bottom + 0.5 || r.right > pr.right + 0.5 || r.left < pr.left - 0.5 || r.top < pr.top - 0.5) problems.push(`${name(e)} leaves its state`);
    }
    if (pr.bottom > frame.bottom + 0.5) problems.push("the state leaves the frame");
    const filled = (e: Element) => e.tagName === "SELECT" || (e.tagName === "BUTTON" && getComputedStyle(e).backgroundColor !== "rgba(0, 0, 0, 0)");
    for (let i = 0; i < parts.length; i++) {
      for (let j = i + 1; j < parts.length; j++) {
        const a = parts[i], b = parts[j];
        if (a.contains(b) || b.contains(a)) continue;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const gap = Math.max(rb.top - ra.bottom, ra.top - rb.bottom, rb.left - ra.right, ra.left - rb.right);
        // The date fields may sit edge to edge as one segmented bar; anything else keeps 8px from a control.
        const bothFields = a.tagName === "SELECT" && b.tagName === "SELECT";
        const need = !bothFields && (filled(a) || filled(b)) ? 8 : 0;
        if (gap < need - 0.5) problems.push(`${name(a)} and ${name(b)}: ${gap.toFixed(1)}px apart`);
      }
    }
    const photo = el.querySelector("picture")?.parentElement?.getBoundingClientRect();
    if (!photo || photo.height < 100) problems.push(`photograph only ${photo?.height ?? 0}px tall`);
    return problems;
  });
}

/** On a phone each state is its own height: the space under the state on view is its padding, not an empty band. */
async function band(d: Locator) {
  return d.evaluate((el) => {
    const frame = el.getBoundingClientRect();
    const panel = el.querySelector("[data-on]")!;
    const parts = [...panel.querySelectorAll("p, dd, button, select, blockquote footer")].filter((e) => e.getBoundingClientRect().height > 0);
    return frame.bottom - Math.max(...parts.map((e) => e.getBoundingClientRect().bottom));
  });
}

/** Every visible button in a region is at least 44px in both directions. */
async function smallTargets(region: Locator) {
  return region.evaluate((el) =>
    [...el.querySelectorAll("button")]
      .filter((b) => b.getBoundingClientRect().height > 0)
      .filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44)
      .map((b) => `${b.textContent?.trim()}: ${b.offsetWidth}x${b.offsetHeight}`),
  );
}

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string; failureSummary?: string }[] }[] }> } }).axe.run;
    return run({ include: [["main"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 120)} ${n.failureSummary ?? ""}`).slice(0, 3).join(", ")}`);
}

test.describe("hospitality benchmark · server HTML", () => {
  test("the page, its booking example and its SEO furniture are in the server HTML", async ({ request }) => {
    const res = await request.get(URL);
    expect(res.status()).toBe(200);
    const html = await res.text();
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));

    // One demonstration, with all three of its states rendered on the server.
    expect((html.match(/data-demo=""/g) ?? []).length, "demos in server HTML").toBe(1);
    expect(html).toContain('data-step="choose"');
    for (const text of ["The stay begins", "long before arrival.", "Wrenmoor House", "The Garden Room", "Your room is reserved.", "Room 304", "The front desk", "What we build for a house", "Mrs E. Hart", "Late supper, no shellfish.", "Noted once, at the first enquiry. Carried to every stay.", "Dear Mrs Hart,", "Questions", "Tell us about your property.", "After the stay, to send Monday 17 May", "Thank you for your two nights with us.", "Anna, front of house"]) {
      // React marks the joins between text and values with empty comments; the words are read without them.
      expect(html.replace(/<!-- -->/g, ""), text).toContain(esc(text));
    }
    // The dates are real controls with labels.
    for (const label of ["Arrive", "Depart", "Guests"]) expect(html).toMatch(new RegExp(`<label[^>]*>${label}</label><select`));

    // One disclosure, once. The fictional house is never presented as evidence.
    expect(main.match(/Example data/g)?.length, "disclosure lines").toBe(1);
    expect(main).toContain("Wrenmoor House is a fictional hotel.");
    expect(main).not.toMatch(/illustrative|simulat/i);

    // The retired template, the earlier flagship and the first benchmark's scenario tabs and rendered house are gone from this URL.
    // The page's close is its own, with the house's letter; the footer steps aside for it.
    expect(main.match(/data-page-close=""/g)?.length, "one close").toBe(1);
    // The hero's light is decoration, hidden from assistive technology.
    expect(main).toMatch(/aria-hidden="true"><div[^>]*data-light="sun"/);
    for (const gone of ["So should the service.", "The numbers that matter", "Tonight at the house", "Play the stay", "Run the evening", "What you get", 'aria-label="Booking steps"', "door-night", "an open fire"]) expect(html, gone).not.toContain(gone);
    // The page's words are in British English (link targets keep the guide's own URL).
    expect(main.replace(/<[^>]+>/g, " ")).not.toMatch(/optimiz/i);
    // No regulation is asserted as fact, and nothing is claimed for the house.
    expect(main).not.toMatch(/Federal Trade Commission|in force since|by EU law|\bFTC\b|state law/);
    expect(main).not.toMatch(/\baward|\bfive-star|\b5-star|\brated\b|\breviews?\b/i);

    // One h1, no visible breadcrumb row (the trail is in the JSON-LD), canonical, JSON-LD.
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(html).not.toContain('aria-label="Breadcrumb"');
    expect(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).toMatch(/\/industries\/hospitality-luxury$/);
    expect(html).toContain(`<title>${esc(industry.metaTitle)}`);
    expect(html.match(/<meta name="description" content="([^"]*)"/)?.[1]).toBe(esc(industry.metaDescription));
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(ld.map((d) => d["@type"])).toEqual(["Service", "BreadcrumbList", "FAQPage"]);
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(industry.faqs.map((f) => f.q));
    // Every FAQ in the markup is on the page, question and answer, unchanged.
    for (const f of industry.faqs) {
      expect(main).toContain(esc(f.q));
      expect(main).toContain(esc(f.a));
    }

    // The way in carries the need and the page; the related pages are all linked.
    expect(main.match(/href="\/start\?need=website&amp;from=\/industries\/hospitality-luxury"/g)?.length, "start links").toBe(2);
    for (const e of resolveRelated(industry.related, URL)) expect(main, e.path).toContain(`href="${e.path}"`);
    expect(main).toContain('href="/industries"');
  });
});

test.describe("hospitality benchmark · the booking example", () => {
  test("rests on the booking without layout shift; every change is the visitor's, made with the product's own buttons; no console errors", async ({ page }) => {
    const problems = watchConsole(page);
    await open(page);
    const d = demo(page);
    await expect(d).toHaveCount(1);
    const box1 = await d.boundingBox();
    // Visible without scrolling at 1440 × 900, and no taller than the system allows.
    expect((box1?.y ?? 0) + (box1?.height ?? 0), "the whole demonstration is in the first screen").toBeLessThanOrEqual(900);
    expect(box1?.height ?? 0).toBeLessThanOrEqual(560);

    // Nothing plays on its own: it rests on the booking, with Reserve in view, until the visitor presses it.
    await page.waitForTimeout(2500);
    await expect(d).toHaveAttribute("data-step", "choose");
    const reserve = d.getByRole("button", { name: "Reserve", exact: true });
    await expect(reserve).toBeInViewport({ ratio: 1 });
    // No scenario rail: the hotel's own buttons carry the sequence.
    await expect(d.getByRole("group", { name: "Booking steps" })).toHaveCount(0);

    // Choose: the dates are real controls, and the stay follows them.
    await expect(d.getByText("£770 for 2 nights")).toBeVisible();
    await d.getByLabel("Arrive", { exact: true }).selectOption({ label: "Mon 17 May" });
    await expect(d.getByLabel("Depart", { exact: true })).toHaveValue(/\d+/);
    await d.getByLabel("Depart", { exact: true }).selectOption({ label: "Thu 20 May" });
    await expect(d.getByText("£1,155 for 3 nights")).toBeVisible();
    await d.getByLabel("Guests", { exact: true }).selectOption({ label: "1 guest" });
    await reserve.click();
    await expect(d).toHaveAttribute("data-step", "reserve");
    await settle(page);
    await expect(d.getByText("3 nights with breakfast, £1,155. Pay at the house.")).toBeVisible();
    const facts = d.getByRole("group", { name: "Your reservation" });
    for (const t of ["Mon 17 May", "Thu 20 May", "Room, 1 guest", "Garden Room"]) await expect(facts.getByText(t, { exact: true })).toBeVisible();
    await expect(facts.getByText(/^WH \d{5}$/)).toBeVisible();
    await expect(d.getByRole("status")).toHaveText(/Reserved: the Garden Room, Mon 17 May to Thu 20 May\./);

    // Arrive: the key, the room number and one message from the house.
    await d.getByRole("button", { name: "See the day you arrive" }).click();
    await expect(d).toHaveAttribute("data-step", "arrive");
    await settle(page);
    await expect(d.getByText("Monday 17 May", { exact: true })).toBeVisible();
    await expect(d.getByText("Room 304", { exact: true })).toBeVisible();
    await expect(d.getByText(/^Welcome back\./)).toBeVisible();
    await expect(d.getByRole("img", { name: /brass key/ })).toHaveCSS("opacity", "1");
    await expect(d.getByText("Your room is reserved.")).toBeHidden();
    await d.getByRole("button", { name: "Book another stay" }).click();
    await expect(d).toHaveAttribute("data-step", "choose");
    await settle(page);
    await reserve.click();
    await settle(page);
    await d.getByRole("button", { name: "Change dates" }).click();
    await expect(d).toHaveAttribute("data-step", "choose");

    // Nothing moved: the frame is the same size in every state, and the page never shifted.
    await page.waitForTimeout(500);
    const box2 = await d.boundingBox();
    expect(Math.abs((box2?.height ?? 0) - (box1?.height ?? 0)), "demo height is stable across states").toBeLessThan(1);
    expect(Math.abs((box2?.y ?? 0) - (box1?.y ?? 0)), "demo position is stable across states").toBeLessThan(1);
    expect(await shift(page), "layout shift from load through every state").toBeLessThan(0.02);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  test("the guest record below holds the stay the visitor reserved, and its drafted note waits for approval", async ({ page }) => {
    await open(page);
    const d = demo(page);
    const r = record(page);
    // Below the fold it waits, then rises into place once when it is seen.
    await expect(r).toHaveAttribute("data-stage", "armed");
    // At rest it shows the default stay, as the server rendered it.
    await expect(r.getByText(/Arriving Friday 14 May, about 9\.30 pm, 2 nights in the Garden Room\./)).toBeVisible();
    await expect(r.getByText("Before arrival, to send Thursday 13 May at 10 am")).toBeVisible();
    await d.getByLabel("Arrive", { exact: true }).selectOption({ label: "Mon 17 May" });
    await d.getByLabel("Depart", { exact: true }).selectOption({ label: "Thu 20 May" });
    // Changing the dates is not a booking; reserving is.
    await expect(r.getByText(/Arriving Friday 14 May/)).toBeVisible();
    await d.getByRole("button", { name: "Reserve", exact: true }).click();
    await expect(r.getByText(/Arriving Monday 17 May, about 9\.30 pm, 3 nights in the Garden Room\./)).toBeVisible();
    await expect(r.getByText("Before arrival, to send Sunday 16 May at 10 am")).toBeVisible();
    await expect(r.getByText(/welcoming you back on Monday\./)).toBeVisible();
    // The one control is the visitor's, and it can be undone; focus stays on it.
    const approve = r.getByRole("button", { name: "Approve" });
    await approve.scrollIntoViewIfNeeded();
    await expect(r).toHaveAttribute("data-stage", "seen");
    await approve.click();
    await expect(r.getByText("Approved. It goes on Sunday 16 May.")).toBeVisible();
    await expect(r.getByRole("button", { name: "Undo" })).toBeFocused();
    await r.getByRole("button", { name: "Undo" }).click();
    await expect(r.getByRole("button", { name: "Approve" })).toBeVisible();
    await expect(r.getByText(/^Approved\./)).toHaveCount(0);
  });

  test("from the keyboard, focus follows the booking into each state", async ({ page }) => {
    await open(page);
    const d = demo(page);
    const focused = () => page.evaluate(() => document.activeElement?.getAttribute("data-panel") ?? document.activeElement?.textContent?.trim());
    await d.getByRole("button", { name: "Reserve", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(d).toHaveAttribute("data-step", "reserve");
    await expect.poll(focused).toBe("reserve");
    await page.keyboard.press("Tab");
    await expect.poll(focused).toBe("See the day you arrive");
    await page.keyboard.press("Enter");
    await expect.poll(focused).toBe("arrive");
    await page.keyboard.press("Tab");
    await expect.poll(focused).toBe("Book another stay");
    await page.keyboard.press("Enter");
    await expect.poll(focused).toBe("choose");
    expect(await page.evaluate(() => scrollY), "the keyboard path does not move the page").toBe(0);
  });

  test("a visitor who waits is never interrupted, whatever part of the frame is in view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 420 });
    await open(page);
    const d = demo(page);
    await d.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    await expect(d).toHaveAttribute("data-step", "choose");
    await d.getByLabel("Guests", { exact: true }).selectOption({ label: "1 guest" });
    await page.waitForTimeout(1500);
    await expect(d).toHaveAttribute("data-step", "choose");
  });
});

test.describe("hospitality benchmark · hero light and the close", () => {
  test("the hero's light comes from the room: window light at rest, the lamp on the day; the first frame is complete", async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
    await page.goto(URL, { waitUntil: "commit" });
    // Every word of the card is there from the first paint: only position and light move at load.
    await page.waitForSelector("[data-demo]");
    expect(await demo(page).evaluate((el) => getComputedStyle(el.closest("[data-card]")!).opacity)).toBe("1");
    await page.waitForLoadState("networkidle");
    const opacity = (which: string) => page.locator(`[data-light="${which}"]`).evaluate((el) => Number(getComputedStyle(el).opacity));
    await expect.poll(() => opacity("sun")).toBeGreaterThan(0.9);
    expect(await opacity("lamp")).toBe(0);
    await toState(page, "arrive");
    await expect.poll(() => opacity("lamp")).toBe(1);
    await expect.poll(() => opacity("sun")).toBeLessThan(0.5);
    await toState(page, "choose");
    await expect.poll(() => opacity("lamp")).toBe(0);
  });

  test("a slight parallax follows a desktop pointer, and the card comes back to rest", async ({ page }) => {
    await open(page);
    const card = page.locator("[data-card]");
    const at = () => card.evaluate((el) => getComputedStyle(el).translate);
    expect(["none", "0px", "0px 0px"]).toContain(await at());
    const hero = (await page.locator("#hosp-title").evaluate((h) => h.closest("section")!.getBoundingClientRect().toJSON())) as DOMRect;
    await page.mouse.move(hero.x + hero.width - 10, hero.y + hero.height - 10, { steps: 4 });
    await expect.poll(at).not.toMatch(/^(none|0px|0px 0px)$/);
    const moved = (await at()).split(" ").map(parseFloat);
    expect(Math.max(...moved.map(Math.abs)), "a few pixels, no more").toBeLessThanOrEqual(6);
    // On the card it holds still, so its controls never drift under the pointer.
    const reserve = demo(page).getByRole("button", { name: "Reserve", exact: true });
    const rb = (await reserve.boundingBox())!;
    await page.mouse.move(rb.x + rb.width / 2, rb.y + rb.height / 2);
    await page.waitForTimeout(100);
    const held = await at();
    await page.waitForTimeout(400);
    expect(await at(), "the card holds still under the pointer").toBe(held);
    // Off the hero (onto the header's bar), and the card drifts back.
    await page.mouse.move(hero.x + hero.width / 2, 36);
    await expect.poll(async () => Math.max(...(await at()).split(" ").map((v) => Math.abs(parseFloat(v)) || 0))).toBeLessThan(0.2);
  });

  test("the close lays the house's thank-you letter beside the last line; it reads the stay and is signed by the visitor", async ({ page }) => {
    await open(page);
    const d = demo(page);
    const l = letter(page);
    // Below the fold it waits for its entrance.
    await expect(l).toHaveAttribute("data-stage", "armed");
    await expect(l.getByText("After the stay, to send Monday 17 May")).toBeVisible();
    await d.getByLabel("Arrive", { exact: true }).selectOption({ label: "Mon 17 May" });
    await d.getByLabel("Depart", { exact: true }).selectOption({ label: "Thu 20 May" });
    await d.getByRole("button", { name: "Reserve", exact: true }).click();
    await expect(l.getByText(/^Thank you for your three nights with us\./)).toBeVisible();
    await expect(l.getByText("After the stay, to send Friday 21 May")).toBeVisible();

    const sign = l.getByRole("button", { name: "Sign", exact: true });
    await sign.scrollIntoViewIfNeeded();
    await expect(l).toHaveAttribute("data-stage", "seen");
    // Beside the close's line and its way in, not under them, on a wide screen.
    const title = (await page.locator("#close-title").boundingBox())!;
    const box = (await l.boundingBox())!;
    expect(box.x, "the letter sits to the right of the close").toBeGreaterThan(title.x + title.width);
    expect(box.y).toBeLessThan(title.y + title.height);
    await expect(page.locator("#close-title").locator("xpath=ancestor::section[1]").getByRole("link", { name: /Start a project/ })).toBeVisible();

    // Unsigned, the name is a line; signing writes it in, and it can be undone with focus kept.
    const name = l.getByText("Anna", { exact: true });
    const clip = () => name.evaluate((el) => getComputedStyle(el).clipPath);
    expect(await clip()).toMatch(/inset\(0px 100%/);
    await sign.click();
    await expect.poll(clip).toMatch(/^inset\(0px( 0px)*\)$|^none$/);
    await expect(l.getByText("Signed. It goes on Friday 21 May.")).toBeVisible();
    await expect(l.getByRole("button", { name: "Undo" })).toBeFocused();
    await expect(l.getByRole("status")).toHaveText("Signed. The letter goes on Friday 21 May.");
    await l.getByRole("button", { name: "Undo" }).click();
    await expect(l.getByRole("button", { name: "Sign", exact: true })).toBeVisible();
    await expect(l.getByText(/^Signed\./)).toHaveCount(0);
  });
});

test.describe("hospitality benchmark · reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing plays on its own; every control still steps", async ({ page }) => {
    await open(page);
    const d = demo(page);
    await page.waitForTimeout(3000);
    await expect(d).toHaveAttribute("data-step", "choose");
    // The guest record and the letter below are simply there, never hidden for an entrance; the hero does not move at load.
    await expect(record(page)).toHaveAttribute("data-stage", "rest");
    await expect(letter(page)).toHaveAttribute("data-stage", "rest");
    expect(await page.locator("[data-card]").evaluate((el) => el.getAnimations().length)).toBe(0);
    await d.getByRole("button", { name: "Reserve", exact: true }).click();
    await expect(d.getByText("Your room is reserved.")).toBeVisible();
    await d.getByRole("button", { name: "See the day you arrive" }).click();
    await expect(d.getByText("Room 304", { exact: true })).toBeVisible();
    await expect(d.getByRole("img", { name: /brass key/ })).toHaveCSS("opacity", "1");
    await d.getByRole("button", { name: "Book another stay" }).click();
    await expect(d.getByText("The Garden Room", { exact: true })).toBeVisible();
    // The total and the signature arrive without movement.
    await d.getByLabel("Depart", { exact: true }).selectOption({ index: 6 });
    await expect(d.getByText("£2,695 for 7 nights")).toBeVisible();
    await letter(page).getByRole("button", { name: "Sign", exact: true }).click();
    expect(await letter(page).getByText("Anna", { exact: true }).evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/^inset\(0px( 0px)*\)$|^none$/);
    expect(await shift(page)).toBeLessThan(0.02);
  });
});

test.describe("hospitality benchmark · phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test("the booking example is a phone flow: in the first screen, thumb-sized controls, every state reachable with its own buttons, nothing overflows", async ({ page }) => {
    await open(page);
    const d = demo(page);
    const box = await d.boundingBox();
    expect((box?.y ?? 0) + (box?.height ?? 0), "all of it, controls included, is in the first screen").toBeLessThanOrEqual(844);
    expect(box?.height ?? 0, "all of it fits one screen").toBeLessThanOrEqual(560);
    expect(box?.width ?? 0).toBeLessThanOrEqual(390);
    // It rests on the booking: the visitor presses Reserve, without scrolling for it.
    await page.waitForTimeout(2000);
    await expect(d).toHaveAttribute("data-step", "choose");
    await expect(d.getByRole("button", { name: "Reserve", exact: true })).toBeInViewport({ ratio: 1 });
    for (const name of ["reserve", "arrive", "choose", "reserve", "choose"] as const) {
      await toState(page, name, "tap");
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "no horizontal page overflow").toBeLessThanOrEqual(1);
      // Every control in the visible state is at least 44px tall, and the way back is there on a phone too.
      const small = await d.evaluate((el) =>
        [...el.querySelectorAll("button, select")]
          .filter((e) => !e.closest("[inert]"))
          .filter((e) => getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0)
          .filter((e) => e.getBoundingClientRect().height < 44).length,
      );
      expect(small, name).toBe(0);
      if (name === "reserve") await expect(d.getByRole("button", { name: "Change dates" })).toBeVisible();
      if (name === "arrive") await expect(d.getByRole("button", { name: "Book another stay" })).toBeVisible();
      expect(await collisions(d), name).toEqual([]);
      expect(await band(d), `${name}: space under the state`).toBeLessThanOrEqual(24);
    }
    expect((await d.boundingBox())?.height, "the frame never changes size").toBe(box?.height);

    // The guest note and the thank-you letter: every button a full fingertip in both directions, before and after.
    for (const [region, press] of [[record(page), "Approve"], [letter(page), "Sign"]] as const) {
      await region.getByRole("button", { name: press, exact: true }).scrollIntoViewIfNeeded();
      await page.waitForTimeout(900);
      expect(await smallTargets(region), press).toEqual([]);
      await region.getByRole("button", { name: press, exact: true }).tap();
      expect(await smallTargets(region), `${press}, then Undo`).toEqual([]);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "no horizontal page overflow with the letter signed").toBeLessThanOrEqual(1);
  });

  for (const width of [320, 360, 375, 390, 430]) {
    test(`at ${width}px: in the first screen, no overflow and no collisions in any state, with the default and a seven-night stay`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await open(page);
      const d = demo(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      const box = await d.boundingBox();
      expect(box?.height ?? 0).toBeLessThanOrEqual(560);
      expect((box?.y ?? 0) + (box?.height ?? 0), "the demonstration and its controls are inside the first screen").toBeLessThanOrEqual(844);
      await expect(d.getByRole("button", { name: "Reserve", exact: true })).toBeInViewport({ ratio: 1 });
      for (const stay of ["default", "seven nights"] as const) {
        if (stay === "seven nights") await longStay(page);
        for (const state of ["choose", "reserve", "arrive"] as const) {
          await toState(page, state);
          await page.waitForTimeout(400);
          expect(await collisions(d), `${stay}, ${state}`).toEqual([]);
          // No empty band under any state (the photograph takes the room instead).
          expect(await band(d), `${stay}, ${state}: space under the state`).toBeLessThanOrEqual(24);
        }
        await toState(page, "choose");
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    });
  }
});

test.describe("hospitality benchmark · tablet", () => {
  for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }]) {
    test(`at ${viewport.width} × ${viewport.height} the booking panel is in the first screen and the card fills its column`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page);
      const d = demo(page);
      await expect(d.getByRole("button", { name: "Reserve", exact: true })).toBeInViewport({ ratio: 1 });
      const box = (await d.boundingBox())!;
      expect(box.y + box.height, "the whole card is in the first screen").toBeLessThanOrEqual(viewport.height);
      // No empty third: the card and the copy share the width, or the card takes all of it.
      const copy = (await page.locator("#hosp-title").boundingBox())!;
      const used = box.x + box.width - Math.min(box.x, copy.x);
      expect(used / (viewport.width - 48), "share of the content width in use").toBeGreaterThan(0.95);
      for (const state of ["reserve", "arrive", "choose"] as const) {
        await toState(page, state);
        await page.waitForTimeout(400);
        expect(await collisions(d), state).toEqual([]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    });
  }
});

test.describe("hospitality benchmark · accessibility", () => {
  for (const [label, viewport] of [["1440", { width: 1440, height: 900 }], ["390", { width: 390, height: 844 }]] as const) {
    test(`no axe violations at ${label}, at rest and with the note approved and the letter signed`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page);
      await page.waitForTimeout(700);
      expect(await axe(page)).toEqual([]);
      await record(page).getByRole("button", { name: "Approve" }).click();
      await letter(page).getByRole("button", { name: "Sign", exact: true }).click();
      // Judged at rest: the record's and the letter's entrances (opacity) have finished.
      // The signed lines mount a frame or two after the click, and the letter settles when first
      // seen, so wait until nothing finite has been running for two checks 400ms apart.
      const atRest = () => page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).every((a) => a.playState !== "running"));
      await expect.poll(async () => (await atRest()) && (await page.waitForTimeout(400), await atRest()), { timeout: 15_000 }).toBe(true);
      expect(await axe(page)).toEqual([]);
    });

    test(`no axe violations at ${label} with reduced motion, in every state`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page);
      for (const name of ["choose", "reserve", "arrive"] as const) {
        await toState(page, name);
        await page.waitForTimeout(150);
        expect(await axe(page), name).toEqual([]);
      }
    });
  }
});

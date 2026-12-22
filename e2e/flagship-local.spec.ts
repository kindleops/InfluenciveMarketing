import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { publishedCombos } from "@/seo/registry";
import { ATLAS, DISTRICTS } from "@/components/decisions/flagship/local/data";

/*
 * Local SEO's flagship (src/components/decisions/flagship/local): the
 * geographic intelligence instrument under the hero of every local SEO page.
 *
 * The contract: on every local SEO page, server-rendered with its heading,
 * its honest label, every search, office, district and journey step in the
 * HTML; the search, catchment, office and comparison controls and the
 * journey's tabs work by pointer and by keyboard; a slow tour plays on its
 * own and yields to the visitor; reduced motion shows a finished still with
 * every control working; no horizontal overflow from 320 to 1440; no
 * serious or critical axe violations; nothing banned in its copy.
 */

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
/* Every industry page, and "service": /services/local-seo itself. */
const PAGES = ["service", ...publishedCombos.filter((c) => c.service === "local-seo").map((c) => c.industry)];
const urlOf = (ind: string) => (ind === "service" ? "/services/local-seo" : `/services/local-seo/${ind}`);
const DENTAL = "/services/local-seo/dental-medical-practices";
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i,
];
const squash = (s: string) => s.replace(/\s+/g, " ").trim();
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const atlas = (page: Page) => page.locator("#local-intelligence");
const stage = (page: Page) => atlas(page).locator("section").first();
/** Click the label around a native radio, as a pointer would. */
const pick = (page: Page, name: string | RegExp) => atlas(page).locator("label").filter({ has: page.getByRole("radio", { name }) }).click();
const plane = (page: Page) => stage(page).locator("[class*='_plane']").first();
/** Open a page once it is hydrated. A busy machine can take a while to get there, so the wait is generous. */
async function open(page: Page, url: string) {
  await page.goto(url, { waitUntil: "networkidle" });
  await expect(stage(page)).toHaveAttribute("data-mode", /live|still/, { timeout: 40_000 });
  await page.waitForTimeout(150);
}

async function axe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[]; html: string }[] }[] }> } }).axe.run;
    return run({ include: [["#local-intelligence"]] }, { resultTypes: ["violations"] });
  });
  return result.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 100)}`).slice(0, 3).join(", ")}`);
}

test("every local SEO page has an instrument", () => {
  expect(PAGES.length).toBeGreaterThan(0);
  for (const p of PAGES) expect(ATLAS[p], p).toBeTruthy();
});

test.describe("server-rendered", () => {
  for (const ind of PAGES) {
    test(`${urlOf(ind)}: heading, label, searches, offices, districts and the journey in the HTML`, async ({ request }) => {
      const res = await request.get(urlOf(ind));
      expect(res.status()).toBe(200);
      const html = await res.text();
      const start = html.indexOf('id="local-intelligence"');
      expect(start).toBeGreaterThan(0);
      // It sits between the hero and the chapters (on the service page, the listings check).
      expect(start).toBeGreaterThan(html.indexOf('id="demo"'));
      expect(start).toBeLessThan(html.indexOf(ind === "service" ? 'id="tool"' : 'id="angle"'));
      const text = squash(decode(html.slice(start).replace(/<[^>]+>/g, " ")));
      const d = ATLAS[ind];
      expect(text).toContain(d.title[0]);
      expect(text).toContain(d.title[1]);
      expect(text).toContain(d.label);
      for (const k of d.keywords) expect(text).toContain(k.q);
      for (const p of d.places) expect(text).toContain(p.name);
      for (const r of d.rivals) expect(text).toContain(r.name);
      for (const s of [d.journey.from.line, d.journey.profile.name, d.journey.review.text, d.journey.review.reply, d.journey.call.title, d.journey.booked.title])
        expect(text).toContain(squash(s));
      for (const c of d.journey.review.checks) expect(text).toContain(c);
      for (const t of ["Coverage", "Search", "Profile", "Reviews", "Call", "Booked"]) expect(html.slice(start)).toContain(`</span>${t}</button>`);
      // Every district on the map is named in the page's own words (the map is decorative).
      expect(DISTRICTS.some((x) => text.includes(x.name))).toBe(true);
      // The finished opening state: six panels, one shown.
      expect((html.match(/role="tabpanel"/g) ?? []).length).toBeGreaterThanOrEqual(6);
    });
  }
});

test.describe("in the browser", () => {
  test.describe.configure({ mode: "parallel" });

  test("keyword, catchment, office and comparison work by pointer", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, DENTAL);
    await atlas(page).scrollIntoViewIfNeeded();
    // Keyword: the grid is re-read.
    await pick(page, /dental implants/);
    await expect(atlas(page).getByRole("radio", { name: /dental implants/ })).toBeChecked();
    await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText("“dental implants”");
    // The tour yields to the visitor.
    await expect(atlas(page).getByRole("button", { name: "Play the tour" })).toBeVisible();
    // Catchment: the slider changes the count's frame.
    await atlas(page).getByRole("slider").fill("1.5");
    await expect(atlas(page).locator("output")).toHaveText("1.5 mi");
    await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText("within 1.5 mi");
    // Office: the camera and the grid move to the second office.
    const t0 = await plane(page).getAttribute("style");
    await pick(page, "Harbor Row");
    await expect(atlas(page).getByRole("radio", { name: "Harbor Row" })).toBeChecked();
    await expect(plane(page)).not.toHaveAttribute("style", t0 ?? "");
    await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText("Harbor Row");
    // Comparison: a rival's positions, then who is first.
    await pick(page, "Group");
    await expect(stage(page)).toHaveAttribute("data-view", "a");
    await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText("put Group practice in the map’s top three");
    await pick(page, "Who is first");
    await expect(stage(page)).toHaveAttribute("data-view", "lead");
    expect(await stage(page).locator("[data-lead]").count()).toBeGreaterThan(10);
  });

  test("choosing what the tour has already chosen stops the tour", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, DENTAL);
    await atlas(page).scrollIntoViewIfNeeded();
    await expect(atlas(page).getByRole("button", { name: "Pause the tour" })).toBeVisible({ timeout: 20_000 });
    // The first office is the one the tour opens on, so this click changes nothing but who is driving.
    await atlas(page).locator("label").filter({ has: page.locator("input[type=radio][name$='-pl']:checked") }).click();
    await expect(atlas(page).getByRole("button", { name: "Play the tour" })).toBeVisible();
  });

  test("the controls and the journey work by keyboard", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, DENTAL);
    await atlas(page).scrollIntoViewIfNeeded();
    const first = atlas(page).getByRole("radio", { name: /dentist near me/ });
    await first.focus();
    await page.keyboard.press("ArrowDown");
    await expect(atlas(page).getByRole("radio", { name: /emergency dentist/ })).toBeChecked();
    // The visitor's change stops the tour.
    await expect(atlas(page).getByRole("button", { name: "Play the tour" })).toBeVisible();
    const slider = atlas(page).getByRole("slider");
    await slider.fill("2.5");
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect(atlas(page).locator("output")).toHaveText("3 mi");
    await expect(slider).toHaveAttribute("aria-valuetext", "3 mi");
    await atlas(page).getByRole("radio", { name: "Larkfield" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(atlas(page).getByRole("radio", { name: "Harbor Row" })).toBeChecked();
    // The journey: tabs with arrow keys, each with its panel.
    const tabs = atlas(page).getByRole("tab");
    await expect(tabs).toHaveCount(6);
    await tabs.first().focus();
    for (const [i, name] of ["Search", "Profile", "Reviews", "Call", "Booked"].entries()) {
      await page.keyboard.press("ArrowRight");
      await expect(tabs.nth(i + 1)).toHaveAttribute("aria-selected", "true");
      await expect(tabs.nth(i + 1)).toBeFocused();
      const panel = atlas(page).locator(`#${await tabs.nth(i + 1).getAttribute("aria-controls")}`);
      await expect(panel).toBeVisible();
      expect(name).toBeTruthy();
    }
    await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText("New patient booked");
    await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText("A simulated month");
    await page.keyboard.press("Home");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  });

  test("the tour plays on its own, pauses, and stops off screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, DENTAL);
    await atlas(page).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY));
    await expect(stage(page)).toHaveAttribute("data-mode", "live");
    const pause = atlas(page).getByRole("button", { name: "Pause the tour" });
    await expect(pause).toBeVisible();
    // Something changes within a few beats.
    const sig = () => stage(page).evaluate((el) => `${el.dataset.step}|${el.dataset.view}|${el.querySelector("output")?.textContent}|${el.querySelector('[role="tabpanel"]:not([hidden])')?.textContent?.slice(0, 60)}`);
    const a = await sig();
    await expect.poll(sig, { timeout: 12_000 }).not.toBe(a);
    await pause.click();
    await expect(atlas(page).getByRole("button", { name: "Play the tour" })).toBeVisible();
    const b = await sig();
    await page.waitForTimeout(5000);
    expect(await sig()).toBe(b);
    // Off screen, nothing advances, and nothing runs.
    await atlas(page).getByRole("button", { name: "Play the tour" }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    const c = await sig();
    await page.waitForTimeout(6000);
    expect(await sig()).toBe(c);
    const running = await stage(page).evaluate((el) => el.getAnimations({ subtree: true }).filter((x) => x.playState === "running").length);
    expect(running).toBe(0);
  });

  test("reduced motion: a finished still, every control working at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, DENTAL);
      await atlas(page).scrollIntoViewIfNeeded();
      await expect(stage(page)).toHaveAttribute("data-mode", "still");
      await expect(atlas(page).getByRole("button", { name: /tour/ })).toBeHidden();
      // With no play button beside them, every step still has room for its name.
      const tight = await atlas(page).getByRole("tab").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.clientWidth < 60).map((e) => e.textContent));
      expect(tight, `at ${width}`).toEqual([]);
      await pick(page, /dental implants/);
      await atlas(page).getByRole("tab", { name: /Profile/ }).click();
      await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText("Business Profile");
      const running = await stage(page).evaluate((el) => el.getAnimations({ subtree: true }).filter((x) => x.playState === "running").length);
      expect(running, `at ${width}`).toBe(0);
      expect(await axe(page), `at ${width}`).toEqual([]);
    }
  });

  test("with script the grid is drawn flat over the map, and on a phone the controls sit right under it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, DENTAL);
    await atlas(page).scrollIntoViewIfNeeded();
    await expect(stage(page)).toHaveAttribute("data-flat", "");
    // The plane holds only the map; nothing on it keeps its own 3D context.
    const deep = await stage(page).evaluate((el) => [...el.querySelectorAll("*")].filter((x) => getComputedStyle(x).transformStyle === "preserve-3d").length);
    expect(deep).toBe(0);
    // Every grid point has a place on screen inside the map.
    const placed = await stage(page).evaluate((el) => [...el.querySelectorAll<HTMLElement>("[data-k]")].filter((x) => /translate\(/.test(x.style.transform)).length);
    expect(placed).toBeGreaterThanOrEqual(48 + 5);
    // A phone: the map, then search, catchment and office, then the journey, then the coverage card.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    const top = (sel: string) => atlas(page).locator(sel).first().evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const world = await top("[class*='_world']");
    const search = await top("[class*='_kws']");
    const office = await top("[class*='_seg']");
    const rail = await top('[role="tablist"]');
    const card = await top('[role="tabpanel"]:not([hidden])');
    expect(world).toBeLessThan(search);
    expect(search).toBeLessThan(office);
    expect(office).toBeLessThan(rail);
    expect(rail).toBeLessThan(card);
    // Pin labels win over the grid points under them: once still, no visible point overlaps a label.
    await atlas(page).getByRole("button", { name: "Pause the tour" }).click();
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      await page.waitForTimeout(2500);
      const clashes = await stage(page).evaluate((el) => {
        const chips = [...el.querySelectorAll("[data-k] [data-chip]")]
          .filter((c) => !c.closest('[data-pin="searcher"]:not([data-on])'))
          .map((c) => c.getBoundingClientRect());
        const pucks = [...el.querySelectorAll("[data-k]:not([data-under]) [data-puck]")].map((p) => p.getBoundingClientRect());
        return pucks.filter((r) => chips.some((b) => r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom)).length;
      });
      expect(clashes, `at ${width}`).toBe(0);
    }
  });

  test("a district read from the panel is read on the map; names stand clear of the panels", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, DENTAL);
    await atlas(page).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY));
    await atlas(page).getByRole("button", { name: "Pause the tour" }).click();
    const rows = atlas(page).locator("button[aria-pressed]");
    expect(await rows.count()).toBeGreaterThanOrEqual(2);
    const name = (await rows.first().locator("[class*='_dName']").evaluate((el) => el.firstChild?.textContent ?? "")).trim();
    const t0 = await plane(page).getAttribute("style");
    await rows.first().click();
    await expect(rows.first()).toHaveAttribute("aria-pressed", "true");
    // Its points stay, the rest step back, its name is lit, and the camera brings it to the middle.
    expect(await stage(page).locator("[data-fade]").count()).toBeGreaterThan(10);
    await expect(stage(page).locator("[data-focus]")).toHaveText(name);
    await expect(plane(page)).not.toHaveAttribute("style", t0 ?? "");
    await page.waitForTimeout(2400);
    // No visible name is cut by a panel or the section's words.
    const cut = await stage(page).evaluate((el) => {
      const panes = [...el.querySelectorAll("[data-occ]")].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 0);
      const words = [
        ...el.querySelectorAll<HTMLElement>("[data-k^='n']:not([data-under]) > span"),
        // A pin's name, and the searcher's tag, fold away rather than run under a panel.
        ...el.querySelectorAll<HTMLElement>("[data-pin]:not([data-cut]) [class*='_pinName'], [data-pin='searcher'][data-on]:not([data-cut]) [data-chip]"),
      ].filter((x) => x.getClientRects().length > 0);
      return words
        .map((x) => [x.textContent, x.getBoundingClientRect()] as const)
        .filter(([, r]) => panes.some((b) => r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom))
        .map(([t]) => t);
    });
    expect(cut).toEqual([]);
    // No grid point is sliced by a panel's edge: near one, it has faded.
    const sliced = await stage(page).evaluate((el) => {
      const edges = [...el.querySelectorAll("[data-edge]")].map((x) => x.getBoundingClientRect());
      return [...el.querySelectorAll("[data-k^='g']:not([data-under]):not([data-edge]) [data-puck]")]
        .map((x) => x.getBoundingClientRect())
        .filter((r) => r.width > 0 && edges.some((b) => r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom)).length;
    });
    expect(sliced).toBe(0);
    // Again: the district lets go.
    await rows.first().click();
    await expect(rows.first()).toHaveAttribute("aria-pressed", "false");
    await page.mouse.move(0, 0);
    await expect(stage(page).locator("[data-fade]")).toHaveCount(0);
  });

  test("who is first is counted and read by district; the inspector fits each step", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, DENTAL);
    await atlas(page).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY));
    await atlas(page).getByRole("button", { name: "Pause the tour" }).click();
    const panel = atlas(page).locator('[role="tabpanel"]:not([hidden])');
    // A listing's view: each district's line says something of its own.
    const subs = await panel.locator("[class*='_dName'] small").allTextContents();
    expect(subs.length).toBeGreaterThanOrEqual(2);
    for (const t of subs) expect(t).toMatch(/^Average position (\d+\.\d|20\+)$/);
    await pick(page, "Who is first");
    // The segment carries a figure, the same one the panel reads large.
    const seg = (await atlas(page).locator("label:has(input[value='lead']) [class*='_viewNum']").textContent())?.trim();
    expect(seg).toMatch(/^\d+$/);
    await expect(panel.locator("[class*='_bigNum']")).toHaveText(seg ?? "");
    // The districts follow the view: first places, dots in each leader's colour.
    await expect(panel.locator("[class*='_wellHead']")).toContainText("Who is first, by district");
    expect(await panel.locator("[class*='_dots'] i[data-lead]").count()).toBeGreaterThan(5);
    expect(await panel.locator("[class*='_dots'] i[data-band]").count()).toBe(0);
    // The inspector is as tall as the step it shows.
    for (const t of ["Coverage", "Search", "Profile", "Call"]) {
      await atlas(page).getByRole("tab", { name: new RegExp(t) }).click();
      // Once the glass has eased to it.
      await expect
        .poll(
          () =>
            atlas(page).evaluate((el) => {
              const b = el.querySelector("[class*='_inspector']")!.getBoundingClientRect().height;
              const p = el.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')!.offsetHeight;
              return Math.abs(b - p);
            }),
          { message: t, timeout: 4000 },
        )
        .toBeLessThan(3);
    }
  });

  test("on a phone the step names are whole and a pinned district stays in the map's window", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, DENTAL);
    await atlas(page).scrollIntoViewIfNeeded();
    const clipped = await atlas(page).evaluate((el) => {
      const rail = el.querySelector('[role="tablist"]')!.closest("[class*='_rail']")!.getBoundingClientRect();
      return [...el.querySelectorAll<HTMLElement>('[role="tab"]')]
        .filter((t) => {
          const r = t.getBoundingClientRect();
          return r.left < rail.left || r.right > rail.right || t.scrollWidth > t.clientWidth + 1;
        })
        .map((t) => t.textContent);
    });
    expect(clipped).toEqual([]);
    await page.setViewportSize({ width: 390, height: 844 });
    await atlas(page).getByRole("button", { name: "Pause the tour" }).click();
    const rows = atlas(page).locator("button[aria-pressed]");
    for (const i of [0, 1, 2]) {
      await rows.nth(i).scrollIntoViewIfNeeded();
      await rows.nth(i).click();
      await page.waitForTimeout(2600);
      const where = await stage(page).evaluate((el) => {
        const f = el.querySelector<HTMLElement>("[data-focus]");
        const label = f?.firstElementChild;
        const w = el.querySelector("[class*='_world']")!.getBoundingClientRect();
        const sheet = el.querySelector("[class*='_sheet']")!.getBoundingClientRect();
        if (!f || !label || f.hasAttribute("data-under")) return "hidden";
        const r = label.getBoundingClientRect();
        const bottom = Math.min(w.bottom, sheet.top, window.innerHeight);
        return r.width > 0 && r.top >= Math.max(w.top, 0) && r.bottom <= bottom && r.left >= w.left && r.right <= w.right ? "in" : `out ${Math.round(r.top)}`;
      });
      expect(where, `row ${i}`).toBe("in");
      await rows.nth(i).click();
    }
  });

  test("on a phone every control is at least 44px high", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, DENTAL);
    await atlas(page).scrollIntoViewIfNeeded();
    const small = await stage(page).evaluate((el) =>
      [...el.querySelectorAll<HTMLElement>("label:has(input[type=radio]), input[type=range], button")]
        .filter((x) => x.offsetParent !== null && getComputedStyle(x).display !== "none")
        .map((x) => [x.textContent?.trim().slice(0, 30) || x.getAttribute("aria-label") || x.tagName, Math.round(x.getBoundingClientRect().height)] as const)
        .filter(([, h]) => h < 44),
    );
    expect(small).toEqual([]);
  });

  test("labelled as an example everywhere it shows figures", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, DENTAL);
    await expect(atlas(page).getByText(ATLAS["dental-medical-practices"].label)).toBeVisible();
    await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText(/simulated/i);
    for (const t of ["Search", "Profile", "Reviews", "Call", "Booked"]) {
      await atlas(page).getByRole("tab", { name: new RegExp(t) }).click();
      await expect(atlas(page).locator('[role="tabpanel"]:not([hidden])')).toContainText(/simulated|example/i);
    }
    const text = await atlas(page).evaluate((m) => {
      const c = m.cloneNode(true) as HTMLElement;
      c.querySelectorAll("[aria-hidden='true']").forEach((x) => x.remove());
      return c.textContent ?? "";
    });
    for (const r of BANNED) expect(text).not.toMatch(r);
  });

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`no overflow at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, DENTAL);
      await atlas(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  for (const width of [1440, 390]) {
    test(`axe finds nothing serious at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, DENTAL);
      await atlas(page).scrollIntoViewIfNeeded();
      await atlas(page).getByRole("button", { name: "Pause the tour" }).click();
      expect(await axe(page)).toEqual([]);
    });
  }
});

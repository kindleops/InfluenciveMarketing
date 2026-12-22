import path from "node:path";
import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";

const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");

/* Messages the environment produces, not the site: software-GL driver
   chatter on GPU-less machines. Anything else fails the run. */
const ENV_NOISE = [/swiftshader/i, /GPU stall/i, /GroupMarkerNotSet/i, /WebGL/i, /was preloaded using link preload but not used/i];

function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (m: ConsoleMessage) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    const text = m.text();
    if (ENV_NOISE.some((r) => r.test(text))) return;
    problems.push(`${m.type()}: ${text}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
}

/** Scroll the whole page in steps so every reveal and lazy scene runs. */
async function traverse(page: Page, step = 600) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += step) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(600);
}

/** Wait until every finite animation (entrances, fades) has finished, so an
 *  audit never samples text halfway through fading in. */
async function settle(page: Page) {
  await page.waitForFunction(
    () => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity),
    undefined,
    { timeout: 10_000 },
  );
}

async function routes(page: Page) {
  const res = await page.request.get("/sitemap.xml");
  expect(res.ok()).toBeTruthy();
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

test.describe("home page", () => {
  test("loads without console, hydration or page errors", async ({ page }) => {
    await skipIntro(page);
    const problems = watchConsole(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: /AI that does the work/ })).toBeVisible();
    await traverse(page);
    expect(problems.filter((p) => /hydrat/i.test(p)), "hydration").toEqual([]);
    expect(problems).toEqual([]);
  });

  for (const vp of [
    { width: 1920, height: 1080 },
    { width: 1280, height: 800 },
    { width: 820, height: 1180 },
    { width: 390, height: 844 },
  ]) {
    test(`no horizontal overflow at ${vp.width}px`, async ({ page }) => {
      await skipIntro(page);
      await page.setViewportSize(vp);
      await page.goto("/", { waitUntil: "networkidle" });
      await traverse(page, 700);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("the pillars switch between Build, Automate and Grow", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const tabs = page.getByRole("tablist", { name: "Pillars" });
    await tabs.scrollIntoViewIfNeeded();
    await expect(tabs.getByRole("tab", { name: /Automate/ })).toHaveAttribute("aria-selected", "true");
    await tabs.getByRole("tab", { name: /Build/ }).click();
    await expect(tabs.getByRole("tab", { name: /Build/ })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#pillar-panel")).toContainText("Web applications");
    await page.keyboard.press("ArrowDown");
    await expect(tabs.getByRole("tab", { name: /Automate/ })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#pillar-panel").getByRole("link", { name: /Explore Automate/ })).toHaveAttribute("href", "/automate");
  });

  test("the intelligence engine runs its stages and the workflow switches routes", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });

    // Hero: the run moves through its stages on its own…
    const stages = page.getByRole("list", { name: "Stages of the run" });
    await expect(stages.getByRole("button", { name: "Interpret" })).toHaveAttribute("aria-current", "step", { timeout: 15_000 });
    // …and a visitor can jump to any stage, which pauses it there.
    await stages.getByRole("button", { name: "Permissions" }).click();
    const engine = page.getByRole("group", { name: /Example run/ });
    await expect(engine.getByText("email.send", { exact: true })).toBeVisible();
    await expect(engine.getByText("Needs a person", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Play the example run" })).toBeVisible();
    // Its stages show real records: the contact it read and the Slack
    // approval the email waited on.
    await stages.getByRole("button", { name: "Retrieve" }).click();
    // The contact is drawn in HubSpot's own window.
    await expect(engine.locator("[data-app='HubSpot']").getByText("Dana Ortiz", { exact: true })).toBeVisible();
    await expect(engine.getByText("Mid-market fit: 50–500 staff, ops-heavy teams.")).toBeVisible();
    await stages.getByRole("button", { name: "Execute" }).click();
    await expect(engine.getByText("#sales-approvals")).toBeVisible();
    await expect(engine.getByText("Approved by sales lead")).toBeVisible();

    // Automation: choosing the request changes which route is lit.
    const flow = page.getByRole("radiogroup", { name: "Run the workflow with" });
    await flow.scrollIntoViewIfNeeded();
    const steps = page.locator("section[aria-labelledby='flow-title'] ol li[data-on]");
    await expect(steps.filter({ hasText: "Owner reviews" })).toHaveCount(1);
    await flow.getByRole("radio", { name: "Routine question" }).click();
    await expect(flow.getByRole("radio", { name: "Routine question" })).toHaveAttribute("aria-checked", "true");
    await expect(steps.filter({ hasText: "Draft answer" })).toHaveCount(1);
    await expect(steps.filter({ hasText: "Owner reviews" })).toHaveCount(0);
    // It is a builder canvas: each node names its app and operation, shows
    // what went in and out, and the skipped branch says so.
    const canvas = page.locator("section[aria-labelledby='flow-title']");
    await expect(canvas.locator("li[data-node='review']")).toHaveAttribute("data-st", "skipped");
    await expect(canvas.locator("li[data-node='draft']")).toContainText("Integrations FAQ");
    await expect(canvas.locator("li[data-node='enrich']")).toContainText("HubSpot");
    await expect(canvas.locator("li[data-node='trigger'] svg").first()).toBeVisible();
    // Switching back re-runs the high-value branch through the Slack approval.
    await flow.getByRole("radio", { name: "High-value lead" }).click();
    await expect(canvas.locator("li[data-node='review']")).toContainText("Approve");
    await expect(canvas.locator("li[data-node='review']")).toHaveAttribute("data-st", "done", { timeout: 15_000 });
    await expect(canvas.locator("li[data-node='deal']")).toHaveAttribute("data-st", "done", { timeout: 10_000 });
    await expect(canvas.getByText(/^Succeeded/)).toBeVisible();

    // Finale: the closing question follows the headline directly. The
    // rising-chart illustration that used to settle here was removed (Phase II
    // immediate fixes: decorative charts read as invented results).
    const cta = page.locator("section[aria-labelledby='cta-title']");
    await cta.scrollIntoViewIfNeeded();
    await expect(cta.getByText("What do you need help with?")).toBeVisible();
    await expect(cta.getByRole("link", { name: "Start a Project" })).toBeVisible();
  });

  test("the team switcher responds to pointer and keyboard", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const list = page.getByRole("tablist", { name: "Teams" });
    await list.scrollIntoViewIfNeeded();
    const tabs = list.getByRole("tab");
    await expect(tabs).toHaveCount(6);
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#team-panel")).toContainText("Triage and routing");
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(2)).toBeFocused();
    await expect(page.locator("#team-panel")).toContainText("Document intake");
    await page.keyboard.press("End");
    await expect(tabs.nth(5)).toHaveAttribute("aria-selected", "true");
    // Each job opens a live work surface: example items arrive, are read and
    // enriched, and are routed; anything outside the rules waits for a person.
    const panel = page.locator("#team-panel");
    await tabs.nth(0).click();
    const surface = panel.getByRole("region", { name: "Example work: Inbound qualification" });
    await surface.scrollIntoViewIfNeeded();
    await expect(surface.locator("li[data-stage='4']").first()).toBeVisible({ timeout: 15_000 });
    // It opens on the finished example, never an empty panel, and as items
    // arrive no company is ever on screen twice.
    const names = () => surface.locator("li [class*='who']").allTextContents();
    expect((await names()).length).toBe(3);
    for (let i = 0; i < 4; i++) {
      const now = await names();
      expect(new Set(now).size, `distinct companies: ${now.join(", ")}`).toBe(now.length);
      await page.waitForTimeout(1_200);
    }
    // The held item waits on a person; approving it routes it.
    const approve = surface.getByRole("button", { name: "Approve" }).first();
    await expect(approve).toBeVisible({ timeout: 20_000 });
    await approve.click();
    await expect(surface.locator("li[data-approved]").first()).toContainText("Offer sent", { timeout: 5_000 });
    // Pause holds the surface.
    await surface.getByRole("button", { name: "Pause the example" }).click();
    const stages = () => surface.locator("li").evaluateAll((ls) => ls.map((l) => `${l.textContent}|${l.getAttribute("data-stage")}`).join());
    const held = await stages();
    await page.waitForTimeout(2_000);
    expect(await stages()).toBe(held);
    // Choosing another job swaps the surface, with the person it answers to.
    // Paused or not, it opens on that job's finished example, counts from
    // there, and plays.
    const brief = panel.getByRole("button", { name: /^Research briefs/ });
    await brief.click();
    await expect(brief).toHaveAttribute("aria-pressed", "true");
    const briefs = panel.getByRole("region", { name: "Example work: Research briefs" });
    await expect(briefs).toBeVisible();
    // The person it answers to is named once, on the chosen job.
    await expect(brief.getByText("The rep edits and owns the brief.")).toBeVisible();
    await expect(panel.getByRole("region")).toHaveCount(1);
    await expect(briefs.getByRole("button", { name: "Pause the example" })).toBeVisible();
    await expect(briefs.locator("li")).toHaveCount(3);
    await expect(briefs.locator("[class*='sStats']")).toContainText("2 handled");
    // A new team does the same, even straight after a pause.
    await briefs.getByRole("button", { name: "Pause the example" }).click();
    await tabs.nth(3).click();
    const invoices = panel.getByRole("region", { name: "Example work: Invoice matching" });
    await expect(invoices.locator("li")).toHaveCount(3);
    await expect(invoices.getByRole("button", { name: "Pause the example" })).toBeVisible();
    await expect.poll(() => invoices.locator("li").first().getAttribute("data-stage"), { timeout: 5_000 }).not.toBe("4");
    // Beside the queue, the job's own tools: real apps in tabs, one open.
    const desk = panel.locator("[class*='desk']").first();
    for (const app of ["Gmail", "Airtable", "QuickBooks", "Slack"]) await expect(desk).toContainText(app);
    await expect(desk.locator("[class*='win']").first()).toBeVisible();
    await expect(invoices).toContainText("Touches Gmail, Airtable, QuickBooks, Slack.");
  });

  test("the homepage demonstrations carry material, not neon", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    // No colored glow anywhere in the hero, the pillars, the team workspace,
    // the workflow canvas, the integrations hub, the flows or the FAQ:
    // shadows are neutral, color stays in 1px rules, and moving marks are
    // not tinted. The FAQ's answers carry no glowing orb: no colored
    // gradient, no blur, no tinted rim.
    const faq = page.locator("section[aria-labelledby='faq-title'] details").first();
    await faq.locator("summary").click();
    await faq.locator("summary").hover();
    const scan = () =>
      page.evaluate(() => {
        const ids = ["hero-title", "build-title", "teams-title", "flow-title", "int-title", "flows-title", "faq-title"];
        const sel = ids.map((id) => `section[aria-labelledby='${id}'] *`).join(",");
        const out: string[] = [];
        const colored = (c: string) => {
          const n = c.match(/[\d.]+/g)!.map(Number);
          const a = n.length > 3 ? n[3] : 1;
          return a > 0.1 && Math.max(n[0], n[1], n[2]) - Math.min(n[0], n[1], n[2]) > 40;
        };
        // The premium layer's frame (components/premium GlowFrame: the frame and
        // its lit edge, the first child) is allowed its light: founder decision,
        // 17 Dec 2026 (docs/handoff/FOUNDER-DECISIONS.md, "Glow"). The
        // demonstrations inside it are still scanned.
        const edge = "span[aria-hidden='true'][class*='edge']:first-child";
        const premium = (el: Element) => el.matches(edge) || !!el.querySelector(`:scope > ${edge}`);
        for (const el of document.querySelectorAll(sel)) {
          const cs = getComputedStyle(el);
          const name = `${el.tagName}.${el.getAttribute("class") ?? ""}`;
          if (premium(el)) continue;
          for (const m of cs.boxShadow.matchAll(/(rgba?\([^)]+\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px[^,]*/g)) {
            if (!m[0].includes("inset") && Number(m[4]) >= 6 && colored(m[1])) out.push(`${name} box-shadow ${m[0]}`);
          }
          for (const m of cs.filter.matchAll(/drop-shadow\((rgba?\([^)]+\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/g)) {
            if (Number(m[4]) >= 2 && colored(m[1])) out.push(`${name} filter ${m[0]}`);
          }
          if (el.closest("section[aria-labelledby='faq-title']")) {
            for (const pseudo of [null, "::before", "::after"]) {
              const ps = getComputedStyle(el, pseudo);
              for (const c of ps.backgroundImage.match(/rgba?\([^)]+\)/g) ?? []) if (colored(c)) out.push(`${name}${pseudo ?? ""} gradient ${c}`);
              for (const c of ps.boxShadow.match(/rgba?\([^)]+\)/g) ?? []) if (colored(c)) out.push(`${name}${pseudo ?? ""} shadow ${c}`);
              if (/blur/.test(ps.filter)) out.push(`${name}${pseudo ?? ""} filter ${ps.filter}`);
            }
          }
          // Pillar art and the integrations hub: anything that moves is neutral.
          if (el instanceof SVGElement && cs.animationName !== "none" && el.closest("section[aria-labelledby='build-title'], section[aria-labelledby='int-title']")) {
            for (const c of [cs.stroke, cs.fill]) if (c.startsWith("rgb") && colored(c)) out.push(`${name} moving ${c}`);
          }
        }
        return out.slice(0, 8);
      });
    expect(await scan(), "colored glows").toEqual([]);
    // Every pillar's scene, not only the one that opens.
    const tabs = page.getByRole("tablist", { name: "Pillars" }).getByRole("tab");
    for (const i of [0, 2]) {
      await tabs.nth(i).click();
      await page.waitForTimeout(700);
      expect(await scan(), `colored glows with pillar ${i} chosen`).toEqual([]);
    }
  });

  for (const width of [320, 390]) {
    test(`phone fit at ${width}px: the team work surface, its jobs and the hero pill stay inside the gutters`, async ({ page }) => {
      await skipIntro(page);
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/", { waitUntil: "networkidle" });
      // The hero pill: a full 44px target, inside the 20px gutters.
      const pill = (await page.locator("a[href='/answers/what-is-an-ai-agent']").first().boundingBox())!;
      expect(Math.round(pill.height)).toBeGreaterThanOrEqual(44);
      expect(pill.x).toBeGreaterThanOrEqual(19);
      expect(pill.x + pill.width).toBeLessThanOrEqual(width - 19);
      // Built with: the moving strip is clipped to the page and fades out at both
      // edges, so no name is shown cut against the screen edge.
      const strip = await page.getByRole("list", { name: "Technologies we build with" }).evaluate((el) => {
        const box = el.parentElement!;
        const r = box.getBoundingClientRect();
        const cs = getComputedStyle(box);
        return { x: r.x, right: r.right, overflow: cs.overflowX, mask: cs.maskImage || cs.getPropertyValue("-webkit-mask-image") };
      });
      expect(strip.overflow).toBe("hidden");
      expect(strip.mask, "the strip's edges fade").toMatch(/linear-gradient\(90deg, (rgba\(0, 0, 0, 0\)|transparent)/);
      expect(strip.x, "strip inside the page (left)").toBeGreaterThanOrEqual(0);
      expect(strip.right, "strip inside the page (right)").toBeLessThanOrEqual(width);
      // Teams: the work surface and every job row fit the column; rows are 44px targets.
      const panel = page.locator("#team-panel");
      await panel.scrollIntoViewIfNeeded();
      const sheet = (await panel.getByRole("region").boundingBox())!;
      expect(sheet.x).toBeGreaterThanOrEqual(19);
      expect(sheet.x + sheet.width).toBeLessThanOrEqual(width - 19);
      for (const b of await panel.locator("ul button").all()) {
        const row = (await b.evaluate((el) => {
          const r = el.closest("li")!.getBoundingClientRect();
          return { x: r.x, w: r.width, h: r.height };
        }))!;
        expect(row.h).toBeGreaterThanOrEqual(44);
        expect(row.x + row.w).toBeLessThanOrEqual(width - 19);
      }
      // Nothing in the work surface is cut short or ellipsized, and its controls are 44px.
      const cut = await panel.getByRole("region").evaluate((el) =>
        [...el.querySelectorAll("*")]
          .filter((n) => {
            const cs = getComputedStyle(n);
            if (cs.display === "none" || ![...n.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim())) return false;
            return (cs.textOverflow === "ellipsis" || cs.overflow !== "visible") && n.scrollWidth > n.clientWidth + 1;
          })
          .map((n) => n.textContent),
      );
      expect(cut, "cut text in the team surface").toEqual([]);
      for (const b of await panel.getByRole("region").getByRole("button").all()) {
        expect(Math.round((await b.boundingBox())!.height), "team surface control height").toBeGreaterThanOrEqual(44);
      }
      // The back-end code picture wraps its lines instead of cutting them at the
      // edge. Phones show one side of the engineering at a time: open the back end.
      const backEnd = page.locator("section[aria-labelledby='eng-title']").getByRole("button", { name: "Back end" });
      if (await backEnd.isVisible()) await backEnd.click();
      const code = page.locator("section[aria-labelledby='eng-title'] pre").first();
      await expect(code).toBeVisible();
      const fits = await code.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
      expect(fits, "code lines fit the panel").toBe(true);
    });
  }

  test("the automation theater plays flow after flow with a visible cursor, switches flows and pauses", async ({ page }) => {
    test.setTimeout(150_000);
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const theater = page.locator("section[aria-labelledby='flows-title'] [class*='theater']").first();
    await theater.scrollIntoViewIfNeeded();
    const scenes = theater.getByRole("group", { name: "Automation examples" });
    await expect(scenes.getByRole("button", { name: /Order to books/ })).toHaveAttribute("aria-pressed", "true");
    // The run log is never an empty box: it carries the previous run…
    const log = theater.locator("[class*='log'] ol li");
    expect(await log.count()).toBeGreaterThan(2);
    // …and the run advances on its own, its events landing in the log…
    await expect(log.last()).toContainText("Order #1042 placed", { timeout: 15_000 });
    // …a cursor works the screens, as in a screen recording…
    await expect(theater.locator("[class*='cursor'][data-on]")).toHaveCount(1, { timeout: 10_000 });
    // …and when the flow ends the next one plays, without a click.
    await expect(scenes.getByRole("button", { name: /Lead to meeting/ })).toHaveAttribute("aria-pressed", "true", { timeout: 60_000 });
    await expect(theater.getByRole("group", { name: "Steps of Lead to meeting" })).toBeVisible();
    await expect.poll(() => log.count(), { timeout: 15_000 }).toBeGreaterThan(1);
    // No run-length label and no window-control dots.
    await expect(theater.getByText(/machine time/)).toHaveCount(0);
    await expect(theater.locator("[class*='lights']")).toHaveCount(0);
    // Choosing a flow restarts the scene on that flow.
    await scenes.getByRole("button", { name: /Order to books/ }).click();
    await expect(scenes.getByRole("button", { name: /Order to books/ })).toHaveAttribute("aria-pressed", "true");
    // The store's screen shows the products themselves, drawn (no photos fetched).
    const win = theater.locator("[class*='layer'][data-role='in'] [class*='win']");
    await expect(win.locator("svg[data-product]").first()).toBeVisible({ timeout: 10_000 });
    // A step card brings its screen up: the Slack step shows the real Slack mark.
    const track = theater.getByRole("group", { name: "Steps of Order to books" });
    await track.getByRole("button", { name: /^Step 6,/ }).evaluate((b: HTMLElement) => b.click());
    await expect(track.getByRole("button", { name: /^Step 6,/ })).toHaveAttribute("aria-pressed", "true");
    await expect(win.locator("[data-mark='slack']").first()).toBeVisible({ timeout: 10_000 });
    await expect(track.locator("[data-mark='slack']")).toHaveCount(1);
    // Pause holds the frame.
    await theater.getByRole("button", { name: "Pause the examples" }).click();
    const held = await log.last().textContent();
    await page.waitForTimeout(2500);
    expect(await log.last().textContent()).toBe(held);
    await expect(theater.getByRole("button", { name: "Play the examples" })).toBeVisible();
    // Paused, a step card still brings its screen back and holds there.
    const second = track.getByRole("button", { name: /^Step 2,/ });
    await second.evaluate((b: HTMLElement) => b.click());
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(1500);
    await expect(second).toHaveAttribute("aria-pressed", "true");
  });

  /** Where the flows theater's parts sit, relative to its stage. */
  async function flowsLayout(page: Page) {
    return page.evaluate(() => {
      const th = document.querySelector("section[aria-labelledby='flows-title'] [class*='theater']")!;
      const stage = th.querySelector("[class*='stage']")!;
      const s = stage.getBoundingClientRect();
      const mid = s.left + s.width / 2;
      const win = th.querySelector("[class*='layer'][data-role='in']")!.getBoundingClientRect();
      const cards = [...th.querySelectorAll("button[aria-label^='Step']")].map((b) => b.getBoundingClientRect());
      return {
        scroll: stage.scrollLeft + th.scrollLeft,
        screenOff: win.left + win.width / 2 - mid,
        lefts: cards.map((c) => c.left - s.left),
        rights: cards.map((c) => s.right - c.right),
        trackOff: (cards[0].left + cards[cards.length - 1].right) / 2 - mid,
      };
    });
  }

  for (const width of [1440, 1024]) {
    test(`flows at ${width}px: a step jump keeps the screen centred and the chosen card whole`, async ({ page }) => {
      await skipIntro(page);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/", { waitUntil: "networkidle" });
      const theater = page.locator("section[aria-labelledby='flows-title'] [class*='theater']").first();
      await theater.scrollIntoViewIfNeeded();
      await theater.getByRole("button", { name: "Pause the examples" }).click();
      const step = (i: number) => theater.getByRole("button", { name: new RegExp(`^Step ${i},`) });
      // Jumps over one or more cards, forwards and back, as a visitor clicking around the route would make them.
      for (const [from, to] of [[1, 3], [1, 4], [2, 5], [6, 2]]) {
        await step(from).evaluate((b: HTMLElement) => b.click());
        await step(to).evaluate((b: HTMLElement) => b.click());
        await expect(step(to)).toHaveAttribute("aria-pressed", "true");
        await page.waitForTimeout(900);
        const l = await flowsLayout(page);
        const at = `${from} to ${to}`;
        expect(l.scroll, `${at}: the stage never scrolls`).toBe(0);
        expect(Math.abs(l.screenOff), `${at}: the app screen stays centred`).toBeLessThanOrEqual(2);
        expect(l.lefts[to - 1], `${at}: the chosen card is not cut at the left`).toBeGreaterThanOrEqual(0);
        expect(l.rights[to - 1], `${at}: the chosen card is not cut at the right`).toBeGreaterThanOrEqual(0);
      }
      // A browser bringing a card into view (focus, find in page) cannot pan the stage.
      await step(1).evaluate((el) => el.scrollIntoView({ inline: "start" }));
      expect((await flowsLayout(page)).scroll).toBe(0);
    });
  }

  test("flows on a phone: the app screen is re-composed at reading size, and the strips show they scroll", async ({ page }) => {
    await skipIntro(page);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/", { waitUntil: "networkidle" });
      const theater = page.locator("section[aria-labelledby='flows-title'] [class*='theater']").first();
      await theater.scrollIntoViewIfNeeded();
      await theater.getByRole("button", { name: "Pause the examples" }).click();
      // Every screen of the first flow, one by one.
      const cards = theater.getByRole("group", { name: "Steps of Order to books" }).getByRole("button");
      for (let i = 0; i < (await cards.count()); i++) {
        await cards.nth(i).evaluate((b: HTMLElement) => b.click());
        await page.waitForTimeout(900);
        const sizes = await page.evaluate(() => {
          const win = document.querySelector("section[aria-labelledby='flows-title'] [class*='layer'][data-role='in'] [class*='win']") as HTMLElement;
          const scale = win.getBoundingClientRect().width / win.offsetWidth;
          let min = 99;
          for (const el of win.querySelectorAll("*")) {
            if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
            const cs = getComputedStyle(el);
            if (cs.display === "none" || !el.getBoundingClientRect().width) continue;
            min = Math.min(min, parseFloat(cs.fontSize));
          }
          const msg = win.querySelector("[class*='skMsg'] > div > p:nth-of-type(2)");
          // Sizes as set; the window is drawn at scale 1 (checked below), so they are the sizes seen.
          return { scale, min, key: msg ? parseFloat(getComputedStyle(msg).fontSize) : 99, right: win.getBoundingClientRect().right };
        });
        expect(sizes.scale, `${width}, screen ${i + 1}: the screen is not shrunk`).toBeCloseTo(1, 2);
        expect(sizes.min, `${width}, screen ${i + 1}: no screen text under 11px`).toBeGreaterThanOrEqual(11);
        expect(sizes.key, `${width}, screen ${i + 1}: a posted message reads at 13px or more`).toBeGreaterThanOrEqual(13);
        expect(sizes.right, `${width}, screen ${i + 1}: the screen fits the phone`).toBeLessThanOrEqual(width);
      }
      // Previous and next reach every step card, though the track shows one at a time.
      const next = theater.getByRole("button", { name: "Next step" });
      const prevStep = theater.getByRole("button", { name: "Previous step" });
      await cards.first().evaluate((b: HTMLElement) => b.click());
      for (let i = 0; i < 12 && (await next.isEnabled()); i++) await next.click();
      await expect(cards.last()).toHaveAttribute("aria-pressed", "true");
      await prevStep.click();
      await expect(cards.nth((await cards.count()) - 2)).toHaveAttribute("aria-pressed", "true");
      for (const b of [next, prevStep, theater.getByRole("button", { name: /the examples$/ })]) {
        expect(Math.round((await b.boundingBox())!.height)).toBeGreaterThanOrEqual(44);
      }
      // Both sideways strips mark that there is more to the right (their edge fades).
      await expect(theater.getByRole("group", { name: "Automation examples" })).toHaveAttribute("data-edge-end", "");
      await expect(page.getByRole("tablist", { name: "Teams" })).toHaveAttribute("data-edge-end", "");
    }
  });

  test("first frames are complete, the page carries one disclosure, and the phone can step the hero run", async ({ page }) => {
    // The server's first frame is the objective, the state the run starts
    // from, so nothing jumps back to an empty panel when it begins.
    const html = await (await page.request.get("/")).text();
    expect(html).toContain('data-stage="objective"');
    expect(html).not.toContain('data-stage="outcome"');
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    // The hero run starts with its objective already written: nothing types itself.
    const engine = page.getByRole("group", { name: /Example run/ });
    await expect(engine.locator("[class*='caret']")).toHaveCount(0);
    await expect(engine.locator("[class*='objText']")).toContainText("book a call if it's a fit.", { timeout: 60_000 }); // a slow load may join the loop past its first stage
    // The run loops at a readable pace: it reaches its outcome, holds there,
    // then starts again from the objective, still playing.
    const stages = page.getByRole("list", { name: "Stages of the run" });
    await expect(stages.getByRole("button", { name: "Outcome" })).toHaveAttribute("aria-current", "step", { timeout: 30_000 });
    await page.waitForTimeout(1500);
    await expect(stages.getByRole("button", { name: "Outcome" })).toHaveAttribute("aria-current", "step");
    await expect(stages.getByRole("button", { name: "Objective" })).toHaveAttribute("aria-current", "step", { timeout: 8_000 });
    await expect(page.getByRole("button", { name: "Pause the example run" })).toBeVisible();
    // At rest the back end shows a populated log, and the After portal is at
    // full strength from its first frame.
    const trace = page.locator("section[aria-labelledby='eng-title'] [class*='trace'] li");
    await trace.first().scrollIntoViewIfNeeded();
    expect(await trace.count()).toBeGreaterThanOrEqual(3);
    await page.waitForTimeout(1_000);
    expect(await trace.count()).toBeGreaterThanOrEqual(3);
    const portal = page.locator("[class*='portal']").first();
    await portal.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const dim = await portal.evaluate((el) => [...el.querySelectorAll("[data-zone]")].filter((z) => getComputedStyle(z).opacity !== "1").length);
    expect(dim, "zones dimmed in the After portal").toBe(0);
    // No "example data" or "illustrative" captions under the demos, and no section numbers.
    const main = page.locator("main");
    await expect(main.getByText(/^Example data\./)).toHaveCount(0);
    await expect(main.getByText(/illustrative|illustration|not a screenshot/i)).toHaveCount(0);
    await expect(main.locator("[class*='stepNum'], [class*='tabNum']")).toHaveCount(0);
    // FAQ answers are there the moment a question opens (no streaming).
    const faq = page.locator("section[aria-labelledby='faq-title'] details").first();
    await faq.locator("summary").click();
    await expect(faq.locator("p")).toContainText("AI agents that work inside your tools");

    // On a phone the nine stage segments give way to two full-size step
    // buttons; the segments become a progress line that is not a control.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    const next = page.getByRole("button", { name: "Next stage" });
    const prev = page.getByRole("button", { name: "Previous stage" });
    await next.scrollIntoViewIfNeeded();
    await expect(next).toBeVisible();
    await expect(page.getByRole("list", { name: "Stages of the run" })).toBeHidden();
    const scene = engine.locator("[class*='sceneHead']");
    // Step once first: that takes the run over from its autoplay, which could otherwise move on between two clicks.
    await next.click();
    await expect(page.getByRole("button", { name: "Play the example run" })).toBeVisible();
    for (let i = 0; i < 9 && (await prev.isEnabled()); i++) await prev.click();
    await expect(scene).toHaveText("Objective");
    for (let i = 0; i < 5; i++) await next.click();
    await expect(scene).toHaveText("Permissions");
    await expect(engine.getByText("Needs a person", { exact: true })).toBeVisible();
    await next.click();
    await expect(scene).toHaveText("Execute");
    await prev.click();
    await expect(scene).toHaveText("Permissions");
    for (const b of [next, prev, page.getByRole("button", { name: /the example run$/ })]) {
      const box = (await b.boundingBox())!;
      expect(Math.round(box.width)).toBeGreaterThanOrEqual(44);
      expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
    }
  });

  for (const width of [320, 375]) {
    test(`phone fit at ${width}px: the hero's permission verdicts stay inside the frame`, async ({ page }) => {
      await skipIntro(page);
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/", { waitUntil: "networkidle" });
      const engine = page.getByRole("group", { name: /Example run/ });
      const prev = page.getByRole("button", { name: "Previous stage" });
      const next = page.getByRole("button", { name: "Next stage" });
      await next.scrollIntoViewIfNeeded();
      // The first step also stops the run, so it cannot move on between counting back and counting forward.
      await next.click();
      for (let i = 0; i < 9 && (await prev.isEnabled()); i++) await prev.click();
      for (let i = 0; i < 5; i++) await next.click();
      await expect(engine.getByText("Out of scope", { exact: true })).toBeVisible();
      const frame = (await engine.boundingBox())!;
      for (const v of await engine.locator("[class*='verdict']").all()) {
        const b = (await v.boundingBox())!;
        expect(b.x + b.width, "verdict inside the frame").toBeLessThanOrEqual(frame.x + frame.width - 8);
      }
    });
  }

  test("the stack moves as a marquee: listed once for assistive tech, paused on hover", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const stack = page.getByRole("list", { name: "Technologies we build with" });
    // The strip's frame holds still while the names move inside it.
    const marquee = stack.locator("xpath=..");
    await marquee.scrollIntoViewIfNeeded();
    await expect(stack.getByRole("listitem")).toHaveCount(14);
    // The second copy that makes the loop seamless is hidden from assistive tech.
    await expect(marquee.locator("ul[aria-hidden='true']")).toHaveCount(1);
    const anim = () =>
      stack.evaluate((el) => {
        const a = el.getAnimations()[0];
        return a ? { state: a.playState, infinite: a.effect?.getTiming().iterations === Infinity, x: new DOMMatrix(getComputedStyle(el).transform).m41 } : null;
      });
    const first = await anim();
    expect(first?.state).toBe("running");
    expect(first?.infinite).toBe(true);
    await page.waitForTimeout(800);
    expect((await anim())!.x, "the strip moves").toBeLessThan(first!.x);
    // Hovering the strip pauses it.
    await marquee.hover();
    await page.waitForTimeout(300);
    expect((await anim())!.state).toBe("paused");
  });

  test("the services menu opens from the header", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const nav = page.getByRole("navigation", { name: "Primary" });
    await nav.getByRole("link", { name: "Services", exact: true }).hover();
    const ai = nav.getByRole("link", { name: /AI agent development/ });
    await expect(ai).toBeVisible();
    await page.mouse.move(700, 800);
    await expect(ai).toBeHidden();
    // Keyboard reaches the same links.
    await nav.getByRole("link", { name: "Services", exact: true }).focus();
    await page.keyboard.press("Tab");
    // The first stop is the Build pillar, then its services.
    await expect(nav.getByRole("link", { name: /^Build/ })).toBeFocused();
    await expect(nav.getByRole("link", { name: /^Build/ })).toHaveAttribute("href", "/build");
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: /Web app development/ }).first()).toBeFocused();
  });

  test("pointer light releases when the pointer leaves", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const nav = page.getByRole("navigation", { name: "Primary" });
    const highlight = nav.locator("li[aria-hidden='true']");
    await nav.getByRole("link", { name: "Services", exact: true }).hover();
    await expect(highlight).toHaveAttribute("data-on");
    await page.mouse.move(700, 600);
    await expect(highlight).not.toHaveAttribute("data-on");
  });

  test("keyboard: skip link and visible focus", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    const skip = page.locator(".skip-link");
    await expect(skip).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const cs = getComputedStyle(el);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThan(0);
  });

  test("idle page does not keep the CPU busy", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await traverse(page, 900);
    // Rest on a static scene, away from the WebGL surfaces.
    await page.evaluate(() => {
      const el = document.querySelector("section[aria-labelledby='ship-title']") as HTMLElement;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 200);
    });
    await page.waitForTimeout(1500);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Performance.enable");
    const read = async () => {
      const { metrics } = await cdp.send("Performance.getMetrics");
      return metrics.find((m) => m.name === "TaskDuration")!.value;
    };
    const a = await read();
    await page.waitForTimeout(3000);
    const busy = (await read()) - a;
    // Less than a fifth of wall time on the main thread while nothing happens.
    expect(busy).toBeLessThan(0.6);
  });
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("composition holds without movement", async ({ page }) => {
    await skipIntro(page);
    const problems = watchConsole(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // The hero holds its opening frame (visibility checks ignore opacity).
    await page.waitForTimeout(500);
    const heroOpacity = await page.evaluate(() => {
      let el: Element | null = document.querySelector("#hero-title");
      let o = 1;
      while (el) {
        o *= parseFloat(getComputedStyle(el).opacity);
        el = el.parentElement;
      }
      return o;
    });
    expect(heroOpacity).toBeGreaterThan(0.95);
    await traverse(page);

    // The intelligence engine shows the finished run, not an empty frame.
    await expect(page.getByRole("list", { name: "Stages of the run" }).getByRole("button", { name: "Outcome" })).toHaveAttribute("aria-current", "step");
    await expect(page.getByRole("group", { name: /Example run/ }).getByText("Call booked", { exact: true })).toBeVisible();

    // The automation theater shows a whole flow, still: on a wide screen
    // every card and the result sit whole inside the frame.
    const theater = page.locator("section[aria-labelledby='flows-title'] [class*='theater']").first();
    await expect(theater).toHaveAttribute("data-still");
    const frame = (await theater.boundingBox())!;
    for (const card of await theater.locator("button[class*='card']").all()) {
      const b = (await card.boundingBox())!;
      expect(b.x, "card inside the frame (left)").toBeGreaterThanOrEqual(frame.x);
      expect(b.x + b.width, "card inside the frame (right)").toBeLessThanOrEqual(frame.x + frame.width);
    }

    // Nothing overflows sideways once motion is removed.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    // The Built with strip holds still, its names wrapped and listed once.
    await expect(page.locator("main ul[aria-hidden='true']").filter({ hasText: "PostgreSQL" })).toBeHidden();
    // The team surface shows each example item finished, and the decision waiting on a person.
    const surface = page.locator("#team-panel").getByRole("region");
    await expect(surface.locator("li[data-stage='4']")).toHaveCount(3);
    await expect(surface.getByRole("button", { name: "Approve" })).toHaveCount(1);

    // Nothing loops or travels: no infinite or long-running CSS animation.
    await page.waitForTimeout(1200);
    const moving = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => {
          const t = a.effect?.getTiming();
          return a.playState === "running" && (a as CSSAnimation).animationName && (t?.iterations === Infinity || Number(t?.duration) > 50);
        })
        .map((a) => (a as CSSAnimation).animationName),
    );
    expect(moving).toEqual([]);
    expect(problems).toEqual([]);
  });
});

test.describe("accessibility", () => {
  test("home has no serious or critical axe violations", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await traverse(page);
    // Scroll-linked states pass through intermediate values; audit at rest.
    await page.waitForTimeout(1500);
    await page.addScriptTag({ path: AXE_PATH });
    const result = await page.evaluate(async () => {
      // @ts-expect-error injected
      const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] });
      // The homepage's product scenes are pictures: each is aria-hidden and
      // described in text beside it. Their mid-animation labels (queued,
      // upcoming, dimmed) are incidental text under WCAG 1.4.3, so contrast
      // is not required inside them. Every other rule, and contrast
      // everywhere else, still applies.
      const incidental = (v: { id: string }, n: { target: string[] }) => {
        if (v.id !== "color-contrast") return false;
        const el = document.querySelector(n.target[0]);
        return !!el?.closest('[aria-hidden="true"]');
      };
      return r.violations
        .filter((v: { impact: string }) => v.impact === "serious" || v.impact === "critical")
        .map((v: { id: string; nodes: { target: string[] }[] }) => ({ id: v.id, nodes: v.nodes.filter((n) => !incidental(v, n)) }))
        .filter((v: { nodes: unknown[] }) => v.nodes.length > 0)
        .map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
    });
    expect(result).toEqual([]);
  });

  for (const [width, height, motion] of [
    [1440, 900, "no-preference"],
    [390, 844, "no-preference"],
    [1440, 900, "reduce"],
    [390, 844, "reduce"],
  ] as const) {
    test(`home at ${width}px, ${motion} motion: no serious axe violations, contrast inside the product scenes included`, async ({ page }) => {
      await skipIntro(page);
      await page.emulateMedia({ reducedMotion: motion });
      await page.setViewportSize({ width, height });
      await page.goto("/", { waitUntil: "networkidle" });
      await traverse(page);
      // The threads section audited at its end state: every scattered thread
      // moved into the portal and struck through.
      const threads = page.locator("section[aria-labelledby='product-title']");
      await threads.scrollIntoViewIfNeeded();
      const moved = threads.locator("button[data-moved]");
      // When it plays, catch the start of its hold, so the audit runs on the
      // finished state rather than as it resets.
      if (motion === "no-preference") await expect(moved).not.toHaveCount(5, { timeout: 25_000 });
      await expect(moved).toHaveCount(5, { timeout: 25_000 });
      await page.waitForTimeout(400);
      await page.addScriptTag({ path: AXE_PATH });
      const whole = await page.evaluate(async () => {
        // @ts-expect-error injected
        const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] });
        return r.violations
          .filter((v: { impact: string }) => v.impact === "serious" || v.impact === "critical")
          .map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
      });
      expect(whole).toEqual([]);
      // The three live demos, audited in view while they play: the hero run,
      // the team desk and the workflow canvas. No text in them, queued or
      // waiting rows included, falls below the contrast minimum.
      for (const id of ["hero-title", "teams-title", "flow-title"]) {
        const section = page.locator(`section[aria-labelledby='${id}']`);
        await section.locator("figure, [class*='workspace'], [class*='wrap']").first().scrollIntoViewIfNeeded();
        for (let i = 0; i < 3; i++) {
          await page.waitForTimeout(2000);
          const low = await section.evaluate(async (el) => {
            // @ts-expect-error injected
            const r = await window.axe.run(el, { runOnly: ["color-contrast"] });
            return r.violations.flatMap((v: { nodes: { target: string[] }[] }) => v.nodes.map((n) => n.target.join(" ")));
          });
          expect(low, `${id} contrast`).toEqual([]);
        }
      }
    });
  }

  test("interior routes have no serious or critical axe violations", async ({ page }) => {
    await skipIntro(page);
    const paths = (await routes(page)).filter((p) => p !== "/").slice(0, 6);
    for (const path of paths) {
      await page.goto(path, { waitUntil: "networkidle" });
      await traverse(page, 900);
      await page.waitForTimeout(1200);
      await settle(page);
      await page.addScriptTag({ path: AXE_PATH });
      const violations = await page.evaluate(async () => {
        // @ts-expect-error injected
        const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] });
        return r.violations
          .filter((v: { impact: string }) => v.impact === "serious" || v.impact === "critical")
          .map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
      });
      expect(violations, path).toEqual([]);
    }
  });
});

test.describe("routes and links", () => {
  test("every sitemap route renders without errors", async ({ page }) => {
    // The sitemap now includes the commercial and library pages (~110 routes).
    test.setTimeout(900_000);
    await skipIntro(page);
    const paths = await routes(page);
    expect(paths.length).toBeGreaterThan(10);
    for (const path of paths) {
      const problems = watchConsole(page);
      const res = await page.goto(path, { waitUntil: "networkidle" });
      expect(res?.status(), path).toBe(200);
      await expect(page.locator("main h1").first(), path).toBeVisible();
      expect(problems, path).toEqual([]);
      page.removeAllListeners("console");
      page.removeAllListeners("pageerror");
    }
  });

  test("404s keep their status, the site nav and footer, and their own title", async ({ page }) => {
    await skipIntro(page);
    // An unmatched URL (root not-found) and an unknown slug inside the site (notFound()).
    for (const path of ["/this-page-does-not-exist", "/services/not-a-service"]) {
      const res = await page.goto(path, { waitUntil: "networkidle" });
      expect(res?.status(), path).toBe(404);
      await expect(page.locator("main h1"), path).toContainText("This page is not part of");
      await expect(page.getByRole("navigation", { name: "Primary" }), path).toBeVisible();
      await expect(page.getByRole("contentinfo"), path).toHaveCount(1);
      // Checked after hydration: the title must not fall back to the homepage's.
      await expect(page, path).toHaveTitle(/^Page not found/);
      expect(await page.locator("head title").count(), path).toBeGreaterThan(0);
    }
  });

  test("no broken internal links on the home page", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const hrefs = await page.evaluate(() =>
      [...new Set([...document.querySelectorAll("a[href]")].map((a) => (a as HTMLAnchorElement).getAttribute("href")!))].filter(
        (h) => h.startsWith("/") && !h.startsWith("//"),
      ),
    );
    expect(hrefs.length).toBeGreaterThan(10);
    for (const href of hrefs) {
      const res = await page.request.get(href.split("#")[0]);
      expect(res.status(), href).toBe(200);
    }
  });
});

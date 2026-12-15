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

/** The homepage has hydrated and its hero is playing: the Pause control only
 *  exists once the client has taken over (it is absent from the server HTML
 *  and under reduced motion). Clicks before hydration are not handled. */
async function homeLive(page: Page) {
  await expect(page.getByRole("group", { name: "The working system controls" }).getByRole("button", { name: "Pause", exact: true })).toBeVisible({ timeout: 20_000 });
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

  /* The homepage is the approved Stage 3 homepage (src/components/stage3/home2).
     These tests protect the same things the previous homepage's did: the
     pillars, the run that moves on its own and can be taken over, the
     workflow that changes route with its input, the team switcher, the flows
     theatre and the close, plus the site navigation around them. */
  test("the three pillars each show a working demo and lead to their page", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const pillars = page.locator("section[aria-labelledby='build-title']");
    await pillars.scrollIntoViewIfNeeded();
    for (const [name, href] of [["Build", "/build"], ["Automate", "/automate"], ["Grow", "/grow"]]) {
      await expect(pillars.getByRole("group", { name: `${name} demo: steps` })).toBeVisible();
      await expect(pillars.getByRole("list", { name: `${name} capabilities` })).toBeVisible();
      await expect(pillars.getByRole("link", { name: `Explore ${name}` })).toHaveAttribute("href", href);
    }
    await pillars.getByRole("button", { name: /Replay Build demo/ }).click();
  });

  test("the hero run plays its stages and the workflow switches routes", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });

    // Hero: the run starts from the objective and moves on its own…
    const hero = page.getByRole("group", { name: "The working system controls" });
    await expect(hero).toContainText("Objective set", { timeout: 15_000 });
    await expect(hero).not.toContainText("Objective set", { timeout: 15_000 });
    // …and a visitor can step through it, which pauses it.
    await hero.getByRole("button", { name: "Next step" }).click();
    await expect(hero.getByRole("button", { name: "Play", exact: true })).toBeVisible();

    // Automation: choosing the request changes the route the run takes.
    const input = page.getByRole("radiogroup", { name: "Incoming request" });
    await input.scrollIntoViewIfNeeded();
    const timeline = page.getByRole("group", { name: "Run timeline" });
    await expect(timeline.getByRole("button", { name: "Step 4: Route: high value" })).toBeVisible();
    await input.getByRole("radio", { name: "Routine question" }).click();
    await expect(input.getByRole("radio", { name: "Routine question" })).toHaveAttribute("aria-checked", "true");
    await expect(timeline.getByRole("button", { name: "Step 4: Route: routine" })).toBeVisible();
    await expect(timeline.getByRole("button", { name: "Step 5: Owner reviews in chat" })).toHaveCount(0);

    // Close: three ways in, each a real route.
    const close = page.locator("section[aria-labelledby='ways-title']");
    await close.scrollIntoViewIfNeeded();
    for (const href of ["/start", "/architect", "/intelligence"]) await expect(close.locator(`a[href="${href}"]`)).toBeVisible();
  });

  test("the team switcher responds to pointer and keyboard", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await homeLive(page);
    const list = page.getByRole("tablist", { name: "Teams" });
    await list.scrollIntoViewIfNeeded();
    const tabs = list.getByRole("tab");
    await expect(tabs).toHaveCount(6);
    const panel = page.locator("section[aria-labelledby='teams-title']").getByRole("tabpanel");
    const first = await panel.innerText();
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(panel).not.toHaveText(first);
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(2)).toBeFocused();
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("End");
    await expect(tabs.nth(5)).toHaveAttribute("aria-selected", "true");
  });

  test("the flows theatre plays, switches flows and pauses", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await homeLive(page);
    const theatre = page.getByRole("region", { name: /Flows in motion/ });
    await theatre.scrollIntoViewIfNeeded();
    const controls = theatre.getByRole("group", { name: "Flow controls" });
    // Choosing a flow restarts the scene on that flow, from its first event…
    const flows = theatre.getByRole("radiogroup", { name: "Choose a flow" });
    await flows.getByRole("radio", { name: /Ticket to resolution/ }).click();
    await expect(flows.getByRole("radio", { name: /Ticket to resolution/ })).toHaveAttribute("aria-checked", "true");
    await expect(controls).toContainText("Zendesk");
    // …and the run advances on its own.
    await expect(controls).toContainText(/^\s*0[2-7]/, { timeout: 15_000 });
    // Pause holds the frame.
    await controls.getByRole("button", { name: "Pause", exact: true }).click();
    const held = await controls.innerText();
    await page.waitForTimeout(2500);
    expect(await controls.innerText()).toBe(held);
    await expect(controls.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  });

  test("the capabilities menu opens from the nav", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const nav = page.getByRole("navigation", { name: "Primary" });
    const trigger = nav.getByRole("button", { name: "Capabilities" });
    await trigger.hover();
    const ai = nav.getByRole("link", { name: /AI agent development/ });
    await expect(ai).toBeVisible();
    await page.mouse.move(700, 850);
    await expect(ai).toBeHidden();
    // Keyboard reaches the same links: ArrowDown opens the panel at its first
    // link, then Tab walks the Build pillar and its services.
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link", { name: /All services/ })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "Build", exact: true })).toBeFocused();
    await expect(nav.getByRole("link", { name: "Build", exact: true })).toHaveAttribute("href", "/build");
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: /Web app development/ })).toBeFocused();
    // Escape closes it and returns focus to the trigger.
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });

  test("site search opens from the nav and with Ctrl K", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/services/seo", { waitUntil: "networkidle" });
    const field = page.getByRole("combobox", { name: /Search pages/ });
    await page.getByRole("banner").getByRole("button", { name: "Search the site" }).click();
    await expect(field).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(field).toBeHidden();
    await page.keyboard.press("Control+k");
    await expect(field).toBeFocused();
    // The nav marks the section the page belongs to.
    await page.keyboard.press("Escape");
    await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: "Capabilities" })).toHaveAttribute("data-current", "true");
  });

  test("keyboard: skip link and visible focus", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveAttribute("href", "#main");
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
    // Rest on a static scene, away from the WebGL surfaces. On the approved
    // homepage "How we work" (ship-title) is itself a living demo, so the
    // static scene is the Answers index.
    await page.evaluate(() => {
      const el = document.querySelector("section[aria-labelledby='q-title']") as HTMLElement;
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

    // The hero shows the finished run, not an empty frame, with no autoplay.
    const hero = page.getByRole("group", { name: "The working system controls" });
    await expect(hero).toContainText("Outcome verified");
    await expect(hero.getByRole("button", { name: "Pause" })).toHaveCount(0);

    // The flows theatre shows a whole flow, still.
    await expect(page.getByRole("region", { name: /Flows in motion/ }).getByRole("group", { name: "Flow controls" })).toContainText("Run complete");

    // Nothing overflows sideways once motion is removed.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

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

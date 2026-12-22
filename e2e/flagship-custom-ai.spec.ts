import { readFileSync } from "node:fs";
import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { DOCS, PEOPLE, QUESTIONS, type Who } from "@/components/decisions/flagship/shelf/library";
import { answer, docOf } from "@/components/decisions/flagship/shelf/model";

/*
 * Custom AI's flagship (src/components/decisions/flagship/shelf): a shelf of
 * documents and an assistant that may only say what they say, on
 * /services/custom-ai-development.
 *
 * The contract: every clause names a passage that is on the shelf and open
 * to the person asking; nothing closed is ever quoted, cited or named in an
 * answer; taking a document away takes its clauses with it; a typed question
 * is answered by quoting or not at all; the pages on the shelf are the ones
 * the answer cites; words in the HTML and labelled an example; no overflow,
 * no layout shift, axe clean, nothing banned.
 */
const URL = "/services/custom-ai-development";
const AXE_PATH = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");
const BANNED = [
  /%/, /\bpercent\b/i, /\b\d+(\.\d+)?x\b/i, /guarantee/i, /trusted by/i, /award-winning/i, /industry-leading/i, /best-in-class/i, /world-class/i,
  /cutting-edge/i, /state-of-the-art/i, /game-changing/i, /our clients/i, /we've helped/i, /proven results/i, /track record/i,
  /studies show/i, /according to/i, /\bunlock/i, /\bleverage/i, /supercharge/i, /seamless/i, /—/,
];
const OWN = ["what does E17 mean", "how long is the warranty", "can i work from home", "fluid in my eye", "how do I turn it on"];
const NOT_HERE = ["who won the world cup", "what is the salary of the ceo", "can I bring my dog to the office", "is it waterproof"];
const CLOSE = QUESTIONS[0].ask;

const root = (page: Page) => page.locator("section#access");
const reply = (page: Page) => root(page).getByTestId("answer");
const book = (page: Page, id: string) => root(page).locator(`[data-doc="${id}"]`);
const box = (page: Page) => root(page).getByLabel("Your question");
const as = (page: Page, who: Who) => root(page).getByRole("radio", { name: PEOPLE.find((p) => p.id === who)!.name, exact: true }).check({ timeout: 2_000 });

async function open(page: Page, reduced = true) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(URL, { waitUntil: "load" });
  await root(page).evaluate((e) => e.scrollIntoView());
  // Hydrated: the choice of person changes the shelf.
  await expect(async () => {
    await as(page, "customer");
    await expect(book(page, "manual")).toHaveAttribute("data-state", "closed", { timeout: 500 });
    await as(page, "tech");
    await expect(book(page, "manual")).toHaveAttribute("data-state", "open", { timeout: 500 });
  }).toPass({ timeout: 20_000 });
}

test.describe("the model", () => {
  const every = [...QUESTIONS.map((q) => q.ask), ...OWN, ...NOT_HERE];

  test("every clause rests on passages the person may read and that are on the shelf", () => {
    for (const ask of every)
      for (const p of PEOPLE)
        for (const out of [[], ...DOCS.map((d) => [d.id])]) {
          const a = answer(ask, p.id, out);
          for (const c of a.said) {
            expect(c.from.length).toBeGreaterThan(0);
            for (const id of c.from) {
              expect(docOf(id).open, `${ask} / ${p.id} / ${id}`).toContain(p.id);
              expect(out).not.toContain(docOf(id).id);
              expect(a.cited.has(id)).toBe(true);
            }
            if (c.quote) expect(docOf(c.from[0]).passages.map((x) => x.text)).toContain(c.text);
          }
          for (const id of a.near) expect(docOf(id).open).toContain(p.id);
        }
  });

  test("the draft change is open to nobody and never cited", () => {
    for (const ask of [...every, "is there a torque change under review", "engineering change ECO-2291"]) for (const p of PEOPLE) expect([...answer(ask, p.id, []).cited.keys()].map((x) => docOf(x).id)).not.toContain("change");
  });

  test("the shelf tells the film’s story: same torque, the gray seal from serial 4400, the draft closed", () => {
    // The hero's own words (src/components/bench/eng/custom-ai/Demo.tsx).
    const film = readFileSync(path.join(process.cwd(), "src/components/bench/eng/custom-ai/Demo.tsx"), "utf8");
    for (const id of ["manual-2", "bulletin-1", "change-1"]) expect(film).toContain(docOf(id).passages.find((p) => p.id === id)!.text);
    expect(film.toLowerCase()).toContain(docOf("bulletin-1").title.toLowerCase());
    expect(film).toContain(docOf("change-1").title);
    expect(JSON.stringify(DOCS)).not.toMatch(/5200|3\.8|FB-118/);
  });

  test("the newer seal is named, and without its bulletin the old one comes back for every unit", () => {
    const text = (out: string[]) => answer(CLOSE, "tech", out).said.map((c) => c.text).join(" ");
    expect(text([])).toMatch(/4\.5 N·m.*From serial 4400 on, use the gray seal/);
    expect(text(["bulletin"])).toContain("Fit a new black seal");
    expect(text(["bulletin"])).not.toContain("gray");
    expect(answer(CLOSE, "tech", ["bulletin"]).note).toMatch(/wrong for new units/);
    // Without the manual there is no figure to give, and none is given.
    expect(text(["manual"])).not.toMatch(/N·m/);
    expect(text(["bulletin", "manual"])).not.toMatch(/N·m/);
  });

  test("a typed question is quoted when the documents say, and refused when they don’t", () => {
    for (const q of OWN) expect(answer(q, "tech", []).said.every((c) => c.quote) && answer(q, "tech", []).said.length > 0, q).toBe(true);
    for (const q of NOT_HERE) expect(answer(q, "tech", []).said, q).toEqual([]);
  });

  test("the copy keeps the rules", () => {
    for (const t of JSON.stringify([DOCS, QUESTIONS, PEOPLE]).match(/"(?:[^"\\]|\\.)*"/g)!) for (const r of BANNED) expect(t).not.toMatch(r);
  });
});

test("the answer, its pages and the label are in the HTML, in few words", async ({ page, request }) => {
  const html = await (await request.get(URL)).text();
  expect(html).toContain('id="access"');
  expect(html).toContain("From serial 4400 on, use the gray seal.");
  expect(html).toContain("Example company, invented documents");
  expect(html).toContain("What you type stays on this page.");
  await open(page);
  expect((await root(page).innerText()).split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(400);
});

test("who is asking closes documents, and the assistant never says so", async ({ page }) => {
  await open(page);
  await root(page).getByRole("button", { name: "What discount can I give on three units?" }).click();
  await as(page, "sales");
  await expect(reply(page)).toContainText("Up to $600 off each.");
  await expect(book(page, "discounts")).toHaveAttribute("data-state", "open");
  await as(page, "customer");
  await expect(book(page, "discounts")).toHaveAttribute("data-state", "closed");
  await expect(reply(page).locator("p").first()).toHaveText(/^That isn’t in the documents I can read\./);
  await expect(reply(page).locator("p").first()).not.toContainText("$600");
  await expect(reply(page)).toHaveAttribute("role", "status");
});

test("a document taken off the shelf takes its clause with it, and comes back", async ({ page }) => {
  await open(page);
  await expect(reply(page)).toContainText("gray seal");
  await root(page).getByRole("button", { name: "Take Field bulletin FB-112 off the shelf" }).click();
  await expect(reply(page)).not.toContainText("gray seal");
  await expect(reply(page)).toContainText("wrong for new units");
  await root(page).getByRole("button", { name: "Put Field bulletin FB-112 back" }).click();
  await expect(reply(page)).toContainText("gray seal");
  await root(page).getByRole("button", { name: "Take WR-400 service manual off the shelf" }).click();
  await root(page).getByRole("button", { name: "Put everything back" }).click();
  await expect(book(page, "manual")).toHaveAttribute("data-state", "open");
});

test("a clause lights the passage it rests on, and any open document can be read", async ({ page }) => {
  await open(page);
  await reply(page).getByRole("button", { name: /Tighten the lid bolts/ }).click();
  await expect(book(page, "manual")).toHaveAttribute("data-lit", "");
  await expect(book(page, "manual").locator("[data-cited][data-lit]")).toContainText("Do not exceed 5 N·m.");
  await root(page).getByRole("button", { name: "Open Employee handbook" }).click();
  await expect(book(page, "handbook")).toContainText("Up to five unused vacation days");
});

test("a question of one’s own is answered in quotes, by keyboard, and nothing leaves the page", async ({ page }) => {
  await open(page);
  const sent: string[] = [];
  page.on("request", (r) => sent.push(`${r.url()} ${r.postData() ?? ""}`));
  await box(page).fill("what does E17 mean");
  await box(page).press("Enter");
  await expect(reply(page)).toContainText("“E17 means the lamp has aged past its limit.");
  await expect(reply(page)).toContainText("matched word by word, on this page");
  await box(page).fill("who won the world cup");
  await root(page).getByRole("button", { name: "Ask", exact: true }).click();
  await expect(reply(page)).toContainText("That isn’t in the documents I can read.");
  expect(sent.filter((x) => /E17|world.?cup/i.test(x))).toEqual([]);
});

for (const width of [1440, 390])
  test(`axe clean at ${width}, touch targets hold`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    // On a phone the bulletin waits folded until it is read.
    if (width < 761) await root(page).getByRole("button", { name: "Read Field bulletin FB-112" }).click();
    await root(page).getByRole("button", { name: "Take Field bulletin FB-112 off the shelf" }).click();
    await as(page, "customer");
    await page.addScriptTag({ path: AXE_PATH });
    const bad = await page.evaluate(async () => {
      const run = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { html: string }[] }[] }> } }).axe.run;
      return (await run({ include: [["#access"]] }, { resultTypes: ["violations"] })).violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} ${v.nodes[0]?.html.slice(0, 120)}`);
    });
    expect(bad).toEqual([]);
    if (width > 500) return;
    // The clauses are links inside a sentence; everything else is a control.
    const small = await root(page).evaluate((r) => [...r.querySelectorAll('button:not([class*="clause"]), label')].filter((e) => (e as HTMLElement).offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent));
    expect(small).toEqual([]);
  });

test("no horizontal overflow at any width, and the page does not jump as the shelf changes", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}`).toBeLessThanOrEqual(0);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(URL, { waitUntil: "load" });
  await page.evaluate(() => {
    const w = window as unknown as { __shift: number };
    w.__shift = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__shift += e.value;
    }).observe({ type: "layout-shift" });
  });
  // The books stand closed until they are seen; with the section's top at the top of the screen they are.
  // A scroll made while the page is still starting can be lost, so it is made until it holds.
  await expect(async () => {
    await root(page).evaluate((e) => e.scrollIntoView({ block: "start" }));
    await expect(book(page, "manual")).toHaveAttribute("data-state", "open", { timeout: 1500 });
  }).toPass({ timeout: 20_000 });
  const tall = await root(page).evaluate((e) => e.getBoundingClientRect().height);
  for (const q of QUESTIONS.slice(1)) {
    await root(page).getByRole("button", { name: q.ask }).click();
    expect(await root(page).evaluate((e) => e.getBoundingClientRect().height), q.ask).toBeCloseTo(tall, 0);
  }
  expect(await page.evaluate(() => (window as unknown as { __shift: number }).__shift)).toBeLessThan(0.02);
});

test("on a phone the section keeps its height whatever is asked, and one page is read at a time", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const tall = () => root(page).evaluate((e) => Math.round(e.getBoundingClientRect().height));
  const was = await tall();
  const near = async (what: string) => expect(Math.abs((await tall()) - was), what).toBeLessThanOrEqual(48);
  for (const who of ["tech", "customer", "sales", "hr"] as const) {
    await as(page, who);
    for (const q of [...QUESTIONS.slice(1), QUESTIONS[0]]) {
      await root(page).getByRole("button", { name: q.ask, exact: true }).click();
      await near(`${who}: ${q.ask}`);
    }
  }
  await as(page, "tech");
  await expect(book(page, "bulletin")).toHaveAttribute("data-fold", "");
  await root(page).getByRole("button", { name: "Read Field bulletin FB-112" }).click();
  await expect(book(page, "bulletin").getByText("torque is unchanged.")).toBeVisible();
  await expect(book(page, "manual")).toHaveAttribute("data-fold", "");
  await near("the bulletin read");
  await root(page).getByRole("button", { name: "Open Employee handbook" }).click();
  await near("a third page open");
  await root(page).getByRole("button", { name: "Take Employee handbook off the shelf" }).click();
  await near("a document taken away");
});

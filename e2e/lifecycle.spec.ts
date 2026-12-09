import { test, expect, type Page, type BrowserContext } from "@playwright/test";

/*
 * The Phase III acceptance scenario, end to end through the real UI.
 *
 * A fictional company ("Northwind Test Co. <run id>", reserved .invalid email
 * domain, website = the local fixture site) finds the site, plans with the
 * Project Architect, submits an inquiry; the studio qualifies, audits,
 * proposes, gets acceptance, executes a TEST agreement, onboards the client,
 * delivers, and the client approves in the portal. The executive view then
 * reflects the recorded state.
 *
 * Nothing real happens: no email (test company + no provider), no charges
 * (no payment provider), no binding agreement (labelled test signature
 * adapter), no agents (labelled test workforce adapter).
 */

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);

const RUN = Date.now().toString(36);
const COMPANY = `Northwind Test Co. ${RUN}`;
// A unique email domain per run, so runs never merge into one company (inquiries match companies by domain).
const CLIENT_EMAIL = `dana@northwind-${RUN}.invalid`;
const CLIENT_PASSWORD = "client portal password 123";
const STAFF_PASSWORD = "dev-only-password-123";

let oppUrl = "";
let proposalUrl = "";
let shareLink = "";
let projectUrl = "";
let inviteLink = "";

/** Optional evidence capture: SHOT_DIR=… saves full-page screenshots at each step. */
async function shot(page: Page, name: string) {
  const dir = process.env.SHOT_DIR;
  if (!dir) return;
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
}

async function staffSignIn(page: Page, email = "founder@ascndix-dev.invalid") {
  await page.goto("/workspace/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(STAFF_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname.startsWith("/workspace") && !u.pathname.startsWith("/workspace/login"));
}

async function waitForMessage(scope: ReturnType<Page["locator"]>) {
  const status = scope.getByRole("status").first();
  await expect(status).not.toBeEmpty({ timeout: 30_000 });
  const alert = scope.getByRole("alert");
  if (await alert.count()) {
    const text = (await alert.first().textContent())?.trim();
    if (text) throw new Error(`Action refused: ${text}`);
  }
  return (await status.textContent())?.trim();
}

// Material actions (approve, execute, withdraw) ask for confirmation; a person would say yes.
test.beforeEach(async ({ page, context }) => {
  context.on("page", (p) => p.on("dialog", (d) => d.accept()));
  page.on("dialog", (d) => d.accept());
});

test.beforeAll(async ({ request }) => {
  expect((await request.post("/api/internal/dev/seed")).ok()).toBeTruthy();
});

test("1 · a visitor plans with the Project Architect and submits an inquiry", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  await page.goto("/architect", { waitUntil: "networkidle" });
  const planner = page.locator("#planner");
  await planner.locator("label").filter({ hasText: "Take repetitive work off the team" }).click();
  await planner.locator("label").filter({ hasText: "Respond to requests faster" }).click();
  await planner.getByRole("button", { name: "Continue" }).click();
  await planner.locator("label").filter({ hasText: /^Operations$/ }).click();
  await planner.getByRole("button", { name: "Continue" }).click();
  await planner.locator("label").filter({ hasText: /^HubSpot$/ }).click();
  await planner.locator("label").filter({ hasText: /^QuickBooks$/ }).click();
  await planner.getByRole("button", { name: "Continue" }).click();
  await planner.getByRole("button", { name: /^(Continue|Skip)$/ }).click();
  await planner.locator("label").filter({ hasText: "In 1–3 months" }).click();
  await planner.getByRole("button", { name: "Build my blueprint" }).click();
  await expect(planner.getByRole("heading", { name: "Your project blueprint" })).toBeVisible();
  await shot(page, "02-project-architect-blueprint");
  await planner.getByRole("button", { name: "Send this blueprint with your inquiry" }).click();
  await expect(page).toHaveURL(/\/start\?from=architect/);

  // The blueprint pre-fills what it can; the visitor completes the rest.
  const cont = () => page.getByRole("button", { name: /^(Continue|Skip)$/ }).click();
  await page.getByRole("textbox", { name: "What are you building, or trying to change?" }).fill("A fictional property manager: maintenance requests, tenant messages and vendor invoices are handled by hand.");
  await cont();
  await cont(); // needs pre-selected from the blueprint
  await page.locator("label").filter({ hasText: "11–50" }).click();
  await cont();
  await page.locator("label").filter({ hasText: "$50k – $100k" }).click();
  await cont();
  if (await page.getByRole("heading", { name: /When would you like to start/ }).isVisible()) {
    await page.locator("label").filter({ hasText: "In 1–3 months" }).click();
    await cont();
  }
  await cont(); // optional detail
  await page.getByLabel("Name", { exact: true }).fill("Dana Test");
  await page.getByLabel("Work email").fill(CLIENT_EMAIL);
  await page.getByRole("textbox", { name: "Company", exact: true }).fill(COMPANY);
  await cont();
  await expect(page.getByRole("heading", { name: "Ready when you are." })).toBeVisible();
  await shot(page, "03-project-inquiry-review");
  await page.getByRole("button", { name: "Send brief" }).click();
  await expect(page.getByText("Your brief is saved in our system")).toBeVisible({ timeout: 20_000 });
  await shot(page, "03b-project-inquiry-received");
});

test("2 · the CRM has the opportunity with its context, qualification and audit", async ({ page }) => {
  await staffSignIn(page);
  await page.goto(`/workspace/opportunities?q=${encodeURIComponent(COMPANY)}`);
  const row = page.getByRole("link", { name: new RegExp(RUN) }).first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.click();
  await page.waitForURL(/\/workspace\/opportunities\/opp_/);
  oppUrl = new URL(page.url()).pathname;

  await expect(page.getByRole("main")).toContainText("Project Architect");
  await expect(page.getByRole("heading", { name: /^Qualification v\d/ })).toBeVisible();
  await expect(page.getByText("rules-v1 — no AI model")).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Blueprints 1/ })).toBeVisible();

  // Record the company's website (the fictional fixture site) so the public audit can run.
  await page.getByRole("link", { name: COMPANY }).first().click();
  await page.waitForURL(/\/workspace\/companies\/co_/);
  const edit = page.locator("form").filter({ has: page.getByLabel("Website") });
  await edit.getByLabel("Website").fill("http://127.0.0.1:3199");
  await edit.getByRole("button").last().click();
  await expect(edit.getByRole("status")).not.toBeEmpty({ timeout: 20_000 });
  await page.goto(oppUrl);

  // The public audit runs once a website is on record. Add it if the intake didn't collect one.
  const audits = page.getByRole("region", { name: /Business audit/ });
  if (!(await audits.getByText(/completed/i).count())) {
    await audits.getByRole("textbox", { name: /Website address/ }).fill("http://127.0.0.1:3199");
    await audits.getByRole("button", { name: "Run public website audit" }).click();
    await waitForMessage(audits);
    await expect(async () => {
      await page.reload();
      await expect(page.getByRole("region", { name: /Business audit/ }).getByText(/completed/i).first()).toBeVisible();
    }).toPass({ timeout: 30_000 });
  }
  await shot(page, "05-opportunity-detail");
  await page.getByRole("region", { name: /Business audit/ }).getByRole("link", { name: /report|view|open/i }).first().click();
  await expect(page.getByText(/Public, read-only/).first()).toBeVisible();
  await shot(page, "06-business-audit");
  await expect(page.getByRole("main")).toContainText("Unknown");
});

test("3 · the opportunity moves through its stages, with checks", async ({ page }) => {
  await staffSignIn(page);
  await page.goto(oppUrl);
  const edit = page.getByRole("region", { name: "Edit" });
  await edit.getByRole("combobox", { name: "Owner" }).selectOption({ label: "Test Sales Lead" });
  await edit.getByRole("button", { name: "Save changes" }).click();
  await waitForMessage(edit);

  const life = page.getByRole("region", { name: /Lifecycle/ });
  for (const next of ["Qualified", "Discovery"]) {
    await page.reload();
    await life.getByRole("button", { name: `Move to ${next}` }).click();
    await waitForMessage(life);
  }
  const notes = page.getByRole("region", { name: /^Notes/ });
  await notes.getByRole("combobox", { name: "Type" }).selectOption("discovery.notes");
  await notes.getByRole("textbox", { name: "Note" }).fill("Discovery call (fictional): three property managers share one inbox; vendors are scheduled by phone.");
  await notes.getByRole("button", { name: "Add note" }).click();
  await waitForMessage(notes);
  for (const next of ["Business audit", "Architecture", "Proposal"]) {
    await page.reload();
    await life.getByRole("button", { name: `Move to ${next}` }).click();
    await waitForMessage(life);
  }
  await page.reload();
  await expect(page.getByRole("main")).toContainText("Now: Proposal");
  await page.goto("/workspace/pipeline?test=show");
  await shot(page, "04-crm-pipeline");
});

test("4 · a proposal is drafted, priced, approved under authority and shared securely", async ({ page }) => {
  await staffSignIn(page);
  await page.goto(oppUrl);
  const props = page.getByRole("region", { name: /^Proposals/ });
  await props.getByRole("button", { name: "Draft proposal" }).click();
  await page.waitForURL(/\/workspace\/proposals\/pro_/, { timeout: 30_000 });
  proposalUrl = new URL(page.url()).pathname;

  // Fill the placeholders and price it (after hydration: the editor's fields are uncontrolled).
  await page.waitForLoadState("networkidle");
  for (const box of await page.getByRole("textbox").all()) {
    const v = await box.inputValue().catch(() => "");
    if (/To be (completed|agreed)/.test(v))
      await box.fill(v.replace(/To be completed from discovery notes\./g, "Requests arrive by email and phone and nothing is tracked (from discovery).").replace(/To be agreed in discovery\./g, "Every maintenance request triaged within one business hour."));
  }
  await page.getByRole("textbox", { name: "Amount (USD)" }).first().fill("42000");
  await page.getByRole("textbox", { name: /Change note/ }).fill("Priced from discovery");
  await page.getByRole("button", { name: "Save as new version" }).click();
  await expect(page.getByRole("heading", { name: /Totals v2/ })).toBeVisible({ timeout: 20_000 });
  await shot(page, "07-proposal-builder");

  await page.reload();
  await page.getByRole("button", { name: /Submit v\d+ for approval/ }).click();
  await expect(page.getByText("Submitted. Waiting for approval.")).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await page.getByRole("button", { name: /^Approve v\d+/ }).click();
  await expect(page.getByText(/v\d+ approved by/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Approve the current version first.")).toHaveCount(0, { timeout: 30_000 });
  await page.reload();
  await page.getByRole("button", { name: "Generate secure link" }).click();
  const secret = page.locator("input[readonly]").first();
  await expect(secret).toHaveValue(/\/p\//, { timeout: 20_000 });
  shareLink = new URL(await secret.inputValue(), "http://localhost").pathname;
  await shot(page, "07b-proposal-shared");
});

test("5 · the client reads the proposal and accepts it (commercial acceptance, not a signature)", async ({ page }) => {
  await page.goto(shareLink);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(COMPANY);
  await expect(page.getByRole("main")).toContainText("$42,000");
  await shot(page, "08-client-proposal");
  const accept = page.locator("form").filter({ has: page.getByRole("checkbox") }).first();
  await accept.getByLabel(/name/i).first().fill("Dana Test");
  await accept.getByLabel(/title/i).fill("Operations director");
  await accept.getByLabel(/email/i).fill(CLIENT_EMAIL);
  await accept.getByRole("checkbox").check();
  await expect(accept).toContainText("not a signed contract");
  await accept.getByRole("button", { name: /Accept/ }).click();
  await expect(page.getByText(/accepted/i).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/It is not a signed contract/).first()).toBeVisible();
  await shot(page, "08b-client-proposal-accepted");
});

test("6 · a TEST agreement goes out, is test-signed and executed by an authorized role", async ({ page, browser }) => {
  // Sales prepares and sends; sales cannot execute.
  const [salesCtx, sales] = await personContext(browser, "06-sales");
  await staffSignIn(sales, "sales@ascndix-dev.invalid");
  await sales.goto(oppUrl);
  const agr = sales.getByRole("region", { name: /^Agreements/ });
  await agr.getByRole("combobox", { name: "Agreement type" }).selectOption("sow");
  await agr.getByRole("button", { name: "Prepare agreement" }).click();
  await expect(sales.getByRole("heading", { name: /^Agreements 1/ })).toBeVisible({ timeout: 20_000 });
  await sales.reload();
  await agr.getByRole("combobox", { name: "Signature provider" }).selectOption({ label: "TEST ADAPTER" });
  await agr.getByRole("textbox", { name: "Client signer name" }).fill("Dana Test");
  await agr.getByRole("textbox", { name: "Client signer email" }).fill(CLIENT_EMAIL);
  await agr.getByRole("button", { name: "Send for signature" }).click();
  const testSign = agr.getByRole("button", { name: /test/i }).filter({ hasNotText: /^$/ });
  await expect(testSign.first()).toBeVisible({ timeout: 20_000 });
  await testSign.first().click();
  const exec = agr.getByRole("button", { name: /Record execution/ });
  await expect(async () => {
    await sales.reload();
    await expect(agr).toContainText(/test-adapter|simulated/i);
  }).toPass({ timeout: 20_000 });
  if (await exec.count()) {
    await exec.click();
    await expect(agr.getByRole("alert").filter({ hasText: /\S/ }).first()).toContainText(/permission|authority|founder|executive/i, { timeout: 20_000 });
  }
  await salesCtx.close();

  // The founder holds the authority.
  await staffSignIn(page);
  await page.goto(oppUrl);
  const fagr = page.getByRole("region", { name: /^Agreements/ });
  await fagr.getByRole("button", { name: /Record execution/ }).click();
  await expect(async () => {
    await page.reload();
    await expect(page.getByRole("main")).toContainText("Now: Won");
  }).toPass({ timeout: 30_000 });
});

test("7 · onboarding starts on its own: client organization, project, milestones, checklist, invitation", async ({ page }) => {
  await staffSignIn(page);
  await page.goto("/workspace/projects");
  const link = page.getByRole("row").filter({ hasText: RUN }).locator("a[href*='/workspace/projects/prj_']").first();
  await expect(async () => {
    await page.reload();
    await expect(link).toBeVisible();
  }).toPass({ timeout: 30_000 });
  await link.click();
  await page.waitForURL(/\/workspace\/projects\/prj_/);
  projectUrl = new URL(page.url()).pathname;
  await shot(page, "11-project-workspace-onboarding");
  await expect(page.getByRole("main")).toContainText("Operational discovery");
  await expect(page.getByRole("main")).toContainText(/pre-filled/i);
  await expect(page.getByRole("main")).toContainText(/TEST ADAPTER|Test adapter/);

  // Issue a portal invitation (shown once; not emailed for a test company).
  const access = page.getByRole("region", { name: /^Portal access/ });
  await access.locator("summary").filter({ hasText: /Invite someone/ }).click();
  const inv = access.locator("details[open] form").first();
  await inv.getByLabel(/Email/i).fill(CLIENT_EMAIL);
  const nm = inv.getByLabel(/Name/i);
  if (await nm.count()) await nm.first().fill("Dana Test");
  await inv.getByRole("combobox").first().selectOption({ index: 0 });
  await inv.getByRole("button").last().click();
  const secret = access.locator("input[readonly]").first();
  await expect(secret).toHaveValue(/\/portal\/invite\//, { timeout: 20_000 });
  inviteLink = new URL(await secret.inputValue(), "http://localhost").pathname;

  // The studio adds the first deliverable and submits it for the client's review.
  const dels = page.getByRole("region", { name: /^Deliverables/ });
  await dels.locator("summary").filter({ hasText: /Add a deliverable/ }).click();
  const deliver = dels.locator("details[open] form").first();
  await deliver.getByLabel(/Title/i).fill("Process map: maintenance intake (fictional)");
  await deliver.getByRole("button").last().click();
  await expect(page.getByRole("heading", { name: /^Deliverables 1/ })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("region", { name: /^Deliverables/ }).getByRole("button", { name: /Submit/ }).first().click();
  await expect(page.getByText(/submitted/i).first()).toBeVisible({ timeout: 20_000 });
});

/** A second browser (another person). Recorded too when capturing evidence. */
async function personContext(browser: import("@playwright/test").Browser, tag: string, mobile = false): Promise<[BrowserContext, Page]> {
  const size = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
  const ctx = await browser.newContext({
    viewport: size,
    ...(mobile ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}),
    ...(process.env.SHOT_DIR ? { recordVideo: { dir: `${process.env.SHOT_DIR}/../video/person-${tag}`, size } } : {}),
  });
  ctx.on("page", (p) => p.on("dialog", (d) => d.accept()));
  return [ctx, await ctx.newPage()];
}
const clientContext = (browser: import("@playwright/test").Browser, tag = "client") => personContext(browser, tag);

test("8 · the client accepts the invitation, completes onboarding and approves the deliverable", async ({ browser }) => {
  const [ctx, page] = await clientContext(browser, "08-client");
  await page.goto(inviteLink);
  await expect(page.getByText(COMPANY).first()).toBeVisible();
  await page.getByLabel(/Your name|Name/).first().fill("Dana Test");
  const pw = page.getByLabel(/password/i);
  await pw.first().fill(CLIENT_PASSWORD);
  if ((await pw.count()) > 1) await pw.nth(1).fill(CLIENT_PASSWORD);
  await page.getByRole("button", { name: /Join|Accept|Create/i }).click();
  await page.waitForURL((u) => u.pathname.startsWith("/portal") && !u.pathname.startsWith("/portal/invite"), { timeout: 30_000 });
  // A real account on real data: never the demo world.
  await expect(page.getByText("Demo data")).toHaveCount(0);

  // Onboarding: answer the client's items (pre-filled ones only need confirming).
  await page.goto("/portal/welcome");
  await shot(page, "09-client-onboarding");
  for (let i = 0; i < 12; i++) {
    const open = page.locator("summary").filter({ hasText: /Answer here|Review and confirm/ }).first();
    if (!(await open.count())) break;
    await open.click();
    const form = page.locator("details[open] form").first();
    const box = form.locator("textarea");
    if (!(await box.inputValue())) await box.fill("Confirmed (fictional test answer).");
    await form.getByRole("button", { name: /Confirm|Mark done/ }).click();
    await page.waitForLoadState("networkidle");
    await page.reload();
  }
  await expect(page.locator("summary").filter({ hasText: /Answer here|Review and confirm/ })).toHaveCount(0);

  // Approve the submitted deliverable.
  await page.goto("/portal/approvals");
  await expect(page.getByText("Process map: maintenance intake (fictional)").first()).toBeVisible({ timeout: 20_000 });
  await shot(page, "10-client-portal-approvals");
  await page.getByText("Process map: maintenance intake (fictional)").first().click();
  await page.getByRole("button", { name: /^Approve/ }).first().click();
  await expect(page.getByText(/approved/i).first()).toBeVisible({ timeout: 20_000 });
  await page.goto("/portal");
  await shot(page, "10b-client-portal-command");
  await ctx.close();
});

test("9 · another client sees none of it", async ({ browser, page }) => {
  // A second fictional company becomes a client through the same path: invitation from the workspace.
  await staffSignIn(page);
  const res = await page.request.post("/api/inquiry", {
    headers: { "x-forwarded-for": `10.77.${Math.floor(Math.random() * 250)}.9` },
    data: { building: "Unrelated fictional request", needs: ["website"], size: "1-10", scope: "10-25", timeline: "exploring", name: "Eve Test", email: `eve-${RUN}@other-test.invalid`, company: `Other Test Co. ${RUN}`, details: {}, context: {}, attribution: {}, elapsedMs: 6000 },
  });
  expect((await res.json()).persisted).toBe(true);

  const [ctx, client] = await clientContext(browser, "09-client");
  await client.goto("/portal/access");
  await client.getByLabel("Email").fill(CLIENT_EMAIL);
  await client.getByLabel("Password").fill(CLIENT_PASSWORD);
  await client.getByRole("button", { name: "Sign in" }).click();
  await client.waitForURL((u) => u.pathname.startsWith("/portal") && !u.pathname.startsWith("/portal/access"));
  await expect(client.getByText("Demo data")).toHaveCount(0);
  for (const path of ["/portal", "/portal/approvals", "/portal/messages", "/portal/deliverables"]) {
    await client.goto(path);
    await expect(client.getByRole("main")).not.toContainText(`Other Test Co. ${RUN}`);
    await expect(client.getByRole("main")).not.toContainText("Discovery call (fictional)"); // internal note
  }
  // The client cannot open the workspace.
  await client.goto("/workspace");
  await expect(client).toHaveURL(/\/workspace\/login/);
  await ctx.close();
});

test("10 · the project and the command center reflect what was recorded", async ({ page }) => {
  await staffSignIn(page);
  await page.goto(projectUrl);
  await expect(page.getByRole("region", { name: /^Deliverables/ })).toContainText(/approved/i);
  // The client answered every one of their onboarding items in the portal.
  await expect(page.getByRole("region", { name: /^Onboarding/ })).not.toHaveAccessibleName(/^Onboarding 0 of/);
  // Milestone progression followed the approval.
  await expect(page.getByRole("region", { name: /^Milestones 1 of/ })).toBeVisible();
  await shot(page, "11b-project-workspace-delivered");
  await page.goto("/workspace?test=1");
  const main = page.getByRole("main");
  await expect(main).toContainText("Including test records");
  await shot(page, "12-command-center");
  await expect(main.getByText(/Signed agreements/).locator("..")).not.toContainText(/^Signed agreements\s*0$/);
  // Test companies are never revenue.
  await page.goto("/workspace");
  await expect(page.getByRole("main")).toContainText("Live records only");
});

test("11 · evidence: phone-width views (only when capturing)", async ({ browser }) => {
  test.skip(!process.env.SHOT_DIR, "capture mode only");
  const [ctx, page] = await personContext(browser, "11-mobile-staff", true);
  await staffSignIn(page);
  for (const [path, name] of [["/workspace?test=1", "13a-mobile-command-center"], ["/workspace/pipeline", "13b-mobile-pipeline"], [oppUrl, "13c-mobile-opportunity"], [projectUrl, "13d-mobile-project"]] as const) {
    await page.goto(path);
    await shot(page, name);
  }
  const [mctx, m] = await personContext(browser, "11-mobile-client", true);
  await m.goto(shareLink);
  await shot(m, "13e-mobile-client-proposal");
  await m.goto("/portal/access");
  await m.getByLabel("Email").fill(CLIENT_EMAIL);
  await m.getByLabel("Password").fill(CLIENT_PASSWORD);
  await m.getByRole("button", { name: "Sign in" }).click();
  await m.waitForURL((u) => u.pathname.startsWith("/portal") && !u.pathname.startsWith("/portal/access"));
  await shot(m, "13f-mobile-client-portal");
  await mctx.close();
  await ctx.close();
});

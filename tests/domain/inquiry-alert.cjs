/* Inquiry alert webhook (src/server/inquiry-alert.ts): target detection by host, each chat
   service's minimal message (name, company, workspace link; never the email, brief or
   attribution), the generic JSON unchanged, SSRF guards before any request, no redirects
   followed, and the timeout. Chat endpoints are faked in-process; the generic and timeout
   cases use a local fixture server on an allowed test host. Fictional data only. */
const http = require("http");
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const URLS = {
  slack: "https://hooks.slack.com/services/T000/B000/XXXXXXXX",
  slack_flow: "https://hooks.slack.com/triggers/T000/000/XXXXXXXX",
  discord: "https://discord.com/api/webhooks/000/XXXXXXXX",
  teams_workflow: "https://prod-00.westus.logic.azure.com:443/workflows/abc/triggers/manual/paths/invoke?api-version=2016-06-01&sig=XXXX",
  teams_pp: "https://default000.00.environment.api.powerplatform.com/powerautomate/automations/direct/workflows/abc/triggers/manual/paths/invoke?sig=XXXX",
  teams_legacy: "https://example.webhook.office.com/webhookb2/abc/IncomingWebhook/def/ghi",
  google_chat: "https://chat.googleapis.com/v1/spaces/AAAA/messages?key=XXXX&token=XXXX",
};

module.exports = async function run() {
  const alert = S("inquiry-alert");
  const savedFetch = alert.transport.fetch;
  const savedResolve = alert.transport.resolve;
  const savedHosts = process.env.AUDIT_ALLOW_PRIVATE_HOSTS;
  try {
    await body(alert);
  } finally {
    alert.transport.fetch = savedFetch;
    alert.transport.resolve = savedResolve;
    if (savedHosts === undefined) delete process.env.AUDIT_ALLOW_PRIVATE_HOSTS;
    else process.env.AUDIT_ALLOW_PRIVATE_HOSTS = savedHosts;
  }
};

async function body(alert) {
  delete process.env.AUDIT_ALLOW_PRIVATE_HOSTS;

  /* ---- Detection by host and path ---- */
  assert.equal(alert.webhookTarget(URLS.slack), "slack");
  assert.equal(alert.webhookTarget(URLS.slack_flow), "slack_flow");
  assert.equal(alert.webhookTarget("https://hooks.slack.com/workflows/T0/A0/1/x"), "slack_flow");
  assert.equal(alert.webhookTarget(URLS.discord), "discord");
  assert.equal(alert.webhookTarget("https://discordapp.com/api/webhooks/1/x"), "discord");
  assert.equal(alert.webhookTarget("https://discord.com/channels/1/2"), "generic", "a Discord page is not a webhook");
  assert.equal(alert.webhookTarget(URLS.teams_workflow), "teams");
  assert.equal(alert.webhookTarget(URLS.teams_pp), "teams");
  assert.equal(alert.webhookTarget(URLS.teams_legacy), "teams");
  assert.equal(alert.webhookTarget(URLS.google_chat), "google_chat");
  assert.equal(alert.webhookTarget("https://hooks.zapier.com/hooks/catch/1/abc/"), "generic");
  assert.equal(alert.webhookTarget("https://hooks.slack.com.evil.example/services/x"), "generic", "look-alike hosts are not Slack");
  assert.equal(alert.webhookTarget("https://evilwebhook.office.com/x"), "generic", "suffix match needs the dot");
  assert.equal(alert.webhookTarget("not a url"), "generic");

  /* ---- Fake chat endpoints ---- */
  const seen = [];
  alert.transport.resolve = async () => {
    throw new Error("chat hosts are not resolved by us");
  };
  alert.transport.fetch = async (url, init) => {
    seen.push({ url, init, body: JSON.parse(init.body) });
    return new Response(url.includes("discord") ? null : "ok", { status: url.includes("discord") ? 204 : url.includes("logic.azure") || url.includes("powerplatform") ? 202 : 200 });
  };
  const summary = { name: "Dana <!channel> Example", company: "Fictional & Co *bold* @here", link: "https://example.com/workspace/opportunities/opp_123" };
  const generic = { name: "Dana Example", email: "dana@example.invalid", building: "A private brief", details: { notes: "secret notes" }, attribution: { utm_source: "x" } };
  const PRIVATE = /dana@example\.invalid|private brief|secret notes|utm_source/;

  for (const [key, url] of Object.entries(URLS)) {
    seen.length = 0;
    const r = await alert.sendInquiryWebhook(url, summary, generic);
    assert.equal(r.ok, true, `${key}: 2xx is delivered`);
    assert.equal(seen.length, 1, `${key}: one request`);
    const req = seen[0];
    assert.equal(req.init.method, "POST");
    assert.equal(req.init.headers["Content-Type"], "application/json");
    assert.equal(req.init.redirect, "manual", `${key}: redirects never followed`);
    assert.ok(req.init.signal, `${key}: has a timeout signal`);
    const raw = req.init.body;
    assert.doesNotMatch(raw, PRIVATE, `${key}: no email, brief, notes or attribution`);
    assert.match(raw, /Dana/, `${key}: the name`);
    assert.match(raw, /Fictional/, `${key}: the company`);
    assert.match(raw, /opportunities\/opp_123/, `${key}: the workspace link`);
    assert.doesNotMatch(raw, /<!channel>|@here/, `${key}: no mention syntax survives`);
  }

  // Each service's own shape.
  const shape = async (url) => {
    seen.length = 0;
    await alert.sendInquiryWebhook(url, summary, generic);
    return seen[0].body;
  };
  const slack = await shape(URLS.slack);
  assert.deepEqual(Object.keys(slack), ["text"]);
  assert.match(slack.text, /&amp; Co/, "Slack: & escaped");
  assert.match(slack.text, /<https:\/\/example\.com\/workspace\/opportunities\/opp_123\|Open the opportunity>$/);
  const flow = await shape(URLS.slack_flow);
  assert.deepEqual(Object.keys(flow).sort(), ["company", "link", "name", "text"]);
  for (const v of Object.values(flow)) assert.equal(typeof v, "string", "Workflow Builder variables are flat strings");
  const discord = await shape(URLS.discord);
  assert.equal(typeof discord.content, "string");
  assert.ok(discord.content.length <= 2000);
  assert.deepEqual(discord.allowed_mentions, { parse: [] }, "Discord: mentions disabled");
  const teams = await shape(URLS.teams_workflow);
  assert.equal(teams.type, "message");
  assert.equal(teams.attachments[0].contentType, "application/vnd.microsoft.card.adaptive");
  assert.equal(teams.attachments[0].content.type, "AdaptiveCard");
  assert.equal(teams.attachments[0].content.actions[0].url, summary.link);
  const chat = await shape(URLS.google_chat);
  assert.deepEqual(Object.keys(chat), ["text"]);
  assert.match(chat.text, /<https:\/\/example\.com\/workspace\/opportunities\/opp_123\|Open the opportunity>/);

  // A non-2xx answer is a failed delivery, not an exception.
  alert.transport.fetch = async () => new Response("no", { status: 404 });
  const notFound = await alert.sendInquiryWebhook(URLS.slack, summary, generic);
  assert.deepEqual([notFound.ok, notFound.status], [false, 404]);
  alert.transport.fetch = async () => new Response(null, { status: 302, headers: { location: "http://169.254.169.254/" } });
  assert.equal((await alert.sendInquiryWebhook(URLS.slack, summary, generic)).ok, false, "a redirect is a failure, never followed");

  /* ---- Guards: refused before any request ---- */
  let calls = 0;
  alert.transport.fetch = async () => {
    calls++;
    return new Response("ok");
  };
  const refused = [
    "http://hooks.slack.com/services/x",
    "https://user:pw@hooks.example.com/x",
    "https://hooks.example.com:8443/x",
    "https://localhost/hook",
    "https://metadata.google.internal/x",
    "https://127.0.0.1/hook",
    "https://169.254.169.254/latest/meta-data/",
    "https://[::1]/hook",
    "https://intranet/hook",
    "ftp://hooks.example.com/x",
    "not a url",
  ];
  for (const u of refused) await assert.rejects(alert.sendInquiryWebhook(u, summary, generic), (e) => e.name === "WebhookRefused", `${u} refused`);
  // A generic host is resolved and every answer checked.
  alert.transport.resolve = async () => ["93.184.216.34", "10.0.0.5"];
  await assert.rejects(alert.sendInquiryWebhook("https://hooks.example.com/x", summary, generic), /private address/);
  alert.transport.resolve = async () => [];
  await assert.rejects(alert.sendInquiryWebhook("https://hooks.example.com/x", summary, generic), /does not resolve/);
  assert.equal(calls, 0, "nothing was sent for a refused URL");

  // A public generic host gets the full JSON, as before.
  alert.transport.resolve = async () => ["93.184.216.34"];
  let genericBody = null;
  alert.transport.fetch = async (_u, init) => {
    genericBody = JSON.parse(init.body);
    return new Response("ok");
  };
  const g = await alert.sendInquiryWebhook("https://hooks.example.com/catch", summary, generic);
  assert.equal(g.target, "generic");
  assert.deepEqual(genericBody, generic, "generic webhooks keep the existing payload");

  /* ---- A real local endpoint: delivery and the timeout ---- */
  alert.transport.fetch = (url, init) => fetch(url, init);
  const received = [];
  const server = http.createServer((req, res) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      if (req.url === "/slow") return setTimeout(() => res.end("late"), 2000);
      received.push({ url: req.url, body: data });
      res.writeHead(200);
      res.end("ok");
    });
  });
  await new Promise((r) => server.listen(4597, "127.0.0.1", r));
  try {
    await assert.rejects(alert.sendInquiryWebhook("http://127.0.0.1:4597/hook", summary, generic), /https|public|address/, "loopback refused unless allowed for tests");
    process.env.AUDIT_ALLOW_PRIVATE_HOSTS = "127.0.0.1:4597";
    const ok = await alert.sendInquiryWebhook("http://127.0.0.1:4597/hook", summary, generic);
    assert.equal(ok.ok, true);
    assert.equal(received.length, 1);
    assert.deepEqual(JSON.parse(received[0].body), generic);
    const t0 = Date.now();
    await assert.rejects(alert.sendInquiryWebhook("http://127.0.0.1:4597/slow", summary, generic, { timeoutMs: 300 }), /abort|timeout/i, "times out");
    assert.ok(Date.now() - t0 < 1500, "the timeout is enforced");
  } finally {
    server.closeAllConnections?.();
    await new Promise((r) => server.close(r));
  }
}

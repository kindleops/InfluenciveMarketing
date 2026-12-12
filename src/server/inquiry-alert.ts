/**
 * Inquiry alert webhook (INQUIRY_WEBHOOK_URL).
 *
 * The URL decides the format, so a team can paste the webhook their chat
 * tool gives them and it works as is:
 *
 *   slack        hooks.slack.com/services/…           incoming webhook: { text }
 *   slack_flow   hooks.slack.com/triggers|workflows/… Workflow Builder: flat strings
 *                                                     { text, name, company, link }
 *   discord      discord.com/api/webhooks/…           { content } with mentions disabled
 *   teams        *.webhook.office.com, *.logic.azure.com,
 *                *.environment.api.powerplatform.com  Teams Workflows ("Post to a channel
 *                                                     when a webhook request is received")
 *                                                     and legacy connectors: an Adaptive Card
 *   google_chat  chat.googleapis.com/v1/spaces/…      { text }
 *   generic      anything else                        the full inquiry JSON, as before
 *                                                     (Zapier, Make, a CRM, an own endpoint)
 *
 * Chat formats carry the minimum: who (name and company) and a link to the
 * opportunity in the workspace. Never the email address, the brief, the
 * message body or attribution: chat channels are wider audiences than the
 * CRM, and the workspace link is behind sign-in.
 *
 * Guards: https only (an allowed private test host excepted), no
 * credentials in the URL, standard port, no private or internal hosts, every
 * DNS answer checked for a generic host, redirects never followed, and a
 * hard timeout. The caller saves the inquiry first; this alert never blocks
 * or undoes that.
 */
import { allowedPrivateHosts, isBlockedAddress, isIP, resolveAll } from "./net/safeFetch";

export type WebhookTarget = "slack" | "slack_flow" | "discord" | "teams" | "google_chat" | "generic";

export const WEBHOOK_TARGET_LABEL: Record<WebhookTarget, string> = {
  slack: "Slack incoming webhook",
  slack_flow: "Slack Workflow Builder webhook",
  discord: "Discord webhook",
  teams: "Microsoft Teams workflow webhook",
  google_chat: "Google Chat webhook",
  generic: "Generic JSON webhook",
};

/** Replaceable network, so tests can assert request shape without leaving the machine. */
export const transport: {
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  resolve: (host: string) => Promise<string[]>;
} = {
  fetch: (url, init) => fetch(url, init),
  resolve: (host) => resolveAll(host),
};

export const WEBHOOK_TIMEOUT_MS = 8000;

/** Which service a webhook URL belongs to, by host and path. Unknown or malformed: generic. */
export function webhookTarget(raw: string): WebhookTarget {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return "generic";
  }
  const host = u.hostname.toLowerCase();
  const path = u.pathname;
  if (host === "hooks.slack.com") return /^\/(triggers|workflows)\//.test(path) ? "slack_flow" : "slack";
  if (["discord.com", "discordapp.com", "canary.discord.com", "ptb.discord.com"].includes(host) && path.startsWith("/api/webhooks/")) return "discord";
  if (host.endsWith(".webhook.office.com") || host.endsWith(".logic.azure.com") || host.endsWith(".environment.api.powerplatform.com")) return "teams";
  if (host === "chat.googleapis.com" && path.startsWith("/v1/spaces/")) return "google_chat";
  return "generic";
}

export class WebhookRefused extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WebhookRefused";
  }
}

const BLOCKED_NAMES = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain)$/i;

/** Syntactic guard for the configured URL. Throws WebhookRefused. */
export function checkWebhookUrl(raw: string): URL {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new WebhookRefused("INQUIRY_WEBHOOK_URL is not a valid URL.");
  }
  const testHost = allowedPrivateHosts().includes(u.host);
  if (u.protocol !== "https:" && !(testHost && u.protocol === "http:")) throw new WebhookRefused("INQUIRY_WEBHOOK_URL must use https.");
  if (u.username || u.password) throw new WebhookRefused("INQUIRY_WEBHOOK_URL must not carry credentials.");
  if (testHost) return u;
  if (u.port && u.port !== "443") throw new WebhookRefused("INQUIRY_WEBHOOK_URL must use the standard https port.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (BLOCKED_NAMES.test(host) || (!host.includes(".") && !isIP(host))) throw new WebhookRefused("INQUIRY_WEBHOOK_URL is not a public host.");
  if (isIP(host)) throw new WebhookRefused("INQUIRY_WEBHOOK_URL must name a host, not an address.");
  return u;
}

/** What the chat formats are allowed to say. */
export type InquirySummary = { name: string; company: string; link: string };

/** Plain, single-line, bounded; no markup a chat tool could turn into a mention or a link. */
export function plain(s: string, max = 100): string {
  const out = s
    .replace(/\p{Cc}/gu, " ")
    .replace(/[<>@*_~`|[\]\\]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
  return out || "Not given";
}

/** The request body for a target. Chat formats: name, company and link only. */
export function webhookBody(target: WebhookTarget, s: InquirySummary, generic: unknown): unknown {
  const name = plain(s.name);
  const company = plain(s.company);
  const head = `New inquiry: ${name}, ${company}`;
  const text = `${head}. Open it in the workspace: ${s.link}`;
  switch (target) {
    case "slack":
      // Slack's text format: & < > are control characters (< and > are already removed).
      return { text: `${head.replace(/&/g, "&amp;")}. <${s.link}|Open the opportunity>` };
    case "slack_flow":
      return { text, name, company, link: s.link };
    case "discord":
      return { content: text, allowed_mentions: { parse: [] } };
    case "google_chat":
      return { text: `${head}. <${s.link}|Open the opportunity>` };
    case "teams":
      return {
        type: "message",
        attachments: [
          {
            contentType: "application/vnd.microsoft.card.adaptive",
            contentUrl: null,
            content: {
              $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
              type: "AdaptiveCard",
              version: "1.4",
              body: [
                { type: "TextBlock", text: "New inquiry", weight: "Bolder", size: "Medium", wrap: true },
                { type: "FactSet", facts: [{ title: "Name", value: name }, { title: "Company", value: company }] },
              ],
              actions: [{ type: "Action.OpenUrl", title: "Open the opportunity", url: s.link }],
            },
          },
        ],
      };
    default:
      return generic;
  }
}

export type WebhookResult = { ok: boolean; status: number; target: WebhookTarget };

/**
 * Post the alert. Resolves with the HTTP outcome; rejects (WebhookRefused,
 * a timeout or a network error) without side effects. A redirect counts as
 * a failure: it is never followed.
 */
export async function sendInquiryWebhook(raw: string, summary: InquirySummary, generic: unknown, opts: { timeoutMs?: number } = {}): Promise<WebhookResult> {
  const url = checkWebhookUrl(raw);
  const target = webhookTarget(url.toString());
  if (target === "generic" && !allowedPrivateHosts().includes(url.host)) {
    const addrs = await transport.resolve(url.hostname);
    if (!addrs.length) throw new WebhookRefused("INQUIRY_WEBHOOK_URL does not resolve.");
    if (addrs.some((a) => isBlockedAddress(a))) throw new WebhookRefused("INQUIRY_WEBHOOK_URL resolves to a private address.");
  }
  const res = await transport.fetch(url.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(webhookBody(target, summary, generic)),
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(opts.timeoutMs ?? WEBHOOK_TIMEOUT_MS),
  });
  // Drain the body so the connection is released; its content is not used.
  await res.arrayBuffer().catch(() => undefined);
  return { ok: res.status >= 200 && res.status < 300, status: res.status, target };
}

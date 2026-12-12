import { brand } from "../../config/brand";

/**
 * One accessible email layout for every transactional template.
 *
 *   - Table layout with inline styles (what mail clients reliably render).
 *   - `color-scheme: light dark` plus a prefers-color-scheme block, and
 *     colours chosen to stay legible when a client force-inverts them.
 *   - Real text, `lang`, a hidden preheader, a single clear action as a
 *     bulletproof link (no image buttons), and the URL repeated in text.
 *   - No remote images, no tracking pixels, no click-tracking redirects.
 *   - Every template ships a plain-text part with the same content.
 */
export type EmailContent = {
  subject: string;
  /** Inbox preview line. */
  preheader: string;
  heading: string;
  /** Plain paragraphs; never HTML. */
  paragraphs: string[];
  /** Label/value facts, e.g. invoice number and amount. */
  facts?: [string, string][];
  /** A titled block of plain lines kept together, e.g. bank-transfer remittance details. */
  block?: { title: string; lines: string[] };
  action?: { label: string; url: string };
  /** Small print under the action (expiry, why they received it). */
  footnote?: string;
};

export type RenderedEmail = { subject: string; html: string; text: string };

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Only absolute http(s) links reach an email; anything else is dropped. */
export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Absolute link on the configured site origin. */
export function siteUrl(path: string) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? brand.url).replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

const C = {
  bg: "#f4f4f5",
  panel: "#ffffff",
  text: "#18181b",
  muted: "#52525b",
  line: "#e4e4e7",
  action: "#1f3fd1",
  actionText: "#ffffff",
};

export function renderLayout(c: EmailContent): RenderedEmail {
  const action = c.action ? { label: c.action.label, url: safeUrl(c.action.url) } : null;
  const p = (t: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${C.text};">${escapeHtml(t)}</p>`;
  const facts = c.facts?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;border-collapse:collapse;">${c.facts
        .map(
          ([k, v]) =>
            `<tr><th scope="row" align="left" style="padding:8px 12px 8px 0;border-top:1px solid ${C.line};font-size:14px;font-weight:normal;color:${C.muted};width:40%;">${escapeHtml(k)}</th><td style="padding:8px 0;border-top:1px solid ${C.line};font-size:14px;color:${C.text};font-variant-numeric:tabular-nums;">${escapeHtml(v)}</td></tr>`,
        )
        .join("")}</table>`
    : "";
  const block = c.block?.lines.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;border-collapse:collapse;"><tr><td style="padding:14px 16px;border:1px solid ${C.line};border-radius:8px;font-size:14px;line-height:1.6;color:${C.text};"><p style="margin:0 0 6px;font-size:14px;font-weight:600;color:${C.text};">${escapeHtml(c.block.title)}</p>${c.block.lines.map((l) => escapeHtml(l)).join("<br>")}</td></tr></table>`
    : "";
  const button =
    action?.url
      ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;"><tr><td style="border-radius:8px;background:${C.action};" bgcolor="${C.action}"><a href="${escapeHtml(action.url)}" style="display:inline-block;padding:12px 20px;font-size:16px;font-weight:600;line-height:1.2;color:${C.actionText};text-decoration:none;border-radius:8px;">${escapeHtml(action.label)}</a></td></tr></table><p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:${C.muted};word-break:break-all;">Or open this link: <a href="${escapeHtml(action.url)}" style="color:${C.action};">${escapeHtml(action.url)}</a></p>`
      : "";
  const foot = c.footnote ? `<p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:${C.muted};">${escapeHtml(c.footnote)}</p>` : "";
  const name = escapeHtml(brand.name);
  const html = `<!doctype html>
<html lang="en" style="color-scheme:light dark;">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(c.subject)}</title>
<style>
  @media (prefers-color-scheme: dark) {
    .asx-bg { background:#0b0c0f !important; }
    .asx-panel { background:#16171c !important; border-color:#2a2b31 !important; }
    .asx-panel p, .asx-panel td, .asx-panel h1 { color:#ececef !important; }
    .asx-panel th, .asx-muted { color:#a1a1aa !important; }
  }
  a:focus { outline:2px solid ${C.action}; outline-offset:2px; }
</style>
</head>
<body class="asx-bg" style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(c.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="asx-bg" style="background:${C.bg};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td style="padding:0 4px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:15px;font-weight:600;letter-spacing:0.02em;color:${C.text};" class="asx-muted">${name}</td></tr>
<tr><td class="asx-panel" style="padding:28px 28px 20px;background:${C.panel};border:1px solid ${C.line};border-radius:12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;font-weight:600;color:${C.text};">${escapeHtml(c.heading)}</h1>
${c.paragraphs.map(p).join("\n")}
${facts}
${block}
${button}
${foot}
</td></tr>
<tr><td style="padding:16px 4px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;line-height:1.5;color:${C.muted};" class="asx-muted">${name} · ${escapeHtml(brand.positioning)}<br>This is a transactional message about your work with ${name}.</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  const text = [
    c.heading,
    "",
    ...c.paragraphs.flatMap((t) => [t, ""]),
    ...(c.facts?.length ? [...c.facts.map(([k, v]) => `${k}: ${v}`), ""] : []),
    ...(c.block?.lines.length ? [c.block.title, ...c.block.lines, ""] : []),
    ...(action?.url ? [`${action.label}: ${action.url}`, ""] : []),
    ...(c.footnote ? [c.footnote, ""] : []),
    `— ${brand.name}`,
  ].join("\n");
  return { subject: c.subject, html, text };
}

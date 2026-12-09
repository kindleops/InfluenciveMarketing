import { getDb } from "@/server/db";
import { currentActor } from "@/server/next/auth";
import { downloadHeaders, openForDownload } from "@/server/files";

/**
 * Authorized download. Every request re-resolves the session and re-checks
 * the tenant, the file's status and the role (src/server/files.ts). The URL
 * holds the file id only and is worthless without a session; anything the
 * viewer may not see answers 404, whether or not it exists.
 *
 * Always an attachment, never rendered: nosniff, a sandboxing CSP and no
 * caching. Staff opening a quarantined file get a warning page first and
 * must confirm (`?ack=quarantine`).
 */
const PLAIN = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  if (!db) return new Response("File storage is unavailable.", { status: 503, headers: { ...PLAIN, "Content-Type": "text/plain; charset=utf-8" } });
  const actor = await currentActor();
  if (!actor) return new Response("Sign in to download files.", { status: 401, headers: { ...PLAIN, "Content-Type": "text/plain; charset=utf-8" } });
  const ack = new URL(req.url).searchParams.get("ack") === "quarantine";
  const r = await openForDownload(db, actor, id, { acknowledgeQuarantine: ack });

  if (r.kind === "not_found") return new Response("Not found.", { status: 404, headers: { ...PLAIN, "Content-Type": "text/plain; charset=utf-8" } });
  if (r.kind === "unavailable") return new Response(r.message, { status: 409, headers: { ...PLAIN, "Content-Type": "text/plain; charset=utf-8" } });
  if (r.kind === "quarantine_warning") {
    const name = esc(r.file.name);
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Quarantined file</title></head>
<body><main><h1>This file has not been scanned</h1>
<p><strong>${name}</strong> was uploaded by the client and is quarantined. No malware scanner is configured, so nothing has checked its contents.</p>
<p>Open it only on a machine and in an application you trust for untrusted files. Release or reject it from the project's Files view once you've reviewed it.</p>
<p>SHA-256: <code>${esc(r.file.sha256)}</code></p>
<p><a href="/api/files/${encodeURIComponent(r.file.id)}?ack=quarantine">Download anyway</a></p></main></body></html>`;
    return new Response(html, { status: 409, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'", "Referrer-Policy": "no-referrer" } });
  }
  if (r.signedUrl) return new Response(null, { status: 303, headers: { Location: r.signedUrl, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
  return new Response(new Uint8Array(r.data), { status: 200, headers: downloadHeaders(r.file.name, r.file.contentType, r.data.length) });
}

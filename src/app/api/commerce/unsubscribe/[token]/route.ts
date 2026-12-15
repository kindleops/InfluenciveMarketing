import { getDb } from "@/server/db";
import { withdrawByToken } from "@/server/consent";

/**
 * RFC 8058 one-click unsubscribe: the List-Unsubscribe-Post target. Mail
 * providers POST "List-Unsubscribe=One-Click" here, cross-site and without
 * cookies, so the signed token is the only authority (it can only withdraw
 * a consent). A GET (a person or a scanner opening the URL) changes nothing
 * and goes to the page with the button.
 */
const HEADERS = { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" };

export async function POST(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = await getDb();
  if (!db) return new Response("Unavailable.", { status: 503, headers: HEADERS });
  const r = await withdrawByToken(db, token, "one_click");
  return r.ok ? new Response("Unsubscribed.", { status: 200, headers: HEADERS }) : new Response("Not found.", { status: 404, headers: HEADERS });
}

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return Response.redirect(new URL(`/account/unsubscribe/${encodeURIComponent(token)}`, req.url), 303);
}

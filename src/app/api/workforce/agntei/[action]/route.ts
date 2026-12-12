import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { handleAgnteiPull } from "@/server/workforce";

/**
 * AGNTEI pull queue: AGNTEI claims assigned work and reports results here, so
 * the website never calls out and AGNTEI never needs to be reachable. Off
 * (404) unless WORKFORCE_ADAPTER=agntei, AGNTEI_API_KEY (the shared signing
 * secret) and AGNTEI_PULL_CAPABILITIES are set. Every request is HMAC-signed
 * over method, path, timestamp, nonce and body hash; nonces are single-use.
 * No session or cookie applies: the signature is the credential. Returned
 * work becomes a deliverable awaiting internal review, never client-visible.
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = await req.text();
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "not found" }, { status: 404 });
  const url = new URL(req.url);
  const headers: Record<string, string> = {};
  req.headers.forEach((v, k) => (headers[k.toLowerCase()] = v));
  const r = await handleAgnteiPull(db, { method: req.method, path: url.pathname, headers, body: raw });
  return NextResponse.json(r.body, { status: r.status });
}

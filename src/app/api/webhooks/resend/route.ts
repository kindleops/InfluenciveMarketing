import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { receiveResendWebhook } from "@/server/comms";

/**
 * Resend delivery webhooks (Svix-signed). Verified against
 * RESEND_WEBHOOK_SECRET before parsing; each svix-id is processed once.
 * This is the only path by which a message is ever shown as delivered,
 * bounced or marked as spam.
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 1_000_000) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  const db = await getDb();
  if (!db) return NextResponse.json({ ok: false, error: "no_database" }, { status: 503 });
  const h = req.headers;
  const r = await receiveResendWebhook(db, raw, { id: h.get("svix-id"), timestamp: h.get("svix-timestamp"), signature: h.get("svix-signature") });
  return NextResponse.json(r.body, { status: r.status });
}

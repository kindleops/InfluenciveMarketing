import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { receiveStripeWebhook } from "@/server/billing";

/**
 * Stripe webhooks. The raw body is verified against STRIPE_WEBHOOK_SECRET
 * (HMAC-SHA256, constant-time, 5-minute tolerance) before anything is
 * parsed; each event id is processed once (`webhook_events`). Handled:
 * invoice.paid, invoice.payment_failed, invoice.voided, charge.refunded.
 * Configure the endpoint in Stripe with API version 2024-06-20.
 * No session, cookie or origin check applies: the signature is the credential.
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 1_000_000) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  const db = await getDb();
  if (!db) return NextResponse.json({ ok: false, error: "no_database" }, { status: 503 });
  const r = await receiveStripeWebhook(db, raw, req.headers.get("stripe-signature"));
  return NextResponse.json(r.body, { status: r.status });
}

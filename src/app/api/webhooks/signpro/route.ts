import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { receiveSignProWebhook } from "@/server/agreements";

/**
 * SignPro webhooks. The raw body is verified against SIGNPRO_WEBHOOK_SECRET
 * (`SignPro-Signature: t=…,v1=…`, HMAC-SHA256, constant-time, 5-minute
 * tolerance) before anything is parsed; each event id is processed once
 * (`webhook_events`, provider signpro). Handled: agreement.executed (records
 * signature evidence; a person still records execution), signer.signed,
 * signer.declined, signing_run.declined, signing_run.cancelled,
 * executed_document.ready. No session, cookie or origin check applies: the
 * signature is the credential.
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 1_000_000) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  const db = await getDb();
  if (!db) return NextResponse.json({ ok: false, error: "no_database" }, { status: 503 });
  const r = await receiveSignProWebhook(db, raw, req.headers.get("signpro-signature"));
  return NextResponse.json(r.body, { status: r.status });
}

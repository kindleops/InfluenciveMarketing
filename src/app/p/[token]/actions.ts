"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb } from "@/server/db";
import type { Db } from "@/server/db";
import { acceptProposal, clientFeedback, declineProposal } from "@/server/proposals";
import { drainAll } from "@/server/handlers";
import { hit } from "@/server/ratelimit";
import { sha256 } from "@/server/auth/password";
import { clientIp } from "@/server/next/auth";
import type { ClientResult } from "@/components/proposals/model";

/**
 * Client actions on a shared proposal. There is no session: the token in the
 * URL is the credential, checked by the domain on every call. Each action is
 * rate limited per token and per network address.
 */

const WINDOW = 3600;
const LIMITS = { ask: 6, accept: 5, decline: 5 } as const;

async function gate(token: string, action: keyof typeof LIMITS): Promise<{ db: Db; ip: string | null } | { error: string }> {
  if (typeof token !== "string" || !token || token.length > 64) return { error: "This proposal link is not valid." };
  const db = await getDb();
  if (!db) return { error: "This service is temporarily unavailable. Try again later." };
  const ip = await clientIp();
  // Only hashes are stored as rate-limit keys: never the raw token or address.
  const key = `proposal:${action}:${sha256(token).slice(0, 24)}:${sha256(ip ?? "unknown").slice(0, 24)}`;
  if (!(await hit(db, key, LIMITS[action], WINDOW))) return { error: "Too many attempts from this connection. Wait a while and try again." };
  return { db, ip };
}

const failure = (e: unknown): ClientResult => ({ error: e instanceof Error && e.message ? e.message : "Something went wrong. Try again." });
const field = (form: FormData, k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);

export async function askQuestion(token: string, _prev: ClientResult, form: FormData): Promise<ClientResult> {
  const g = await gate(token, "ask");
  if ("error" in g) return g;
  const name = field(form, "name", 120);
  const message = field(form, "message", 4000);
  if (!name || !message) return { error: "Add your name and a message." };
  try {
    const kind = form.get("kind") === "changes" ? "changes" : "question";
    await clientFeedback(g.db, token, { name, message, kind });
  } catch (e) {
    return failure(e);
  }
  revalidatePath(`/p/${token}`);
  return { ok: true, message: "Thank you. Your message is recorded with this proposal for the studio team, who will follow up with you." };
}

export async function acceptAction(token: string, _prev: ClientResult, form: FormData): Promise<ClientResult> {
  const g = await gate(token, "accept");
  if ("error" in g) return g;
  const input = {
    name: field(form, "name", 120),
    title: field(form, "title", 120),
    email: field(form, "email", 200),
    confirm: form.get("confirm") === "on",
  };
  if (!input.name) return { error: "Add your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return { error: "Add a valid work email." };
  if (!input.confirm) return { error: "Tick the acceptance statement to confirm." };
  try {
    await acceptProposal(g.db, token, input, { ipHash: g.ip ? sha256(g.ip) : null });
  } catch (e) {
    return failure(e);
  }
  const db = g.db;
  after(async () => {
    try {
      await drainAll(db);
    } catch {
      // The scheduled runner picks up anything left undelivered.
    }
  });
  revalidatePath(`/p/${token}`);
  return { ok: true, message: "Accepted. Thank you — an agreement will follow for signature." };
}

export async function declineAction(token: string, _prev: ClientResult, form: FormData): Promise<ClientResult> {
  const g = await gate(token, "decline");
  if ("error" in g) return g;
  try {
    await declineProposal(g.db, token, { name: field(form, "name", 120), reason: field(form, "reason", 1000) });
  } catch (e) {
    return failure(e);
  }
  revalidatePath(`/p/${token}`);
  return { ok: true, message: "Recorded. Thank you for letting us know." };
}

"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { drainAll } from "@/server/handlers";
import { resolveEvent, retryEvent } from "@/server/events";
import { record } from "@/server/activity";
import type { ActionResult } from "@/components/workspace/forms";
import { denied, Invalid, problem, recordId, text } from "@/components/workspace/delivery/parse";

/** Operator controls for the outbox. Handlers are idempotent, so a retry never repeats a side effect that already succeeded. */

export async function retryEventAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("events.manage").catch(denied);
  if ("error" in staff) return staff;
  try {
    const eventId = recordId(form, "eventId", "evt");
    const db = await requireDb();
    const ev = await db.get<{ type: string; status: string }>("SELECT type, status FROM events WHERE id = ?", [eventId]);
    if (!ev) throw new Invalid("Event not found.");
    if (!["failed", "dead"].includes(ev.status)) throw new Invalid("Only failed or dead events can be retried.");
    if (!(await retryEvent(db, eventId, staff))) throw new Invalid("The event changed meanwhile; refresh and try again.");
    await record(db, staff, { kind: "event.retried", summary: `Event ${ev.type} (${ev.status}) put back in the queue by ${staff.name}.`, entity: { kind: "event", id: eventId } });
    after(() => drainAll(db));
    revalidatePath("/workspace/automation");
    return { ok: true, message: "Queued. It runs right after this response; refresh to see the outcome." };
  } catch (e) {
    return problem(e);
  }
}

export async function resolveEventAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await requireStaff("events.manage").catch(denied);
  if ("error" in staff) return staff;
  try {
    const eventId = recordId(form, "eventId", "evt");
    const note = text(form, "note", { max: 900, required: "Say how this was resolved." });
    const db = await requireDb();
    const ev = await db.get<{ type: string }>("SELECT type FROM events WHERE id = ?", [eventId]);
    if (!ev) throw new Invalid("Event not found.");
    await resolveEvent(db, staff, eventId, note);
    await record(db, staff, { kind: "event.resolved", summary: `Dead-letter event ${ev.type} resolved by ${staff.name}: ${note.slice(0, 200)}`, entity: { kind: "event", id: eventId } });
    revalidatePath("/workspace/automation");
    return { ok: true, message: "Resolved. The note is kept in the event's history." };
  } catch (e) {
    return problem(e);
  }
}

export async function runDueAction(_: ActionResult, _form: FormData): Promise<ActionResult> {
  void _form;
  const staff = await requireStaff("events.manage").catch(denied);
  if ("error" in staff) return staff;
  try {
    const db = await requireDb();
    const results = await drainAll(db);
    revalidatePath("/workspace/automation");
    if (!results.length) return { ok: true, message: "Nothing was due." };
    const done = results.filter((r) => r.status === "done").length;
    const failed = results.filter((r) => r.status === "failed").length;
    const dead = results.filter((r) => r.status === "dead").length;
    return { ok: true, message: `Ran ${results.length}: ${done} done${failed ? `, ${failed} failed (will retry)` : ""}${dead ? `, ${dead} moved to dead letter` : ""}.` };
  } catch (e) {
    return problem(e);
  }
}

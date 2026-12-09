import { getDb } from "@/server/db";
import { currentActor, sameOrigin } from "@/server/next/auth";
import { Forbidden } from "@/server/auth/roles";
import { FileRefused, uploadFile } from "@/server/files";
import { storageConfig } from "@/server/storage";

/**
 * Upload one file (multipart/form-data, field `file`).
 *
 * Optional fields: projectId, deliverableId, onboardingItemId, category;
 * staff also send companyId and may send visibility=internal.
 *
 * Order of checks: same origin → session → storage enabled → declared size
 * (Content-Length, before reading anything) → the body is read with a hard
 * byte cap (never buffered past it) → parsed → the domain service checks
 * tenant, role, links, size again, type by extension AND content, and puts
 * client uploads in quarantine.
 */
const MULTIPART_OVERHEAD = 64 * 1024;
const ID = /^[a-z]{3}_[A-Za-z0-9_-]{8,64}$/;

const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });

/** Read at most `limit` bytes of the body; null when it is larger. */
async function readCapped(req: Request, limit: number): Promise<Uint8Array | null> {
  if (!req.body) return new Uint8Array();
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.byteLength;
  }
  return out;
}

const field = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === "string" && v.trim() ? v.trim().slice(0, 100) : null;
};
const idField = (form: FormData, name: string) => {
  const v = field(form, name);
  if (v && !ID.test(v)) throw new FileRefused("A record reference is not valid.");
  return v;
};

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail(403, "Cross-site uploads are refused.");
  const actor = await currentActor();
  if (!actor || actor.kind === "system") return fail(401, "Sign in to upload files.");
  const db = await getDb();
  const cfg = storageConfig(Boolean(db));
  if (!db || cfg.driver === "none") return fail(503, cfg.driver === "none" ? cfg.reason : "File storage is unavailable.");

  const limit = cfg.maxBytes + MULTIPART_OVERHEAD;
  const declared = Number(req.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > limit) return fail(413, `Files can be at most ${Math.round(cfg.maxBytes / 1048576)} MB.`);
  const type = req.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data;\s*boundary=/i.test(type)) return fail(415, "Send the file as multipart/form-data.");

  const body = await readCapped(req, limit);
  if (!body) return fail(413, `Files can be at most ${Math.round(cfg.maxBytes / 1048576)} MB.`);

  try {
    const form = await new Response(body as BodyInit, { headers: { "content-type": type } }).formData();
    const file = form.get("file");
    if (!file || typeof file === "string") return fail(400, "Choose a file to upload.");
    if (file.size > cfg.maxBytes) return fail(413, `Files can be at most ${Math.round(cfg.maxBytes / 1048576)} MB.`);
    const data = Buffer.from(await file.arrayBuffer());
    const saved = await uploadFile(db, actor, {
      companyId: actor.kind === "staff" ? idField(form, "companyId") : null,
      projectId: idField(form, "projectId"),
      deliverableId: idField(form, "deliverableId"),
      onboardingItemId: idField(form, "onboardingItemId"),
      category: field(form, "category"),
      visibility: actor.kind === "staff" ? field(form, "visibility") : null,
      name: file.name,
      data,
    });
    return Response.json({ ok: true, file: { id: saved.id, name: saved.name, status: saved.status, size: saved.size } }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof FileRefused) return fail(e.status, e.message);
    if (e instanceof Forbidden) return fail(403, e.message);
    console.error("[files] upload failed", e);
    return fail(500, "The upload couldn't be saved. Nothing was stored.");
  }
}

import { createHash } from "node:crypto";
import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor } from "./auth/users";
import { clientCan, Forbidden, staffCan } from "./auth/roles";
import { record } from "./activity";
import { classify } from "./classification";
import { notifyStaff } from "./comms";
import { hit } from "./ratelimit";
import { driverFor, storageConfig } from "./storage";

/**
 * Private client files.
 *
 * Rules every path follows:
 *   - A file belongs to one company. Clients reach only their own company's
 *     shared files; staff need `project.read` to see and `files.write` to
 *     upload, release, reject or delete.
 *   - Types are allow-listed by extension AND by content (magic bytes or a
 *     strict text check). Anything else is refused before it is stored.
 *   - No malware scanner is configured, so client uploads land as
 *     `quarantined` and stay unavailable to anyone else until a studio
 *     member with `files.write` releases or rejects them.
 *   - Bytes leave only through the download route, which re-checks tenant,
 *     status and role on every request and always serves an attachment.
 *     The URL carries the file id only; it is worthless without a session.
 *   - Deletion is soft (status `deleted`, `deleted_at/by`) and recorded.
 */

export const FILE_CATEGORIES = ["brand_assets", "requirements", "reference", "documents", "design", "technical", "deliverable", "report", "shared"] as const;
export type FileCategory = (typeof FILE_CATEGORIES)[number];

export const CATEGORY_LABEL: Record<FileCategory, string> = {
  brand_assets: "Brand assets",
  requirements: "Requirements",
  reference: "Reference",
  documents: "Documents",
  design: "Design",
  technical: "Technical",
  deliverable: "Deliverable",
  report: "Report",
  shared: "Shared",
};

/** Categories a client may file their own uploads under. */
export const CLIENT_CATEGORIES: readonly FileCategory[] = ["brand_assets", "requirements", "reference", "documents", "design", "technical", "shared"];

export const SCAN_NONE = "Not scanned — no scanner configured.";
export const SCAN_STAFF = "Not scanned — uploaded by studio staff.";

export type FileStatus = "quarantined" | "available" | "rejected" | "deleted";

/** Raised for a request the user can correct (size, type, missing data). `status` is the HTTP status to answer with. */
export class FileRefused extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

/* ---- Names ------------------------------------------------------------- */

/** A display name that is safe to show and to put in a header: no path, no control or bidi characters, bounded length. */
export function safeDisplayName(raw: unknown): string {
  let n = String(raw ?? "").normalize("NFC");
  n = n.split(/[\\/]/).pop() ?? "";
  // C0/C1 controls, zero-width and bidirectional overrides.
  n = n.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, "");
  n = n.replace(/\s+/g, " ").trim().replace(/^[.\s]+/, "").replace(/[.\s]+$/, "");
  if (!n) n = "file";
  if (n.length > 120) {
    const dot = n.lastIndexOf(".");
    const ext = dot > 0 && n.length - dot <= 12 ? n.slice(dot) : "";
    n = n.slice(0, 120 - ext.length).trimEnd() + ext;
  }
  return n;
}

/** RFC 6266 attachment header with an ASCII fallback and the UTF-8 name. */
export function contentDisposition(name: string): string {
  const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\;]/g, "_") || "file";
  const utf8 = encodeURIComponent(name).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  return `attachment; filename="${ascii}"; filename*=UTF-8''${utf8}`;
}

/* ---- Types: extension AND content ---------------------------------------- */

type Kind = "pdf" | "png" | "jpeg" | "gif" | "webp" | "svg" | "text" | "docx" | "xlsx" | "pptx" | "zip" | "figma" | "sketch";

const EXT: Record<string, { kind: Kind; type: string }> = {
  pdf: { kind: "pdf", type: "application/pdf" },
  png: { kind: "png", type: "image/png" },
  jpg: { kind: "jpeg", type: "image/jpeg" },
  jpeg: { kind: "jpeg", type: "image/jpeg" },
  gif: { kind: "gif", type: "image/gif" },
  webp: { kind: "webp", type: "image/webp" },
  svg: { kind: "svg", type: "image/svg+xml" },
  txt: { kind: "text", type: "text/plain" },
  csv: { kind: "text", type: "text/csv" },
  md: { kind: "text", type: "text/markdown" },
  markdown: { kind: "text", type: "text/markdown" },
  docx: { kind: "docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  xlsx: { kind: "xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  pptx: { kind: "pptx", type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
  zip: { kind: "zip", type: "application/zip" },
  fig: { kind: "figma", type: "application/octet-stream" },
  sketch: { kind: "sketch", type: "application/octet-stream" },
};

export const ALLOWED_EXTENSIONS = Object.keys(EXT);

/**
 * Launch policy for client uploads. With no malware scanner, clients may only
 * upload types a person can inspect safely before opening: PDF, raster images
 * and plain text. Office documents, archives, SVG and design files can carry
 * macros, nested payloads or script, so they are refused from clients unless
 * the founder deliberately sets FILE_TYPES=extended. Studio uploads (files the
 * studio itself produced) may use the full list. Quarantine + manual release
 * still applies to every client upload; it is a review step, not a scan.
 */
export const CLIENT_SAFE_KINDS: Kind[] = ["pdf", "png", "jpeg", "gif", "webp", "text"];
export const clientTypesExtended = () => process.env.FILE_TYPES?.trim() === "extended";
export const clientExtensions = () => (clientTypesExtended() ? ALLOWED_EXTENSIONS : ALLOWED_EXTENSIONS.filter((e) => CLIENT_SAFE_KINDS.includes(EXT[e].kind)));

const starts = (b: Buffer, sig: number[] | string, at = 0) => {
  const bytes = typeof sig === "string" ? [...Buffer.from(sig, "latin1")] : sig;
  if (b.length < at + bytes.length) return false;
  return bytes.every((v, i) => b[at + i] === v);
};
const isZip = (b: Buffer) => starts(b, [0x50, 0x4b, 0x03, 0x04]) || starts(b, [0x50, 0x4b, 0x05, 0x06]);
/** Entry names in a zip's local and central headers are stored uncompressed. */
const zipHas = (b: Buffer, name: string) => b.indexOf(Buffer.from(name, "latin1")) !== -1;

function isText(b: Buffer): boolean {
  if (b.includes(0)) return false;
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(b);
    return true;
  } catch {
    return false;
  }
}

function looksLikeSvg(b: Buffer): boolean {
  if (!isText(b)) return false;
  const head = b
    .subarray(0, 4096)
    .toString("utf8")
    .replace(/^\ufeff/, "")
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .trimStart();
  return /^<svg[\s>]/i.test(head);
}

function contentMatches(kind: Kind, b: Buffer): boolean {
  switch (kind) {
    case "pdf":
      return starts(b, "%PDF-");
    case "png":
      return starts(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "jpeg":
      return starts(b, [0xff, 0xd8, 0xff]);
    case "gif":
      return starts(b, "GIF87a") || starts(b, "GIF89a");
    case "webp":
      return starts(b, "RIFF") && starts(b, "WEBP", 8);
    case "svg":
      return looksLikeSvg(b);
    case "text":
      return isText(b) && !looksLikeSvg(b) && !/^\s*<(!doctype\s+html|html|script)[\s>]/i.test(b.subarray(0, 512).toString("utf8"));
    case "docx":
      return isZip(b) && zipHas(b, "[Content_Types].xml") && zipHas(b, "word/");
    case "xlsx":
      return isZip(b) && zipHas(b, "[Content_Types].xml") && zipHas(b, "xl/");
    case "pptx":
      return isZip(b) && zipHas(b, "[Content_Types].xml") && zipHas(b, "ppt/");
    case "zip":
      return isZip(b);
    case "figma":
      return starts(b, "fig-kiwi");
    case "sketch":
      return isZip(b) && zipHas(b, "document.json");
  }
}

export type Detected = { ext: string; kind: Kind; contentType: string; unsafe: boolean };

/**
 * Accept a file only when its extension is allow-listed and its bytes are
 * what that extension claims. SVG is accepted but marked unsafe: it can
 * carry script, so it is only ever served as a download.
 */
export function detectType(name: string, data: Buffer, side: "studio" | "client" = "studio"): Detected {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
  const spec = EXT[ext];
  if (spec && side === "client" && !clientTypesExtended() && !CLIENT_SAFE_KINDS.includes(spec.kind))
    throw new FileRefused(`For safety, .${ext} files can't be uploaded here yet. Send a PDF, an image (PNG, JPEG, GIF, WEBP) or a text file, or share a link in a message.`, 415);
  if (!spec) throw new FileRefused(`Files of this type can't be uploaded. Allowed: PDF, images (PNG, JPEG, GIF, WEBP, SVG), text, CSV, Markdown, Word, Excel, PowerPoint, ZIP, Figma and Sketch files.`, 415);
  if (!data.length) throw new FileRefused("That file is empty.", 400);
  if (!contentMatches(spec.kind, data)) throw new FileRefused(`The file's contents don't match its .${ext} extension, so it wasn't accepted.`, 415);
  return { ext, kind: spec.kind, contentType: spec.type, unsafe: spec.kind === "svg" };
}

/** What the download route sends as Content-Type. Unsafe and text types never get a renderable type. */
export function servedType(contentType: string): string {
  if (contentType === "image/svg+xml" || contentType.startsWith("text/")) return "application/octet-stream";
  return contentType;
}

/** Headers every file response carries. */
export function downloadHeaders(name: string, contentType: string, size: number): Record<string, string> {
  return {
    "Content-Type": servedType(contentType),
    "Content-Length": String(size),
    "Content-Disposition": contentDisposition(name),
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Resource-Policy": "same-origin",
  };
}

/* ---- Rows ---------------------------------------------------------------- */

export type FileRow = {
  id: string;
  company_id: string;
  project_id: string | null;
  deliverable_id: string | null;
  onboarding_item_id: string | null;
  category: FileCategory;
  name: string;
  content_type: string;
  size_bytes: number | string;
  sha256: string;
  storage: string;
  storage_key: string;
  status: FileStatus;
  scan: string | null;
  visibility: "shared" | "internal";
  uploaded_by: string | null;
  uploaded_side: "studio" | "client";
  is_test: number | string;
  created_at: string;
  deleted_at: string | null;
  deleted_by: string | null;
};

export type FileView = {
  id: string;
  name: string;
  category: FileCategory;
  categoryLabel: string;
  contentType: string;
  size: number;
  sha256: string;
  status: FileStatus;
  scan: string | null;
  visibility: "shared" | "internal";
  uploadedSide: "studio" | "client";
  uploadedById: string | null;
  uploadedByName: string | null;
  createdAt: string;
  projectId: string | null;
  projectName: string | null;
  deliverableId: string | null;
  deliverableTitle: string | null;
  onboardingItemId: string | null;
  onboardingLabel: string | null;
  isTest: boolean;
  unsafe: boolean;
  deletedAt: string | null;
  deletedByName: string | null;
};

type JoinedRow = FileRow & { uploaded_by_name: string | null; deleted_by_name: string | null; project_name: string | null; deliverable_title: string | null; onboarding_label: string | null };

const SELECT_JOINED = `SELECT f.*, u.name AS uploaded_by_name, du.name AS deleted_by_name, p.name AS project_name, d.title AS deliverable_title, o.label AS onboarding_label
  FROM files f
  LEFT JOIN users u ON u.id = f.uploaded_by
  LEFT JOIN users du ON du.id = f.deleted_by
  LEFT JOIN projects p ON p.id = f.project_id AND p.company_id = f.company_id
  LEFT JOIN deliverables d ON d.id = f.deliverable_id AND d.project_id = f.project_id
  LEFT JOIN onboarding_items o ON o.id = f.onboarding_item_id AND o.company_id = f.company_id`;

function view(r: JoinedRow): FileView {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    categoryLabel: CATEGORY_LABEL[r.category] ?? r.category,
    contentType: r.content_type,
    size: Number(r.size_bytes),
    sha256: r.sha256,
    status: r.status,
    scan: r.scan,
    visibility: r.visibility,
    uploadedSide: r.uploaded_side,
    uploadedById: r.uploaded_by,
    uploadedByName: r.uploaded_by_name,
    createdAt: r.created_at,
    projectId: r.project_id,
    projectName: r.project_name,
    deliverableId: r.deliverable_id,
    deliverableTitle: r.deliverable_title,
    onboardingItemId: r.onboarding_item_id,
    onboardingLabel: r.onboarding_label,
    isTest: Number(r.is_test) > 0,
    unsafe: r.content_type === "image/svg+xml",
    deletedAt: r.deleted_at,
    deletedByName: r.deleted_by_name,
  };
}

/* ---- Upload ------------------------------------------------------------------ */

export type UploadInput = {
  /** Staff only: the company the file belongs to. Clients always upload to their own company. */
  companyId?: string | null;
  projectId?: string | null;
  deliverableId?: string | null;
  onboardingItemId?: string | null;
  category?: string | null;
  /** Staff only. Clients' uploads are always shared with the studio. */
  visibility?: string | null;
  name: string;
  data: Buffer;
};

/** Who may upload into which company. Throws Forbidden; returns the company and side. */
function uploadAuthority(actor: Actor, companyId: string | null | undefined): { companyId: string; side: "studio" | "client" } {
  if (actor.kind === "client") {
    if (companyId && companyId !== actor.companyId) throw new Forbidden("You can only upload to your own account.");
    if (!clientCan(actor.role, "onboarding") && !clientCan(actor.role, "comment")) throw new Forbidden("Your role on this account can't upload files.");
    return { companyId: actor.companyId, side: "client" };
  }
  if (actor.kind !== "staff" || !staffCan(actor.role, "files.write")) throw new Forbidden();
  if (!companyId) throw new FileRefused("Choose the client this file belongs to.");
  return { companyId, side: "studio" };
}

/** Resolve and verify the links against the company. Returns the effective project id. */
async function verifyLinks(db: Db, companyId: string, input: UploadInput) {
  let projectId = input.projectId || null;
  const deliverableId = input.deliverableId || null;
  const onboardingItemId = input.onboardingItemId || null;
  if (onboardingItemId) {
    const o = await db.get<{ project_id: string }>("SELECT project_id FROM onboarding_items WHERE id = ? AND company_id = ?", [onboardingItemId, companyId]);
    if (!o) throw new Forbidden("That onboarding item isn't on this account.");
    if (projectId && projectId !== o.project_id) throw new FileRefused("That onboarding item belongs to a different project.");
    projectId = o.project_id;
  }
  if (deliverableId) {
    const d = await db.get<{ project_id: string }>("SELECT d.project_id FROM deliverables d JOIN projects p ON p.id = d.project_id WHERE d.id = ? AND p.company_id = ?", [deliverableId, companyId]);
    if (!d) throw new Forbidden("That deliverable isn't on this account.");
    if (projectId && projectId !== d.project_id) throw new FileRefused("That deliverable belongs to a different project.");
    projectId = d.project_id;
  }
  if (projectId) {
    const p = await db.get<{ id: string }>("SELECT id FROM projects WHERE id = ? AND company_id = ?", [projectId, companyId]);
    if (!p) throw new Forbidden("That project isn't on this account.");
  }
  return { projectId, deliverableId: deliverableId ?? null, onboardingItemId: onboardingItemId ?? null };
}

/**
 * Store one upload. The caller (route handler) has already bounded the body
 * size; this checks it again, validates the type, records the SHA-256 and
 * puts client uploads in quarantine.
 */
export async function uploadFile(db: Db, actor: Actor, input: UploadInput): Promise<FileView> {
  const auth = uploadAuthority(actor, input.companyId);
  const cfg = storageConfig(true);
  if (cfg.driver === "none") throw new FileRefused(cfg.reason, 503);
  if (input.data.length > cfg.maxBytes) throw new FileRefused(`Files can be at most ${Math.round(cfg.maxBytes / 1048576)} MB.`, 413);
  const name = safeDisplayName(input.name);
  const detected = detectType(name, input.data, actor.kind === "client" ? "client" : "studio");

  const company = await db.get<{ id: string; name: string }>("SELECT id, name FROM companies WHERE id = ?", [auth.companyId]);
  if (!company) throw new Forbidden("That account doesn't exist.");
  const links = await verifyLinks(db, auth.companyId, input);

  const allowed = auth.side === "client" ? CLIENT_CATEGORIES : FILE_CATEGORIES;
  const category = (allowed as readonly string[]).includes(input.category ?? "") ? (input.category as FileCategory) : links.deliverableId ? (auth.side === "studio" ? "deliverable" : "shared") : "shared";
  const visibility = auth.side === "studio" && input.visibility === "internal" ? "internal" : "shared";

  if (actor.kind !== "system" && !(await hit(db, `upload:${actor.id}`, 40, 600))) throw new FileRefused("Too many uploads in a short time. Wait a few minutes and try again.", 429);

  const fileId = id("fil");
  const sha = createHash("sha256").update(input.data).digest("hex");
  const status: FileStatus = auth.side === "client" ? "quarantined" : "available";
  const scan = auth.side === "client" ? SCAN_NONE : SCAN_STAFF;
  const driver = driverFor(cfg.driver);
  const at = now();
  await db.tx(async (tx) => {
    await tx.run(
      `INSERT INTO files (id, company_id, project_id, deliverable_id, onboarding_item_id, category, name, content_type, size_bytes, sha256, storage, storage_key, status, scan, visibility, uploaded_by, uploaded_side, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [fileId, auth.companyId, links.projectId, links.deliverableId, links.onboardingItemId, category, name, detected.contentType, input.data.length, sha, driver.id, fileId, status, scan, visibility, actor.id, auth.side, at],
    );
    await driver.put(tx, fileId, input.data);
    await classify(tx, "files", fileId, { companyId: auth.companyId, projectId: links.projectId });
    await record(tx, actor, {
      kind: "file.uploaded",
      summary: auth.side === "client" ? `${actor.name} uploaded ${name}. It's held for a safety review before anyone opens it.` : `${actor.name} shared ${name}.`,
      detail: { sha256: sha, size: input.data.length, contentType: detected.contentType, category, status, unsafe: detected.unsafe },
      companyId: auth.companyId,
      projectId: links.projectId,
      entity: { kind: "file", id: fileId },
      visibility: visibility === "shared" ? "client" : "internal",
    });
  });
  if (auth.side === "client")
    await notifyStaff(db, ["founder", "executive", "operator"], { kind: "file.quarantined", title: `File to review: ${name}`, body: `${company.name} uploaded a file. It is quarantined until someone with file authority releases or rejects it.`, href: links.projectId ? `/workspace/projects/${links.projectId}?view=files` : undefined });
  const row = await db.get<JoinedRow>(`${SELECT_JOINED} WHERE f.id = ?`, [fileId]);
  return view(row!);
}

/* ---- Lists ------------------------------------------------------------------ */

/**
 * The signed-in client's files: everything shared and available on their
 * company, plus their company's own uploads in any state (so they can see
 * what is still being reviewed or was refused). Never internal files.
 */
export async function clientFiles(db: Db, actor: Actor, opts: { limit?: number; offset?: number; onboardingItemId?: string } = {}): Promise<FileView[]> {
  if (actor.kind !== "client") throw new Forbidden();
  const limit = Math.min(200, Math.max(1, opts.limit ?? 100));
  const offset = Math.max(0, opts.offset ?? 0);
  const params: (string | number)[] = [actor.companyId];
  let extra = "";
  if (opts.onboardingItemId) {
    extra = " AND f.onboarding_item_id = ?";
    params.push(opts.onboardingItemId);
  }
  const rows = await db.all<JoinedRow>(
    `${SELECT_JOINED} WHERE f.company_id = ? AND f.visibility = 'shared' AND f.status <> 'deleted' AND (f.status = 'available' OR f.uploaded_side = 'client')${extra} ORDER BY f.created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );
  return rows.map(view);
}

/** Staff: a project's files plus the company's files not tied to a project. Deleted files are listed for the audit trail. */
export async function projectFiles(db: Db, actor: Actor, projectId: string): Promise<FileView[]> {
  if (actor.kind !== "staff" || !staffCan(actor.role, "project.read")) throw new Forbidden();
  const p = await db.get<{ company_id: string }>("SELECT company_id FROM projects WHERE id = ?", [projectId]);
  if (!p) return [];
  const rows = await db.all<JoinedRow>(`${SELECT_JOINED} WHERE f.company_id = ? AND (f.project_id = ? OR f.project_id IS NULL) ORDER BY f.created_at DESC LIMIT 300`, [p.company_id, projectId]);
  return rows.map(view);
}

/* ---- Download ---------------------------------------------------------------- */

export type DownloadResult =
  | { kind: "ok"; file: FileView; data: Buffer; signedUrl?: string }
  | { kind: "quarantine_warning"; file: FileView }
  | { kind: "unavailable"; message: string }
  | { kind: "not_found" };

/**
 * Re-check everything on every request: the actor, the tenant, the status,
 * the role. Anything the actor may not see is `not_found`, so ids reveal
 * nothing.
 */
export async function openForDownload(db: Db, actor: Actor | null, fileId: string, opts: { acknowledgeQuarantine?: boolean } = {}): Promise<DownloadResult> {
  // Customers' files are entitlement-gated product assets (commerce delivery), never project files.
  if (!actor || actor.kind === "system" || actor.kind === "customer") return { kind: "not_found" };
  if (!/^fil_[A-Za-z0-9_-]{8,64}$/.test(fileId)) return { kind: "not_found" };
  const row = await db.get<JoinedRow>(`${SELECT_JOINED} WHERE f.id = ?`, [fileId]);
  if (!row || row.status === "deleted") return { kind: "not_found" };
  const file = view(row);
  if (actor.kind === "client") {
    if (row.company_id !== actor.companyId || row.visibility !== "shared") return { kind: "not_found" };
    if (row.status !== "available" && row.uploaded_side !== "client") return { kind: "not_found" };
    if (!clientCan(actor.role, "download")) return { kind: "unavailable", message: "Your role on this account can't download files." };
    if (row.status === "quarantined") return { kind: "unavailable", message: "This file is waiting for a safety review by the studio. It can be downloaded once it's released." };
    if (row.status === "rejected") return { kind: "unavailable", message: "This file wasn't accepted, so it can't be downloaded." };
  } else {
    if (!staffCan(actor.role, "project.read")) return { kind: "not_found" };
    if (row.status === "rejected") return { kind: "unavailable", message: "This file was rejected and is not served." };
    if (row.status === "quarantined") {
      if (!staffCan(actor.role, "files.write")) return { kind: "unavailable", message: "This file is quarantined. Someone with file authority must review it first." };
      if (!opts.acknowledgeQuarantine) return { kind: "quarantine_warning", file };
    }
  }
  const driver = driverFor(row.storage);
  if (driver.signedUrl) {
    const url = await driver.signedUrl(row.storage_key, { expiresInSeconds: 300, filename: row.name, contentType: servedType(row.content_type) });
    if (url) return { kind: "ok", file, data: Buffer.alloc(0), signedUrl: url };
  }
  const data = await driver.get(db, row.storage_key);
  if (!data) return { kind: "unavailable", message: "The stored bytes for this file are missing." };
  return { kind: "ok", file, data };
}

/* ---- Review and deletion ------------------------------------------------------- */

async function fileForStaffChange(db: Db, actor: Actor, fileId: string) {
  if (actor.kind !== "staff" || !staffCan(actor.role, "files.write")) throw new Forbidden();
  const row = await db.get<FileRow>("SELECT * FROM files WHERE id = ?", [fileId]);
  if (!row || row.status === "deleted") throw new FileRefused("File not found.", 404);
  return row;
}

/** Release a quarantined file after a person has checked it. */
export async function releaseFile(db: Db, actor: Actor, fileId: string, note?: string) {
  const row = await fileForStaffChange(db, actor, fileId);
  if (row.status !== "quarantined") throw new FileRefused("Only quarantined files can be released.");
  const scan = `Released by ${actor.name} after manual review${note?.trim() ? `: ${note.trim().slice(0, 200)}` : ""}. Not scanned — no scanner configured.`;
  await db.tx(async (tx) => {
    await tx.run("UPDATE files SET status = 'available', scan = ? WHERE id = ? AND status = 'quarantined'", [scan, fileId]);
    await record(tx, actor, { kind: "file.released", summary: `${row.name} passed review and is available.`, detail: { sha256: row.sha256, note: note?.trim() || null }, companyId: row.company_id, projectId: row.project_id, entity: { kind: "file", id: fileId }, visibility: row.visibility === "shared" ? "client" : "internal" });
  });
}

export async function rejectFile(db: Db, actor: Actor, fileId: string, reason: string) {
  const row = await fileForStaffChange(db, actor, fileId);
  if (row.status !== "quarantined") throw new FileRefused("Only quarantined files can be rejected.");
  const why = reason.trim().slice(0, 300);
  if (!why) throw new FileRefused("Say why the file was rejected; the client sees the reason.");
  await db.tx(async (tx) => {
    await tx.run("UPDATE files SET status = 'rejected', scan = ? WHERE id = ? AND status = 'quarantined'", [`Rejected by ${actor.name}: ${why}`, fileId]);
    // A refused file is never served again; its bytes are not kept.
    await driverFor(row.storage).delete(tx, row.storage_key);
    await record(tx, actor, { kind: "file.rejected", summary: `We couldn't accept ${row.name}: ${why}`, detail: { sha256: row.sha256 }, companyId: row.company_id, projectId: row.project_id, entity: { kind: "file", id: fileId }, visibility: row.visibility === "shared" ? "client" : "internal" });
  });
}

/**
 * Soft delete. Clients may delete their own uploads; staff with `files.write`
 * may delete any file. The row stays, with who and when, for the audit trail.
 */
export async function deleteFile(db: Db, actor: Actor, fileId: string) {
  const row = await db.get<FileRow>("SELECT * FROM files WHERE id = ?", [fileId]);
  if (!row || row.status === "deleted") throw new FileRefused("File not found.", 404);
  if (actor.kind === "client") {
    if (row.company_id !== actor.companyId || row.visibility !== "shared") throw new FileRefused("File not found.", 404);
    if (row.uploaded_side !== "client" || row.uploaded_by !== actor.id) throw new Forbidden("You can only delete files you uploaded.");
  } else if (actor.kind !== "staff" || !staffCan(actor.role, "files.write")) throw new Forbidden();
  const at = now();
  await db.tx(async (tx) => {
    const res = await tx.run("UPDATE files SET status = 'deleted', deleted_at = ?, deleted_by = ? WHERE id = ? AND status <> 'deleted'", [at, actor.id, fileId]);
    if (!res.changes) return;
    await record(tx, actor, { kind: "file.deleted", summary: `${actor.name} deleted ${row.name}.`, detail: { sha256: row.sha256, previousStatus: row.status }, companyId: row.company_id, projectId: row.project_id, entity: { kind: "file", id: fileId }, visibility: row.visibility === "shared" ? "client" : "internal" });
  });
}

/** For the UI: limits stated plainly. */
export function uploadLimits(hasDb: boolean) {
  const cfg = storageConfig(hasDb);
  return { enabled: cfg.driver !== "none", reason: cfg.driver === "none" ? cfg.reason : null, maxBytes: cfg.maxBytes, extensions: ALLOWED_EXTENSIONS, clientExtensions: clientExtensions() };
}

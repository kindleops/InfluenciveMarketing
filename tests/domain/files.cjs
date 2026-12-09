/* Secure client files: tenant isolation, type and content validation, size
   limits, quarantine → release/reject, soft delete. Fictional companies only. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
const PDF = Buffer.from("%PDF-1.7\n1 0 obj << >> endobj\ntrailer << >>\n%%EOF\n");
const DOCX = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("....[Content_Types].xml....word/document.xml....")]);
const ZIP_NOT_DOCX = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("....readme.txt....")]);
const SVG = Buffer.from('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

module.exports = async function run(url) {
  process.env.DATABASE_URL = url;
  delete process.env.FILE_STORAGE;
  process.env.FILE_MAX_MB = "1";
  globalThis.__asxDb = undefined;
  const { getDb, id, now } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const files = S("files");
  const tag = Math.random().toString(36).slice(2, 7);

  /* ---- Pure validation ---------------------------------------------------- */
  assert.equal(files.safeDisplayName("../../etc/passwd"), "passwd", "path stripped");
  assert.equal(files.safeDisplayName("C:\\Users\\x\\report.pdf"), "report.pdf", "windows path stripped");
  assert.equal(files.safeDisplayName("evil\u202Efdp.exe"), "evilfdp.exe", "bidi override removed");
  assert.equal(files.safeDisplayName("a\u0000b\nc.txt"), "abc.txt", "control characters removed");
  assert.ok(files.safeDisplayName("x".repeat(300) + ".pdf").length <= 120, "length bounded");
  assert.ok(files.safeDisplayName("x".repeat(300) + ".pdf").endsWith(".pdf"), "extension kept when truncating");
  assert.match(files.contentDisposition("résumé \"final\".pdf"), /^attachment; filename="r_sum_ _final_.pdf"; filename\*=UTF-8''r%C3%A9sum%C3%A9%20%22final%22.pdf$/);

  assert.equal(files.detectType("logo.png", PNG).contentType, "image/png");
  assert.equal(files.detectType("brief.PDF", PDF).kind, "pdf", "extension is case-insensitive");
  assert.equal(files.detectType("spec.docx", DOCX).kind, "docx");
  assert.equal(files.detectType("mark.svg", SVG).unsafe, true, "SVG is accepted but unsafe");
  // Launch policy: clients may upload only inspectable types (no scanner yet).
  assert.equal(files.detectType("logo.png", PNG, "client").kind, "png");
  assert.equal(files.detectType("brief.pdf", PDF, "client").kind, "pdf");
  for (const [n, b] of [["spec.docx", DOCX], ["mark.svg", SVG]]) assert.throws(() => files.detectType(n, b, "client"), (e) => e.status === 415 && /For safety/.test(e.message), `${n} refused from clients`);
  const prevTypes = process.env.FILE_TYPES;
  process.env.FILE_TYPES = "extended";
  assert.equal(files.detectType("spec.docx", DOCX, "client").kind, "docx", "founder can widen the policy explicitly");
  prevTypes === undefined ? delete process.env.FILE_TYPES : (process.env.FILE_TYPES = prevTypes);
  assert.ok(!files.clientExtensions().includes("zip") && files.clientExtensions().includes("pdf"));
  assert.equal(files.servedType("image/svg+xml"), "application/octet-stream", "SVG never served as a renderable type");
  assert.throws(() => files.detectType("logo.png", PDF), (e) => e instanceof files.FileRefused && e.status === 415, "magic bytes must match the extension");
  assert.throws(() => files.detectType("run.exe", PDF), (e) => e instanceof files.FileRefused && e.status === 415, "unlisted extension refused");
  assert.throws(() => files.detectType("noext", PDF), (e) => e.status === 415, "no extension refused");
  assert.throws(() => files.detectType("spec.docx", ZIP_NOT_DOCX), (e) => e.status === 415, "a zip without Word parts is not a .docx");
  assert.throws(() => files.detectType("notes.txt", Buffer.from([0x61, 0x00, 0x62])), (e) => e.status === 415, "binary is not text");
  assert.throws(() => files.detectType("page.txt", Buffer.from("<!doctype html><script>x</script>")), (e) => e.status === 415, "HTML disguised as text refused");
  assert.throws(() => files.detectType("empty.pdf", Buffer.alloc(0)), (e) => e.status === 400, "empty refused");
  const h = files.downloadHeaders("a.pdf", "application/pdf", 10);
  assert.match(h["Content-Disposition"], /^attachment;/);
  assert.equal(h["X-Content-Type-Options"], "nosniff");
  assert.equal(h["Content-Security-Policy"], "default-src 'none'; sandbox");
  assert.equal(h["Cache-Control"], "private, no-store");

  /* ---- Fixtures: two client companies, one project each ------------------- */
  const t = now();
  const companyA = id("cmp");
  const companyB = id("cmp");
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 1, ?, ?)", [companyA, `Files Test A ${tag}`, t, t]);
  await db.run("INSERT INTO companies (id, name, status, is_test, created_at, updated_at) VALUES (?,?, 'client', 0, ?, ?)", [companyB, `Files Test B ${tag}`, t, t]);
  const projectA = id("prj");
  const projectB = id("prj");
  await db.run("INSERT INTO projects (id, ref, company_id, name, template, status, created_at, updated_at) VALUES (?,?,?,?, 'ai_automation', 'onboarding', ?, ?)", [projectA, `FT-A-${tag}`, companyA, "Project A", t, t]);
  await db.run("INSERT INTO projects (id, ref, company_id, name, template, status, created_at, updated_at) VALUES (?,?,?,?, 'ai_automation', 'onboarding', ?, ?)", [projectB, `FT-B-${tag}`, companyB, "Project B", t, t]);
  const itemA = id("onb");
  await db.run("INSERT INTO onboarding_items (id, company_id, project_id, key, label, owner, status, position) VALUES (?,?,?, 'brand_assets', 'Share brand assets', 'client', 'todo', 0)", [itemA, companyA, projectA]);

  const mk = async (email, kind, role) => users.createUser(db, { email, name: email.split("@")[0], kind, staffRole: role, password: "correct horse battery" });
  const operatorId = await mk(`op-${tag}@test.invalid`, "staff", "operator");
  const salesId = await mk(`sales-${tag}@test.invalid`, "staff", "sales");
  const danaId = await mk(`dana-${tag}@files-a.invalid`, "client");
  const vicId = await mk(`vic-${tag}@files-a.invalid`, "client");
  const eveId = await mk(`eve-${tag}@files-b.invalid`, "client");
  const operator = { kind: "staff", id: operatorId, name: "Op", email: "", role: "operator" };
  const sales = { kind: "staff", id: salesId, name: "Sales", email: "", role: "sales" };
  const dana = { kind: "client", id: danaId, name: "Dana", email: "", companyId: companyA, role: "member", memberships: [] };
  const viewer = { kind: "client", id: vicId, name: "Vic", email: "", companyId: companyA, role: "viewer", memberships: [] };
  const eve = { kind: "client", id: eveId, name: "Eve", email: "", companyId: companyB, role: "owner", memberships: [] };

  /* ---- Authority ----------------------------------------------------------- */
  await assert.rejects(files.uploadFile(db, viewer, { name: "a.pdf", data: PDF }), (e) => e.name === "Error" && /can't upload/.test(e.message), "viewer cannot upload");
  await assert.rejects(files.uploadFile(db, sales, { companyId: companyA, name: "a.pdf", data: PDF }), /permission/i, "staff without files.write cannot upload");
  await assert.rejects(files.uploadFile(db, dana, { companyId: companyB, name: "a.pdf", data: PDF }), /own account/, "client cannot upload into another company");
  await assert.rejects(files.uploadFile(db, dana, { projectId: projectB, name: "a.pdf", data: PDF }), /isn't on this account/, "client cannot link another company's project");

  /* ---- Size limit ---------------------------------------------------------- */
  const big = Buffer.concat([PNG, Buffer.alloc(1024 * 1024 + 10, 0)]);
  await assert.rejects(files.uploadFile(db, dana, { name: "huge.png", data: big }), (e) => e instanceof files.FileRefused && e.status === 413, "over FILE_MAX_MB refused");
  await assert.rejects(files.uploadFile(db, dana, { name: "fake.png", data: PDF }), (e) => e.status === 415, "type checked on upload");
  assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM files")).n), 0, "nothing stored for refused uploads");

  /* ---- Client upload lands in quarantine ------------------------------------ */
  const up = await files.uploadFile(db, dana, { onboardingItemId: itemA, category: "brand_assets", name: "../logo.png", data: PNG });
  assert.equal(up.status, "quarantined");
  assert.equal(up.scan, files.SCAN_NONE);
  assert.equal(up.name, "logo.png");
  assert.equal(up.projectId, projectA, "project taken from the onboarding item");
  assert.equal(up.isTest, true, "classified from the test company");
  assert.match(up.sha256, /^[0-9a-f]{64}$/);
  const row = await db.get("SELECT * FROM files WHERE id = ?", [up.id]);
  assert.equal(row.uploaded_side, "client");
  assert.equal(row.visibility, "shared");
  assert.ok(await db.get("SELECT 1 AS x FROM file_blobs WHERE file_id = ?", [up.id]), "bytes stored privately");

  // Clients see their own quarantined upload; nobody downloads it yet.
  assert.equal((await files.clientFiles(db, dana)).find((f) => f.id === up.id)?.status, "quarantined");
  assert.equal((await files.openForDownload(db, dana, up.id)).kind, "unavailable", "client can't download before review");
  assert.equal((await files.openForDownload(db, operator, up.id)).kind, "quarantine_warning", "staff are warned first");
  const acked = await files.openForDownload(db, operator, up.id, { acknowledgeQuarantine: true });
  assert.equal(acked.kind, "ok");
  assert.deepEqual(acked.data, PNG, "staff can inspect after acknowledging");

  /* ---- Cross-tenant ----------------------------------------------------------- */
  assert.equal((await files.openForDownload(db, eve, up.id)).kind, "not_found", "another company's client gets nothing");
  assert.equal((await files.clientFiles(db, eve)).length, 0, "and lists nothing");
  assert.equal((await files.openForDownload(db, null, up.id)).kind, "not_found", "no session, no file");
  assert.equal((await files.openForDownload(db, dana, "fil_doesnotexist123")).kind, "not_found");
  await assert.rejects(files.deleteFile(db, eve, up.id), /not found/i, "cross-tenant delete refused");
  await assert.rejects(files.releaseFile(db, dana, up.id), /permission/i, "clients can't release");
  await assert.rejects(files.releaseFile(db, sales, up.id), /permission/i, "staff without files.write can't release");

  /* ---- Release → available ---------------------------------------------------- */
  await files.releaseFile(db, operator, up.id, "Checked: a logo");
  const released = await files.openForDownload(db, dana, up.id);
  assert.equal(released.kind, "ok", "available after release");
  assert.equal(released.file.status, "available");
  assert.equal((await files.openForDownload(db, viewer, up.id)).kind, "ok", "viewers can download (download capability)");
  await assert.rejects(files.releaseFile(db, operator, up.id), /Only quarantined/, "release is one-way");
  assert.ok(await db.get("SELECT 1 AS x FROM activities WHERE entity_id = ? AND kind = 'file.released' AND visibility = 'client'", [up.id]), "release recorded for the client");

  /* ---- Reject: refused files are not kept --------------------------------------- */
  const bad = await files.uploadFile(db, dana, { name: "notes.pdf", data: PDF });
  await assert.rejects(files.rejectFile(db, operator, bad.id, " "), /Say why/, "rejection needs a reason");
  await files.rejectFile(db, operator, bad.id, "Contains embedded scripts");
  assert.equal((await db.get("SELECT status FROM files WHERE id = ?", [bad.id])).status, "rejected");
  assert.equal(await db.get("SELECT 1 AS x FROM file_blobs WHERE file_id = ?", [bad.id]), undefined, "bytes removed on rejection");
  assert.equal((await files.openForDownload(db, operator, bad.id)).kind, "unavailable", "rejected files are never served");

  /* ---- Staff uploads: available, internal stays internal ---------------------- */
  const internal = await files.uploadFile(db, operator, { companyId: companyA, projectId: projectA, visibility: "internal", category: "technical", name: "notes.md", data: Buffer.from("# Internal notes\n") });
  assert.equal(internal.status, "available");
  assert.equal((await files.openForDownload(db, dana, internal.id)).kind, "not_found", "clients never reach internal files");
  assert.ok(!(await files.clientFiles(db, dana)).some((f) => f.id === internal.id));
  const svg = await files.uploadFile(db, operator, { companyId: companyA, name: "mark.svg", data: SVG });
  assert.equal(svg.unsafe, true);

  /* ---- Soft delete ---------------------------------------------------------------- */
  const mine = await files.uploadFile(db, dana, { name: "brief.pdf", data: PDF });
  const vicUpload = await files.uploadFile(db, { ...viewer, role: "member" }, { name: "other.pdf", data: PDF });
  await assert.rejects(files.deleteFile(db, dana, vicUpload.id), /only delete files you uploaded/, "clients delete only their own uploads");
  await files.deleteFile(db, dana, mine.id);
  const del = await db.get("SELECT status, deleted_at, deleted_by FROM files WHERE id = ?", [mine.id]);
  assert.equal(del.status, "deleted");
  assert.equal(del.deleted_by, danaId);
  assert.ok(del.deleted_at);
  assert.ok(await db.get("SELECT 1 AS x FROM activities WHERE entity_id = ? AND kind = 'file.deleted'", [mine.id]), "deletion audited");
  assert.equal((await files.openForDownload(db, operator, mine.id, { acknowledgeQuarantine: true })).kind, "not_found", "deleted files are not served");
  assert.ok(!(await files.clientFiles(db, dana)).some((f) => f.id === mine.id), "deleted files leave the client's list");
  await files.deleteFile(db, operator, up.id);
  assert.equal((await db.get("SELECT status FROM files WHERE id = ?", [up.id])).status, "deleted", "staff can delete any file");

  /* ---- Storage switched off -------------------------------------------------------- */
  process.env.FILE_STORAGE = "none";
  await assert.rejects(files.uploadFile(db, dana, { name: "a.pdf", data: PDF }), (e) => e.status === 503, "FILE_STORAGE=none refuses uploads");
  delete process.env.FILE_STORAGE;
  delete process.env.FILE_MAX_MB;
};

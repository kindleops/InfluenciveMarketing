/**
 * SignPro over its public REST API (`/api/v1`, Bearer `sk_…` keys).
 *
 * The adapter boundary for agreements (agreements.ts, provider "signpro").
 * Disabled unless SIGNPRO_API_URL and SIGNPRO_API_KEY are both set; nothing
 * here runs, and no request leaves this system, without them.
 *
 * What it uses, and nothing else (SignPro's registry, DP-1 to DP-5):
 *   POST   /v1/agreements                         create from a PDF (multipart), idempotent
 *   POST   /v1/agreements/{id}/parties            add the signer, idempotent
 *   GET    /v1/agreements/{id}/readiness          why it cannot be sent yet
 *   POST   /v1/agreements/{id}/send               open the signing run, idempotent
 *   POST   /v1/agreements/{id}/parties/{p}/access mint the signer's link (returned once)
 *   DELETE /v1/agreements/{id}/parties/{p}/access revoke it
 *   GET    /v1/agreements/{id}/signing-run        who signed, when; executed document checksum
 *   webhooks: SignPro-Signature `t=<unix>,v1=<hex HMAC-SHA256(secret, "t.body")>`
 *
 * Boundaries:
 *   - SignPro never signs for anyone over its API (no endpoint produces a
 *     signature); the person signs on SignPro's own page, from a link we hand
 *     over. SignPro's API also sends no email: delivering the link is ours,
 *     and this system's outbound email stays off unless explicitly enabled.
 *   - Every POST that SignPro can de-duplicate carries an Idempotency-Key
 *     derived from our agreement id and the step, so a retry never creates a
 *     second agreement, party or run. Access issuance takes none (SignPro
 *     revokes the previous link on re-issue, so it converges).
 *   - A sandbox key (sk_test_) produces sandbox evidence (`livemode: false`),
 *     which can never execute a real agreement.
 *   - The document is rendered here from the agreement's own text into a
 *     deterministic PDF (same text, same bytes), so SignPro's idempotency
 *     fingerprint matches on retry.
 */

export type SignProMode = "live" | "test";
export type SignProConfig = { ok: true; url: string; key: string; mode: SignProMode; reason?: undefined } | { ok: false; reason: string };

/** Replaceable transport, so tests can run against a local fake server or a stub. */
export const transport: { fetch: (url: string, init: RequestInit) => Promise<Response> } = {
  fetch: (url, init) => fetch(url, init),
};

const LOCAL = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;

export function signproConfig(): SignProConfig {
  const raw = process.env.SIGNPRO_API_URL?.trim() ?? "";
  const key = process.env.SIGNPRO_API_KEY?.trim() ?? "";
  if (!raw || !key) return { ok: false, reason: "SignPro is not configured: SIGNPRO_API_URL and SIGNPRO_API_KEY are not both set. Agreements use the manual evidence workflow." };
  const url = raw.replace(/\/+$/, "").replace(/\/api$/, "");
  // https only; plain http is accepted for a loopback fake server outside production.
  if (!/^https:\/\/[^/\s]+$/.test(url) && !(LOCAL.test(url) && process.env.NODE_ENV !== "production")) return { ok: false, reason: "SIGNPRO_API_URL must be the https origin of a SignPro deployment (no path)." };
  const m = key.match(/^sk_(live|test)_[A-Za-z0-9_-]{8,}$/);
  if (!m) return { ok: false, reason: "SIGNPRO_API_KEY is not a SignPro API key (sk_live_… or sk_test_…)." };
  return { ok: true, url, key, mode: m[1] as SignProMode };
}

export class SignProError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly retryable = status === 429 || status >= 500 || status === 0,
  ) {
    super(message);
  }
}

type Body = { json: Record<string, unknown> } | { form: FormData } | null;

export async function signproRequest<T>(method: "GET" | "POST" | "DELETE", path: string, body: Body = null, opts: { idempotencyKey?: string } = {}): Promise<T> {
  const cfg = signproConfig();
  if (!cfg.ok) throw new SignProError(cfg.reason, 0, "not_configured", false);
  const headers: Record<string, string> = { Authorization: `Bearer ${cfg.key}`, Accept: "application/json" };
  if (opts.idempotencyKey) headers["Idempotency-Key"] = opts.idempotencyKey.slice(0, 255);
  let payload: BodyInit | undefined;
  if (body && "json" in body) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body.json);
  } else if (body && "form" in body) payload = body.form; // fetch sets the multipart boundary
  let res: Response;
  try {
    res = await transport.fetch(`${cfg.url}/api${path}`, { method, headers, body: payload, signal: AbortSignal.timeout(20_000), cache: "no-store" });
  } catch (e) {
    throw new SignProError(`SignPro could not be reached: ${e instanceof Error ? e.message : String(e)}`, 0, "network", true);
  }
  const data = (await res.json().catch(() => ({}))) as { error?: { code?: string; message?: string; request_id?: string } } & T;
  if (!res.ok) throw new SignProError(`${data.error?.message ?? `SignPro answered ${res.status}.`}${data.error?.request_id ? ` (request ${data.error.request_id})` : ""}`, res.status, data.error?.code);
  return data;
}

/* ---- Resources we read (the subset of SignPro's public shapes we rely on) ---- */

export type SpAgreement = { object: "agreement"; id: string; status: string; executed_at: string | null; metadata: Record<string, string> };
export type SpParty = { object: "party"; id: string; email: string; name: string; role: "signer" | "reviewer"; status: string };
export type SpReadiness = { object: "readiness"; ready: boolean; blockers: { code: string; message: string }[] };
export type SpParticipant = { object: "signing_participant"; party_id: string; name: string; email: string; action: "sign" | "approve"; status: "waiting" | "ready" | "completed" | "declined"; acted_at: string | null };
export type SpSigningRun = {
  object: "signing_run";
  id: string;
  status: "active" | "completed" | "cancelled" | "declined";
  completed_at: string | null;
  steps: { participants: SpParticipant[] }[];
  executed_document: { status: string; checksum: string | null } | null;
};
export type SpAccess = { object: "signer_access"; party_id: string; url: string; expires_at: string; delivery?: { attempted: boolean; channel_available?: boolean } };
export type SpEvent = { object: "event"; id: string; type: string; livemode: boolean; agreement_id: string | null; object_id: string | null; created_at: string; data: Record<string, unknown> };

export async function createAgreement(a: { agreementId: string; title: string; pdf: Uint8Array; filename: string; metadata: Record<string, string> }) {
  const form = new FormData();
  form.append("file", new Blob([a.pdf as BlobPart], { type: "application/pdf" }), a.filename);
  form.append("title", a.title.slice(0, 200));
  form.append("metadata", JSON.stringify(a.metadata));
  return signproRequest<SpAgreement>("POST", "/v1/agreements", { form }, { idempotencyKey: `${a.agreementId}:create` });
}

export async function addSigner(spAgreementId: string, s: { agreementId: string; name: string; email: string }) {
  return signproRequest<SpParty>("POST", `/v1/agreements/${encodeURIComponent(spAgreementId)}/parties`, { json: { name: s.name, email: s.email, role: "signer" } }, { idempotencyKey: `${s.agreementId}:party:${s.email.toLowerCase()}` });
}

export async function listParties(spAgreementId: string) {
  return (await signproRequest<{ data: SpParty[] }>("GET", `/v1/agreements/${encodeURIComponent(spAgreementId)}/parties`)).data ?? [];
}

export async function readiness(spAgreementId: string) {
  return signproRequest<SpReadiness>("GET", `/v1/agreements/${encodeURIComponent(spAgreementId)}/readiness`);
}

/** Parallel run on SignPro's execution record page: we place no fields in the document. */
export async function sendAgreement(spAgreementId: string, agreementId: string) {
  return signproRequest<SpSigningRun>("POST", `/v1/agreements/${encodeURIComponent(spAgreementId)}/send`, { json: { mode: "parallel", placement: "record_page" } }, { idempotencyKey: `${agreementId}:send` });
}

export async function issueAccess(spAgreementId: string, partyId: string) {
  return signproRequest<SpAccess>("POST", `/v1/agreements/${encodeURIComponent(spAgreementId)}/parties/${encodeURIComponent(partyId)}/access`);
}

export async function revokeAccess(spAgreementId: string, partyId: string) {
  return signproRequest<Record<string, unknown>>("DELETE", `/v1/agreements/${encodeURIComponent(spAgreementId)}/parties/${encodeURIComponent(partyId)}/access`);
}

export async function signingRun(spAgreementId: string) {
  return signproRequest<SpSigningRun>("GET", `/v1/agreements/${encodeURIComponent(spAgreementId)}/signing-run`);
}

/* ---- The document ------------------------------------------------------------ */

/** Characters outside WinAnsi's printable ASCII are replaced, so the standard Helvetica font renders every byte. */
function ascii(s: string) {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/ /g, " ")
    .replace(/[^\x20-\x7e]/g, "?");
}

function wrap(line: string, width: number): string[] {
  if (line.length <= width) return [line];
  const indent = line.match(/^\s*/)![0];
  const out: string[] = [];
  let cur = "";
  for (const word of line.trim().split(/\s+/)) {
    if ((cur + " " + word).trim().length + indent.length > width && cur) {
      out.push(indent + cur);
      cur = word;
    } else cur = cur ? `${cur} ${word}` : word;
  }
  if (cur) out.push(indent + cur);
  return out.flatMap((l) => (l.length > width ? l.match(new RegExp(`.{1,${width}}`, "g"))! : [l]));
}

/**
 * A plain, deterministic PDF 1.4 of the agreement text: Letter pages,
 * Helvetica 10 pt, no timestamps or ids, so identical text yields identical
 * bytes (and the same idempotency fingerprint at SignPro).
 */
export function renderAgreementPdf(title: string, body: string): Uint8Array {
  const esc = (s: string) => ascii(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const lines = [title, "", ...body.split(/\r?\n/)].flatMap((l) => wrap(ascii(l), 95));
  const perPage = 60;
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage));
  if (!pages.length) pages.push([""]);
  const objects: string[] = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  const kids: string[] = [];
  pages.forEach((pl, i) => {
    const pageObj = 4 + i * 2;
    const contentObj = pageObj + 1;
    kids.push(`${pageObj} 0 R`);
    const text = pl.map((l, j) => `${j === 0 ? "" : "T* "}(${esc(l)}) Tj`).join("\n");
    const stream = `BT\n/F1 10 Tf\n12 TL\n54 738 Td\n${text}\nET\n0.5 g\nBT\n/F1 8 Tf\n54 36 Td\n(Page ${i + 1} of ${pages.length}) Tj\nET`;
    objects[pageObj] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObj} 0 R >>`;
    objects[contentObj] = `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`;
  });
  objects[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages.length} >>`;
  let out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offsets: number[] = [0];
  for (let n = 1; n < objects.length; n++) {
    offsets[n] = Buffer.byteLength(out, "latin1");
    out += `${n} 0 obj\n${objects[n]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(out, "latin1");
  out += `xref\n0 ${objects.length}\n0000000000 65535 f \n${offsets
    .slice(1)
    .map((o) => `${String(o).padStart(10, "0")} 00000 n \n`)
    .join("")}trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(out, "latin1"));
}

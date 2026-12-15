import type { Db } from "./db";
import type { Actor } from "./auth/users";
import { staffCan } from "./auth/roles";
import { Forbidden } from "./auth/roles";

/**
 * Workspace search for the command palette. Server-side and scoped by
 * capability: commercial records need `crm.read`, projects need
 * `project.read`. Staff-only; clients never reach this. Matching is a
 * case-insensitive substring on the fields people actually type (names,
 * references, emails, domains). Test records are returned and flagged so
 * the palette can label them.
 */
export type SearchKind = "company" | "contact" | "opportunity" | "proposal" | "agreement" | "project";
export type SearchHit = { kind: SearchKind; id: string; label: string; hint: string | null; href: string; test: boolean };

const PER_KIND = 6;

export async function searchWorkspace(db: Db, actor: Actor, raw: string): Promise<SearchHit[]> {
  if (actor.kind !== "staff") throw new Forbidden();
  const q = raw.toLowerCase().replace(/[%_\\]/g, " ").trim().slice(0, 80);
  if (q.length < 2) return [];
  const like = `%${q}%`;
  const crm = staffCan(actor.role, "crm.read");
  const projects = staffCan(actor.role, "project.read");
  const hits: SearchHit[] = [];

  if (crm) {
    for (const r of await db.all<{ id: string; name: string; domain: string | null; status: string; is_test: number | string }>(
      `SELECT id, name, domain, status, is_test FROM companies WHERE origin = 'crm' AND (lower(name) LIKE ? OR lower(COALESCE(domain, '')) LIKE ?) ORDER BY updated_at DESC LIMIT ${PER_KIND}`,
      [like, like],
    ))
      hits.push({ kind: "company", id: r.id, label: r.name, hint: [r.status, r.domain].filter(Boolean).join(" · "), href: `/workspace/companies/${r.id}`, test: Number(r.is_test) > 0 });

    for (const r of await db.all<{ id: string; name: string; email: string; company_id: string | null; company: string | null; is_test: number | string | null }>(
      `SELECT ct.id, ct.name, ct.email, ct.company_id, c.name AS company, c.is_test FROM contacts ct LEFT JOIN companies c ON c.id = ct.company_id
        WHERE lower(ct.name) LIKE ? OR lower(ct.email) LIKE ? ORDER BY ct.updated_at DESC LIMIT ${PER_KIND}`,
      [like, like],
    ))
      hits.push({ kind: "contact", id: r.id, label: r.name, hint: [r.email, r.company].filter(Boolean).join(" · "), href: r.company_id ? `/workspace/companies/${r.company_id}` : `/workspace/contacts?q=${encodeURIComponent(r.email)}`, test: Number(r.is_test ?? 0) > 0 });

    for (const r of await db.all<{ id: string; ref: string; title: string; stage: string; company: string; is_test: number | string }>(
      `SELECT o.id, o.ref, o.title, o.stage, c.name AS company, o.is_test + c.is_test AS is_test FROM opportunities o JOIN companies c ON c.id = o.company_id
        WHERE lower(o.ref) LIKE ? OR lower(o.title) LIKE ? OR lower(c.name) LIKE ? ORDER BY o.updated_at DESC LIMIT ${PER_KIND}`,
      [like, like, like],
    ))
      hits.push({ kind: "opportunity", id: r.id, label: `${r.ref} · ${r.title}`, hint: `${r.company} · ${r.stage}`, href: `/workspace/opportunities/${r.id}`, test: Number(r.is_test) > 0 });

    for (const r of await db.all<{ id: string; ref: string; title: string; status: string; company: string; is_test: number | string }>(
      `SELECT p.id, p.ref, p.title, p.status, c.name AS company, p.is_test + c.is_test AS is_test FROM proposals p JOIN companies c ON c.id = p.company_id
        WHERE lower(p.ref) LIKE ? OR lower(p.title) LIKE ? OR lower(c.name) LIKE ? ORDER BY p.updated_at DESC LIMIT ${PER_KIND}`,
      [like, like, like],
    ))
      hits.push({ kind: "proposal", id: r.id, label: `${r.ref} · ${r.title}`, hint: `${r.company} · ${r.status.replace(/_/g, " ")}`, href: `/workspace/proposals/${r.id}`, test: Number(r.is_test) > 0 });

    for (const r of await db.all<{ id: string; ref: string; title: string; status: string; company: string; is_test: number | string }>(
      `SELECT a.id, a.ref, a.title, a.status, c.name AS company, a.is_test + c.is_test AS is_test FROM agreements a JOIN companies c ON c.id = a.company_id
        WHERE lower(a.ref) LIKE ? OR lower(a.title) LIKE ? OR lower(c.name) LIKE ? ORDER BY a.updated_at DESC LIMIT ${PER_KIND}`,
      [like, like, like],
    ))
      hits.push({ kind: "agreement", id: r.id, label: `${r.ref} · ${r.title}`, hint: `${r.company} · ${r.status.replace(/_/g, " ")}`, href: `/workspace/agreements/${r.id}`, test: Number(r.is_test) > 0 });
  }

  if (projects) {
    for (const r of await db.all<{ id: string; ref: string; name: string; status: string; company: string; is_test: number | string }>(
      `SELECT p.id, p.ref, p.name, p.status, c.name AS company, p.is_test + c.is_test AS is_test FROM projects p JOIN companies c ON c.id = p.company_id
        WHERE lower(p.ref) LIKE ? OR lower(p.name) LIKE ? OR lower(c.name) LIKE ? ORDER BY p.updated_at DESC LIMIT ${PER_KIND}`,
      [like, like, like],
    ))
      hits.push({ kind: "project", id: r.id, label: `${r.ref} · ${r.name}`, hint: `${r.company} · ${r.status}`, href: `/workspace/projects/${r.id}`, test: Number(r.is_test) > 0 });
  }

  // Exact reference matches first, then the order each kind returned.
  return hits.sort((a, b) => Number(b.label.toLowerCase().startsWith(q)) - Number(a.label.toLowerCase().startsWith(q)));
}

import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { servicePages } from "@/content/commercial/services";
import { MANAGED, SYSTEMS } from "@/content/offerings";
import { RECURRING, SERVICES, servicesForPage } from "@/server/commercial/register";
import { TERMS } from "@/server/next/consultant-knowledge";

/*
 * One catalog, everywhere. The public service pages, the commercial register,
 * the business systems, the managed services, the solutions consultant and
 * Project Architect must all name the same services. No browser needed.
 */
const pages = new Set(servicePages.map((p) => p.slug));

test("every public service page belongs to the register, and every register page exists", () => {
  for (const slug of pages) expect(servicesForPage(slug).length, slug).toBeGreaterThan(0);
  for (const s of SERVICES) for (const p of s.pages) expect(pages.has(p), `${s.key} → ${p}`).toBe(true);
});

test("the consultant knows every public service and no service that does not exist", () => {
  for (const slug of Object.keys(TERMS)) expect(pages.has(slug), `consultant term set ${slug}`).toBe(true);
  for (const slug of pages) expect(TERMS[slug], `consultant has words for ${slug}`).toBeTruthy();
});

test("Project Architect recommends only published services", () => {
  const src = readFileSync("src/content/architect.ts", "utf8");
  const hrefs = [...new Set([...src.matchAll(/"\/services\/([a-z0-9-]+)"/g)].map((m) => m[1]))];
  expect(hrefs.length).toBeGreaterThan(3);
  for (const slug of hrefs) expect(pages.has(slug), `architect → /services/${slug}`).toBe(true);
});

test("business systems and managed services reference real services and each other", () => {
  const managed = new Set(MANAGED.map((m) => m.slug));
  for (const s of SYSTEMS) {
    for (const x of s.services) expect(pages.has(x), `${s.slug} uses ${x}`).toBe(true);
    for (const m of s.followOn) expect(managed.has(m), `${s.slug} follows on to ${m}`).toBe(true);
  }
  for (const m of MANAGED) for (const x of m.services) expect(pages.has(x), `${m.slug} supports ${x}`).toBe(true);
});

test("public managed services and the recurring register reconcile", () => {
  // Every public managed service is backed by at least one recurring register entry.
  for (const m of MANAGED) expect(RECURRING.some((r) => r.offering === m.slug), `${m.slug} has a register entry`).toBe(true);
  // Register entries without a public card are internal until a founder approves publication.
  const internal = RECURRING.filter((r) => !r.offering).map((r) => r.key).sort();
  expect(internal).toEqual(["ai_receptionist_service", "dedicated_engineering", "fractional_cto", "website_care"]);
});

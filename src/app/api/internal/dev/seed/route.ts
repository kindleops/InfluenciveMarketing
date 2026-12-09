import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { createUser, findUserByEmail } from "@/server/auth/users";
import type { StaffRole } from "@/server/auth/roles";

/**
 * Development and test fixtures: staff accounts with known passwords on the
 * reserved `.invalid` domain. Available only when ALLOW_DEV_SEED=1, and never
 * on a Vercel deployment (local production builds may use it for e2e tests). Contains no real people or customer data; the
 * acceptance test creates its fictional client through the public website.
 */
export const dynamic = "force-dynamic";

const DEV_PASSWORD = "dev-only-password-123";

const STAFF: { email: string; name: string; role: StaffRole }[] = [
  { email: "founder@ascndix-dev.invalid", name: "Test Founder", role: "founder" },
  { email: "executive@ascndix-dev.invalid", name: "Test Executive", role: "executive" },
  { email: "sales@ascndix-dev.invalid", name: "Test Sales Lead", role: "sales" },
  { email: "operator@ascndix-dev.invalid", name: "Test Operator", role: "operator" },
  { email: "engineer@ascndix-dev.invalid", name: "Test Engineer", role: "engineer" },
];

export async function POST() {
  if (process.env.ALLOW_DEV_SEED !== "1" || process.env.VERCEL || process.env.VERCEL_ENV) return NextResponse.json({ ok: false }, { status: 404 });
  const db = await getDb();
  if (!db) return NextResponse.json({ ok: false, error: "no_database" }, { status: 503 });
  const created: string[] = [];
  for (const s of STAFF) {
    if (await findUserByEmail(db, s.email)) {
      // Development accounts return to a known state (no MFA) on every seed.
      await db.run("UPDATE users SET mfa_secret = NULL, mfa_enabled_at = NULL, mfa_recovery = NULL, status = 'active' WHERE email = ?", [s.email]);
      continue;
    }
    await createUser(db, { email: s.email, name: s.name, kind: "staff", staffRole: s.role, password: DEV_PASSWORD });
    created.push(s.email);
  }
  return NextResponse.json({ ok: true, created, accounts: STAFF.map((s) => ({ email: s.email, role: s.role })) });
}

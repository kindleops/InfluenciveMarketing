import { timingSafeEqual } from "node:crypto";
import { hostedEnv } from "@/server/platform";
import { NextResponse } from "next/server";
import { testOnly } from "@/server/env-guard";
import { getDb } from "@/server/db";
import { createUser, findUserByEmail } from "@/server/auth/users";
import type { StaffRole } from "@/server/auth/roles";

/**
 * Development and test fixtures: staff accounts with known passwords on the
 * reserved `.invalid` domain. Available only when ALLOW_DEV_SEED=1:
 *   - locally (production builds may use it for e2e tests), or
 *   - on a Vercel *preview* deployment (isolated test database, behind Vercel
 *     deployment protection) when the request carries x-seed-token equal to
 *     SEED_TOKEN (≥ 24 characters).
 * Never on a production deployment, whatever the configuration. Contains no real people or customer data; the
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

function seedAllowed(req: Request) {
  if (testOnly("ALLOW_DEV_SEED") !== "1") return false; // also false in any production deployment
  const hosted = hostedEnv();
  if (!hosted) return true; // a local process
  if (hosted !== "preview") return false;
  const want = process.env.SEED_TOKEN ?? "";
  const got = req.headers.get("x-seed-token") ?? "";
  if (want.length < 24 || got.length !== want.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

export async function POST(req: Request) {
  if (!seedAllowed(req)) return NextResponse.json({ ok: false }, { status: 404 });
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

import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { pendingMfaUser } from "@/server/auth/users";
import { SESSION_COOKIE } from "@/server/next/auth";
import { AccountForm } from "@/components/account/AccountForm";
import { verifyMfaAction } from "../../security-actions";
import s from "@/components/account/account.module.css";

export const metadata: Metadata = { title: "Two-step verification", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Verify({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const db = await getDb().catch(() => null);
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  const pending = db ? await pendingMfaUser(db, raw) : null;
  if (!pending) redirect("/workspace/login");
  const next = (await searchParams).next ?? "/workspace";
  return (
    <main className={s.page}>
      <div className={s.card}>
        <div>
          <h1 className={s.title}>Two-step verification</h1>
          <p className={s.lead}>Enter the 6-digit code from your authenticator app for {pending.email}, or one of your recovery codes.</p>
        </div>
        <AccountForm
          action={verifyMfaAction}
          hidden={{ next }}
          submit="Verify"
          fields={[{ name: "code", label: "Code", type: "text", autoComplete: "one-time-code", inputMode: "text", code: true, hint: "Codes change every 30 seconds. Each code works once." }]}
        />
        <p className={s.fine}>
          Lost your device? Use a recovery code, or ask the founder to reset your access. <Link href="/workspace/login">Start over</Link>
        </p>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { resetTokenValid } from "@/server/auth/recovery";
import { AccountForm } from "@/components/account/AccountForm";
import { resetAction } from "../../actions";
import s from "@/components/account/account.module.css";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function Reset({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = await getDb().catch(() => null);
  const valid = db ? await resetTokenValid(db, token) : null;
  return (
    <main className={s.page}>
      <div className={s.card}>
        <div>
          <h1 className={s.title}>Choose a new password</h1>
          <p className={s.lead}>At least 12 characters. Changing it signs out every existing session.</p>
        </div>
        {valid ? (
          <AccountForm
            action={resetAction}
            hidden={{ token }}
            submit="Change password"
            fields={[
              { name: "password", label: "New password", type: "password", autoComplete: "new-password" },
              { name: "confirm", label: "Repeat new password", type: "password", autoComplete: "new-password" },
            ]}
          />
        ) : (
          <p className={s.error} role="alert">
            This reset link has expired or was already used.
          </p>
        )}
        <p className={s.fine}>
          <Link href="/account/forgot">Request a new link</Link> · <Link href="/workspace/login">Studio sign-in</Link> · <Link href="/portal/access">Client portal</Link>
        </p>
      </div>
    </main>
  );
}

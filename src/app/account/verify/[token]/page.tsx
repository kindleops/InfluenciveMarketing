import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { peekEmailToken, SIGN_IN_TO_CHANGE } from "@/server/customers";
import { currentActor } from "@/server/next/auth";
import { AccountForm } from "@/components/account/AccountForm";
import { confirmEmailLink } from "../../customer-actions";
import s from "@/components/account/account.module.css";

export const metadata: Metadata = { title: "Confirm your email", referrer: "no-referrer" };
export const dynamic = "force-dynamic";

/**
 * A link from a verification or email-change email. Opening it changes
 * nothing (mail scanners open links); the button confirms. A verification
 * link works signed out; an email-change link only in a signed-in session
 * of the same account (the server action checks it again).
 */
export default async function Verify({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = await getDb().catch(() => null);
  const live = db ? await peekEmailToken(db, token) : null;
  const me = live?.purpose === "change_email" ? await currentActor() : null;
  const needsSignIn = live?.purpose === "change_email" && (me?.kind !== "customer" || me.id !== live.userId);
  return (
    <main className={s.page}>
      <div className={s.card}>
        <div>
          <h1 className={s.title}>{live?.purpose === "change_email" ? "Confirm your new email" : "Confirm your email"}</h1>
          {live && !needsSignIn && <p className={s.lead}>Confirm {live.email} for your account.</p>}
        </div>
        {live && needsSignIn ? (
          <p className={s.error} role="alert">
            {SIGN_IN_TO_CHANGE}
          </p>
        ) : live ? (
          <AccountForm action={confirmEmailLink} hidden={{ token }} submit="Confirm email address" fields={[]} />
        ) : (
          <p className={s.error} role="alert">
            This link has expired or was already used.
          </p>
        )}
        <p className={s.fine}>
          <Link href="/account/sign-in">Sign in</Link> · <Link href="/account">Your account</Link>
        </p>
      </div>
    </main>
  );
}

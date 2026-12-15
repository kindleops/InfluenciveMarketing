import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { SCOPE_LABEL, unsubscribeTarget } from "@/server/consent";
import { AccountForm } from "@/components/account/AccountForm";
import { unsubscribeByLinkAction } from "../../email-actions";
import s from "@/components/account/account.module.css";

export const metadata: Metadata = { title: "Unsubscribe", referrer: "no-referrer" };
export const dynamic = "force-dynamic";

/**
 * The unsubscribe link in every marketing email. Works signed out, with one
 * press and no questions (opening the page alone changes nothing, so mail
 * scanners don't unsubscribe people). Mail providers use the RFC 8058
 * one-click endpoint at /api/commerce/unsubscribe/[token] instead.
 */
export default async function Unsubscribe({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = await getDb().catch(() => null);
  const target = db ? await unsubscribeTarget(db, token) : null;
  return (
    <main className={s.page}>
      <div className={s.card}>
        <div>
          <h1 className={s.title}>Unsubscribe</h1>
          {target && <p className={s.lead}>{target.withdrawn ? `You're already unsubscribed from ${SCOPE_LABEL[target.scope]}.` : `Stop email from ${SCOPE_LABEL[target.scope]}.`}</p>}
        </div>
        {target ? (
          !target.withdrawn && <AccountForm action={unsubscribeByLinkAction} hidden={{ token }} submit="Unsubscribe" fields={[]} />
        ) : (
          <p className={s.error} role="alert">
            This unsubscribe link isn&apos;t valid. You can also unsubscribe from your account&apos;s email preferences.
          </p>
        )}
        <p className={s.fine}>
          <Link href="/account/email">Email preferences</Link>
        </p>
      </div>
    </main>
  );
}

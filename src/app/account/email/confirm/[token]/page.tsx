import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/account/AccountForm";
import { confirmConsentAction } from "../../../email-actions";
import s from "@/components/account/account.module.css";

export const metadata: Metadata = { title: "Confirm your subscription", referrer: "no-referrer" };
export const dynamic = "force-dynamic";

/** The double opt-in link. Opening it changes nothing; the button confirms. Works signed out. */
export default async function ConfirmSubscription({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className={s.page}>
      <div className={s.card}>
        <div>
          <h1 className={s.title}>Confirm your subscription</h1>
          <p className={s.lead}>Confirm that you want to receive the email you asked for. You can unsubscribe from any message.</p>
        </div>
        <AccountForm action={confirmConsentAction} hidden={{ token }} submit="Confirm subscription" fields={[]} />
        <p className={s.fine}>
          Didn&apos;t ask for this? Close this page: nothing is sent unless you confirm. <Link href="/account/email">Email preferences</Link>
        </p>
      </div>
    </main>
  );
}

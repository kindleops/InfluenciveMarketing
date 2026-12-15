import type { Metadata } from "next";
import { requireDb } from "@/server/db";
import { requireCustomer } from "@/server/next/auth";
import { marketingSwitchOn, preferences } from "@/server/consent";
import { AccountShell } from "../_ui/Shell";
import { ActionForm } from "../_ui/ActionForm";
import { subscribeAction, unsubscribeAction } from "../email-actions";
import s from "@/components/account/account.module.css";

export async function generateMetadata(): Promise<Metadata> {
  await requireCustomer();
  return { title: "Email preferences" };
}

const STATE = { none: "Not subscribed", pending: "Waiting for your confirmation", granted: "Subscribed", withdrawn: "Unsubscribed" } as const;
const SUPPRESSED = { unsubscribe: "Unsubscribed", hard_bounce: "Paused: email to this address bounced", complaint: "Paused: marked as spam", manual: "Paused by the team" } as const;

/**
 * Marketing consent, per brand. Separate from the account: account email
 * (verification, security notices) is not marketing. Subscribing is always
 * confirmed from the inbox; unsubscribing takes effect at once.
 */
export default async function EmailPreferences() {
  const me = await requireCustomer();
  const db = await requireDb();
  const prefs = await preferences(db, me);
  return (
    <AccountShell
      current="/account/email"
      title="Email preferences"
      lead="Marketing email is separate from your account: we only send it if you subscribe here and confirm from your inbox, and every message has an unsubscribe link. Account email (confirmations and security notices) is not affected."
    >
      {!marketingSwitchOn() && <p className={s.fine}>No marketing email is being sent at present, whatever you choose here.</p>}
      {!me.verified && <p className={s.required}>Confirm your email address first; then you can subscribe here.</p>}
      {prefs.map((p) => (
        <section key={p.scope} className={s.section} aria-labelledby={`pref-${p.scope}`}>
          <h2 id={`pref-${p.scope}`}>{p.label}</h2>
          <p className={s.fine}>{p.wording}</p>
          <p className={s.status}>
            <i className={p.status === "granted" && !p.suppressed ? s.dot : s.dotOff} aria-hidden="true" />
            {p.suppressed && p.status !== "pending" ? SUPPRESSED[p.suppressed] : STATE[p.status]}
          </p>
          {p.status === "granted" || p.status === "pending" ? (
            <ActionForm action={unsubscribeAction} hidden={{ scope: p.scope }} submit="Unsubscribe" variant="ghost" fields={[]} />
          ) : me.verified && p.suppressed !== "hard_bounce" && p.suppressed !== "complaint" ? (
            <ActionForm action={subscribeAction} hidden={{ scope: p.scope }} submit="Subscribe" variant="ghost" fields={[]} />
          ) : null}
        </section>
      ))}
    </AccountShell>
  );
}

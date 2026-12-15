import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireCustomer } from "@/server/next/auth";
import { customerProfile } from "@/server/customers";
import { AccountShell } from "../_ui/Shell";
import { ActionForm } from "../_ui/ActionForm";
import { changeEmailAction, updateProfileAction } from "../customer-actions";
import s from "@/components/account/account.module.css";

export async function generateMetadata(): Promise<Metadata> {
  await requireCustomer();
  return { title: "Profile" };
}

export default async function Profile() {
  const me = await requireCustomer();
  const db = await requireDb();
  const p = await customerProfile(db, me);
  return (
    <AccountShell current="/account/profile" title="Profile">
      <section className={s.section} aria-labelledby="name-title">
        <h2 id="name-title">Name</h2>
        <ActionForm action={updateProfileAction} submit="Save name" fields={[{ name: "name", label: "Name", type: "text", autoComplete: "name", defaultValue: p.name, maxLength: 120 }]} />
      </section>
      <section className={s.section} aria-labelledby="email-title">
        <h2 id="email-title">Email address</h2>
        <p className={s.fine}>
          Currently {p.email}. To move your account to another address, confirm it from that inbox; nothing changes until you do.
        </p>
        <ActionForm
          action={changeEmailAction}
          submit="Send confirmation link"
          variant="ghost"
          fields={[
            { name: "email", label: "New email address", type: "email", autoComplete: "email" },
            { name: "password", label: "Current password", type: "password", autoComplete: "current-password" },
          ]}
        />
      </section>
      <section className={s.section} aria-labelledby="password-title">
        <h2 id="password-title">Password</h2>
        <p className={s.fine}>
          To change your password, <Link href="/account/forgot">request a reset link</Link>. Changing it signs out every session.
        </p>
      </section>
    </AccountShell>
  );
}

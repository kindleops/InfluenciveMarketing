import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/account/AccountForm";
import { forgotAction } from "../actions";
import s from "@/components/account/account.module.css";

export const metadata: Metadata = { title: "Reset your password" };

export default function Forgot() {
  return (
    <main className={s.page}>
      <div className={s.card}>
        <div>
          <h1 className={s.title}>Reset your password</h1>
          <p className={s.lead}>Enter the email you sign in with. If it matches an account, we&apos;ll email a single-use link that works for 30 minutes.</p>
        </div>
        <AccountForm action={forgotAction} submit="Send reset link" fields={[{ name: "email", label: "Email", type: "email", autoComplete: "username" }]} />
        <p className={s.fine}>
          <Link href="/workspace/login">Studio sign-in</Link> · <Link href="/portal/access">Client portal</Link>
        </p>
      </div>
    </main>
  );
}

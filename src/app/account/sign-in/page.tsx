import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { currentActor } from "@/server/next/auth";
import { brand } from "@/config/brand";
import { AccountForm } from "@/components/account/AccountForm";
import { customerSignIn } from "../customer-actions";
import s from "@/components/account/account.module.css";

export const metadata: Metadata = { title: "Sign in to your account" };

/** Customer sign-in. Studio and client accounts sign in at /sign-in; this page never opens one. */
export default async function CustomerSignIn() {
  const actor = await currentActor().catch(() => null);
  if (actor?.kind === "customer") redirect("/account");
  const db = await getDb().catch(() => null);
  return (
    <main className={s.page}>
      <div className={s.card}>
        <div>
          <h1 className={s.title}>Sign in</h1>
          <p className={s.lead}>Your {brand.name} account: saved resources and your details.</p>
        </div>
        {db ? (
          <AccountForm
            action={customerSignIn}
            submit="Sign in"
            fields={[
              { name: "email", label: "Email", type: "email", autoComplete: "username" },
              { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
            ]}
          />
        ) : (
          <p className={s.error}>Accounts aren&apos;t available on this deployment yet.</p>
        )}
        <p className={s.fine}>
          <Link href="/account/forgot">Forgot your password?</Link> · <Link href="/account/sign-up">Create an account</Link>
        </p>
        <p className={s.fine}>
          A client of the studio? <Link href="/sign-in">Client sign-in</Link>
        </p>
      </div>
    </main>
  );
}

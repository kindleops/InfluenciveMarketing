import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { staffCount } from "@/server/auth/users";
import { BrandMark } from "@/components/brand/BrandMark";
import { AuthForm } from "@/components/workspace/AuthForm";
import { setupFounder } from "../auth-actions";
import s from "@/components/workspace/auth.module.css";

export const metadata: Metadata = { title: "First-time setup" };
export const dynamic = "force-dynamic";

export default async function Setup() {
  const db = await getDb().catch(() => null);
  const done = db ? (await staffCount(db)) > 0 : false;
  const tokenSet = (process.env.SETUP_TOKEN ?? "").length >= 24;
  return (
    <main className={s.page}>
      <div className={s.card}>
        <BrandMark size={36} className={s.mark} />
        <div>
          <h1 className={s.title}>First-time setup</h1>
          <p className={s.lead}>Create the founder account. This works once, and only with the setup token from the deployment&apos;s environment.</p>
        </div>
        {!db ? (
          <p className={s.fine}>No database is configured. Set DATABASE_URL first.</p>
        ) : done ? (
          <p className={s.fine}>
            Setup is complete. <Link href="/workspace/login">Sign in</Link>.
          </p>
        ) : !tokenSet ? (
          <p className={s.fine}>SETUP_TOKEN is not set (it must be at least 24 characters). Add it to the environment and reload.</p>
        ) : (
          <AuthForm
            action={setupFounder}
            submit="Create founder account"
            fields={[
              { name: "token", label: "Setup token", type: "password", autoComplete: "off" },
              { name: "name", label: "Your name", type: "text", autoComplete: "name" },
              { name: "email", label: "Email", type: "email", autoComplete: "username" },
              { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 12 characters." },
            ]}
          />
        )}
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { staffCount } from "@/server/auth/users";
import { currentActor } from "@/server/next/auth";
import { BrandMark } from "@/components/brand/BrandMark";
import { AuthForm } from "@/components/workspace/AuthForm";
import { signIn } from "../auth-actions";
import { brand } from "@/config/brand";
import s from "@/components/workspace/auth.module.css";

export const metadata: Metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const db = await getDb().catch(() => null);
  const actor = await currentActor();
  if (actor?.kind === "staff") redirect("/workspace");
  const next = (await searchParams).next;
  const safeNext = next && next.startsWith("/workspace") && !next.startsWith("//") ? next : "/workspace";
  const needsSetup = db ? (await staffCount(db)) === 0 : false;
  return (
    <main className={s.page}>
      <div className={s.card}>
        <BrandMark size={36} className={s.mark} />
        <div>
          <h1 className={s.title}>{brand.name} workspace</h1>
          <p className={s.lead}>Studio staff only. Clients sign in to the client portal.</p>
        </div>
        {!db ? (
          <p className={s.fine}>No database is configured for this deployment. Set DATABASE_URL (Postgres) to enable the workspace.</p>
        ) : needsSetup ? (
          <p className={s.fine}>
            No accounts exist yet. <Link href="/workspace/setup">Run first-time setup</Link> with the deployment&apos;s setup token.
          </p>
        ) : (
          <AuthForm
            action={signIn}
            hidden={{ next: safeNext }}
            submit="Sign in"
            fields={[
              { name: "email", label: "Email", type: "email", autoComplete: "username" },
              { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
            ]}
          />
        )}
        <p className={s.fine}>
          <Link href="/account/forgot">Forgot your password?</Link> · Client? <Link href="/portal/access">Go to the client portal</Link>.
        </p>
      </div>
    </main>
  );
}

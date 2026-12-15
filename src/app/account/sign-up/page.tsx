import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { currentActor } from "@/server/next/auth";
import { brand } from "@/config/brand";
import { AccountForm } from "@/components/account/AccountForm";
import { customerSignUp } from "../customer-actions";
import s from "@/components/account/account.module.css";

export const metadata: Metadata = { title: "Create your account" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * Self-serve signup. Attribution (the page it started from, campaign fields
 * and the referring host) travels as hidden fields and is validated and
 * length-limited on the server (customers.cleanSignupDetail).
 */
export default async function SignUp({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const actor = await currentActor().catch(() => null);
  if (actor?.kind === "customer") redirect("/account");
  const db = await getDb().catch(() => null);
  const sp = await searchParams;
  const referrer = (await headers()).get("referer") ?? "";
  const detail = JSON.stringify({
    path: one(sp.from),
    resource: one(sp.resource),
    referrer,
    utm_source: one(sp.utm_source),
    utm_medium: one(sp.utm_medium),
    utm_campaign: one(sp.utm_campaign),
    utm_content: one(sp.utm_content),
    utm_term: one(sp.utm_term),
  }).slice(0, 2000);
  return (
    <main className={s.page}>
      <div className={s.card}>
        <div>
          <h1 className={s.title}>Create your {brand.name} account</h1>
          <p className={s.lead}>One account for saved resources and, later, purchases and licences. We&apos;ll email a link to confirm your address. No marketing email unless you ask for it separately.</p>
        </div>
        {db ? (
          <AccountForm
            action={customerSignUp}
            hidden={{ source: one(sp.source) || "account", detail }}
            submit="Create account"
            fields={[
              { name: "name", label: "Name", type: "text", autoComplete: "name" },
              { name: "email", label: "Email", type: "email", autoComplete: "email" },
              { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 12 characters." },
            ]}
          />
        ) : (
          <p className={s.error}>Accounts aren&apos;t available on this deployment yet.</p>
        )}
        <p className={s.fine}>
          Already have an account? <Link href="/account/sign-in">Sign in</Link>
        </p>
      </div>
    </main>
  );
}

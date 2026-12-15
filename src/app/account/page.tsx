import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireCustomer } from "@/server/next/auth";
import { customerProfile } from "@/server/customers";
import { AccountForm } from "@/components/account/AccountForm";
import { AccountShell } from "./_ui/Shell";
import { resendVerificationAction } from "./customer-actions";
import s from "@/components/account/account.module.css";
import a from "./_ui/area.module.css";

export async function generateMetadata(): Promise<Metadata> {
  await requireCustomer();
  return { title: "Your account" };
}

const day = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

export default async function AccountOverview({ searchParams }: { searchParams: Promise<{ verify?: string }> }) {
  const me = await requireCustomer();
  const db = await requireDb();
  const p = await customerProfile(db, me);
  const needVerify = (await searchParams).verify === "required";
  return (
    <AccountShell current="/account" title={`Hello, ${p.name.split(" ")[0]}`} lead="Your account for saved resources and email preferences. Purchases, licences and downloads will appear here once the catalogue opens.">
      {!me.verified && (
        <section className={s.section} aria-labelledby="verify-title">
          <h2 id="verify-title">Confirm your email</h2>
          <p className={s.required}>
            {needVerify ? "That needs a confirmed email address. " : ""}We sent a link to {p.email}. Until you follow it you can browse your account, but saving resources and subscribing wait for it.
          </p>
          <AccountForm action={resendVerificationAction} submit="Send a new link" variant="ghost" fields={[]} />
        </section>
      )}
      <section className={s.section} aria-labelledby="details-title">
        <h2 id="details-title">Details</h2>
        <dl className={a.facts}>
          <dt>Name</dt>
          <dd>{p.name}</dd>
          <dt>Email</dt>
          <dd>
            {p.email}{" "}
            <span className={s.status}>
              <i className={me.verified ? s.dot : s.dotOff} aria-hidden="true" />
              {me.verified ? "Confirmed" : "Not confirmed yet"}
            </span>
          </dd>
          <dt>Member since</dt>
          <dd>{day(p.createdAt)}</dd>
        </dl>
      </section>
      <section className={s.section} aria-labelledby="go-title">
        <h2 id="go-title">Your account</h2>
        <ul className={a.links}>
          <li>
            <Link href="/account/profile">
              Profile<small>Your name, email address and password</small>
            </Link>
          </li>
          <li>
            <Link href="/account/saved">
              Saved<small>Resources you keep for later</small>
            </Link>
          </li>
          <li>
            <Link href="/account/email">
              Email preferences<small>What we may send you, and unsubscribing</small>
            </Link>
          </li>
        </ul>
      </section>
    </AccountShell>
  );
}

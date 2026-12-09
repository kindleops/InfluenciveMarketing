import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/brand/BrandMark";
import { Panel, PLink } from "@/components/portal/ui";
import { AuthForm } from "@/components/workspace/AuthForm";
import { brand } from "@/config/brand";
import { signIn } from "@/app/workspace/auth-actions";
import { getDb } from "@/server/db";
import { currentActor } from "@/server/next/auth";
import { portalMode } from "@/portal/source";
import s from "./access.module.css";

export const metadata = { title: "Sign in" };

/**
 * Client sign-in. Accounts are created only by accepting an invitation from
 * the studio; this page signs existing client users in with the email and
 * password they chose then. A signed-in client goes straight to the portal.
 */
export default async function AccessPage() {
  const actor = await currentActor().catch(() => null);
  if (actor?.kind === "client") redirect("/portal");
  const db = await getDb().catch(() => null);
  const fixtures = portalMode() === "fixtures";

  return (
    <div className={s.page}>
      <span className={s.glow} aria-hidden="true" />
      <span className={s.horizon} aria-hidden="true" />
      <Panel glass className={s.card} as="main" aria-labelledby="access-title">
        <div className={s.mark}>
          <Wordmark />
        </div>
        <h1 className={s.title} id="access-title">
          Sign in to your client portal.
        </h1>
        <p className={s.body}>
          The portal is by invitation: your team sends a link when your engagement begins. Sign in with the email and password you chose when you accepted
          it.
        </p>
        {db ? (
          <AuthForm
            action={signIn}
            submit="Sign in"
            fields={[
              { name: "email", label: "Email", type: "email", autoComplete: "username" },
              { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
            ]}
          />
        ) : (
          <p className={s.body}>Sign-in isn’t available on this deployment yet.</p>
        )}
        {db && (
          <p className={s.fine}>
            <Link href="/account/forgot">Forgot your password?</Link>
          </p>
        )}
        <p className={s.fine}>
          Expecting an invitation and haven’t received one? Ask your contact at {brand.name} for a new invitation link.
          {actor?.kind === "staff" && (
            <>
              {" "}
              You’re signed in as studio staff — <Link href="/workspace">open the workspace</Link>.
            </>
          )}
        </p>
        <div className={s.actions}>
          {brand.email && (
            <PLink href={`mailto:${brand.email}`} variant="secondary" size="sm">
              Contact {brand.name}
            </PLink>
          )}
          {fixtures && (
            <PLink href="/portal" variant="secondary" size="sm">
              Open the demo portal
            </PLink>
          )}
          <PLink href="/" variant="ghost" size="sm">
            Back to website
          </PLink>
        </div>
        {fixtures && <p className={s.fine}>Developer fixtures are on: the demo portal shows a fictional client, not real data.</p>}
      </Panel>
    </div>
  );
}

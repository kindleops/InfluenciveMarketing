import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/brand/BrandMark";
import { AuthForm } from "@/components/workspace/AuthForm";
import { Optic, Sky } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { brand } from "@/config/brand";
import { signIn } from "@/app/workspace/auth-actions";
import { getDb } from "@/server/db";
import { currentActor } from "@/server/next/auth";
import { portalMode } from "@/portal/source";
import s from "./signin.module.css";

/*
 * The public sign-in. One screen for everyone with an account: clients land
 * in their portal, studio staff in the workspace (the server decides from
 * the account, never from a choice on this page). Accounts exist only by
 * invitation, so nothing here creates one, and nothing private is shown
 * before sign-in. Lockouts, second factor and password reset are the existing
 * ones. The page itself is the site's: its type, its evening sky, its ground.
 */
export async function SignInScreen() {
  const actor = await currentActor().catch(() => null);
  if (actor?.kind === "client") redirect("/portal");
  if (actor?.kind === "staff") redirect("/workspace");
  const db = await getDb().catch(() => null);
  const fixtures = portalMode() === "fixtures";

  return (
    <Optic className={s.page}>
      <div className={s.window} aria-hidden="true">
        <Sky sun={70} />
      </div>
      <header className={s.top}>
        <Link href="/" className={s.home} aria-label={`${brand.name} — back to the website`}>
          <Wordmark />
        </Link>
        <Link href="/" className={s.back}>
          Back to website
        </Link>
      </header>

      <main className={s.main} aria-labelledby="signin-title">
        <div className={s.words}>
          <h1 id="signin-title" className={o.display} aria-label="Welcome back.">
            Welcome back
          </h1>
          <p className={o.lede}>Your projects, what needs your approval, and every file and invoice.</p>
        </div>

        <section className={s.form} aria-labelledby="signin-form-title">
          <h2 id="signin-form-title" className={o.title}>
            Sign in
          </h2>
          {db ? (
            <div className={s.fields}>
              <AuthForm
                action={signIn}
                submit="Sign in"
                fields={[
                  { name: "email", label: "Email", type: "email", autoComplete: "username" },
                  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
                ]}
              />
              <Link href="/account/forgot" className={s.link}>
                Forgot your password?
              </Link>
            </div>
          ) : (
            <p className={s.note}>Sign-in isn’t available on this deployment yet.</p>
          )}
          <p className={s.note}>
            Accounts are opened by invitation, when your project begins. If yours hasn’t arrived, ask your contact for a new link. Not a client yet?{" "}
            <Link href="/start">Start a project</Link>
          </p>
          {fixtures && (
            <p className={s.note}>
              Developer fixtures are on: <Link href="/portal">open the demo portal</Link> to see a fictional client, not real data.
            </p>
          )}
          <Link href="/workspace/login" className={s.link}>
            Studio team sign-in
          </Link>
        </section>
      </main>
    </Optic>
  );
}

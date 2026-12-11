import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/brand/BrandMark";
import { AuthForm } from "@/components/workspace/AuthForm";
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
 * before sign-in: the list on the left describes the platform, not anyone's
 * data. Lockouts, second factor and password reset are the existing ones.
 */
export async function SignInScreen() {
  const actor = await currentActor().catch(() => null);
  if (actor?.kind === "client") redirect("/portal");
  if (actor?.kind === "staff") redirect("/workspace");
  const db = await getDb().catch(() => null);
  const fixtures = portalMode() === "fixtures";

  return (
    <div className={s.page}>
      <span className={s.glow} aria-hidden="true" />
      <span className={s.spectral} aria-hidden="true" />
      <span className={s.horizon} aria-hidden="true" />
      <header className={s.top}>
        <Link href="/" className={s.home} aria-label={`${brand.name} — back to the website`}>
          <Wordmark />
        </Link>
        <Link href="/" className={s.back}>
          Back to website
        </Link>
      </header>

      <main className={s.main} aria-labelledby="signin-title">
        <section className={s.intro}>
          <p className={s.eyebrow}>
            <i aria-hidden="true" />
            Client platform
          </p>
          <h1 id="signin-title" className={s.title}>
            Welcome back.
          </h1>
          <p className={s.lead}>Your projects, intelligence and growth. All in one place.</p>
          <ul className={s.inside} aria-label="What the platform holds">
            <li>
              <b>Projects</b>
              <span>Milestones, status and what happens next</span>
            </li>
            <li>
              <b>Approvals</b>
              <span>Deliverables and decisions, recorded</span>
            </li>
            <li>
              <b>Commercial</b>
              <span>Proposals, agreements and invoices</span>
            </li>
            <li>
              <b>Team</b>
              <span>Messages and files in one thread</span>
            </li>
          </ul>
        </section>

        <section className={s.card} aria-labelledby="signin-form-title">
          <div className={s.cardHead}>
            <h2 id="signin-form-title">Sign in</h2>
            <span className={s.secure}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v6.5h-9z" />
              </svg>
              Private connection
            </span>
          </div>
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
            <p className={s.note}>Sign-in isn’t available on this deployment yet.</p>
          )}
          {db && (
            <p className={s.fine}>
              <Link href="/account/forgot">Forgot your password?</Link>
            </p>
          )}
          <div className={s.divider} aria-hidden="true" />
          <p className={s.fine}>
            Access is by invitation: your team sends a link when your engagement begins. Expecting one and haven’t received it? Ask your contact at {brand.name} for a
            new link.
          </p>
          <p className={s.fine}>
            Not a client yet? <Link href="/start">Start a project</Link>.
          </p>
          {fixtures && (
            <p className={s.demo}>
              Developer fixtures are on: <Link href="/portal">open the demo portal</Link> to see a fictional client, not real data.
            </p>
          )}
        </section>
      </main>

      <footer className={s.foot}>
        <span>Sessions are protected by account lockout and, for privileged roles, a second factor.</span>
        <Link href="/workspace/login">Studio team sign-in</Link>
      </footer>
    </div>
  );
}

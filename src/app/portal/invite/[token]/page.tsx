import type { Metadata } from "next";
import { Wordmark } from "@/components/brand/BrandMark";
import { Panel, PLink } from "@/components/portal/ui";
import { AuthForm } from "@/components/workspace/AuthForm";
import { brand } from "@/config/brand";
import { getDb } from "@/server/db";
import { invitationByToken } from "@/server/delivery";
import { acceptInvite } from "./actions";
import s from "../../access/access.module.css";

// The token is in the URL: never send it on to another site.
export const metadata: Metadata = { title: "Your invitation", referrer: "no-referrer" };

const ROLE: Record<string, string> = { owner: "Owner", admin: "Admin", member: "Member", viewer: "Viewer" };

/** Accept a portal invitation: name and password, then straight into onboarding. */
export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = await getDb().catch(() => null);
  const inv = db ? await invitationByToken(db, token).catch(() => null) : null;

  return (
    <div className={s.page}>
      <span className={s.glow} aria-hidden="true" />
      <span className={s.horizon} aria-hidden="true" />
      <Panel glass className={s.card} as="main" aria-labelledby="invite-title">
        <div className={s.mark}>
          <Wordmark />
        </div>
        {!inv ? (
          <>
            <h1 className={s.title} id="invite-title">
              This invitation can’t be used.
            </h1>
            <p className={s.body}>
              It may have expired, or it was already accepted. If you already set a password, sign in. Otherwise ask your contact at {brand.name} for a new
              link — it only takes them a moment.
            </p>
            <div className={s.actions}>
              <PLink href="/portal/access" variant="primary" size="sm">
                Sign in
              </PLink>
              {brand.email && (
                <PLink href={`mailto:${brand.email}`} variant="secondary" size="sm">
                  Contact {brand.name}
                </PLink>
              )}
            </div>
          </>
        ) : (
          <>
            <h1 className={s.title} id="invite-title">
              Join {inv.companyName} on {brand.name}.
            </h1>
            <p className={s.body}>Set a password to open your client portal. You’ll sign in with this email from now on.</p>
            <div className={s.meta}>
              <span>
                Company <strong>{inv.companyName}</strong>
              </span>
              <span>
                Email <strong>{inv.email}</strong>
              </span>
              <span>
                Role <strong>{ROLE[inv.role] ?? inv.role}</strong>
              </span>
            </div>
            <AuthForm
              action={acceptInvite}
              hidden={{ token: token }}
              submit="Create account and continue"
              fields={[
                { name: "name", label: "Your name", type: "text", autoComplete: "name" },
                { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 12 characters." },
                { name: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" },
              ]}
            />
            <p className={s.fine}>The link expires on {new Date(inv.expires_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} and works once.</p>
          </>
        )}
      </Panel>
    </div>
  );
}

import { requirePortal } from "@/portal/server";
import { PButton, PageHead, Panel, PanelHead } from "@/components/portal/ui";
import { signOutClient } from "@/app/workspace/auth-actions";
import { Prefs } from "@/components/portal/secondary/Prefs";
import s from "@/components/portal/secondary/secondary.module.css";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { session, source } = await requirePortal();
  const prefs = await source.prefs();
  return (
    <>
      <PageHead title="Settings" />
      <div className={s.two}>
        <Panel as="section" aria-labelledby="notif-title">
          <PanelHead title="Notifications" id="notif-title" meta="Only what needs you" />
          {session.demo ? (
            <Prefs initial={prefs} />
          ) : (
            <p className={s.pad} style={{ fontSize: "var(--p-fs-ui)", color: "var(--text-secondary)" }}>
              New messages and work waiting for your review show in the bell at the top of the portal. Notification preferences aren’t adjustable yet.
            </p>
          )}
        </Panel>
        <div className={s.stack}>
          <Panel as="section" aria-labelledby="sec-title">
            <PanelHead title="Sign-in & security" id="sec-title" />
            {session.demo ? (
              <p className={s.pad} style={{ fontSize: "var(--p-fs-ui)", color: "var(--text-secondary)" }}>
                Sign-in, passwords and two-factor settings are managed by your workspace’s identity provider. Nothing here stores credentials.
              </p>
            ) : (
              <div className={s.pad} style={{ display: "grid", gap: "0.75rem", justifyItems: "start", fontSize: "var(--p-fs-ui)", color: "var(--text-secondary)" }}>
                <p>
                  You sign in as {session.user.email} with the password you chose when you accepted your invitation. If you lose access, ask your team for a new
                  invitation link and set a new password from it.
                </p>
                <form action={signOutClient}>
                  <PButton type="submit" size="sm" variant="secondary" icon="logout">
                    Sign out
                  </PButton>
                </form>
              </div>
            )}
          </Panel>
          {session.demo && (
            <Panel as="section" aria-labelledby="demo-title">
              <PanelHead title="Demo mode" id="demo-title" />
              <p className={s.pad} style={{ fontSize: "var(--p-fs-ui)", color: "var(--text-secondary)" }}>
                This portal is showing developer fixtures: a fictional client, placeholder team members and synthetic results. Use the account menu to preview
                the portal as each client role. Fixture data never renders on a production deployment.
              </p>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff, sessionToken } from "@/server/next/auth";
import { listSessions } from "@/server/auth/users";
import { mfaRequiredFor, mfaStatus } from "@/server/auth/mfa";
import { staffCan, STAFF_LABEL } from "@/server/auth/roles";
import { AccountForm } from "@/components/account/AccountForm";
import { beginMfaAction, changePasswordAction, confirmMfaAction, disableMfaAction, issueResetLinkAction, revokeOtherSessionsAction, revokeSessionAction } from "../../security-actions";
import { signOut } from "../../auth-actions";
import s from "@/components/account/account.module.css";
import nav from "./security.module.css";

export const metadata: Metadata = { title: "Account security" };
export const dynamic = "force-dynamic";

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
const device = (ua: string | null) => {
  if (!ua) return "Unknown device";
  const b = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const o = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  return `${b}${o ? ` on ${o}` : ""}`;
};

export default async function Security({ searchParams }: { searchParams: Promise<{ required?: string }> }) {
  const me = await requireStaff(undefined, { allowWithoutMfa: true });
  const db = await requireDb();
  const status = await mfaStatus(db, me.id);
  const required = mfaRequiredFor(me.role);
  const sessions = await listSessions(db, me.id, await sessionToken());
  const staff = staffCan(me.role, "users.manage") ? await db.all<{ id: string; name: string; email: string; staff_role: string; mfa_enabled_at: string | null }>("SELECT id, name, email, staff_role, mfa_enabled_at FROM users WHERE kind = 'staff' AND status = 'active' ORDER BY name") : [];
  const forced = (await searchParams).required === "1" && required && !status.enabled;
  // The workspace opens for this account once two-step verification is on
  // (or when its role does not require it). Until then the way out is to
  // sign out: a link to /workspace would only bring the user back here.
  const opens = status.enabled || !required;

  return (
    <main className={s.page}>
      <div className={`${s.card} ${s.wide}`}>
        {/* This page sits outside the workspace shell (it must work before
            MFA enrolment), so it carries its own route back. */}
        <nav className={nav.bar} aria-label="Account">
          {opens ? (
            <Link href="/workspace" className={nav.back}>
              <span aria-hidden="true">←</span> Back to the workspace
            </Link>
          ) : (
            <span className={nav.waiting}>Workspace · opens after two-step verification</span>
          )}
          <form action={signOut}>
            <button type="submit" className={`${s.ghost} ${nav.signOut}`}>
              Sign out of the workspace
            </button>
          </form>
        </nav>
        <div>
          <h1 className={s.title}>Account security</h1>
          <p className={s.lead}>
            {me.name} · {STAFF_LABEL[me.role]} · {me.email}
          </p>
        </div>
        {forced && (
          <p className={s.required} role="alert">
            Your role has authority over agreements, money and client data, so two-step verification is required before the workspace opens. It takes about a minute.
          </p>
        )}

        <section className={s.section} aria-labelledby="mfa-h">
          <h2 id="mfa-h">Two-step verification</h2>
          <p className={s.status}>
            <span className={status.enabled ? s.dot : s.dotOff} aria-hidden />
            {status.enabled ? `On since ${when(status.enabledAt!)} · ${status.recoveryLeft} recovery codes left` : required ? "Off — required for your role" : "Off"}
          </p>
          {!status.enabled && (
            <>
              <AccountForm action={beginMfaAction} fields={[]} submit={status.pending ? "Show a new setup key" : "Set up an authenticator app"} variant="ghost" />
              <AccountForm action={confirmMfaAction} fields={[{ name: "code", label: "6-digit code from the app", type: "text", autoComplete: "one-time-code", inputMode: "numeric", code: true }]} submit="Turn on two-step verification" />
            </>
          )}
          {status.enabled && !required && <AccountForm action={disableMfaAction} fields={[{ name: "password", label: "Password", type: "password", autoComplete: "current-password" }]} submit="Turn off two-step verification" variant="danger" />}
        </section>

        <section className={s.section} aria-labelledby="pw-h">
          <h2 id="pw-h">Password</h2>
          <AccountForm
            action={changePasswordAction}
            submit="Change password"
            variant="ghost"
            fields={[
              { name: "current", label: "Current password", type: "password", autoComplete: "current-password" },
              { name: "password", label: "New password (12+ characters)", type: "password", autoComplete: "new-password" },
            ]}
          />
        </section>

        <section className={s.section} aria-labelledby="sess-h">
          <h2 id="sess-h">Sessions</h2>
          <ul className={s.sessions}>
            {sessions.map((x) => (
              <li key={x.handle}>
                <span>
                  {device(x.userAgent)} · last active {when(x.lastSeenAt)}
                  {x.current ? " · this session" : ""}
                  {x.mfa ? " · verified" : ""}
                </span>
                {!x.current && (
                  <form action={revokeSessionAction}>
                    <input type="hidden" name="handle" value={x.handle} />
                    <button type="submit" className={s.ghost} style={{ height: 32, padding: "0 12px" }}>
                      Sign out
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
          {sessions.length > 1 && (
            <form action={revokeOtherSessionsAction}>
              <button type="submit" className={s.ghost} style={{ padding: "0 16px" }}>
                Sign out all other sessions
              </button>
            </form>
          )}
        </section>

        {staff.length > 0 && (
          <section className={s.section} aria-labelledby="team-h">
            <h2 id="team-h">Team access</h2>
            <ul className={s.sessions}>
              {staff.map((u) => (
                <li key={u.id}>
                  <span>
                    {u.name} · {u.email} · {u.staff_role} · {u.mfa_enabled_at ? "two-step on" : "two-step off"}
                  </span>
                </li>
              ))}
            </ul>
            <p className={s.fine}>Issue a single-use, 30-minute reset link for a teammate who can&apos;t receive email:</p>
            <AccountForm action={issueResetLinkAction} fields={[{ name: "userId", label: "Teammate user id", type: "text", hint: staff.map((u) => `${u.name}: ${u.id}`).join(" · ") }]} submit="Create reset link" variant="ghost" />
          </section>
        )}

        <p className={s.fine}>{status.enabled || !required ? <Link href="/workspace">Back to the workspace</Link> : "The workspace opens once two-step verification is on."}</p>
      </div>
    </main>
  );
}

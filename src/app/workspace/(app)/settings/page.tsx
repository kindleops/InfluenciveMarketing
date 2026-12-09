import type { Metadata } from "next";
import { databaseConfig, requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { STAFF_LABEL, STAFF_MATRIX, staffCan, type StaffCapability, type StaffRole } from "@/server/auth/roles";
import { DEFAULT_POLICIES, policies, type Mode } from "@/server/policy";
import { emailProvider } from "@/server/comms";
import { paymentProvider } from "@/server/billing";
import { providerStatus } from "@/server/agreements";
import { adapterInUse } from "@/server/workforce";
import { Icon, PageHead, Status } from "@/components/portal/ui";
import type { Tone } from "@/portal/status";
import { Card, Notice, Pill, Table } from "@/components/workspace/ui";
import { ActionForm, Check, Field, Select } from "@/components/workspace/forms";
import { ago, day } from "@/components/workspace/format";
import { listStaff } from "@/components/workspace/delivery/queries";
import s from "@/components/workspace/delivery/delivery.module.css";
import { addStaffAction, setPolicyAction } from "./actions";

export const metadata: Metadata = { title: "Authority & integrations" };

const ROLES = Object.keys(STAFF_LABEL) as StaffRole[];
const MODE_LABEL: Record<Mode, string> = { auto: "Automatic", draft_only: "Draft only", approval: "Needs authority", deny: "Denied" };
const MODE_TONE: Record<Mode, Tone> = { auto: "positive", draft_only: "progress", approval: "attention", deny: "quiet" };
const CLASS_LABEL: Record<string, string> = { routine: "Routine", delegated: "Delegated", material: "Material" };

const CAPABILITY_TEXT: Record<StaffCapability, string> = {
  "crm.read": "Read companies, contacts and opportunities",
  "crm.write": "Change CRM records",
  "audit.run": "Run public website audits",
  "proposal.write": "Draft proposals",
  "proposal.approve": "Approve proposals",
  "proposal.share": "Share proposals with clients",
  "agreement.write": "Prepare agreements",
  "agreement.execute": "Record executed agreements",
  "project.read": "Read projects",
  "project.write": "Run projects (deliverables, milestones, messages)",
  "client.invite": "Invite client portal users",
  "workforce.assign": "Create workforce assignments",
  "invoice.read": "Read billing",
  "invoice.write": "Record invoices and payments",
  "communication.send": "Send communications",
  "events.manage": "Manage the event log",
  "reports.read": "Read company reports",
  "policy.write": "Change authority policies",
  "users.manage": "Add staff members",
  "integrations.read": "See integration health and configuration",
  "intelligence.run": "Run AI intelligence on records",
  "catalog.write": "Set the service catalog and approved pricing",
  "files.write": "Upload and manage client files",
};

type Integration = { name: string; ok: boolean | "partial"; state: string; detail: string };

/** Who holds authority, what is connected, and who can sign in, all computed from configuration and records. */
export default async function Settings() {
  const staff = await requireStaff();
  const db = await requireDb();
  const canPolicy = staffCan(staff.role, "policy.write");
  const canUsers = staffCan(staff.role, "users.manage");
  const [pol, team] = await Promise.all([policies(db), listStaff(db, staff)]);
  const defaults = new Map(DEFAULT_POLICIES.map((p) => [p.action, p]));

  const dbc = databaseConfig();
  const mail = emailProvider();
  const pay = paymentProvider();
  const adapter = adapterInUse();
  const cron = (process.env.CRON_SECRET ?? "").length;
  const sig = (["manual", "test", "signpro"] as const).map((p) => ({ p, ...providerStatus(p) }));

  const integrations: Integration[] = [
    {
      name: "Database",
      ok: dbc.driver === "postgres" ? true : dbc.driver === "sqlite" ? "partial" : false,
      state: dbc.driver === "postgres" ? "Postgres" : dbc.driver === "sqlite" ? "SQLite" : "None",
      detail: dbc.driver === "postgres" ? "Connected through DATABASE_URL." : dbc.driver === "sqlite" ? "A local file. Fine for development; not durable on serverless hosting." : dbc.reason,
    },
    { name: "Email provider", ok: mail.ready, state: mail.ready ? "Ready" : "Not sending", detail: mail.ready ? `${mail.reason}, outbound switched on. Test companies never receive real email.` : mail.reason },
    {
      name: "Inquiry webhook",
      ok: Boolean(process.env.INQUIRY_WEBHOOK_URL),
      state: process.env.INQUIRY_WEBHOOK_URL ? "Set" : "Not set",
      detail: process.env.INQUIRY_WEBHOOK_URL ? "INQUIRY_WEBHOOK_URL is set; new inquiries are also posted there. The address is not shown." : "INQUIRY_WEBHOOK_URL is not set. Inquiries are still recorded here.",
    },
    { name: "Payment provider", ok: pay.connected, state: pay.connected ? "Connected" : "Not connected", detail: pay.note },
    ...sig.map((x) => ({
      name: `Signatures: ${x.p === "manual" ? "manual" : x.p === "test" ? "test adapter" : "SignPro"}`,
      ok: x.p === "test" && x.ok ? ("partial" as const) : x.ok,
      state: x.ok ? (x.p === "test" ? "Test only" : "Available") : "Not available",
      detail: x.reason,
    })),
    { name: "Workforce adapter", ok: adapter.id === "test" ? "partial" : adapter.id === "agntei" ? false : true, state: adapter.label, detail: adapter.note },
    { name: "AI provider", ok: false, state: "Not configured", detail: "Qualification and planning are rules-based." },
    { name: "Search Console & analytics", ok: false, state: "Not connected", detail: "No search or analytics data is read by this system." },
    {
      name: "Scheduled event runner",
      ok: cron >= 24,
      state: cron >= 24 ? "Configured" : cron > 0 ? "Secret too short" : "Not configured",
      detail: cron >= 24 ? "CRON_SECRET is set; a scheduler can call the runner to retry failed events." : cron > 0 ? "CRON_SECRET is shorter than 24 characters, so the runner refuses every call." : "CRON_SECRET is not set, so the runner refuses every call. Failed events retry only when a request drains them or someone runs them from Automation.",
    },
  ];

  return (
    <div className={s.page}>
      <PageHead title="Authority & integrations" lead="Who can do what, what the system may do on its own, and what is actually connected. Nothing here is assumed: every status is read from configuration." />

      <Card title="Authority policies" count={pol.length} meta={canPolicy ? "You can edit" : "Read only — the founder edits these"} id="policies">
        <ul className={s.list} role="list">
          {pol.map((p) => {
            const def = defaults.get(p.action)!;
            const changed = def.mode !== p.mode || def.approvers.join() !== p.approvers.join();
            return (
              <li key={p.action}>
                <div className={s.row}>
                  <span className={s.rowMain}>
                    <span className={s.title}>{p.label}</span>
                    <Pill tone={p.class === "material" ? "accent" : "quiet"}>{CLASS_LABEL[p.class] ?? p.class}</Pill>
                  </span>
                  <span className={s.rowMain}>
                    {changed && <Pill>Changed from default</Pill>}
                    <Status tone={MODE_TONE[p.mode]} label={MODE_LABEL[p.mode]} />
                  </span>
                </div>
                <dl className={s.facts}>
                  <div>
                    <dt>Approvers</dt>
                    <dd>{p.mode === "auto" ? "Not needed" : p.mode === "deny" ? "Nobody" : p.approvers.map((r) => STAFF_LABEL[r]).join(", ") || "Nobody configured"}</dd>
                  </div>
                  <div>
                    <dt>Why</dt>
                    <dd>{p.why}</dd>
                  </div>
                  <div>
                    <dt>Key</dt>
                    <dd className={s.mono}>{p.action}</dd>
                  </div>
                </dl>
                {canPolicy && (
                  <details className={s.disclose}>
                    <summary>Edit this policy</summary>
                    <div>
                      <ActionForm action={setPolicyAction} submit="Save policy" hidden={{ action: p.action }}>
                        <Select label="Mode" name="mode" defaultValue={p.mode} options={(Object.keys(MODE_LABEL) as Mode[]).map((m) => ({ value: m, label: MODE_LABEL[m] }))} />
                        <fieldset className={s.checks}>
                          <legend>Approver roles (used by “needs authority” and “draft only”)</legend>
                          {ROLES.map((r) => (
                            <Check key={r} label={STAFF_LABEL[r]} name={`approver_${r}`} defaultChecked={p.approvers.includes(r)} />
                          ))}
                        </fieldset>
                        {p.action === "policy.change" && <small className={s.faint}>The founder must keep authority over policy changes.</small>}
                      </ActionForm>
                    </div>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
        <p className={s.note}>
          Automatic: the system does it and records it. Draft only: prepared for a person, never sent automatically. Needs authority: only the approver roles can do it. Denied: not available in this deployment.
        </p>
      </Card>

      <Card title="Integrations" id="integrations">
        <ul className={s.integrations} role="list">
          {integrations.map((x) => (
            <li key={x.name}>
              <b>{x.name}</b>
              <Status tone={x.ok === true ? "positive" : x.ok === "partial" ? "attention" : "quiet"} label={x.state} />
              <span>{x.detail}</span>
            </li>
          ))}
        </ul>
        <p className={s.note}>Secrets and connection addresses are never displayed.</p>
      </Card>

      <div className={s.grid2}>
        <Card title="Staff" count={team.length} id="staff">
          <ul className={s.list} role="list">
            {team.map((u) => (
              <li key={u.id}>
                <div className={s.row}>
                  <span className={s.rowMain}>
                    <span className={s.title}>{u.name}</span>
                    <Pill tone={u.staff_role === "founder" ? "accent" : "quiet"}>{u.staff_role ? STAFF_LABEL[u.staff_role] : "No role"}</Pill>
                    {u.status !== "active" && <Pill>{u.status}</Pill>}
                    {u.id === staff.id && <Pill tone="quiet">You</Pill>}
                  </span>
                  <span className={`${s.small} ${s.faint}`}>{u.last_login_at ? `Signed in ${ago(u.last_login_at)}` : "Never signed in"}</span>
                </div>
                <span className={`${s.small} ${s.muted}`}>
                  <span className={s.mono}>{u.email}</span> · added {day(u.created_at)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Add a staff member">
          {canUsers ? (
            <div className={s.stack}>
              <Notice>Nothing is emailed. Share the initial password privately; they sign in at /workspace/login.</Notice>
              <ActionForm action={addStaffAction} submit="Add staff member" variant="primary">
                <Field label="Name" name="name" required />
                <Field label="Email" name="email" type="email" required />
                <Select label="Role" name="role" defaultValue="operator" options={ROLES.map((r) => ({ value: r, label: STAFF_LABEL[r] }))} />
                <Field label="Initial password" name="password" type="password" required hint="At least 12 characters." />
              </ActionForm>
            </div>
          ) : (
            <Notice>Only the founder adds staff members.</Notice>
          )}
        </Card>
      </div>

      <Card title="Role capabilities" id="matrix" flush>
        <Table
          head={["Capability", ...ROLES.map((r) => STAFF_LABEL[r])]}
          rows={(Object.keys(CAPABILITY_TEXT) as StaffCapability[]).map((c) => [
            <span key="c" className={s.cellStack}>
              <span className={s.small}>{CAPABILITY_TEXT[c]}</span>
              <span className={`${s.mono} ${s.faint}`}>{c}</span>
            </span>,
            ...ROLES.map((r) =>
              STAFF_MATRIX[r].includes(c) ? (
                <span key={r} className={s.yes} aria-label="Yes" role="img">
                  <Icon name="check" size={15} />
                </span>
              ) : (
                <span key={r} className={s.no} aria-label="No" role="img">
                  —
                </span>
              ),
            ),
          ])}
        />
      </Card>
    </div>
  );
}

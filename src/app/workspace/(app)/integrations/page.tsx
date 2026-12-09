import type { Metadata } from "next";
import { getDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { ENV, HEALTH_LABEL, HEALTH_MEANING, integrationHealth, type HealthStatus } from "@/server/config";
import { Badge, Card, Notice, PageHeader, Stat, StatGrid, Table, type StatusTone } from "@/components/workspace/ui";
import { ActionForm } from "@/components/workspace/forms";
import { ago, stamp } from "@/components/workspace/format";
import { runCheckAction } from "./actions";
import s from "@/components/workspace/shell/pages.module.css";

export const metadata: Metadata = { title: "Integrations" };

const TONE: Record<HealthStatus, StatusTone> = {
  connected: "positive",
  configured_disabled: "quiet",
  missing: "attention",
  degraded: "critical",
  unavailable: "quiet",
  awaiting_verification: "progress",
};
const ORDER: HealthStatus[] = ["degraded", "missing", "awaiting_verification", "configured_disabled", "connected", "unavailable"];
const REQUIRED: Record<string, string> = { always: "Always", production: "Production", optional: "Optional", "test-only": "Tests only" };

/**
 * Integration health from the environment manifest. Values are never shown —
 * only whether each variable is set and, for non-secret formats, valid. A key
 * is "Connected" only after a live, read-only check has passed.
 */
export default async function Integrations() {
  const staff = await requireStaff();
  if (!staffCan(staff.role, "integrations.read"))
    return (
      <div className={s.page}>
        <PageHeader title="Integrations" />
        <Notice tone="warn" title="Not available for your role">
          This screen needs the “integrations.read” capability (founder or executive).
        </Notice>
      </div>
    );
  const db = await getDb();
  const { env, integrations } = await integrationHealth(db, staff);
  const sorted = [...integrations].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  const by = (st: HealthStatus) => integrations.filter((i) => i.status === st).length;

  return (
    <div className={s.page}>
      <PageHeader
        title="Integrations"
        meta={
          <>
            <span>
              Environment: <b>{env}</b>
            </span>
            <span>{integrations.length} integrations</span>
          </>
        }
        lead="What this deployment is connected to, what is missing and what has been verified. Checks are read-only: they never send messages, charge cards or write to a provider."
      />

      <StatGrid cols={4} label="Integration status summary">
        <Stat label="Connected" value={by("connected")} tone="positive" hint="A live check passed" />
        <Stat label="Awaiting verification" value={by("awaiting_verification")} tone="progress" hint="Configured, not yet checked" />
        <Stat label="Missing configuration" value={by("missing")} tone={by("missing") ? "attention" : undefined} hint="Required values absent" />
        <Stat label="Degraded" value={by("degraded")} tone={by("degraded") ? "critical" : undefined} hint="A check failed or a value is malformed" />
      </StatGrid>

      <Card title="What each status means" id="status-legend">
        <dl className={s.legend}>
          {(Object.keys(HEALTH_LABEL) as HealthStatus[]).map((k) => (
            <div key={k}>
              <dt>
                <Badge tone={TONE[k]}>{HEALTH_LABEL[k]}</Badge>
              </dt>
              <dd>{HEALTH_MEANING[k]}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {sorted.map((i) => (
        <Card
          key={i.key}
          id={`int-${i.key}`}
          title={i.label}
          meta={<Badge tone={TONE[i.status]}>{HEALTH_LABEL[i.status]}</Badge>}
          action={i.probe && db ? <ActionForm action={runCheckAction} submit="Run check" variant="secondary" inline hidden={{ key: i.key }} /> : undefined}
        >
          <p className={s.intSummary}>{i.summary}</p>
          <p className={s.intCheck}>
            {i.lastCheck ? (
              <>
                Last check{" "}
                <time dateTime={i.lastCheck.checkedAt} title={stamp(i.lastCheck.checkedAt)}>
                  {ago(i.lastCheck.checkedAt)}
                </time>
                : <Badge tone={i.lastCheck.status === "ok" ? "positive" : "critical"}>{i.lastCheck.status === "ok" ? "Passed" : "Failed"}</Badge> {i.lastCheck.detail}
              </>
            ) : i.probe ? (
              "No live check has been recorded yet."
            ) : (
              "No live check exists for this integration."
            )}
          </p>
          {i.vars.length > 0 ? (
            <Table
              head={["Variable", "Purpose", "Environments", "Required", "Sensitive", "Format", "Set", "Valid"]}
              rows={i.vars.map((v) => {
                const meta = ENV.find((e) => e.name === v.name);
                return [
                  <code key="n" className={s.code}>
                    {v.name}
                  </code>,
                  <span key="p" className={s.purpose}>
                    {meta?.purpose}
                    {!v.set && meta?.absent && <small>Without it: {meta.absent}</small>}
                  </span>,
                  meta?.environments.join(", ") ?? "—",
                  REQUIRED[v.required] ?? v.required,
                  v.sensitive ? "Secret" : "No",
                  <span key="f" className={s.format}>
                    {meta?.format}
                  </span>,
                  v.set ? (
                    <Badge key="s" tone="positive">
                      ✓ Set
                    </Badge>
                  ) : (
                    <Badge key="s" tone={v.required === "always" || (v.required === "production" && env === "production") ? "attention" : "quiet"}>
                      ✗ Not set
                    </Badge>
                  ),
                  v.valid === null ? <span key="v" className={s.muted}>{v.set ? (v.sensitive ? "Not inspected" : "No format check") : "—"}</span> : v.valid ? <Badge key="v" tone="positive">Valid</Badge> : <Badge key="v" tone="critical">Malformed</Badge>,
                ];
              })}
            />
          ) : (
            <p className={s.muted}>No variables are defined for this integration.</p>
          )}
        </Card>
      ))}
    </div>
  );
}

import type { Metadata } from "next";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { CATEGORY_LABEL, commercialCategory, ensureCatalog, isPriceApprover, listPolicies, listServices, POLICIES, POLICY_KEYS } from "@/server/catalog";
import type { ServiceRow } from "@/server/catalog";
import { ENGAGEMENT_LABEL } from "@/server/lifecycle";
import { MODULES } from "@/server/proposals";
import { PILLARS } from "@/content/pillars";
import { Badge, Card, KV, Notice, PageHeader, Stat, StatGrid } from "@/components/workspace/ui";
import { ActionForm, Area, Check, Field, Select } from "@/components/workspace/forms";
import { money, stamp } from "@/components/workspace/format";
import { approvePolicyAction, approvePricingAction, savePolicyAction, saveServiceAction } from "./actions";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Service catalog" };

const range = (lo: number | null, hi: number | null) => (lo == null && hi == null ? null : lo != null && hi != null ? (lo === hi ? money(lo) : `${money(lo)} – ${money(hi)}`) : money(lo ?? hi));
const dollars = (c: number | null) => (c == null ? null : Math.round(c / 100));

/**
 * The service catalog and commercial policy. Services come from what the
 * public site describes; prices are blank until someone enters them and
 * count only once a founder or executive approves them. Proposals that use
 * unapproved or out-of-range pricing stay pending commercial review.
 */
export default async function Catalog() {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  await ensureCatalog(db);
  const [services, policies] = await Promise.all([listServices(db), listPolicies(db)]);
  const canWrite = staffCan(staff.role, "catalog.write");
  const approver = isPriceApprover(staff.role);
  const approvedServices = services.filter((x) => x.pricing_status === "approved").length;
  const approvedPolicies = policies.filter((p) => p.status === "approved").length;

  return (
    <div className={s.sections} style={{ gap: "1.5rem" }}>
      <PageHeader
        crumbs={[{ label: "Commercial" }, { label: "Service catalog" }]}
        title="Service catalog & commercial policy"
        lead="What the studio sells under BUILD, AUTOMATE and GROW, how each is priced, and who may quote what without escalating. Descriptions come from the public site; no price exists until a person enters it and a founder or executive approves it."
      />

      <StatGrid cols={4} label="Catalog status">
        <Stat label="Services" value={services.length} hint={`${services.filter((x) => x.active).length} active`} />
        <Stat label="Approved pricing" value={`${approvedServices} of ${services.length}`} tone={approvedServices ? "positive" : "attention"} hint="Unapproved pricing blocks proposal approval" />
        <Stat label="Approved policies" value={`${approvedPolicies} of ${policies.length}`} tone={approvedPolicies ? "positive" : "quiet"} hint="Ranges and delegation in force" />
        <Stat label="Your authority" value={approver ? "Approve prices" : canWrite ? "Edit only" : "View only"} hint={approver ? "Founder or executive" : "Founder or executive approves prices"} />
      </StatGrid>

      <Notice title="How enforcement works">
        A proposal price line linked to a catalog service must use approved pricing and sit inside its range, and any line must sit inside an approved policy range for its pricing model. Otherwise the proposal stays a draft pending commercial review: only a founder or executive can approve it, with a written exception recorded on the timeline. Quoting above a role&apos;s delegated limit escalates to a founder or executive.
      </Notice>

      <div className={s.pillars}>
        {PILLARS.map((p) => {
          const list = services.filter((x) => x.pillar === p.id);
          return (
            <section key={p.id} className={s.section} aria-labelledby={`pillar-${p.id}`}>
              <div className={s.sectionHead}>
                <h2 id={`pillar-${p.id}`}>{p.name.toUpperCase()}</h2>
                <p>{p.promise}</p>
              </div>
              {list.length ? (
                <div className={s.serviceGrid}>
                  {list.map((svc) => (
                    <ServiceCard key={svc.id} svc={svc} canWrite={canWrite} approver={approver} />
                  ))}
                </div>
              ) : (
                <p className={s.meta}>No services in this pillar yet.</p>
              )}
            </section>
          );
        })}
      </div>

      {canWrite && (
        <Card title="Add a service" id="add-service-title">
          <ServiceForm />
        </Card>
      )}

      <section className={s.section} aria-labelledby="policies-title">
        <div className={s.sectionHead}>
          <h2 id="policies-title">Commercial policies</h2>
          <p>Approved ranges per pricing model and the delegation boundary for quoting.</p>
        </div>
        <div className={s.policyGrid}>
          {POLICY_KEYS.map((k) => {
            const p = policies.find((x) => x.key === k)!;
            const cfg = p.config;
            return (
              <div key={k} className={s.service}>
                <h3>
                  {POLICIES[k].label}
                  <Badge tone={p.status === "approved" ? "positive" : "attention"}>{p.status === "approved" ? "Approved" : "Not approved"}</Badge>
                </h3>
                <p>{POLICIES[k].detail}</p>
                <KV
                  rows={[
                    ["Approved range", range(cfg.minCents, cfg.maxCents) ?? "Not set"],
                    ["Quote without escalation", cfg.delegateRoles.length ? `${cfg.delegateRoles.join(", ")}${cfg.delegateMaxCents != null ? ` up to ${money(cfg.delegateMaxCents)}` : " within the range"}` : "Founder or executive only"],
                    ["Approved", p.approved_at ? stamp(p.approved_at) : "—"],
                    ...(cfg.notes ? [["Notes", cfg.notes] as [string, string]] : []),
                  ]}
                />
                {canWrite && (
                  <details>
                    <summary>Edit policy</summary>
                    <ActionForm action={savePolicyAction} submit="Save policy" hidden={{ key: k }}>
                      <div className={s.formGrid}>
                        <Field label="Minimum (USD)" name="min" type="number" min={0} step="1" defaultValue={dollars(cfg.minCents)} />
                        <Field label="Maximum (USD)" name="max" type="number" min={0} step="1" defaultValue={dollars(cfg.maxCents)} />
                        <Field label="Delegated limit (USD)" name="delegateMax" type="number" min={0} step="1" defaultValue={dollars(cfg.delegateMaxCents)} hint="Blank: anywhere in the range." />
                      </div>
                      <fieldset className={s.roles}>
                        <legend>Roles that may quote within the delegated limit</legend>
                        {(["operator", "sales", "engineer", "designer"] as const).map((r) => (
                          <Check key={r} label={r} name={`role_${r}`} defaultChecked={cfg.delegateRoles.includes(r)} />
                        ))}
                      </fieldset>
                      <Area label="Notes" name="notes" rows={2} defaultValue={cfg.notes} />
                      <p className={s.meta}>Saving clears approval; a founder or executive approves the new values.</p>
                    </ActionForm>
                  </details>
                )}
                {approver && p.status !== "approved" && cfg.minCents != null && cfg.maxCents != null && (
                  <ActionForm action={approvePolicyAction} submit="Approve policy" hidden={{ key: k }} confirm={`Approve the ${POLICIES[k].label.toLowerCase()} policy as shown?`} />
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ServiceCard({ svc, canWrite, approver }: { svc: ServiceRow; canWrite: boolean; approver: boolean }) {
  const r = range(svc.price_low_cents, svc.price_high_cents);
  return (
    <article className={s.service} data-inactive={svc.active ? undefined : ""} aria-labelledby={`svc-${svc.id}`}>
      <h3 id={`svc-${svc.id}`}>
        {svc.name}
        <span style={{ display: "inline-flex", gap: "0.3rem" }}>
          {!svc.active && <Badge tone="quiet">Inactive</Badge>}
          <Badge tone={svc.pricing_status === "approved" ? "positive" : "attention"}>{svc.pricing_status === "approved" ? "Pricing approved" : "Pricing unapproved"}</Badge>
        </span>
      </h3>
      <p>{svc.description}</p>
      <KV
        rows={[
          ["Engagement", ENGAGEMENT_LABEL[svc.engagement_type] ?? svc.engagement_type],
          ["Category", CATEGORY_LABEL[commercialCategory(svc.pricing_method)]],
          ["Pricing model", POLICIES[svc.pricing_method]?.label ?? svc.pricing_method],
          ["Price range", r ?? "No price entered"],
          ["Proposal module", svc.template ? MODULES[svc.template]?.label ?? svc.template : "—"],
          ["Approval", svc.approval ?? "Founder or executive"],
        ]}
      />
      {svc.deliverables.length > 0 && (
        <details>
          <summary>Scope ({svc.deliverables.length})</summary>
          <ul>
            {svc.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </details>
      )}
      {svc.boundaries.length > 0 && (
        <details>
          <summary>Not for ({svc.boundaries.length})</summary>
          <ul>
            {svc.boundaries.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </details>
      )}
      {svc.cost_notes && <p className={s.meta}>{svc.cost_notes}</p>}
      {canWrite && (
        <details>
          <summary>Edit service</summary>
          <ServiceForm svc={svc} />
        </details>
      )}
      {approver && svc.pricing_status !== "approved" && svc.price_low_cents != null && svc.price_high_cents != null && (
        <ActionForm action={approvePricingAction} submit={`Approve ${r}`} hidden={{ serviceId: svc.id }} confirm={`Approve ${r} for ${svc.name}?`} />
      )}
      {approver && svc.pricing_status === "approved" && <ActionForm action={approvePricingAction} submit="Withdraw price approval" variant="ghost" hidden={{ serviceId: svc.id, revoke: "1" }} />}
    </article>
  );
}

function ServiceForm({ svc }: { svc?: ServiceRow }) {
  return (
    <ActionForm action={saveServiceAction} submit={svc ? "Save service" : "Add service"} hidden={{ serviceId: svc?.id }}>
      <div className={s.formGrid}>
        <Field label="Name" name="name" defaultValue={svc?.name} required />
        <Select label="Pillar" name="pillar" defaultValue={svc?.pillar ?? "build"} options={PILLARS.map((p) => ({ value: p.id, label: p.name.toUpperCase() }))} />
        <Select label="Engagement type" name="engagementType" defaultValue={svc?.engagement_type ?? "general"} options={Object.entries(ENGAGEMENT_LABEL).map(([value, label]) => ({ value, label }))} />
        <Select label="Pricing model" name="pricingMethod" defaultValue={svc?.pricing_method ?? "fixed_price"} options={POLICY_KEYS.map((k) => ({ value: k, label: POLICIES[k].label }))} />
        <Select label="Proposal module" name="template" defaultValue={svc?.template ?? ""} options={[{ value: "", label: "None" }, ...Object.entries(MODULES).map(([value, m]) => ({ value, label: m.label }))]} />
        <Field label="Position" name="position" type="number" min={0} defaultValue={svc?.position ?? 0} />
      </div>
      <Area label="Description" name="description" rows={3} defaultValue={svc?.description} required />
      <div className={s.formGrid}>
        <Area label="Scope / deliverables (one per line)" name="deliverables" rows={4} defaultValue={svc?.deliverables.join("\n")} />
        <Area label="Discovery requirements (one per line)" name="discovery" rows={4} defaultValue={svc?.discovery.join("\n")} />
        <Area label="Dependencies (one per line)" name="dependencies" rows={3} defaultValue={svc?.dependencies.join("\n")} />
        <Area label="Boundaries / not included (one per line)" name="boundaries" rows={3} defaultValue={svc?.boundaries.join("\n")} />
      </div>
      <Area label="Cost notes" name="costNotes" rows={2} defaultValue={svc?.cost_notes} />
      <div className={s.formGrid}>
        <Field label="Low price (USD)" name="priceLow" type="number" min={0} step="1" defaultValue={dollars(svc?.price_low_cents ?? null)} hint="Blank until decided. Never estimated." />
        <Field label="High price (USD)" name="priceHigh" type="number" min={0} step="1" defaultValue={dollars(svc?.price_high_cents ?? null)} />
        <Field label="Approval" name="approval" defaultValue={svc?.approval ?? "Founder or executive approves pricing"} />
      </div>
      <Check label="Active (offered in proposals)" name="active" defaultChecked={svc ? svc.active : true} />
      <p className={s.meta}>Changing a price or pricing model clears its approval.</p>
    </ActionForm>
  );
}

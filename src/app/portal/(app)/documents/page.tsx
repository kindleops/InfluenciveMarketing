import { IntentLink as Link } from "@/components/portal/ui/IntentLink";
import { requirePortal } from "@/portal/server";
import { can } from "@/portal/access";
import { bytes, fmtDate } from "@/portal/format";
import type { PortalFile } from "@/portal/model";
import { CATEGORY_LABEL, CLIENT_CATEGORIES } from "@/server/files";
import { maxUploadBytes, storageConfig } from "@/server/storage";
import { Empty, Icon, PageHead, Panel, PanelHead, PAnchor, PLink, Status } from "@/components/portal/ui";
import { Uploader } from "@/components/portal/files/Uploader";
import { DeleteFile } from "@/components/portal/files/FileActions";
import s from "@/components/portal/files/files.module.css";
import { clientExtensions } from "@/server/files";

export const metadata = { title: "Documents" };

const STATE: Record<PortalFile["status"], { label: string; tone: "done" | "attention" | "blocked" }> = {
  available: { label: "Available", tone: "done" },
  quarantined: { label: "Awaiting safety review", tone: "attention" },
  rejected: { label: "Not accepted", tone: "blocked" },
};

/**
 * Files shared between the client and the studio. Downloads go through an
 * authorized route that re-checks the account on every request; uploads are
 * held for a person to review because no malware scanner is configured.
 */
export default async function DocumentsPage() {
  const { session, source } = await requirePortal();
  const tz = session.client.timezone;
  if (!source.files)
    return (
      <>
        <PageHead title="Documents" />
        <Panel>
          <Empty center icon="file" title="File sharing isn’t part of the demo." body="Real accounts upload and download files here. The demo’s finished work is under Deliverables." action={<PLink href="/portal/deliverables" size="sm" variant="secondary">Open deliverables</PLink>} />
        </Panel>
      </>
    );
  const files = await source.files();
  const role = session.user.role;
  const canUpload = can(role, "comment") || can(role, "approve");
  const canDownload = can(role, "download");
  const storage = storageConfig(true);
  const shared = files.filter((f) => f.side === "studio");
  const uploads = files.filter((f) => f.side === "client");

  const list = (rows: PortalFile[]) => (
    <ul className={s.list} role="list">
      {rows.map((f) => {
        const st = STATE[f.status];
        return (
          <li key={f.id} className={s.item}>
            <span className={s.glyph} aria-hidden="true">
              <Icon name="file" size={16} />
            </span>
            <div className={s.main}>
              <span className={s.name}>
                {f.name} {f.isTest && <span className={s.test}>Test</span>}
              </span>
              <span className={s.meta}>
                <span>{f.categoryLabel}</span>
                <span>{bytes(f.size)}</span>
                <span>{fmtDate(f.createdAt, tz, "day")}</span>
                {f.uploadedBy && <span>{f.side === "client" ? `Uploaded by ${f.uploadedBy}` : `Shared by ${f.uploadedBy}`}</span>}
                {f.project && <span>{f.project}</span>}
                {f.linkedTo && <span>For: {f.linkedTo}</span>}
              </span>
              {f.note && <span className={s.note}>{f.note}</span>}
            </div>
            <div className={s.actions}>
              <Status tone={st.tone} label={st.label} />
              {f.status === "available" && canDownload && (
                <PAnchor href={`/api/files/${f.id}`} size="sm" variant="secondary" icon="download" download>
                  Download<span className="sr-only"> {f.name}</span>
                </PAnchor>
              )}
              {f.mine && <DeleteFile id={f.id} name={f.name} />}
            </div>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <PageHead title="Documents" lead="Files you and the studio share. Every download is checked against your account, and files always download — they never open inside the portal." />
      <div style={{ display: "grid", gap: "1.25rem" }}>
        {canUpload && (
          <Panel aria-labelledby="up-title">
            <PanelHead title="Upload" id="up-title" />
            <div style={{ padding: "0 1.25rem 1.25rem", display: "grid", gap: "0.6rem" }}>
              {storage.driver === "none" ? (
                <p className={s.hint}>{storage.reason}</p>
              ) : (
                <>
                  <Uploader maxBytes={maxUploadBytes()} extensions={clientExtensions()} categories={CLIENT_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABEL[c] }))} label="Upload a document" />
                  <p className={s.hint}>
                    No malware scanner is configured, so each upload waits for a person at the studio to review it before anyone opens it. For anything asked for during
                    onboarding, upload it from <Link href="/portal/welcome">your onboarding checklist</Link> so it’s filed against that item.
                  </p>
                </>
              )}
            </div>
          </Panel>
        )}

        <Panel aria-labelledby="shared-title">
          <PanelHead title="From the studio" id="shared-title" count={shared.length} />
          {shared.length ? list(shared) : <Empty icon="file" title="Nothing shared yet." body="Documents the team shares with you — reports, specifications, design files — appear here." />}
        </Panel>

        <Panel aria-labelledby="mine-title">
          <PanelHead title="Your uploads" id="mine-title" count={uploads.length} />
          {uploads.length ? list(uploads) : <Empty icon="paperclip" title="You haven’t uploaded anything." body={canUpload ? "Brand assets, requirements and reference material you upload are listed here with their review status." : "Your role on this account can view and download files."} />}
        </Panel>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { getProposal } from "@/server/proposals";
import { PLink } from "@/components/portal/ui";
import { ProposalDocument } from "@/components/proposals/ProposalDocument";
import { PrintButton } from "@/components/proposals/PrintButton";
import "@/components/proposals/print.css";
import s from "@/components/proposals/builder.module.css";

export const metadata: Metadata = { title: "Proposal preview" };

/**
 * The client view of any version, read-only, rendered with the same
 * document component the shared link uses. Watermarked so a screenshot or
 * printout can never pass for the shared proposal.
 */
export default async function ProposalPreview({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string }> }) {
  await requireStaff("crm.read");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const db = await requireDb();
  const data = await getProposal(db, id);
  if (!data) notFound();
  const { proposal: p, versions } = data;
  const wanted = Number(sp.v);
  const ver = versions.find((v) => v.version === (Number.isInteger(wanted) ? wanted : p.current_version)) ?? versions[0];
  if (!ver) notFound();

  const isClientVersion = ver.version === p.approved_version && !!p.share_hash && p.status !== "withdrawn";
  const watermark = isClientVersion ? `Preview of version ${ver.version} — the version the client link shows` : ver.version === p.current_version ? "Draft preview — not shared" : `Version ${ver.version} — read-only, not shared`;
  const base = `/workspace/proposals/${p.id}/preview`;

  return (
    <div>
      <div className={s.previewBar} data-noprint="">
        <PLink href={`/workspace/proposals/${p.id}`} size="sm" variant="ghost" icon="arrowLeft">
          Back to builder
        </PLink>
        <nav aria-label="Versions">
          <ul className={s.previewVersions} role="list">
            {versions.map((v) => (
              <li key={v.version}>
                <Link href={`${base}?v=${v.version}`} aria-current={v.version === ver.version ? "page" : undefined}>
                  v{v.version}
                  {v.version === p.current_version ? " · current" : ""}
                  {v.version === p.approved_version ? " · approved" : ""}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={s.previewFrame}>
        <ProposalDocument
          content={ver.content}
          refCode={p.ref}
          title={p.title}
          version={ver.version}
          validUntil={isClientVersion ? p.expires_at : null}
          watermark={watermark}
          toolbar={<PrintButton label="Save preview as PDF" />}
        >
          <div className={s.previewActions}>
            On the shared link, the client can ask a question or request changes, accept this version (commercial acceptance, not a signature), or decline. Those actions are not available in preview.
          </div>
        </ProposalDocument>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/server/next/auth";
import { emailProvider } from "@/server/comms";
import { isTemplateName, previewTemplate, TEMPLATES, type TemplateName } from "@/server/email";
import { PageHead } from "@/components/portal/ui";
import { Card, Notice, Pill } from "@/components/workspace/ui";
import { denied } from "@/components/workspace/delivery/parse";
import { NoAccess } from "@/components/workspace/delivery/NoAccess";
import s from "@/components/workspace/automation/ops.module.css";

export const metadata: Metadata = { title: "Email templates" };

/**
 * Staff preview of every transactional email, rendered with fictional
 * sample data. The HTML part opens as its own document (the workspace CSP
 * forbids frames); the plain-text part is shown inline.
 */
export default async function Templates({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const staff = await requireStaff("communication.send").catch(denied);
  if ("error" in staff) return <NoAccess title="Email templates" needs="communication.send" />;
  const q = (await searchParams).t ?? "";
  const names = Object.keys(TEMPLATES) as TemplateName[];
  const current: TemplateName = isTemplateName(q) ? q : names[0];
  const p = previewTemplate(current);
  const mail = emailProvider();

  return (
    <div className={s.page}>
      <PageHead
        title="Email templates"
        eyebrow={
          <Link className={s.ext} href="/workspace/automation">
            Automation
          </Link>
        }
        lead="Every transactional email the system can send, rendered with fictional sample data. Each has an accessible HTML part and a plain-text part, with no images or tracking."
      />
      <Notice tone={mail.ready ? "info" : "warn"} title={mail.ready ? "Outbound email is on" : "Outbound email is off"}>
        {mail.ready ? "Messages go out through Resend under the authority policy. Test companies never receive real email." : `${mail.reason} Messages are recorded as drafted or not sent.`} A provider&apos;s acceptance is shown as “Submitted to provider”; only a verified delivery event shows “Delivered”.
      </Notice>
      <div className={s.wide}>
        <div className={s.stack}>
          <Card title={p.label} meta={<Pill>{p.purpose === "transactional" ? "Transactional" : "Client update"}</Pill>}>
            <p className={`${s.small} ${s.muted}`}>
              <b>Subject:</b> {p.subject}
            </p>
            <p className={`${s.small} ${s.muted}`}>{p.when}</p>
            <p className={s.note}>
              <a className={s.ext} href={`/workspace/automation/templates/html?t=${current}`} target="_blank" rel="noopener">
                Open the HTML version (new tab)
              </a>{" "}
              — the exact HTML part sent to recipients, with sample data. Check it in light and dark mode.
            </p>
          </Card>
          <Card title="Plain-text part">
            <pre className={s.pre}>{p.text}</pre>
          </Card>
        </div>
        <Card title="Templates" count={names.length}>
          <nav aria-label="Email templates">
            <ul className={s.list} role="list">
              {names.map((n) => (
                <li key={n}>
                  <Link className={s.ext} href={`/workspace/automation/templates?t=${n}`} aria-current={n === current ? "page" : undefined}>
                    {TEMPLATES[n].label}
                  </Link>
                  <span className={`${s.small} ${s.faint}`}>{TEMPLATES[n].when}</span>
                </li>
              ))}
            </ul>
          </nav>
        </Card>
      </div>
    </div>
  );
}

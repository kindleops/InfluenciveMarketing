import type { CSSProperties } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { brand } from "@/config/brand";
import { requirePortal } from "@/portal/server";
import { can } from "@/portal/access";
import type { OnboardingStep } from "@/portal/model";
import { maxUploadBytes } from "@/server/storage";
import { Avatar, Icon, Panel, PLink, Segments } from "@/components/portal/ui";
import { OnboardingAnswer } from "@/components/portal/onboarding/OnboardingAnswer";
import { Uploader } from "@/components/portal/files/Uploader";
import s from "./welcome.module.css";
import { clientExtensions } from "@/server/files";

export const metadata = { title: "Welcome" };

const ACTION: Record<string, { label: string; href: string }> = {
  company: { label: "Confirm", href: "/portal/account" },
  goals: { label: "Discuss", href: "/portal/messages?compose=1&subject=Our%20goals" },
  team: { label: "Invite", href: "/portal/team" },
  analytics: { label: "Connect", href: "/portal/integrations" },
  ads: { label: "Connect", href: "/portal/integrations" },
  website: { label: "Share access", href: "/portal/messages?compose=1&subject=Website%20access" },
  billing: { label: "Add", href: "/portal/billing" },
};

const FILE_STATE = { available: "received", quarantined: "awaiting safety review", rejected: "not accepted" } as const;

/**
 * Onboarding. Not a product tour — where setup stands, split by who owns
 * each item. The client is only ever asked for their own items; studio items
 * say "We're handling this". Blocked items say why, from recorded data.
 */
export default async function WelcomePage() {
  const { session, source } = await requirePortal();
  const [steps, team, projects] = await Promise.all([source.onboarding(), source.team(), source.projects ? source.projects() : Promise.resolve([])]);
  const done = steps.filter((x) => x.status === "done").length;
  const ready = done === steps.length;
  const lead = team.find((t) => t.lead) ?? team[0];
  const yours = steps.filter((x) => x.owner === "client");
  const ours = steps.filter((x) => x.owner === "studio");
  const yoursOpen = yours.filter((x) => x.status !== "done").length;
  const oursOpen = ours.filter((x) => x.status !== "done").length;
  const project = projects.find((p) => p.stage === "onboarding") ?? projects[0];
  const canUpload = !session.demo && (can(session.user.role, "comment") || can(session.user.role, "approve"));
  const maxBytes = maxUploadBytes();

  const headline = !steps.length
    ? "Your onboarding checklist appears here when your project opens."
    : ready
      ? "Onboarding is complete."
      : yoursOpen === 0
        ? "Your part is done. We’re finishing ours."
        : `${yoursOpen === 1 ? "One item needs" : `${yoursOpen} items need`} you${oursOpen ? `; we’re handling ${oursOpen}` : ""}.`;

  const state = (x: OnboardingStep) => (x.status === "done" ? "done" : x.blocked ? "blocked" : x.status === "in_progress" ? "in_progress" : "todo");

  const row = (x: OnboardingStep, i: number) => {
    const st = state(x);
    return (
      <li key={x.id} className={s.step} data-status={st}>
        <span className={s.mark} aria-hidden="true">
          {st === "done" ? <Icon name="check" size={15} strokeWidth={2.2} /> : st === "blocked" ? "!" : i + 1}
        </span>
        <span className={s.stepText}>
          <strong>
            {x.label}
            <span className="sr-only"> — {st === "done" ? "done" : st === "blocked" ? "blocked" : x.owner === "studio" ? "the studio is handling this" : "outstanding"}</span>
          </strong>
          <span>{[x.detail, x.project].filter(Boolean).join(" · ")}</span>
          {x.blocked && <span className={s.blocked}>{x.blocked}</span>}
        </span>
        {x.owner === "studio" ? (
          <span className={s.handling}>{x.status === "done" ? "Done" : "We’re handling this"}</span>
        ) : x.status !== "done" && ACTION[x.id] ? (
          <PLink href={ACTION[x.id].href} size="sm" variant={x.status === "in_progress" ? "primary" : "secondary"}>
            {ACTION[x.id].label}
          </PLink>
        ) : (
          <span className={s.state}>{x.status === "done" ? "Done" : st === "blocked" ? "Blocked" : "Outstanding"}</span>
        )}
        {x.answerable && <OnboardingAnswer id={x.id} label={x.label} value={x.value} prefilled={x.prefilled} done={x.status === "done"} />}
        {x.owner === "client" && x.assetCategory && (x.files?.length || canUpload) ? (
          <div className={s.extra}>
            {x.files && x.files.length > 0 && (
              <ul className={s.fileChips} role="list" aria-label={`Files for ${x.label}`}>
                {x.files.map((f) => (
                  <li key={f.id}>
                    {f.name} · {FILE_STATE[f.status]}
                  </li>
                ))}
              </ul>
            )}
            {canUpload && x.status !== "done" && <Uploader maxBytes={maxBytes} extensions={clientExtensions()} onboardingItemId={x.id} category={x.assetCategory} label={`Upload a file for ${x.label}`} compact />}
          </div>
        ) : null}
      </li>
    );
  };

  return (
    <main className={s.page} style={{ "--p-accent": `var(--light-${session.client.accent ?? "blue"})` } as CSSProperties} aria-labelledby="welcome-title">
      <span className={s.glow} aria-hidden="true" />
      <span className={s.horizon} aria-hidden="true" />
      <div className={s.inner}>
        <div className={s.intro}>
          <BrandMark size={28} animate />
          <p className={s.client}>
            <span className={s.mono}>{session.client.monogram}</span>
            {session.client.name}
          </p>
          <h1 className={s.title} id="welcome-title">
            Welcome to {brand.name}. <em>{headline}</em>
          </h1>
          <p className={s.lead}>
            {session.demo
              ? "This is where your growth system runs: what we’re working on, what needs your decision, what it’s producing — and the people doing it."
              : project
                ? `${project.name}${project.current ? ` begins with ${project.current.name.toLowerCase()}` : ""}. Here you answer what only you can, we take care of the rest, and every decision and delivery is recorded.`
                : "Here you answer what only you can, we take care of the rest, and every decision and delivery is recorded."}
          </p>
          {lead && (
            <p className={s.lead2}>
              <Avatar id={lead.id} name={lead.name} size={32} />
              {lead.name}, {lead.title.toLowerCase()}, leads your engagement.
            </p>
          )}
          <div className={s.actions}>
            <PLink href="/portal" variant="primary" icon="arrowRight">
              {ready ? "Enter the portal" : "Go to the overview"}
            </PLink>
            <PLink href="/portal/messages?compose=1" variant="ghost">
              Message the team
            </PLink>
          </div>
        </div>

        <Panel glass className={s.panel} aria-labelledby="setup-title">
          <div className={s.progressHead}>
            <strong id="setup-title">Setup</strong>
            <span>
              {done} of {steps.length} complete
            </span>
          </div>
          {steps.length > 0 && <Segments done={done} total={steps.length} tone={ready ? "positive" : "attention"} label="Setup progress" />}
          {yours.length > 0 && (
            <section className={s.group} aria-labelledby="yours-title">
              <div className={s.groupHead}>
                <h2 id="yours-title">Your part</h2>
                <span>{yoursOpen ? `${yoursOpen} outstanding` : "All done"}</span>
              </div>
              <ol className={s.steps} role="list">
                {yours.map(row)}
              </ol>
            </section>
          )}
          {ours.length > 0 && (
            <section className={s.group} aria-labelledby="ours-title">
              <div className={s.groupHead}>
                <h2 id="ours-title">We’re handling</h2>
                <span>{oursOpen ? `${oursOpen} in progress` : "All done"}</span>
              </div>
              <ol className={s.steps} role="list">
                {ours.map(row)}
              </ol>
            </section>
          )}
        </Panel>
      </div>
    </main>
  );
}

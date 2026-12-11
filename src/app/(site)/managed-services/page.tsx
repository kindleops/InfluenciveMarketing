import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd } from "@/seo/jsonld";
import { Chapter, Checks, Convert, LandingHero } from "@/components/landing/Landing";
import { SectionDock } from "@/components/landing/SectionDock";
import { ManagedBoard, ManagedCard } from "@/components/offerings/Systems";
import s from "@/components/offerings/offerings.module.css";
import { MANAGED } from "@/content/offerings";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Managed services: hosting, automation, AI and growth programmes",
  description: "Fourteen managed services that keep delivered software, automations, AI features and growth channels working: what each includes, how often, and what we watch.",
  path: "/managed-services",
});

const GROUPS = [
  { id: "build", eyebrow: "Build", title: ["Software that stays", "current and secure."] as [string, string] },
  { id: "automate", eyebrow: "Automate", title: ["Automations and AI,", "watched every day."] as [string, string] },
  { id: "grow", eyebrow: "Grow", title: ["Growth channels", "worked every month."] as [string, string] },
] as const;

export default function ManagedServices() {
  const start = { label: "Start a project", href: "/start" };
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Managed services", path: "/managed-services" }])} />
      <LandingHero
        crumbs={[{ name: "Managed services", path: "/managed-services" }]}
        eyebrow="Managed services"
        title={["Delivered is the start.", "Running well is the job."]}
        lead="Most of what we build keeps earning only if someone watches it. Each managed service says what it includes, how often the work happens and what we monitor. Terms, response times and price are set in your agreement."
        primary={start}
        secondary={{ label: "Business systems", href: "/solutions" }}
        visual={<ManagedBoard services={MANAGED} />}
        facts={[
          { label: "Services", value: String(MANAGED.length) },
          { label: "Pricing", value: "Set in your agreement" },
        ]}
      />
      {GROUPS.map((g) => (
        <Chapter key={g.id} id={g.id} eyebrow={g.eyebrow} title={g.title} tone={g.id === "build" ? "violet" : g.id === "automate" ? "teal" : "gold"}>
          <div className={s.managedGrid}>
            {MANAGED.filter((m) => m.pillar === g.id).map((m) => (
              <ManagedCard key={m.slug} m={m} />
            ))}
          </div>
        </Chapter>
      ))}
      <Chapter id="how" eyebrow="How it works" title={["The same rules", "for every service."]} light>
        <Checks
          items={[
            "Nothing changes in your systems outside the agreed process, and anything outbound or binding waits for a person.",
            "What is monitored, how fast a problem gets a response and the term are written into your agreement before work starts.",
            "Every month ends with a short written report: what happened, what changed, what is next.",
            "Reports, approvals and invoices sit in your private client workspace.",
          ]}
        />
      </Chapter>
      <Convert title={["Something already built", "that needs looking after?"]} text="Tell us what it is and how it runs today. We will say what we would watch first." primary={start} />
      <SectionDock
        items={[
          { id: "build", label: "Build" },
          { id: "automate", label: "Automate" },
          { id: "grow", label: "Grow" },
          { id: "how", label: "How it works" },
        ]}
        cta={start}
      />
    </>
  );
}

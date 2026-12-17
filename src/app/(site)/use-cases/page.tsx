import type { Metadata } from "next";
import { USE_CASE_DEMOS } from "@/components/decisions/defs/use-cases";
import { DecisionsHub } from "@/components/decisions/page/Hub";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Use cases",
  description: "Situations companies bring us into: launches, migrations, scaling paid media, traffic drops, growth after a raise and supporting an in-house team.",
  path: "/use-cases",
});

/* The Use cases index: one tab per page in the hero's film, then every page with its summary. */
export default function UseCasesHub() {
  const entries = allEntries().filter((e) => e.kind === "use-case");
  return (
    <DecisionsHub
      path="/use-cases"
      name="Use cases"
      title={["The moment", "you’re in."]}
      lead="Some work is defined by timing more than discipline: a launch date, a migration, a round just closed. These pages cover what to watch for and how we run each."
      entries={entries}
      demos={USE_CASE_DEMOS}
      label="Use case demonstrations: the opening scene of each use case page"
      short={(e) => e.title}
      close={{ title: "In the middle of one of these now?", body: "Tell us where things stand. Someone senior will read it and reply with what they’d do first.", href: "/start?from=/use-cases" }}
    />
  );
}

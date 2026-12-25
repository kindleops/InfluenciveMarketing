import type { Metadata } from "next";
import { USE_CASES_HUB } from "@/components/decisions/defs/hubs";
import { DecisionsHub } from "@/components/decisions/page/Hub";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Use cases",
  description: "Situations companies bring us into: launches, migrations, scaling paid media, traffic drops, growth after a raise and supporting an in-house team.",
  path: "/use-cases",
});

/* The Use cases index: its own film (situations arriving, then a first look at one), then every page. */
export default function UseCasesHub() {
  const entries = allEntries().filter((e) => e.kind === "use-case");
  return (
    <DecisionsHub
      path="/use-cases"
      name="Use cases"
      title={["The moment", "you’re in."]}
      lead="Some work is defined by timing more than discipline: a launch date, a migration, a round just closed. These pages cover what to watch for and how we run each."
      entries={entries}
      hour="daybreak"
      demo={USE_CASES_HUB}
      film="Six situations, and what to check first"
      still={(path) => `case-${path.split("/").pop()}`}
      close={{ title: "In the middle of one of these now?", body: "Tell us where things stand and what has to happen first.", href: "/start?from=/use-cases" }}
    />
  );
}

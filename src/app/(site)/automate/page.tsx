import type { Metadata } from "next";
import { AutomatePage } from "@/components/optic/pillar/AutomatePage";
import { pillarMetadata } from "@/components/optic/pillar/parts";

export const metadata: Metadata = pillarMetadata("automate");

/** /automate: the Automate pillar. Copy lives in src/content/pillars.ts. */
export default function Page() {
  return <AutomatePage />;
}

import type { Metadata } from "next";
import { PillarPage, pillarMetadata } from "@/components/pillars/PillarPage";

export const metadata: Metadata = pillarMetadata("automate");

/** /automate: the Automate pillar. Copy lives in src/content/pillars.ts. */
export default function AutomatePage() {
  return <PillarPage id="automate" />;
}

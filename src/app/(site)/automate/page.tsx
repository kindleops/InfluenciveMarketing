import type { Metadata } from "next";
import { pillarMetadata } from "@/components/pillars/PillarPage";
import { PillarPage } from "@/components/company/pillar/PillarPage";
import { QueueScene } from "@/components/company/automate/QueueScene";

export const metadata: Metadata = pillarMetadata("automate");

/** /automate: the Automate pillar, its flagship a support queue worked by an agent with a person on the refund. Copy lives in src/content/pillars.ts. */
export default function AutomatePage() {
  return <PillarPage id="automate" scene={<QueueScene />} />;
}

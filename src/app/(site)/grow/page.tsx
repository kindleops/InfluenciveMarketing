import type { Metadata } from "next";
import { GrowPage } from "@/components/optic/pillar/GrowPage";
import { pillarMetadata } from "@/components/optic/pillar/parts";

export const metadata: Metadata = pillarMetadata("grow");

/** /grow: the Grow pillar. Copy lives in src/content/pillars.ts. */
export default function Page() {
  return <GrowPage />;
}

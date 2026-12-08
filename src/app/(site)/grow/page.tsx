import type { Metadata } from "next";
import { PillarPage, pillarMetadata } from "@/components/pillars/PillarPage";

export const metadata: Metadata = pillarMetadata("grow");

/** /grow: the Grow pillar. Copy lives in src/content/pillars.ts. */
export default function GrowPage() {
  return <PillarPage id="grow" />;
}

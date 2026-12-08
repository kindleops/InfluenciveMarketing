import type { Metadata } from "next";
import { PillarPage, pillarMetadata } from "@/components/pillars/PillarPage";

export const metadata: Metadata = pillarMetadata("build");

/** /build: the Build pillar. Copy lives in src/content/pillars.ts. */
export default function BuildPage() {
  return <PillarPage id="build" />;
}

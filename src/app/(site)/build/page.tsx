import type { Metadata } from "next";
import { pillarMetadata } from "@/components/pillars/PillarPage";
import { PillarPage } from "@/components/company/pillar/PillarPage";
import { ShipScene } from "@/components/company/build/ShipScene";

export const metadata: Metadata = pillarMetadata("build");

/** /build: the Build pillar, its flagship a change shipped from pull request to production. Copy lives in src/content/pillars.ts. */
export default function BuildPage() {
  return <PillarPage id="build" scene={<ShipScene />} />;
}

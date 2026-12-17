import type { Metadata } from "next";
import { pillarMetadata } from "@/components/pillars/PillarPage";
import { PillarPage } from "@/components/company/pillar/PillarPage";
import { WeekScene } from "@/components/company/grow/WeekScene";

export const metadata: Metadata = pillarMetadata("grow");

/** /grow: the Grow pillar, its flagship one week of a home-services company's growth read in one place. Copy lives in src/content/pillars.ts. */
export default function GrowPage() {
  return <PillarPage id="grow" scene={<WeekScene />} />;
}

import type { Metadata } from "next";
import { BuildPage } from "@/components/optic/pillar/BuildPage";
import { pillarMetadata } from "@/components/optic/pillar/parts";

export const metadata: Metadata = pillarMetadata("build");

/** /build: the Build pillar. Copy lives in src/content/pillars.ts. */
export default function Page() {
  return <BuildPage />;
}

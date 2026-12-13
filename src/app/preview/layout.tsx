import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { stage3Preview } from "@/server/env-guard";
import { archivo, plexMono, schibsted } from "@/components/stage3/fonts";
import "@/components/stage3/tokens.css";

/* Stage 3 flagship prototypes, for founder review. Reachable only when
   STAGE3_PREVIEW=on outside production (src/server/env-guard.ts); never
   indexed, never in the sitemap. */
export const metadata: Metadata = {
  title: { default: "Stage 3 preview", template: "%s · Stage 3 preview" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default async function PreviewLayout({ children }: { children: React.ReactNode }) {
  await connection();
  if (!stage3Preview()) notFound();
  return <div className={`s3-root ${archivo.variable} ${schibsted.variable} ${plexMono.variable}`}>{children}</div>;
}

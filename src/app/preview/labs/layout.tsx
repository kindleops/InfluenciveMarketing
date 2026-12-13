import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hostedEnv } from "@/server/platform";
import { archivo, newsreader, plexMono, schibsted } from "./_site/fonts";
import "./_site/labs.css";

/* Ascervon Labs previews. LOCAL ONLY: on top of the Stage 3 preview gate
   (parent layout), Labs previews 404 on every hosted environment, preview
   and staging included, because noindex and an environment flag are not
   access control (F-13D-LABS §08). Nothing here is reachable once deployed. */
export const metadata: Metadata = {
  title: { default: "Ascervon Labs", template: "%s · Ascervon Labs (local preview)" },
  robots: { index: false, follow: false, nocache: true },
};

export default async function LabsLayout({ children }: { children: React.ReactNode }) {
  await connection();
  if (hostedEnv() !== null) notFound();
  return <div className={`labs-root ${archivo.variable} ${newsreader.variable} ${schibsted.variable} ${plexMono.variable}`}>{children}</div>;
}

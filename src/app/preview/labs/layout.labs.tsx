import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hostedEnv } from "@/server/platform";
import { archivo, newsreader, plexMono, schibsted } from "./_site/fonts";
import "./_site/labs.css";

/* Ascervon Labs previews. LOCAL ONLY (F-13D-LABS §08: noindex and an
   environment flag are not access control). On top of the Stage 3 preview
   gate (parent layout), Labs previews render only when BOTH hold:
   - the server is a development server (`next dev`), so no production build
     on any host, recognised or not, can serve them; and
   - no hosted environment is detected (preview and staging included).
   Static files live in labs-static/, outside public/, and are served only by
   the equally gated route at ./files/[...path]; a deploy publishes none of
   them (docs/labs/15-VERIFICATION.md §5). */
export const metadata: Metadata = {
  title: { default: "Ascervon Labs", template: "%s · Ascervon Labs (local preview)" },
  robots: { index: false, follow: false, nocache: true },
};

export default async function LabsLayout({ children }: { children: React.ReactNode }) {
  await connection();
  if (process.env.NODE_ENV !== "development" || hostedEnv() !== null) notFound();
  return <div className={`labs-root ${archivo.variable} ${newsreader.variable} ${schibsted.variable} ${plexMono.variable}`}>{children}</div>;
}

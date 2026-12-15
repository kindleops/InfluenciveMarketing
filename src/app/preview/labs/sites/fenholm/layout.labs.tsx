import type { ReactNode } from "react";
import { SiteLayout } from "@/labs/sites/fenholm/SiteLayout";
import { labsFile } from "@/labs/static-path";

/* Labs preview of the Fenholm example website. Thin: the whole site lives
   in src/labs/sites/fenholm and imports nothing from this repository. */
export default function FenholmPreviewLayout({ children }: { children: ReactNode }) {
  return (
    <SiteLayout
      notice={
        <a href={labsFile("sites/fenholm/fenholm-site.zip")} download style={{ color: "inherit", textUnderlineOffset: 3 }}>
          Download the source (Next.js, ZIP)
        </a>
      }
    >
      {children}
    </SiteLayout>
  );
}

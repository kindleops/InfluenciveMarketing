import type { ReactNode } from "react";
import { SiteLayout } from "@/labs/sites/fenwright/SiteLayout";
import { labsFile } from "@/labs/static-path";

/* Labs preview of the Fenwright example website. Thin: the whole site lives
   in src/labs/sites/fenwright and imports nothing from this repository. */
export default function FenwrightPreviewLayout({ children }: { children: ReactNode }) {
  return (
    <SiteLayout
      notice={
        <a href={labsFile("sites/fenwright/fenwright-site.zip")} download style={{ color: "inherit", textUnderlineOffset: 3 }}>
          Download the source (Next.js, ZIP)
        </a>
      }
    >
      {children}
    </SiteLayout>
  );
}

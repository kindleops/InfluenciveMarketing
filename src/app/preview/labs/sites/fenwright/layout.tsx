import type { ReactNode } from "react";
import { SiteLayout } from "@/labs/sites/fenwright/SiteLayout";

/* Labs preview of the Fenwright example website. Thin: the whole site lives
   in src/labs/sites/fenwright and imports nothing from this repository. */
export default function FenwrightPreviewLayout({ children }: { children: ReactNode }) {
  return <SiteLayout>{children}</SiteLayout>;
}

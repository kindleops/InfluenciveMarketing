import type { Metadata } from "next";
import "@/styles/portal.css";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: { default: `Workspace — ${brand.name}`, template: `%s — Workspace` },
  robots: { index: false, follow: false },
};

/** The internal workspace: studio staff only. Shares the portal's application tokens. */
export default function WorkspaceRoot({ children }: { children: React.ReactNode }) {
  return (
    <div data-portal="" data-workspace="">
      {children}
    </div>
  );
}

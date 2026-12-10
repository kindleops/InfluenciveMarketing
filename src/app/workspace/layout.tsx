import type { Metadata } from "next";
import { connection } from "next/server";
import "@/styles/portal.css";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: { default: `Workspace — ${brand.name}`, template: `%s — Workspace` },
  robots: { index: false, follow: false },
};

/** The internal workspace: studio staff only. Shares the portal's application tokens. */
export default async function WorkspaceRoot({ children }: { children: React.ReactNode }) {
  // Per-request rendering: the strict CSP nonce (src/proxy.ts) needs it.
  await connection();
  return (
    <div data-portal="" data-workspace="">
      {children}
    </div>
  );
}

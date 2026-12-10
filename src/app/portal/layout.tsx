import type { Metadata } from "next";
import { connection } from "next/server";
import "@/styles/portal.css";

export const metadata: Metadata = {
  title: { default: "Client portal", template: "%s — Client portal" },
  robots: { index: false, follow: false },
};

export default async function PortalRoot({ children }: { children: React.ReactNode }) {
  // Per-request rendering: the strict CSP nonce (src/proxy.ts) needs it.
  await connection();
  return <div data-portal="">{children}</div>;
}

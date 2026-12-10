import type { Metadata } from "next";
import { connection } from "next/server";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  // Per-request rendering: the strict CSP nonce (src/proxy.ts) needs it.
  await connection();
  return <>{children}</>;
}

import type { Metadata } from "next";
import { connection } from "next/server";
import "@/styles/portal.css";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your client platform.",
  robots: { index: false, follow: false },
};

export default async function SignInRoot({ children }: { children: React.ReactNode }) {
  // Per-request rendering: the strict CSP nonce (src/proxy.ts) needs it.
  await connection();
  return <div data-portal="">{children}</div>;
}

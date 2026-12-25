import type { Metadata } from "next";
import { SiteChrome } from "@/components/layout/SiteChrome";

/** The phone numbers on these pages belong to invented businesses, so a phone must not offer to call them. */
export const metadata: Metadata = { formatDetection: { telephone: false } };

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}

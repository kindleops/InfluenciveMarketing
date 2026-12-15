import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Stage3Footer } from "@/components/stage3/footer";
import { Stage3Nav } from "@/components/stage3/nav";
import { SeoView } from "@/components/stage3/seo/SeoView";
import { serviceBySlug } from "@/seo/registry";

export const metadata: Metadata = {
  title: "SEO: search intelligence and technical audit",
  description: "Technical SEO, search architecture and remediation, shown through a working example audit of a fictional property.",
};

/* The approved SEO flagship, kept for review beside its live route
   (/services/seo, src/app/(site)/services/seo/page.tsx). Both render the
   same view; this one keeps the prototype's own light nav, footer and close. */
export default function SeoFlagship() {
  const page = serviceBySlug("seo");
  if (!page) notFound();
  return (
    <>
      <Stage3Nav tone="light" current="seo" />
      <main id="main">
        <SeoView page={page} shell="preview" />
      </main>
      <Stage3Footer tone="light" />
    </>
  );
}

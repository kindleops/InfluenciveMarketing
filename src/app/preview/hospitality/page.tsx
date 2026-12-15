import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Stage3Nav } from "@/components/stage3/nav";
import { Stage3Footer } from "@/components/stage3/footer";
import { HospitalityView } from "@/components/stage3/hospitality/HospitalityView";
import { industryBySlug } from "@/seo/registry";

export const metadata: Metadata = { title: "Hospitality & luxury" };

/*
 * The review page for the hospitality flagship, in its own Stage 3 shell. The
 * same view is live at /industries/hospitality-luxury inside the site chrome
 * (src/app/(site)/industries/hospitality-luxury/page.tsx), with the live
 * page's breadcrumbs, structured data, onward links and the site's close.
 */
export default function HospitalityFlagship() {
  const p = industryBySlug("hospitality-luxury");
  if (!p) notFound();
  return (
    <>
      <Stage3Nav tone="dark" current="hospitality" />
      <main id="main">
        <HospitalityView faqs={p.faqs} />
      </main>
      <Stage3Footer tone="dark" />
    </>
  );
}

import type { Metadata } from "next";
import { PAGES, Plain } from "@/components/optic/industry/pages";
import { readIndustry } from "@/components/optic/industry/read";
import { industryBySlug, published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return published.industries.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = industryBySlug((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/industries/${p.slug}` });
}

/* One industry. Its words come from the registry, its composition from src/components/optic/industry/pages. */
export default async function IndustryRoute({ params }: Props) {
  const of = readIndustry((await params).slug);
  const Page = PAGES[of.p.slug] ?? Plain;
  return <Page of={of} />;
}

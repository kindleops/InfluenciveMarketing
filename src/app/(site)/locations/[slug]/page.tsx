import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CityPage } from "@/components/optic/market/CityPage";
import { published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.locations.find((p) => p.slug === slug);

/*
 * Market pages: written for each market, honest about how we're present, and
 * composed in components/optic/market. Austin has a page of its own beside
 * this one, in the same family.
 */
export function generateStaticParams() {
  return published.locations.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = get((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/locations/${p.slug}` });
}

export default async function MarketPage({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  return <CityPage market={p} />;
}

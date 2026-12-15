import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { KIND_NAME, PRODUCTS, productBySlug, type ProductKind } from "@/content/labs/products";
import { ProductPage } from "../../_site/pro/ProductPage";
import { ComponentsShowcase } from "../../_site/pro/showcase/ComponentsShowcase";
import { DesignSystemShowcase } from "../../_site/pro/showcase/DesignSystemShowcase";
import { KitsShowcase } from "../../_site/pro/showcase/KitsShowcase";
import { MotionShowcase } from "../../_site/pro/showcase/MotionShowcase";
import { TemplateShowcase } from "../../_site/pro/showcase/TemplateShowcase";

/* One Labs Pro product page per product (F-18D §6 and §8). The page frame is
   shared; the showcase is each category's own (see _site/pro/showcase). */

type Props = { params: Promise<{ slug: string }> };

const SHOWCASE: Record<ProductKind, () => ReactNode> = {
  "component-collection": () => <ComponentsShowcase />,
  "brand-identity-system": () => <KitsShowcase />,
  "website-template": () => <TemplateShowcase />,
  "motion-library": () => <MotionShowcase />,
  "design-system": () => <DesignSystemShowcase />,
};

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  return p ? { title: `${p.name}${p.workingTitle ? " (working title)" : ""} · Labs Pro`, description: `${KIND_NAME[p.kind]}, in development. ${p.summary}` } : {};
}

export default async function Page({ params }: Props) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  return <ProductPage product={p} showcase={SHOWCASE[p.kind]()} />;
}

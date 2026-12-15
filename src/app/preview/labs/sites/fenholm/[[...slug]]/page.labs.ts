import type { Metadata } from "next";
import { Fragment, createElement } from "react";
import { notFound } from "next/navigation";
import { findRoute, routes } from "@/labs/sites/fenholm/routes";
import { LabsJsonLd, ResourceLinks } from "../../../_site/LabsSeo";
import { FENHOLM_REL, labsMetadata } from "../../../_site/seo";
import { FENHOLM_PAGES } from "../../../_site/seo-fenholm";

/* Renders any Fenholm route from the site's own route table. Metadata and
   structured data come from the Labs SEO helper; the site's home, which is
   the W1 resource page, ends with where the resource belongs in Labs. */

/** A site route's path relative to the Labs base, the key of the SEO page table. */
const labsPath = (path: string) => (path === "/" ? FENHOLM_REL : FENHOLM_REL + path);

type Props = { params: Promise<{ slug?: string[] }> };

const pathOf = (slug?: string[]) => "/" + (slug ?? []).join("/");

export function generateStaticParams() {
  return routes.map((r) => ({ slug: r.path === "/" ? [] : r.path.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = findRoute(pathOf((await params).slug));
  if (!route) return {};
  return labsMetadata(labsPath(route.path), FENHOLM_PAGES);
}

export default async function FenholmPage({ params }: Props) {
  const route = findRoute(pathOf((await params).slug));
  if (!route) notFound();
  const path = labsPath(route.path);
  return createElement(
    Fragment,
    null,
    createElement(route.component, route.props ?? {}),
    route.path === "/" ? createElement(ResourceLinks, { path, variant: "site" }) : null,
    createElement(LabsJsonLd, { path, pages: FENHOLM_PAGES }),
  );
}

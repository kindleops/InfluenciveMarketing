import type { Metadata } from "next";
import { createElement } from "react";
import { notFound } from "next/navigation";
import { findRoute, routes } from "@/labs/sites/fenwright/routes";

/* Renders any Fenwright route from the site's own route table. */

type Props = { params: Promise<{ slug?: string[] }> };

const pathOf = (slug?: string[]) => "/" + (slug ?? []).join("/");

export function generateStaticParams() {
  return routes.map((r) => ({ slug: r.path === "/" ? [] : r.path.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = findRoute(pathOf((await params).slug));
  if (!route) return {};
  return { title: { absolute: `${route.title} · Labs preview` }, description: route.description };
}

export default async function FenwrightPage({ params }: Props) {
  const route = findRoute(pathOf((await params).slug));
  if (!route) notFound();
  return createElement(route.component, route.props ?? {});
}

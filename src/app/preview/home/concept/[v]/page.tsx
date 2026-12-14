import { notFound } from "next/navigation";
import { ConceptView, CONCEPTS, type ConceptId } from "@/components/stage3/concepts/ConceptView";

/* Founder directive "Homepage Executive Creative Review" §01: three
   fundamentally different flagship hero concepts, as working prototypes.
   Nothing here is propagated to the homepage until the founder selects one. */
export function generateStaticParams() {
  return CONCEPTS.map((c) => ({ v: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ v: string }> }) {
  const { v } = await params;
  const c = CONCEPTS.find((x) => x.id === v);
  return { title: c ? `Hero concept ${c.id.toUpperCase()}: ${c.name}` : "Hero concept" };
}

export default async function ConceptPage({ params }: { params: Promise<{ v: string }> }) {
  const { v } = await params;
  if (!CONCEPTS.some((c) => c.id === v)) notFound();
  return <ConceptView id={v as ConceptId} />;
}

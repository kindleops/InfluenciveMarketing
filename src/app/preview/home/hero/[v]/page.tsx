import { notFound } from "next/navigation";
import { HomeView, type HeroVariant } from "@/components/stage3/home2/HomeView";

const VARIANTS: HeroVariant[] = ["a", "b", "c"];
const NAMES: Record<HeroVariant, string> = { a: "The working system", b: "The monolith, in context", c: "Monumental type" };

export function generateStaticParams() {
  return VARIANTS.map((v) => ({ v }));
}

export async function generateMetadata({ params }: { params: Promise<{ v: string }> }) {
  const { v } = await params;
  return { title: `Homepage, hero ${v.toUpperCase()}: ${NAMES[v as HeroVariant] ?? ""}` };
}

export default async function HomeHeroPreview({ params }: { params: Promise<{ v: string }> }) {
  const { v } = await params;
  if (!VARIANTS.includes(v as HeroVariant)) notFound();
  return <HomeView hero={v as HeroVariant} />;
}

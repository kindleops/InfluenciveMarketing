import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "./types";

/** Placeholder until a route's own hero exists. Keeps the hero contract. */
export default function StubHero({ data }: { data: HeroData }) {
  return (
    <section aria-labelledby="page-title" className="container" style={{ paddingBlock: "120px 64px" }}>
      <HeroCrumbs crumbs={data.crumbs} />
      <p>{data.eyebrow}</p>
      <h1 id="page-title">
        {data.title[0]} {data.title[1]}
      </h1>
      <p>{data.lead}</p>
      <Button href={data.primary.href} arrow>
        {data.primary.label}
      </Button>
      {data.secondary && (
        <Button href={data.secondary.href} variant="secondary">
          {data.secondary.label}
        </Button>
      )}
    </section>
  );
}

import { Stage3Nav } from "@/components/stage3/nav";
import { ConceptSwitch } from "./ConceptSwitch";
import { ConceptA } from "./a/ConceptA";
import { ConceptB } from "./b/ConceptB";
import { ConceptC } from "./c/ConceptC";

export type ConceptId = "a" | "b" | "c";

export const CONCEPTS: { id: ConceptId; name: string; tone: "dark" | "light" }[] = [
  { id: "a", name: "Architectural Intelligence", tone: "dark" },
  { id: "b", name: "The Operating System", tone: "dark" },
  { id: "c", name: "Editorial Technology Institution", tone: "light" },
];

/* One hero concept with the site navigation above it. The concept switch is
   a private review control and never ships on the public homepage. */
export function ConceptView({ id }: { id: ConceptId }) {
  const c = CONCEPTS.find((x) => x.id === id)!;
  const Hero = id === "a" ? ConceptA : id === "b" ? ConceptB : ConceptC;
  return (
    <>
      <Stage3Nav tone={c.tone} current="home" />
      <main id="main">
        <Hero />
      </main>
      <ConceptSwitch current={id} />
    </>
  );
}

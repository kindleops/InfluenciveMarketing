import type { Metadata } from "next";
import { Optic } from "@/components/optic/Optic";
import { Asked } from "@/components/home/sections/Asked";
import { Cadence } from "@/components/home/sections/Cadence";
import { Canvas } from "@/components/home/sections/Canvas";
import { Connections } from "@/components/home/sections/Connections";
import { Engineering } from "@/components/home/sections/Engineering";
import { Flows } from "@/components/home/sections/Flows";
import { Hero } from "@/components/home/sections/Hero";
import { Pillars } from "@/components/home/sections/Pillars";
import { Reliable } from "@/components/home/sections/Reliable";
import { Teams } from "@/components/home/sections/Teams";
import { Transformation } from "@/components/home/sections/Transformation";
import { HomeClose } from "@/components/home/HomeClose";
import close from "@/components/home/HomeClose.module.css";

/* Title, description and picture come from the layout; the address is said here, so no other page inherits it. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * The home page, in the order a buyer's questions arrive. Each section keeps
 * its own heading, ground and instrument in components/home/sections.
 *
 *   Hero            What do you do?             the run, objective to outcome
 *   Pillars         What exactly do you do?     build, automate, grow
 *   Teams           Where would it help us?     agents by department
 *   Canvas          What does that look like?   a workflow with a human fork
 *   Connections     Will it work with our tools? what it reads, writes and waits for
 *   Flows           Show me it working.         real tools, played end to end
 *   Engineering     Can you build the software? both sides, each to be tried
 *   Transformation  What does it become?        scattered work, then one system
 *   Reliable        Will it hold up?            one run, six safeguards
 *   Cadence         How do you work?            five steps, one owner
 *   Asked           What should I know?         answers, in place and in schema
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Optic className={close.size}>
        <Pillars />
        <Teams />
        <Canvas />
        <Connections />
        <Flows />
        <Engineering />
        <Transformation />
        <Reliable />
        <Cadence />
        <Asked />
      </Optic>
      <HomeClose />
    </>
  );
}

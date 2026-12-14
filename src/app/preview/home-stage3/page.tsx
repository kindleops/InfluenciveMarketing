import { Stage3Nav } from "@/components/stage3/nav";
import { Stage3Footer } from "@/components/stage3/footer";
import { Hero } from "@/components/stage3/home/Hero";
import { Proof } from "@/components/stage3/home/proof/Proof";
import { BeginSection, CreativeSection, LaunchSection } from "@/components/stage3/home/Sections";
import s from "./page.module.css";

export const metadata = { title: "Homepage (Stage 3, superseded)" };

/* Stage 3 flagship 1: the homepage. BUILD → AUTOMATE → GROW as one object
   (hero), then proof at working scale, our own products as launches,
   creative capability, the ways in, and the footer. */
export default function HomeStage3Preview() {
  return (
    <div className={s.page}>
      <Stage3Nav tone="dark" current="home" />
      <main id="main">
        <Hero />
        <Proof />
        <LaunchSection />
        <CreativeSection />
        <BeginSection />
      </main>
      <Stage3Footer tone="dark" />
    </div>
  );
}

import { LabsChrome } from "./_site/LabsChrome";
import { HomeHero } from "./_site/HomeHero";
import { Sequence } from "./_site/home/Sequence";

export const metadata = { title: { absolute: "Ascervon Labs · local preview" } };

/* The Labs front door (F-15D §2, review N2): an optical installation as the
   first screen, with the name and a few ways in; then a short curated route
   through this release that ends at the exhibition. The gallery itself lives
   in Explore; the homepage does not hang it again. */

export default function LabsHome() {
  return (
    <LabsChrome division="home">
      <main id="main">
        <HomeHero />
        <Sequence />
      </main>
    </LabsChrome>
  );
}

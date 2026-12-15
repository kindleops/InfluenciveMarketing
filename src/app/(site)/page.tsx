import { HomeView } from "@/components/stage3/home2/HomeView";
import { archivo, plexMono, schibsted } from "@/components/stage3/fonts";
import "@/components/stage3/tokens.css";

/**
 * The home page: the approved homepage (founder directive F-14D-HOME,
 * approved 15 Dec 2026), hero A. The same view is reviewed at /preview/home,
 * with the hero alternatives B and C at /preview/home/hero/b and /c.
 *
 * Inside the site chrome, so the nav, footer, search and consultant come from
 * src/components/layout/SiteChrome.tsx; the Stage 3 tokens and faces are
 * scoped to this wrapper. Metadata is the root layout's default title,
 * description and Open Graph, as before; the FAQ's FAQPage JSON-LD is
 * rendered by the view next to the questions it describes.
 *
 * The previous homepage's components (src/components/home/**) are kept in
 * the repository, unused; its page is restored from git history.
 */
export default function Home() {
  return (
    <div className={`s3-root ${archivo.variable} ${schibsted.variable} ${plexMono.variable}`}>
      <HomeView hero="a" shell="site" />
    </div>
  );
}

import { SiteChrome } from "@/components/layout/SiteChrome";
import { NotFoundBody } from "@/components/layout/NotFoundBody";

/** Unmatched URLs and notFound() outside the (site) group (e.g. /p/[token]): the 404 brings its own site chrome. */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundBody />
    </SiteChrome>
  );
}

import { ld } from "@/seo/jsonld";

/** Structured data for a page. On its own here, so a page that only describes itself does not load the SEO blocks' styles. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(data) }} />;
}

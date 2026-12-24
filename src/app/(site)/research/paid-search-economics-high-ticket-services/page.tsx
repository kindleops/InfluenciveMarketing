import { PaidSearch, path, report } from "@/components/optic/research/PaidSearch";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleLd, breadcrumbLd, faqLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

/*
 * This report as its own page, composed in components/optic/research. Its
 * text, title, description and structured data come from the registry entry,
 * as on every report; this static segment takes the path from
 * research/[slug], which keeps the others.
 */

export const metadata = pageMetadata({ title: report.metaTitle, description: report.metaDescription, path, type: "article", published: report.published, updated: report.updated });

export default function Page() {
  return (
    <>
      <JsonLd data={articleLd({ title: report.title, description: report.metaDescription, path, published: report.published, updated: report.updated })} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Research", path: "/research" },
          { name: report.title, path },
        ])}
      />
      {report.faqs?.length ? <JsonLd data={faqLd(report.faqs)} /> : null}
      <PaidSearch />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Room, Scope } from "@/components/optic/Optic";
import { ServicePage } from "@/components/optic/ServicePage";
import { serviceTrail, startHref } from "@/components/optic/service";
import o from "@/components/optic/optic.module.css";
import { published, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

/*
 * A service that has no page of its own yet: its registry entry on the
 * shared kit, in words. Every service published today has a folder beside
 * this one, with its own picture and its own instrument; a new one should too.
 */
type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return published.services.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = serviceBySlug((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/services/${p.slug}` });
}

export default async function Service({ params }: Props) {
  const p = serviceBySlug((await params).slug);
  if (!p) notFound();
  return (
    <ServicePage
      slug={p.slug}
      opening={
        <FilmOpening title={p.hero.title.join(" ").replace(/\.$/, "")} lead={p.hero.lead} trail={serviceTrail(p.slug)} href={startHref(p.slug)} aside={{ label: "What the work covers", href: "#included" }} stage={false}>
          {null}
        </FilmOpening>
      }
      asks="porcelain"
      close={{ title: "Tell us where things stand" }}
    >
      <Room id="problem" ground="porcelain" aria-labelledby="problem-title">
        <div className={`${o.wrap} ${o.grid}`}>
          <h2 id="problem-title" className={`${o.headline} ${o.asksTitle}`}>
            {p.problem.heading.replace(/\.$/, "")}
          </h2>
          <div className={o.asks}>
            {p.problem.body.map((x, i) => (
              <p key={x} className={o.lede} style={i ? { marginTop: "1.25rem" } : undefined}>
                {x}
              </p>
            ))}
          </div>
        </div>
      </Room>
      <Room id="included" aria-labelledby="scope-title">
        <Scope areas={p.included.map((x) => ({ title: x.title, text: x.detail }))}>
          <h3 className={o.sub}>Who it is not for</h3>
          <ul role="list">
            {p.fit.notFor.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </Scope>
      </Room>
    </ServicePage>
  );
}

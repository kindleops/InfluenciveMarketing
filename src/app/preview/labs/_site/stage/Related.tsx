import Link from "next/link";
import { relatedTo } from "./relations";
import s from "./related.module.css";
import { labsFile } from "@/labs/static-path";

/* Related resources: real relationships first, each with its reason. The
   images are captures of the resources themselves. */

const KIND: Record<string, string> = { component: "Component", tool: "Tool", playground: "Playground", kit: "Brand kit", site: "Example website" };

export function Related({ kind, slug }: { kind: string; slug: string }) {
  const items = relatedTo(kind, slug);
  if (!items.length) return null;
  return (
    <section className={s.related} aria-labelledby="related-h">
      <h2 id="related-h" className={s.title}>
        Related
      </h2>
      <ul className={s.list}>
        {items.map((r) => (
          <li key={`${r.kind}-${r.slug}`} className={s.item}>
            <Link href={r.href} className={s.link}>
              <span className={s.image} style={{ backgroundImage: `url(${labsFile(`previews/${r.kind}-${r.slug}.webp`)})` }} aria-hidden="true" />
              <span className={s.meta}>
                {KIND[r.kind] ?? r.kind}
                {r.code ? ` · ${r.code}` : ""}
              </span>
              <span className={s.name}>{r.title}</span>
            </Link>
            <p className={s.why}>{r.why}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

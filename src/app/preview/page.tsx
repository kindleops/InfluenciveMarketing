import Link from "next/link";
import s from "./index.module.css";

export const metadata = { title: "Flagships" };

const FLAGSHIPS = [
  { n: "01", href: "/preview/home", before: "/", title: "Homepage", world: "Corporate · cinematic introduction" },
  { n: "02", href: "/preview/backend-engineering", before: "/services/backend-development", title: "Back-end engineering", world: "Engineering" },
  { n: "03", href: "/preview/ai-agents", before: "/services/ai-agent-development", title: "AI agent development", world: "Intelligence" },
  { n: "04", href: "/preview/seo", before: "/services/seo", title: "SEO", world: "Commercial software" },
  { n: "05", href: "/preview/hospitality", before: "/industries/hospitality-luxury", title: "Hospitality & luxury", world: "Luxury" },
  { n: "06", href: "/preview/biluxr", before: "/work/biluxr", title: "Biluxr", world: "Portfolio launch" },
];

export default function PreviewIndex() {
  return (
    <main className={s.main}>
      <p className={s.kicker}>Phase II · Stage 3 · for founder review</p>
      <h1 className={s.title}>Six flagship prototypes</h1>
      <p className={s.lede}>Each prototype sits beside the current page it would replace. Nothing here is public: these routes exist only on review builds.</p>
      <ol className={s.list}>
        {FLAGSHIPS.map((f) => (
          <li key={f.href} className={s.row}>
            <span className={s.n}>{f.n}</span>
            <Link href={f.href} className={s.link}>{f.title}</Link>
            <span className={s.world}>{f.world}</span>
            <Link href={f.before} className={s.before}>Current page</Link>
          </li>
        ))}
      </ol>
    </main>
  );
}

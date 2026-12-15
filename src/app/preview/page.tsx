import Link from "next/link";
import s from "./index.module.css";

export const metadata = { title: "Flagships" };

/*
 * Each flagship with its status against the site audit (docs/phase-ii/
 * SITE-AUDIT.md): the benchmark, integrated into its live route, ready to
 * integrate, or blocked with the reason. Routes kept aside are listed below;
 * routes retired from the build are named with the commit to restore them
 * from.
 */
const FLAGSHIPS = [
  { n: "01", href: "/preview/home", before: "/", title: "Homepage", world: "Corporate · cinematic introduction", status: "Benchmark · live at /" },
  { n: "02", href: "/preview/backend-engineering", before: "/services/backend-development", title: "Back-end engineering", world: "Engineering", status: "Integrated into its live route" },
  { n: "03", href: "/preview/ai-agents", before: "/services/ai-agent-development", title: "AI agent development", world: "Intelligence", status: "Blocked: sections render blank until scrolled" },
  { n: "04", href: "/preview/seo", before: "/services/seo", title: "SEO", world: "Commercial software", status: "Ready to integrate" },
  { n: "05", href: "/preview/hospitality", before: "/industries/hospitality-luxury", title: "Hospitality & luxury", world: "Luxury", status: "Ready to integrate, after the claims check" },
  { n: "06", href: "/preview/biluxr", before: "/work/biluxr", title: "Biluxr", world: "Portfolio launch", status: "Blocked: the body renders blank until scrolled" },
];

const KEPT_ASIDE = [
  { href: "/preview/home/hero/b", title: "Homepage, hero B: the monolith, in context", note: "Kept archived; not for the homepage" },
  { href: "/preview/home/hero/c", title: "Homepage, hero C: monumental type", note: "A material study; not for the homepage" },
];

const RETIRED = [
  { route: "/preview/home-stage3", title: "The superseded Stage 3 homepage" },
  { route: "/preview/home/concept/a, /b, /c", title: "The three hero concepts" },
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
            <span className={s.status}>{f.status}</span>
          </li>
        ))}
      </ol>

      <h2 className={s.h2}>Kept aside</h2>
      <ul className={s.archive}>
        {KEPT_ASIDE.map((a) => (
          <li key={a.href}>
            <Link href={a.href} className={s.archiveLink}>{a.title}</Link>
            <span className={s.world}>{a.note}</span>
          </li>
        ))}
      </ul>

      <h2 className={s.h2}>Retired from the build</h2>
      <ul className={s.archive}>
        {RETIRED.map((r) => (
          <li key={r.route}>
            <span className={s.archiveName}>{r.title}</span>
            <span className={s.world}>{r.route}</span>
          </li>
        ))}
      </ul>
      <p className={s.note}>
        Kept in git history. Restore with <code>git checkout 8ee4138 -- src/app/preview/home-stage3 src/app/preview/home/concept src/components/stage3/home src/components/stage3/concepts public/stage3/concepts public/stage3/home</code>.
      </p>
    </main>
  );
}

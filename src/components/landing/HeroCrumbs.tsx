import Link from "next/link";
import s from "./landing.module.css";

/**
 * Breadcrumbs for a hero. Kept in its own module so client heroes can import
 * it without pulling Landing.tsx (and the content registry it reads) into the
 * browser bundle. data-hero-path names the page, so the lower page can carry
 * that hero's accent (base.css, "Page accent").
 */
export function HeroCrumbs({ crumbs, className }: { crumbs: { name: string; path: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className ? `${s.crumbsNav} ${className}` : s.crumbsNav} data-hero-path={crumbs.at(-1)?.path}>
      <ol className={s.crumbs}>
        <li>
          <Link href="/">Home</Link>
        </li>
        {crumbs.map((c, i) => (
          <li key={c.path}>{i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}</li>
        ))}
      </ol>
    </nav>
  );
}

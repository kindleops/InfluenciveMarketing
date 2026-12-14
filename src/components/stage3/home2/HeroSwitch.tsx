import Link from "next/link";
import s from "./home.module.css";

/* Preview only: lets the founder move between the three hero alternatives. */
const V = [
  { v: "a", label: "A", name: "The working system" },
  { v: "b", label: "B", name: "The monolith, in context" },
  { v: "c", label: "C", name: "Monumental type" },
] as const;

export function HeroSwitch({ current }: { current: string }) {
  return (
    <nav className={s.switch} aria-label="Hero alternatives (preview)">
      <span className={s.switchL}>Hero</span>
      {V.map((x) => (
        <Link key={x.v} href={x.v === "a" ? "/preview/home" : `/preview/home/hero/${x.v}`} aria-current={current === x.v ? "page" : undefined} title={x.name}>
          {x.label}
          <span className="sr-only">: {x.name}</span>
        </Link>
      ))}
    </nav>
  );
}

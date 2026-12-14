import Link from "next/link";
import s from "./concepts.module.css";
import { CONCEPTS, type ConceptId } from "./ConceptView";

/* Private review control: moves between the three hero concepts. */
export function ConceptSwitch({ current }: { current: ConceptId }) {
  return (
    <nav className={s.switch} aria-label="Hero concepts (private review)">
      <span className={s.switchL}>Concept</span>
      {CONCEPTS.map((c) => (
        <Link key={c.id} href={`/preview/home/concept/${c.id}`} aria-current={current === c.id ? "page" : undefined} title={c.name}>
          {c.id.toUpperCase()}
          <span className="sr-only">: {c.name}</span>
        </Link>
      ))}
    </nav>
  );
}

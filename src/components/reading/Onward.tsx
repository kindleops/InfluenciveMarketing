import Link from "next/link";
import { Arrow } from "@/components/ui/Button";
import { KIND_LABEL, type Entry } from "@/seo/registry";
import { curly } from "./typeset";
import s from "./onward.module.css";

/*
 * Where to go next: ruled rows, each a kind, a title and one line of what it
 * is. Every related link the page had is here. On a phone the line of
 * summary drops and the rows tighten.
 */
export function Onward({ entries, title = "Keep reading", id = "related" }: { entries: (Pick<Entry, "kind" | "path" | "title" | "summary"> & { label?: string })[]; title?: string; id?: string }) {
  if (!entries.length) return null;
  return (
    <section className={s.onward} id={id} aria-labelledby={`${id}-title`}>
      <div className={s.wrap}>
        <h2 id={`${id}-title`} className={s.title}>
          {title}
        </h2>
        <ul className={s.list} role="list">
          {entries.map((e) => (
            <li key={e.path}>
              <Link href={e.path} className={s.row}>
                <span className={s.kind}>{e.label ?? KIND_LABEL[e.kind]}</span>
                <span className={s.main}>
                  <span className={s.name}>{curly(e.title)}</span>
                  <span className={s.sum}>{curly(e.summary)}</span>
                </span>
                <Arrow className={s.arrow} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

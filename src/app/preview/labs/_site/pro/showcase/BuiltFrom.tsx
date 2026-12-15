import Link from "next/link";
import type { ReactNode } from "react";
import s from "./showcase.module.css";

/* The one "built from" line a bench or study carries: a small "Included
   free" tag, then the free pieces it is made of, each linked. One line per
   bench, not one per piece, so the page does not repeat itself. */

export type Part = { href: string; name: string };

export function BuiltFrom({ parts, lead = "Built from", note }: { parts: Part[]; lead?: string; note?: ReactNode }) {
  return (
    <p className={s.built}>
      <span className={s.builtTag}>Included free</span>
      {lead}{" "}
      {parts.map((x, i) => (
        <span key={x.href}>
          {i === 0 ? "" : i === parts.length - 1 ? " and " : ", "}
          <Link href={x.href}>{x.name}</Link>
        </span>
      ))}
      .{note ? <> {note}</> : null}
    </p>
  );
}

const UI = "/preview/labs/ui";
/** A free component's part entry by registry slug and display name. */
export const ui = (slug: string, name: string): Part => ({ href: `${UI}/${slug}`, name });

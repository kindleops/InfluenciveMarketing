import Link from "next/link";
import { productsBuiltFrom, type FreeRef } from "@/content/labs/products";
import { productHref } from "./data";
import s from "./also.module.css";

/* The quiet line on a free resource's page that names the Labs Pro product
   built from it (F-18D §8). One sentence, no button; it says the free piece
   stays free and that the product is in development. Renders nothing when no
   product builds on the resource. */

/** `subject` names the free piece when the page holds more than one ("the Fenholm website"). */
export function AlsoInPro({ kind, slug, subject = "this", className }: { kind: FreeRef["kind"]; slug: string; subject?: string; className?: string }) {
  const products = productsBuiltFrom(kind, slug);
  if (!products.length) return null;
  const many = products.length > 1;
  return (
    <p className={[s.also, className].filter(Boolean).join(" ")}>
      <span className={s.label}>Also in Labs Pro</span>
      {products.map((p, i) => (
        <span key={p.slug}>
          {i ? " and " : ""}
          <Link href={productHref(p.slug)}>{p.name}</Link>
          {p.workingTitle ? " (working title)" : ""}
        </span>
      ))}
      {many ? " build" : " builds"} on {subject} and {many ? "are" : "is"} in development. {subject === "this" ? "This page" : subject.charAt(0).toUpperCase() + subject.slice(1)} stays free.
    </p>
  );
}

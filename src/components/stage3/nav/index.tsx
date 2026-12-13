/* Placeholder: the home flagship builder owns and replaces this module with the
   Stage 3 navigation. Every flagship imports it from here, with this signature. */
import Link from "next/link";
import { brand } from "@/config/brand";

export type Stage3NavProps = {
  /** Light text on dark scenes, or dark text on light scenes. */
  tone?: "dark" | "light";
  /** The flagship's own route, to mark the current section. */
  current?: "home" | "backend" | "agents" | "seo" | "hospitality" | "biluxr";
};

export function Stage3Nav({ tone = "dark" }: Stage3NavProps) {
  const ink = tone === "dark" ? "#f2f2f0" : "#111214";
  return (
    <nav aria-label="Primary" style={{ position: "absolute", inset: "0 0 auto", zIndex: 50, display: "flex", justifyContent: "space-between", padding: "20px var(--s3-gutter)", color: ink, fontFamily: "var(--s3-sans)" }}>
      <Link href="/preview" style={{ color: ink, fontWeight: 700, textDecoration: "none" }}>{brand.name}</Link>
      <Link href="/start" style={{ color: ink }}>Start a project</Link>
    </nav>
  );
}

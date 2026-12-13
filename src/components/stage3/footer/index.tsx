/* Placeholder: the home flagship builder owns and replaces this module with the
   Stage 3 footer. Every flagship imports it from here, with this signature. */
import { brand } from "@/config/brand";

export type Stage3FooterProps = { tone?: "dark" | "light" };

export function Stage3Footer({ tone = "dark" }: Stage3FooterProps) {
  return (
    <footer style={{ padding: "48px var(--s3-gutter)", fontFamily: "var(--s3-sans)", color: tone === "dark" ? "#a9a9a6" : "#55565c" }}>
      {brand.name} · Build. Automate. Grow.
    </footer>
  );
}

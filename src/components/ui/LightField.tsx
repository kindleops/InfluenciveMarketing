/** The still key light behind an opening (styles/materials.css, .light-field). Decorative. */
export function LightField({ tone, intensity, className }: { tone?: "blue" | "gold" | "violet" | "teal"; intensity?: "low"; className?: string }) {
  return <div className={["light-field", className].filter(Boolean).join(" ")} data-key={tone === "gold" ? "gold" : undefined} data-intensity={intensity} aria-hidden="true" />;
}

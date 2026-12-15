/* Stage 3 navigation. Every flagship imports it from here with this
   signature; the interactive bar, panels and phone sheet live in NavClient. */
import { NavClient } from "./NavClient";

export type Stage3NavProps = {
  /** Light text on dark scenes, or dark text on light scenes. */
  tone?: "dark" | "light";
  /** The flagship's own route, to mark the current section. Without it, the
      section is read from the URL (the live site). */
  current?: "home" | "backend" | "agents" | "seo" | "hospitality" | "biluxr";
  /** Rendered by the live site chrome (src/components/layout/SiteChrome.tsx):
      adds the site search control (the palette also opens with ⌘K / Ctrl K),
      opens the consultant in place from Intelligence, and joins the site's
      z-index scale. The preview routes mount neither search nor consultant. */
  site?: boolean;
};

export function Stage3Nav({ tone = "dark", current, site = false }: Stage3NavProps) {
  return <NavClient tone={tone} current={current} site={site} />;
}

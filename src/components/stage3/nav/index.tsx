/* Stage 3 navigation. Every flagship imports it from here with this
   signature; the interactive bar, panels and phone sheet live in NavClient. */
import { NavClient } from "./NavClient";

export type Stage3NavProps = {
  /** Light text on dark scenes, or dark text on light scenes. */
  tone?: "dark" | "light";
  /** The flagship's own route, to mark the current section. */
  current?: "home" | "backend" | "agents" | "seo" | "hospitality" | "biluxr";
};

export function Stage3Nav({ tone = "dark", current }: Stage3NavProps) {
  return <NavClient tone={tone} current={current} />;
}

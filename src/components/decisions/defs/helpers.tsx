import { brand } from "@/config/brand";
import { Icon, Mark, Mono } from "../windows/ui";

/*
 * Small builders the definitions share: the apps a film is set in, and
 * the rank grid's numbers (worked out, so each page's grid differs).
 */

export const localGrid = (nav = ["Grid", "Keywords", "Competitors"]) => ({ name: "Local rank grid", mark: <Icon name="grid" size={16} />, nav });
export const profileApp = (nav = ["Profile", "Reviews", "Posts"]) => ({ name: "Business Profile", mark: <Icon name="pin" size={16} />, nav });
export const adsApp = (name = "Ads Manager", nav = ["Campaigns", "Assets", "Goals"]) => ({ name, mark: <Icon name="bolt" size={16} />, nav });
export const runApp = (nav = ["Runs", "Workflows", "Rules"]) => ({ name: "n8n", mark: <Mark slug="n8n" size={16} />, nav });
export const agentApp = (nav = ["Calls", "Scripts", "Handoffs"]) => ({ name: `${brand.name} voice agent`, mark: <Mono ch={brand.name[0]} color="#17191d" />, nav });
/** A report drawn from several sources (ad spend, the CRM, Search Console), so it is no single product's screen. */
export const reportApp = (nav: string[]) => ({ name: "Reporting", mark: <Icon name="chart" size={16} />, nav });
export const crmApp = (name: string) => ({ name, mark: <Mark slug="hubspot" size={16} />, nav: ["Contacts", "Deals", "Reports"] });

/**
 * A 7 x 5 rank grid: best near `center` (a cell index), worse with distance.
 * `base` is the rank at the center, `step` what each cell of distance adds,
 * `seed` varies the noise. 21 reads as "not in the top 20".
 */
export function ranks(base: number, step: number, seed: number, center = 17): number[] {
  const cx = center % 7;
  const cy = Math.floor(center / 7);
  return Array.from({ length: 35 }, (_, i) => {
    const d = Math.abs((i % 7) - cx) + Math.abs(Math.floor(i / 7) - cy);
    const noise = ((i * 7 + seed * 13) % 5) - 2;
    return Math.max(1, Math.min(21, Math.round(base + d * step + noise * 0.6)));
  });
}

/**
 * Brand configuration — the single source of truth for identity.
 *
 * The visual system, interaction system and content architecture are built
 * to be identity-agnostic. To rebrand, change the values here (and swap the
 * mark in `components/brand/BrandMark.tsx`, `app/icon.svg` and
 * `public/brand/`). Nothing else in the codebase
 * references the company name directly.
 */
export const brand = {
  /** The name is always set in lowercase. */
  name: "ascndix",
  /** Legal entity, used in the footer and legal pages. */
  legalName: "ascndix",
  /** Core positioning line. */
  positioning: "AI Agents, Automation & Software Engineering",
  tagline: "AI that does the work.",
  description:
    "ascndix designs and engineers AI agents, workflow automation and web apps, front end to back end, with the evaluation and guardrails production needs.",
  /**
   * Canonical origin: NEXT_PUBLIC_SITE_URL (the workers.dev address on the
   * preview, the final domain in production). Without it, a reserved
   * placeholder: fine locally, a launch blocker anywhere deployed (see the
   * config manifest). The Vercel variable is a legacy fallback only.
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}` : "https://example.com"),
  /**
   * The public contact address. Empty until a verified mailbox is configured
   * (NEXT_PUBLIC_CONTACT_EMAIL): every surface hides email links rather than
   * show a placeholder or route a real person to an unverified inbox.
   */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "",
  /**
   * Social profiles. Leave a URL empty to hide it — the footer only renders
   * entries that have a real destination.
   */
  social: [
    { label: "LinkedIn", href: "" },
    { label: "X", href: "" },
    { label: "Instagram", href: "" },
    { label: "Dribbble", href: "" },
  ],
} as const;

export type Brand = typeof brand;

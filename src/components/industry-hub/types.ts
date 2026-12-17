import type { ReactNode } from "react";

/*
 * An industry hub: one page that presents the company's whole offer for one
 * industry. Every service applies to every industry, so the page is built
 * from two things:
 *
 *  - an industry definition (this file's IndustryHub): the words, the
 *    service map's moments, the offer and the lower artefact;
 *  - per-service moments: each a product surface that shows one or more
 *    services applied to a business in that industry.
 *
 * The page itself (IndustryHub.tsx) and the service map (ServiceMap.tsx)
 * know nothing about any one industry. Another industry plugs in by writing
 * its own definition and moments and pointing its route at IndustryHubPage.
 */

/** One stop on the service map: a service (or a few that work as one) applied to a business in the industry. */
export interface HubMoment {
  /** Stable id: used in the DOM (data-moment) and tests. */
  id: string;
  /** The chooser's label, e.g. "Website & booking". */
  label: string;
  /** Service slugs this moment shows, first is the lead. Each is linked under the moment. */
  services: string[];
  /** One plain line under the frame: what the service does in this scenario. No business names; those stay in the screen. */
  setting: string;
  /** How long the moment holds while the map plays on its own, in ms (its sequence plus a rest). */
  duration: number;
  /** The product surface. Server-rendered; motion is CSS keyed to --at delays, cues for the cursor are data-cue/data-at. */
  view: ReactNode;
}

/** A group in the offer: a stage of the customer's year, one line on it, and the services that serve it. */
export interface HubOfferGroup {
  title: string;
  /** One short line under the group's title. */
  line?: string;
  items: { service: string }[];
}

export interface IndustryHub {
  /** Industry slug, as in src/content/commercial/industries.ts. */
  industry: string;
  /** The one label above the h1. */
  label: string;
  /** The h1 in two tones: the first line bright, the second quieter. At most eight words. */
  title: [string, string];
  /** At most 24 words: what the company does for this industry, plainly. */
  lead: string;
  /** The service map. */
  moments: HubMoment[];
  /** The section after the hero that shows how the services connect, set by the industry. */
  connect: { title: string; lead: string; artefact: ReactNode };
  /** The offer: every published service, grouped. Missing services are added by the page. */
  offer: {
    title: string;
    lead: string;
    groups: HubOfferGroup[];
    /** Optional words for the offer card's foot before a service is pointed at (the card's own line otherwise). */
    hint?: string;
  };
  /** The page's close. */
  close: { title: string; body: string };
  /**
   * Optional picture of the room the hero stands in (a dark, rendered interior
   * with its light falling across it), set behind the stage. Without one the
   * hero has the drawn window light.
   */
  backdrop?: string;
  /**
   * Optional light for the hero, drawn by the industry (its own source and
   * temperature), in place of the window panes or the backdrop picture.
   */
  ambient?: ReactNode;
  /** Optional class for the page (e.g. a font variable the moments use). */
  className?: string;
}

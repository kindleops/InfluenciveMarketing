import type { Ground } from "@/components/optic/Optic";

/*
 * What differs from one service-by-industry page to the next, beside the
 * software it shows: the hour of the sky it stands in, and which ground the
 * rooms under it begin on. Both follow the service, so a service's pages
 * are one family.
 */

/** The hours of the signature sky (their lights: ../page/page.module.css). */
export type Hour = "dusk" | "nightfall" | "daybreak";

/** Machines work at night, search and reading begin the day, the rest is dusk. */
const HOURS: Record<string, Hour> = {
  "ai-automation": "nightfall",
  "ai-agent-development": "nightfall",
  "marketing-automation": "nightfall",
  "marketing-analytics": "nightfall",
  "web-app-development": "nightfall",
  seo: "daybreak",
  "local-seo": "daybreak",
  "content-marketing": "daybreak",
};

export const hourOf = (service: string): Hour => HOURS[service] ?? "dusk";

/** Services whose own instrument ends in a light room, so the room after it is dark. */
const LIGHT = new Set(["content-marketing", "email-marketing", "marketing-analytics", "marketing-automation"]);
/** Services whose instrument begins in a light room, so the chapters before it are dark. */
const DAY = new Set(["content-marketing"]);

/** Services whose instrument is drawn anew for every industry: it comes before the chapters, not after them. */
const OWN = new Set(["local-seo"]);
export const instrumentFirst = (service: string) => OWN.has(service);

/** The grounds of a service-by-industry page, in the order of its rooms: the film, the chapters, the instrument (its own), then what follows. */
export const groundsOf = (service: string): Record<"film" | "angle" | "after" | "last", Ground> => {
  if (instrumentFirst(service)) return { film: "void", angle: "porcelain", after: "void", last: "porcelain" };
  const [film, angle]: [Ground, Ground] = DAY.has(service) ? ["porcelain", "void"] : ["void", "porcelain"];
  const [after, last]: [Ground, Ground] = LIGHT.has(service) ? ["void", "porcelain"] : ["porcelain", "void"];
  return { film, angle, after, last };
};

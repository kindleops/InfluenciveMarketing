/*
 * The credits the makers of the data ask for. Every page that shows the
 * pictures carries the ones of its own pictures: which land and which sea a
 * view takes in was read from the cameras and the edges of each day sheet.
 */
const LAND = "roads, water and places from the U.S. Census Bureau, 2025. Elevation and aerial imagery courtesy of the U.S. Geological Survey.";
const SEA = "Sea floor from NOAA, ETOPO1.";
const MEXICO = "Terrain in Mexico from INEGI, Continental relief, 2016.";
const CANADA = "Terrain in Canada contains information licensed under the Open Government Licence – Canada.";

/** The cities with open sea, or an arm of it, in one of their pictures. */
const COAST = ["boston", "new-york", "philadelphia", "washington-dc", "miami", "houston", "los-angeles", "san-diego", "san-francisco", "seattle"];

/** Every picture at once, for the hub. */
export const MAPS = `The maps: ${LAND} ${SEA} ${MEXICO} ${CANADA}`;

/** One city's own. */
export const credits = (slug: string) =>
  [`The maps: ${LAND}`, COAST.includes(slug) && SEA, slug === "san-diego" && MEXICO, slug === "seattle" && CANADA].filter(Boolean).join(" ");

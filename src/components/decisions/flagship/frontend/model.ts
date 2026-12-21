/*
 * The model behind the front-end instrument: one screen of the cabin-booking
 * product from the hero, the conditions it can be put under, the tokens it is
 * built from, and the sheets it comes apart into. Everything the page reports
 * about the screen is measured from its own DOM (measure.ts), not listed here.
 */

export type Lang = "en" | "de" | "ar";
export type Data = "ready" | "loading" | "empty" | "error";
export type Net = "fast" | "slow";
export type Hand = "pointer" | "keyboard";
export type Tag = "pets" | "tub" | "stove";
export type Accent = "pine" | "indigo" | "clay" | "mist";

export const ACCENTS: Record<Accent, { name: string; hex: string }> = {
  pine: { name: "Pine", hex: "#1f5c45" },
  indigo: { name: "Indigo", hex: "#4448a8" },
  clay: { name: "Clay", hex: "#a5452a" },
  mist: { name: "Mist", hex: "#a9bfd6" },
};
export const INK = "#1b1d2b";

export const CABINS: { id: string; name: string; place: string; price: number; sleeps: number; rating: string; tags: Tag[] }[] = [
  { id: "laurel", name: "Laurel Ridge A-frame", place: "Asheville, NC", price: 189, sleeps: 4, rating: "4.9", tags: ["stove", "tub"] },
  { id: "hollow", name: "Hollow Creek cabin", place: "Gatlinburg, TN", price: 164, sleeps: 6, rating: "4.7", tags: ["pets", "stove"] },
  { id: "spruce", name: "Spruce Knob loft", place: "Davis, WV", price: 142, sleeps: 3, rating: "4.8", tags: ["pets"] },
  { id: "blue", name: "Blue Hollow cottage", place: "Boone, NC", price: 176, sleeps: 5, rating: "4.6", tags: ["tub", "pets"] },
];

type Words = {
  cabins: string; trips: string; signIn: string; menu: string; where: string; whereV: string; dates: string; datesV: string; guests: (n: number) => string;
  fewer: string; more: string; check: string; filters: string; tags: Record<Tag, string>; found: (n: number) => string; near: string; price: (n: number) => string; sleeps: (n: number) => string;
  save: (n: string) => string; empty: string; clear: string; error: string; retry: string; loading: string;
};
export const WORDS: Record<Lang, Words> = {
  en: {
    cabins: "Cabins", trips: "Trips", signIn: "Sign in", menu: "Menu", where: "Where", whereV: "Asheville area", dates: "Dates", datesV: "Jan 16–18",
    guests: (n) => `${n} ${n === 1 ? "guest" : "guests"}`, fewer: "Remove a guest", more: "Add a guest", check: "Check dates",
    filters: "Filters", tags: { pets: "Pets allowed", tub: "Hot tub", stove: "Wood stove" },
    found: (n) => `${n} ${n === 1 ? "cabin" : "cabins"}`, near: "near Asheville", price: (n) => `$${n} a night`, sleeps: (n) => `sleeps ${n}`,
    save: (n) => `Save ${n}`, empty: "No cabin fits every filter.", clear: "Clear the filters", error: "Prices did not load. Your dates are saved.", retry: "Try again", loading: "Looking for cabins",
  },
  de: {
    cabins: "Hütten", trips: "Reisen", signIn: "Anmelden", menu: "Menü", where: "Reiseziel", whereV: "Umgebung von Asheville", dates: "Reisezeitraum", datesV: "16.–18. Januar",
    guests: (n) => `${n} ${n === 1 ? "Gast" : "Gäste"}`, fewer: "Einen Gast entfernen", more: "Einen Gast hinzufügen", check: "Verfügbarkeit prüfen",
    filters: "Filtereinstellungen", tags: { pets: "Haustiere willkommen", tub: "Außenwhirlpool", stove: "Holzofen vorhanden" },
    found: (n) => `${n} ${n === 1 ? "Hütte" : "Hütten"}`, near: "in der Umgebung von Asheville", price: (n) => `${n} $ pro Übernachtung`, sleeps: (n) => `Schlafplätze: ${n}`,
    save: (n) => `${n} merken`, empty: "Keine Hütte entspricht allen Filtereinstellungen.", clear: "Filtereinstellungen zurücksetzen", error: "Die Preise konnten nicht geladen werden. Ihr Reisezeitraum bleibt gespeichert.", retry: "Erneut versuchen", loading: "Hütten werden gesucht",
  },
  ar: {
    cabins: "الأكواخ", trips: "رحلاتي", signIn: "تسجيل الدخول", menu: "القائمة", where: "الوجهة", whereV: "منطقة آشفيل", dates: "التواريخ", datesV: "16–18 يناير",
    guests: (n) => (n === 1 ? "ضيف واحد" : n === 2 ? "ضيفان" : `${n} ضيوف`), fewer: "إزالة ضيف", more: "إضافة ضيف", check: "تحقق من التوفر",
    filters: "عوامل التصفية", tags: { pets: "يُسمح بالحيوانات الأليفة", tub: "حوض ساخن", stove: "موقد حطب" },
    found: (n) => (n === 1 ? "كوخ واحد" : n === 2 ? "كوخان" : `${n} أكواخ`), near: "بالقرب من آشفيل", price: (n) => `${n} دولارًا لليلة`, sleeps: (n) => `يتسع لـ ${n}`,
    save: (n) => `حفظ ${n}`, empty: "لا يوجد كوخ يطابق كل عوامل التصفية.", clear: "إزالة عوامل التصفية", error: "تعذّر تحميل الأسعار. تواريخك محفوظة.", retry: "إعادة المحاولة", loading: "جارٍ البحث عن أكواخ",
  },
};

export type Screen = {
  lang: Lang;
  data: Data;
  text: 1 | 1.5 | 2;
  guests: number;
  tags: Tag[];
  saved: string[];
  panel: boolean;
  menu: boolean;
  /** How much of a slow load has arrived: 0 nothing, 1 the page as HTML, 2 to 5 its photos, 6 its script. */
  arrived: number;
};
export const START: Screen = { lang: "en", data: "ready", text: 1, guests: 3, tags: [], saved: ["hollow"], panel: false, menu: false, arrived: 6 };
export const shown = (s: Screen) => (s.data === "empty" ? [] : CABINS.filter((c) => c.sleeps >= s.guests && s.tags.every((t) => c.tags.includes(t))));

/** When each part of a slow load arrives, ms: simulated, a phone on a weak signal. */
export const SLOW = [0, 900, 1500, 1900, 2300, 2700, 3300];

/* ---- The sheets ------------------------------------------------------------------- */

export type SheetKey = "script" | "focus" | "parts" | "type" | "paint" | "grid";
export const SHEETS: { key: SheetKey; name: string; line: string }[] = [
  { key: "script", name: "Script", line: "Only the lit parts need JavaScript. The rest is HTML, so it is readable before any script arrives." },
  { key: "focus", name: "Focus", line: "Every stop of the Tab key, in order, with what a screen reader says there." },
  { key: "parts", name: "Parts", line: "The components the screen is made from. A card is written once and used for every cabin." },
  { key: "type", name: "Type", line: "The words alone, on one scale. They wrap where the language needs them to." },
  { key: "paint", name: "Paint", line: "Color, corners and photos, all drawn from the tokens below." },
  { key: "grid", name: "Grid", line: "The columns and the space between them. One spacing step sets every gap." },
];

/* ---- The rules carried from the page's first width control -------------------------- */

export const MIN = 320;
export const MAX = 1280;
export const PRESETS = [
  { w: 375, name: "Phone" },
  { w: 768, name: "Tablet" },
  { w: 1280, name: "Laptop" },
];
const SIZES = [320, 480, 640, 960, 1280];
/** The photo the image set serves for a card this wide, at double pixel density. */
export const served = (card: number) => SIZES.find((x) => x >= card * 2) ?? SIZES[SIZES.length - 1];
export const band = (w: number) => (w < 640 ? "Phone" : w < 1024 ? "Tablet" : "Laptop");

/* ---- Color ---------------------------------------------------------------------------- */

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
export function luminance([r, g, b]: RGB) {
  const f = (v: number) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
/** The WCAG contrast ratio of two colors. */
export function ratio(a: RGB, b: RGB) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
/**
 * The two inks an accent needs: text on it, and itself as text on white. As
 * given, white and the accent. Derived, whichever ink reads on the accent,
 * and the accent darkened until it passes 4.5 to 1.
 */
export function inks(accent: Accent, derive: boolean) {
  const base = rgb(ACCENTS[accent].hex);
  if (!derive) return { on: "#ffffff", as: ACCENTS[accent].hex };
  const on = ratio(base, [255, 255, 255]) >= 4.5 ? "#ffffff" : INK;
  let c = base;
  // On the sheet's palest tint, not only on white.
  while (ratio(c, [246, 246, 250]) < 4.6) c = c.map((v) => Math.round(v * 0.94)) as RGB;
  return { on, as: `rgb(${c.join(", ")})` };
}

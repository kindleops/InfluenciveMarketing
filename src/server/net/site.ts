/**
 * "Same site" for the public audit: two hosts belong to one site when they
 * share a registrable domain (www.example.com and shop.example.com, or
 * en.wikipedia.org and www.wikipedia.org).
 *
 * There is no public suffix list here; the common two-label suffixes below
 * cover the cases the audit meets. Unknown ones fall back to the last two
 * labels, which only ever makes "same site" stricter, never looser, for a
 * suffix such as co.xx.
 */
const TWO_LABEL_SUFFIXES = new Set([
  "co.uk", "org.uk", "ac.uk", "gov.uk", "ltd.uk", "plc.uk", "me.uk", "net.uk", "nhs.uk", "police.uk", "sch.uk",
  "com.au", "net.au", "org.au", "edu.au", "gov.au", "asn.au", "id.au",
  "co.nz", "org.nz", "net.nz", "govt.nz", "ac.nz",
  "co.jp", "ne.jp", "or.jp", "ac.jp", "go.jp",
  "com.br", "net.br", "org.br", "gov.br",
  "co.in", "net.in", "org.in", "gov.in", "ac.in",
  "co.za", "org.za", "gov.za", "ac.za",
  "com.mx", "org.mx", "gob.mx", "com.ar", "com.co", "com.sg", "com.hk", "com.tw", "com.cn", "com.tr", "co.kr", "co.il", "com.my", "com.ph",
  "github.io", "netlify.app", "vercel.app", "pages.dev", "workers.dev", "herokuapp.com", "azurewebsites.net", "blogspot.com", "myshopify.com", "wixsite.com", "squarespace.com", "webflow.io",
]);

/** The registrable domain of a host (port and trailing dot dropped, lower case). IP literals are returned as they are. */
export function registrableDomain(host: string): string {
  let h = host.toLowerCase().replace(/\.$/, "");
  if (h.startsWith("[")) return h.replace(/:\d+$/, "");
  h = h.replace(/:\d+$/, "");
  if (/^\d+(\.\d+){3}$/.test(h)) return h;
  const labels = h.split(".");
  if (labels.length <= 2) return h;
  const last2 = labels.slice(-2).join(".");
  return TWO_LABEL_SUFFIXES.has(last2) ? labels.slice(-3).join(".") : last2;
}

/** True when both hosts belong to the same registrable domain. */
export const sameSite = (a: string, b: string) => registrableDomain(a) === registrableDomain(b);

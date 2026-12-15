/* The site chrome's search palette and consultant listen for these window
   events (src/components/search/CommandPalette.tsx OPEN_SEARCH, and
   src/components/consultant/ConsultantHost.tsx EVENT). The nav dispatches them
   directly rather than importing those modules, so it does not pull the
   palette's animation library into its own chunk on the preview routes, which
   mount neither listener. e2e/site.spec.ts and e2e/consultant.spec.ts open
   both from the nav, so a renamed event fails the suite. */

export function openSiteSearch() {
  window.dispatchEvent(new CustomEvent("open-search", { detail: {} }));
}

export function openSiteConsultant() {
  window.dispatchEvent(new CustomEvent("consultant:open", { detail: {} }));
}

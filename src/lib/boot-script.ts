/**
 * The one inline script the root layout ships: marks <html> as JS-capable so
 * reveal states apply only when scripts run. Shared by the layout and the
 * private-surface CSP (src/proxy.ts), which allows it by SHA-256 hash, so the
 * text and the hash cannot drift apart.
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');})()`;

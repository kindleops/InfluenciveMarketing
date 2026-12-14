/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Palette import for the brand kits (cross-lane contract, F-14D-REFINE).
 * The OKLCH palette tool links to a kit page with
 *
 *   ?import=<role>:<hex>,<role>:<hex>,...
 *
 * Roles: primary, accent, ink, paper, neutral. Parsing is strict: the whole
 * value is refused (nothing is imported) if it is longer than IMPORT_MAX
 * characters, has more than five entries, names an unknown role, repeats a
 * role, or carries anything but a six-digit hex (an optional "#" is allowed,
 * which arrives URL-encoded as %23). Each kit maps the roles onto its own
 * palette (see mapImport in each kit's code) and then checks contrast with
 * the same rules its customiser uses. */

import { useEffect, useRef, useState } from "react";

export const IMPORT_ROLES = ["primary", "accent", "ink", "paper", "neutral"] as const;
export type ImportRole = (typeof IMPORT_ROLES)[number];
export type ImportedPalette = Partial<Record<ImportRole, string>>;

/** Longest accepted value: five entries of "neutral:#rrggbb" plus commas, with a little slack. */
export const IMPORT_MAX = 96;

export type ImportResult = { ok: true; roles: ImportedPalette } | { ok: false; reason: string };

const ENTRY = /^(primary|accent|ink|paper|neutral):#?([0-9a-f]{6})$/i;

/** Parses the raw `import` query value. Hex values come back lower case, without "#". */
export function parseImport(raw: string | null | undefined): ImportResult | null {
  if (raw === null || raw === undefined) return null;
  const value = raw.trim();
  if (!value) return { ok: false, reason: "The link carried an empty palette." };
  if (value.length > IMPORT_MAX) return { ok: false, reason: "The palette in the link is too long to be one of ours." };
  const parts = value.split(",");
  if (parts.length > IMPORT_ROLES.length) return { ok: false, reason: "The link names more than five colours." };
  const roles: ImportedPalette = {};
  for (const part of parts) {
    const m = ENTRY.exec(part.trim());
    if (!m) return { ok: false, reason: "One entry is not a known role with a six-digit hex colour." };
    const role = m[1].toLowerCase() as ImportRole;
    if (roles[role]) return { ok: false, reason: `The role ${role} appears twice.` };
    roles[role] = m[2].toLowerCase();
  }
  return { ok: true, roles };
}

/** Reads `import` from a query string (as captured at first render). */
export function importFromSearch(search: string): ImportResult | null {
  try {
    return parseImport(new URLSearchParams(search).get("import"));
  } catch {
    return null;
  }
}

/** Removes `import` from the address bar once it has been applied, so a reload does not re-import. */
export function clearImportParam(): void {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("import")) return;
    url.searchParams.delete("import");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // History can be unavailable in sandboxed frames; the import still applies.
  }
}

/** Applies an `?import=` palette once, after the kit has read its own settings
    from the URL. The query is captured at first render, so React's
    development double-run of effects re-applies the same palette instead of
    losing it. Returns the result for the notice (null when there was no
    import) and a function that dismisses it. */
export function usePaletteImport(apply: (roles: ImportedPalette) => void): [ImportResult | null, () => void] {
  const [initial] = useState(() => (typeof window === "undefined" ? "" : window.location.search));
  const [result, setResult] = useState<ImportResult | null>(null);
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });
  useEffect(() => {
    const r = importFromSearch(initial);
    if (!r) return;
    if (r.ok) applyRef.current(r.roles);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the notice reports a one-off read of the address bar
    setResult(r);
    clearImportParam();
  }, [initial]);
  return [result, () => setResult(null)];
}

/** "accent #c8452f → Survey red" lines for the notice. */
export type ImportMapping = { role: ImportRole; hex: string; to: string | null };

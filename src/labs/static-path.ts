/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Labs static files (registry JSON, previews, kit and site downloads) live in
 * labs-static/ at the repository root, outside public/, so no deploy can
 * publish them before a release is approved. In the local preview they are
 * served by the gated route at /preview/labs/files/[...path]. A release moves
 * the approved files to their public home and changes this one function. */
export const labsFile = (path: string): string => `/preview/labs/files/${path.replace(/^\/+/, "")}`;

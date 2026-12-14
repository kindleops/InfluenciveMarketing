/* MIT licence · Copyright (c) 2026 Ascervon */

/** The discovery routes, shared by the header, the command palette and the footer. */
export const DISCOVER: { label: string; href: string; note: string; keywords: string[] }[] = [
  { label: "Gallery", href: "/preview/labs/explore", note: "Live previews, hung as an exhibition", keywords: ["explore", "browse", "previews"] },
  { label: "Index", href: "/preview/labs/explore?view=index", note: "Search and filter everything", keywords: ["search", "filter", "list"] },
  { label: "Collections", href: "/preview/labs/collections", note: "Curated reading orders", keywords: ["curated", "guides"] },
  { label: "Your favourites", href: "/preview/labs/collections/favourites", note: "Saved in this browser only", keywords: ["saved", "bookmarks", "favorites"] },
  { label: "Releases", href: "/preview/labs/releases", note: "What is in each collection release", keywords: ["changelog", "new", "versions"] },
];

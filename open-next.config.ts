import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/**
 * Prerendered pages are served from the build's static assets (read-only; no
 * time-based revalidation is used). Every private surface renders per request.
 */
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });

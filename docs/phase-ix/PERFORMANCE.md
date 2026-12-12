# Phase IX performance against Phase VII (lab)

**Lab only.** No field data exists: the site is not deployed and has no real
visitors, so there is no CrUX or RUM to compare. Lab numbers show direction
and regressions; they are not what visitors experience.

Method: `next start` production builds of both commits on the same machine,
run back to back (Phase VII = `786443a`, Phase IX = the final commit).
Playwright Chromium, median of 3 cold loads per page. Desktop is 1440×900
with no throttling. Mobile is an iPhone 13 profile with 4× CPU throttling.

Metrics:
- **LCP** and **CLS**: from the browser's own entries.
- **INP proxy**: event timing after one click on the page's main control. A single interaction, not INP as Chrome reports it.
- **Long tasks after load**: the sum of long tasks in the 4 s after load (animation cost).
- **JS KB**: script bytes transferred, *including* idle-priority prefetches of linked routes.

## Regression found and fixed

The first run showed JavaScript roughly doubling on every page (about 341 →
760 KB on desktop), including pages Phase IX did not touch.

Cause: every new route hero imported `HeroCrumbs` from `Landing.tsx`. That is
a server module that reads the SEO registry. Imported from client components,
it put the whole content registry (about 1.1 MB uncompressed) into a chunk.
Industry and service pages loaded that chunk, and every other page prefetched
it.

Fix: `HeroCrumbs` moved to its own module (`9bc2327`). The tables below are
after the fix.

## Desktop
| Page | LCP ms | CLS | INP proxy ms | Long tasks after load ms | JS KB (incl. prefetch) | Requests |
|---|---|---|---|---|---|---|
| `/` | 364 → 364 | 0.002 → 0.002 | 104 → 96 | 0 → 0 | 349 → 396 | 90 → 116 |
| `/services/frontend-development` | 280 → 336 | 0 → 0 | 216 → 48 | 0 → 0 | 356 → 406 | 92 → 120 |
| `/services/backend-development` | 316 → 252 | 0.001 → 0 | 192 → 40 | 0 → 0 | 351 → 402 | 91 → 119 |
| `/services/ai-agent-development` | 300 → 284 | 0 → 0.004 | 192 → 0 | 0 → 0 | 358 → 410 | 91 → 121 |
| `/services/seo` | 372 → 260 | 0 → 0 | 256 → 64 | 0 → 0 | 370 → 420 | 94 → 122 |
| `/services/local-seo` | 388 → 256 | 0.035 → 0 | 288 → 32 | 0 → 0 | 341 → 407 | 91 → 121 |
| `/industries/real-estate` | 364 → 280 | 0 → 0.004 | 144 → 152 | 0 → 0 | 341 → 412 | 90 → 123 |
| `/industries/hospitality-luxury` | 340 → 300 | 0 → 0.003 | 192 → 112 | 0 → 0 | 341 → 411 | 89 → 125 |
| `/industries/ecommerce` | 352 → 256 | 0 → 0.001 | 192 → 56 | 0 → 0 | 341 → 412 | 90 → 124 |
| `/solutions` | 292 → 276 | 0 → 0.004 | 152 → 32 | 0 → 0 | 341 → 399 | 89 → 121 |
| `/work` | 428 → 416 | 0 → 0 | 48 → 48 | 0 → 0 | 341 → 388 | 92 → 118 |
| `/intelligence` | 280 → 176 | 0 → 0.002 | 160 → 72 | 0 → 0 | 372 → 399 | 96 → 122 |
| `/sign-in` | 176 → 176 | 0 → 0 | 40 → 40 | 0 → 0 | 288 → 288 | 39 → 41 |
| `/managed-services` | 304 | 0 | 40 | 0 | 388 | 114 |
| `/industries/law-firms` | 252 | 0.001 | 56 | 0 | 400 | 121 |

## Mobile (4× CPU)

| Page | LCP ms | CLS | INP proxy ms | Long tasks after load ms | JS KB (incl. prefetch) | Requests |
|---|---|---|---|---|---|---|
| `/` | 500 → 396 | 0 → 0 | 72 → 80 | 102 → 119 | 313 → 322 | 56 → 65 |
| `/services/frontend-development` | 496 → 652 | 0 → 0 | 96 → 56 | 175 → 173 | 335 → 350 | 63 → 74 |
| `/services/backend-development` | 544 → 488 | 0 → 0 | 64 → 56 | 128 → 141 | 330 → 345 | 62 → 73 |
| `/services/ai-agent-development` | 660 → 544 | 0 → 0 | 152 → 0 | 167 → 184 | 338 → 353 | 63 → 75 |
| `/services/seo` | 552 → 484 | 0.001 → 0 | 176 → 64 | 143 → 220 | 349 → 363 | 65 → 76 |
| `/services/local-seo` | 432 → 456 | 0.001 → 0 | 120 → 24 | 82 → 160 | 320 → 350 | 60 → 75 |
| `/industries/real-estate` | 484 → 496 | 0 → 0.001 | 64 → 120 | 69 → 131 | 312 → 338 | 57 → 74 |
| `/industries/hospitality-luxury` | 780 → 536 | 0 → 0 | 168 → 128 | 0 → 88 | 312 → 316 | 56 → 67 |
| `/industries/ecommerce` | 452 → 400 | 0 → 0 | 48 → 120 | 72 → 60 | 312 → 316 | 57 → 66 |
| `/solutions` | 364 → 492 | 0 → 0 | 48 → 48 | 0 → 0 | 304 → 329 | 55 → 68 |
| `/work` | 496 → 436 | 0 → 0 | 16 → 24 | 21 → 31 | 283 → 292 | 51 → 60 |
| `/intelligence` | 316 → 316 | 0 → 0 | 80 → 64 | 0 → 0 | 326 → 335 | 59 → 73 |
| `/sign-in` | 248 → 264 | 0 → 0 | 64 → 72 | 0 → 0 | 288 → 288 | 37 → 39 |
| `/managed-services` | 480 | 0 | 24 | 0 | 329 | 64 |
| `/industries/law-firms` | 532 | 0 | 128 | 66 | 326 | 68 |
| `/compare/seo-vs-ppc` | 404 | 0 | 16 | 28 | 299 | 63 |

`/managed-services`, `/industries/law-firms` and `/compare/seo-vs-ppc` show a
single value because they did not exist, or had no comparable page, in Phase VII.

## Reading

| Area | Finding |
| --- | --- |
| LCP | Same or better on most pages. |
| LCP, desktop | 10 of 13 comparable pages improved; the largest gains are on SEO, local SEO, e-commerce and intelligence. |
| LCP, mobile | Two lab regressions: front-end development 496 → 652 ms and solutions 364 → 492 ms. Both are well inside the 2.5 s "good" threshold. Re-measure before launch. |
| CLS | ≤ 0.004 everywhere. |
| CLS, local SEO | Desktop improved from 0.035 to 0. |
| INP proxy | Better on almost every service page. The new heroes are lighter to interact with than the old panel and demo first screens. |
| JS | Desktop is up 40–70 KB per page, mostly idle-priority prefetch of the new Solutions link in the header. Mobile is up 3–30 KB. |
| Requests | Desktop is up about 25–30 per page. The causes are those prefetches and per-route font files (some heroes preload a serif only on their own route). |
| Animation cost on mobile | Up on several pages: SEO 143 → 220 ms and local SEO 82 → 160 ms, summed over 4 s. These heroes animate in their first seconds. All suspend offscreen and stop under reduced motion. |

Before launch, confirm with field data. Cloudflare Web Analytics or RUM
gives real LCP, CLS and INP once the site has visitors.

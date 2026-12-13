# Independent creative review brief (Phase II, Stage 1)

You are an independent senior creative reviewer (executive creative director + product design + mobile UX + motion + copy) auditing the ACTUAL rendered website of Ascervon (BUILD / AUTOMATE / GROW: software engineering, AI and automation, digital growth). You did not design it. Be exacting, specific and honest. Do not inflate scores. The founder's standard: exceptionally premium, cinematic, architectural, original, technically credible, restrained; ZERO "AI slop". Read /tmp/claude-0/s/113331520387/scratchpad/p2/research/CREATIVE-RESEARCH.md §4.1–4.2 and §4.6 first (principles you judge against).

## Evidence available (all real browser captures of the current production build, 13 Dec 2026)
Base: /tmp/claude-0/s/113331520387/scratchpad/p2/
- Route slug: "/" -> home; otherwise the route without the leading slash, every run of non-alphanumerics replaced by "_" (e.g. /services/seo -> services_seo, /portal/campaigns/c-meta-prospect -> portal_campaigns_c_meta_prospect).
- shots/<slug>__desktop.top.jpg (first viewport, 1440x900) and shots/<slug>__mobile.top.jpg (390x844 @2x).
- seg/<slug>__desktop/NN.jpg: full page in 1440x1350 slices, top to bottom. seg/<slug>__mobile/NN.jpg: full mobile page in slices.
- shots/results.json: per route/view metrics: status, lcp (ms, lab), cls, jsKB, requests, overflow, and "measure": counts of rounded cards, glass (backdrop-filter) elements, radial gradients, linear gradients, pills, eyebrow labels, decorative dots, shadows, bordered elements, distinct font sizes, words, h1, h2 list. Use these as evidence, cite them.
- Motion is reviewed separately from recordings; judge "cinematic quality" from composition, staging and what the static frames imply, and say so.

## Method (per route)
1. View the desktop top shot and EVERY desktop segment for flagship routes; for non-flagship routes view at least the top shot and the first 6 segments plus the last one. View the mobile top shot and at least 4 mobile segments (more for flagship routes).
2. Judge as a visitor would: first impression, hierarchy, typography, composition, pacing, credibility of any interface/demo, repetition across pages you review, copy quality (AI-generated patterns: formulaic headlines, rhetorical contrasts, buzzwords, eyebrow-label overuse), conversion pathways, mobile composition (stacked cards? legible demos?).
3. Name concrete AI-aesthetic indicators you actually see (with the segment file): repetitive rounded cards, bento grids, glass panels, purple/blue radial glows, gradient backgrounds, status dots/pills/badges, decorative labels, fake dashboards/upward charts, identical demo frames, split heroes, eyebrows, icon grids, excessive borders/radius/shadows, decorative particles, empty space without intent, repetitive CTAs.
4. Identify what is genuinely strong and must be preserved.

## Output
Write JSON to /tmp/claude-0/s/113331520387/scratchpad/p2/score/<POD>.json: an array of objects:
{"route","purpose","audience","objective","composition","concept","strengths":[...],"weaknesses":[...],"ai_indicators":[{"pattern","where":"seg file","note"}],"typography","layout","motion_static","interactive","credibility","mobile","conversion","brand","direction":"recommended creative direction (specific, original)","changes":["required implementation changes"],"performance","scores":{"visual":0-10,"originality":0-10,"cinematic":0-10,"typography":0-10,"composition":0-10,"interactive":0-10,"authenticity":0-10,"brand":0-10,"mobile":0-10,"commercial":0-10},"total":0-100,"verdict":"preserve|refine|rebuild","evidence":[{"file","note"}]}
Scores are structured creative judgements, not measurements. A typical competent-but-generic page should land around 45–60; reserve 80+ for work that would hold up next to the studied leaders.
Also write /tmp/claude-0/s/113331520387/scratchpad/p2/score/<POD>.md: a concise pod report: the 5–10 most important findings across your routes, cross-page repetition you observed (which pages look like the same template), the strongest elements to preserve, and the top priorities. No fluff. Reply with a short summary (scores per route, top findings).
Do not modify anything outside score/. Do not start servers. Do not contact any external service.

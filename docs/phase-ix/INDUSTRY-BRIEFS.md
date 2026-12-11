# Industry hero briefs: the five content pages without worlds

Scope: healthcare, fintech, law firms, dental and medical practices, and multi-location. None of these has an industry world. Each still renders the shared split `LandingHero` with a `SignalPanel` listing its four metrics.

I read `src/content/commercial/industries.ts` and `src/content/commercial/sectors/*`, then ran every page through `gate("industry", …)` from `src/seo/quality.ts`.

**All five pass the gate:**

| Page | Words | FAQs |
|---|---|---|
| Healthcare | 955 | 5 |
| Fintech | 920 | 5 |
| Law firms | 904 | 4 |
| Dental and medical practices | 894 | 4 |
| Multi-location | 892 | 4 |

**Supporting pages linked from each:**

| Page | Service × industry | Markets | Answers |
|---|---|---|---|
| Healthcare | 2 | 8 | 2 |
| Fintech | 1 | 9 | 1 |
| Law firms | 2 | 9 | 2 |
| Dental | 2 | 7 | 5 |
| Multi-location | 1 | 4 | 3 |

No work or case-study entries exist for any of them.

**The "before" sheet's 404 for multi-location** came from requesting `/industries/multi-location-businesses`. The real slug is `multi-location`, and `/industries/multi-location` returns 200. No source file links to the wrong URL.

**Treatments already taken, to avoid:**
- the six industry heroes: cobalt survey plat, paper desk, dispatch board, product shot, boutique cover, engraved plate;
- the service approaches listed in the brief;
- maps of any kind, because local SEO and real estate both use them.

---

## 1. Healthcare: "More patients, found locally. Without leaking their data."

**Business problem.** A practice wins patients at the "near me" moment: a map listing, a star rating, a few reviews and a booking path that works on a phone. The distinctive constraint is data. Standard pixels, session recordings and conversion tags can pass protected health information to third parties. The page's centre of gravity is therefore privacy-safe measurement: server-side tagging, stripped parameters and BAA-willing vendors, decided before launch with compliance in the loop. The secondary problems are drifting listings, reviews left to chance and a booking path that stalls after hours.

**Visual characteristics.**
- Clinical calm: cool architectural white, a single mint or sea-glass signal and generous margins.
- The native artefacts are the appointment request, the event payload and the redaction bar.
- The emotional note is reassurance, not urgency.

**Proposed composition: "The redaction line" (typography-led, cinematic).**
- A cool white field with one large, centred headline in Inter at weight 300.
- Below it, a single horizontal strip: an appointment request ("Knee pain · Dr. Osei · Tue 09:40 · example") travels left to right toward "Ad platform".
- Halfway across, it passes a fine vertical membrane labelled "What leaves the site". The condition, provider and time are struck through with typeset black bars, and only "booking_completed · location 3" continues.
- The motion is slow, once per cycle, and stops with reduced motion, with the redacted state shown.
- Lead and CTAs sit centred under the strip.
- On mobile, the strip turns vertical, so the request falls through the membrane.

It differs from the inbox narrative and the data band: there is one object and one boundary, no list and no chart.

**Publish today?** Yes. It is the most specific of the five on a real, current problem: tracking technologies under HIPAA, review replies that must not confirm someone is a patient, and clinical sign-off.

Risk: it overlaps heavily with the dental page on HIPAA tracking, reviews and booking. Keep both, but sharpen the split:
- Healthcare covers insurance-billed clinics and health services, with privacy-safe measurement as the thesis.
- Dental covers elective, self-pay case acceptance.

Add that distinction to each page's opening paragraph and to their cross-links.

---

## 2. Fintech: "Growth that clears compliance. And earns the second login."

**Business problem.** A fintech asks more of a new user than any other category: link a bank account, verify identity, move money, allow a credit check. Each step loses hesitant people. The claims are regulated (financial promotions, lending, deposit-insurance wording, investment performance), and the ad platforms add verification and special-category limits. Marketing that writes first and lets compliance edit last ships late and diluted. Growth is judged on activated users, not installs.

**Visual characteristics.**
- Restraint and verifiability: deep cobalt and titanium on obsidian, tabular figures and footnote markers.
- The native artefacts are the disclosure footnote, the approved-claims register and the second login, a quiet moment rather than a spike.

**Proposed composition: "The footnoted headline" (typography-led, asymmetric).**
- The headline is set very large in Newsreader, with small superscript markers (¹ ² ³) after "clears compliance" and "second login".
- Down the right margin, the footnotes resolve as an approved-claims register. Each line shows a claim ID, approval state ("approved · compliance · 3 Dec"), the plain-language disclosure and a link-style marker back to the word it qualifies.
- Hovering or focusing a marker draws a hairline from the word to its footnote.
- At the foot, a single thin line marks one example user's first 30 days. Tick marks show logins, and the second login is circled: "Day 4 · activated".
- Minimal motion: a hairline draws and one tick lands.
- On mobile, the footnotes stack under the headline like the foot of a printed page.

This is not an A/B board or a data visualization: the subject is the regulated sentence itself.

**Publish today?** Yes. It is accurate, careful about who signs off, and specific about activation as the measure. Two weaknesses:
- it is the only page with one service × industry combination and one answer;
- it treats consumer and B2B fintech in a single FAQ.

Publish now. Before investing in a full world, add a second answer on activation measurement and a fintech × CRO or × marketing-automation combination, so the page has somewhere to send people.

---

## 3. Law firms: "A lead is a phone call. A case is a signed agreement."

**Business problem.** Legal clicks are among the most expensive in paid search because a retained matter is valuable, so the waste happens after the click:
- calls sent to voicemail at lunch, after five and at weekends;
- intake filled with matters outside the firm's practice or jurisdiction;
- ad copy that invites a bar grievance.

Practice areas behave like separate businesses: personal-injury urgency, family-law privacy and criminal-defence night calls. The measure is signed cases by source and practice area.

**Visual characteristics.**
- Ink black and bone white with a single signature blue.
- Numbered clauses and the gravity of an engagement letter.
- The native artefacts are the call log by hour, the intake checklist (conflict, jurisdiction, fit) and the signature line.

**Proposed composition: "After hours" (data-led, full width).**
- A single 24-hour band spans the screen, midnight to midnight, as fine vertical ticks for one example week of calls.
- Answered calls are bone white; voicemails are hollow; the hours nobody covered are shaded.
- The headline sits above the band in a condensed legal-serif rhythm, set as two numbered clauses: "1. A lead is a phone call." "2. A case is a signed agreement."
- At the right end, the band narrows through intake gates (answered, qualified, conflict-cleared, consulted) and ends on a signature line with a count, labelled as example data.
- One real control toggles "Live answering after 17:00", which visibly fills the shaded hours.
- On mobile, the 24 hours wrap into four 6-hour rows.

The paper treatment belongs to professional services; this one is about time and coverage.

**Publish today?** Yes. The content is distinct from professional services, which is positioned for advisory and B2B firms, while this page covers consumer practice areas and Local Services Ads. It is careful on conduct rules, refuses to promise case counts and flags lead-gen fee-sharing risk.

Cross-link the two pages explicitly so neither cannibalises "law firm marketing". Professional services should say it covers firm-to-business work and point consumer practices here.

---

## 4. Dental and medical practices: "Fill the schedule with the cases you want. Not only the ones that walk in."

**Business problem.** Implants, aligners, cosmetic dentistry and aesthetic medicine are considered, mostly self-pay purchases. Patients compare practices, read reviews and worry about cost. One accepted case can outweigh months of hygiene visits. The outcome is decided by:
- the person answering the phone;
- the consult coordinator;
- the follow-up with undecided patients.

Constraints are HIPAA (pixels on consult forms, patient-list audiences), platform health policies and state board advertising rules.

**Visual characteristics.**
- Warm clinical white and a soft porcelain tone, with one confident accent.
- The native artefact is the appointment book: chairs by hour, where a few long, high-value blocks matter more than many short ones.
- No before-and-after photography is possible or appropriate.

**Proposed composition: "The appointment book" (interactive workspace, full bleed).**
- The first screen is a week of chair time drawn as a large architectural grid: five days, three chairs, hours down the side.
- Hygiene and walk-in slots are pale and fragmented.
- When the visitor chooses a procedure line (implants, aligners, aesthetics), long consult and treatment blocks settle into the grid. Each carries its path: "call answered 09:12 → consult Thu → plan accepted · example".
- The headline is set across the top of the book like its cover label.
- CTAs sit in the book's margin tab.
- On mobile, one day shows at a time, with a day switcher.

This is not a dashboard: no metrics are shown, only the schedule the practice wants.

**Publish today?** Yes. It has the strongest supporting content of the five (five linked answers) and a clear commercial angle, case acceptance rather than inquiries. Two problems to fix:
- The meta title says "Dental Marketing Agency for Implants, Aligners & Aesthetics", but the page also claims aesthetic medicine, dermatology, plastic surgery and vision correction. Decide whether the scope is dental-led, then align the title and H1.
- It repeats healthcare's HIPAA-tracking argument almost point for point. Keep a short version here and link to healthcare for the detail.

---

## 5. Multi-location and franchise: "One brand, many front doors. Each one has to win its own street."

**Business problem.** A multi-location business is marketed twice: headquarters owns the brand and national budget, and each site wins or loses in its own neighbourhood search. The work is a division of labour:
- a governed core of location data, templates, tracking, account structure and review policy;
- a local layer of team, services, photos and community.

Specific failure modes:
- doorway-style location pages;
- Business Profiles nobody clearly owns;
- listings that contradict each other;
- pooled budgets that starve small markets;
- franchise ad funds owners can't see into.

**Visual characteristics.**
- Repetition with difference: one standard and many variants.
- The native artefacts are the location record (one source of truth), the front door and the owner's per-location report.
- Platinum and titanium for the governed core, one warm local colour per site.

**Proposed composition: "The wall of doors" (centered architectural, no map).**
- A precise grid of twelve identical shopfront doors in fine line work, the brand's governed core, fills the centre.
- Each door carries a small local layer that differs: hours, the manager's name, a review count, one service unique to that site.
- Hovering or focusing a door lifts it forward and reveals its two layers side by side:
  - "Brand governs": name, category, template, tracking;
  - "This site supplies": team, photos, parking note.
- One door is flagged as an exception ("Hours conflict with 2 directories · example") to show monitoring.
- The headline is centred above the wall.
- On mobile, the wall becomes a 3×4 grid of small doors, with the selected door's layers in a drawer below.

Avoid maps entirely. Local SEO and real estate already own the map.

**Publish today?** Yes. It is already published and reachable at `/industries/multi-location`. The "before" capture used a wrong URL, and no internal link points there. The content is among the most specific on the site (doorway-page policy, profile ownership, pooled vs per-location budgets, fund reporting).

Gaps:
- It links to only four markets and one combination.
- Its natural partner, the local SEO service page, should link back with "for brands with many sites".

Consider giving this page the next industry world, because its subject (governed core vs local layer) is a system the site can demonstrate.

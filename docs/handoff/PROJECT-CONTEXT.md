# Project context

## Company and positioning
- **Ascervon** (legal and written name; the wordmark follows the final identity) is an
  engineering, AI and growth firm.
- **Promise:** BUILD. AUTOMATE. GROW.
- **Positioning line:** "AI Agents, Automation & Software Engineering". Tagline: "AI that
  does the work."
- **Offer:** custom software (front end, back end, full stack, cloud), AI agents and custom
  AI, workflow automation and integrations (APIs, webhooks, MCP), and growth (SEO, local,
  answer-engine optimisation, paid, content, social, email, CRO, analytics), plus branding
  and product design. Solutions and managed services are packaged on top.
- **Own products** (portfolio; honest statuses in `src/content/work/products.ts`):
  - **AGNTEI**: AI workforce. Spec and draft phase approved; autonomy pathway documented.
  - **SignPro**: e-signature.
  - **Biluxr**: membership concierge platform, in development.
  - **Reivesti**.

  LeadCommand and other real-estate infrastructure belong to the founder's other
  businesses. Never modify them.
- **Founder role:** approves everything commercial and public.

## Business model (details private)
- Five engagement classifications.
- Milestone projects; retainers with allowances.
- Managed services on three-month terms, billed monthly in advance.
- Founder-only execution of agreements.
- Minimum and target gross margin policies (values private).
- Discounts never bypass the minimum.
- Business-hours support.
- AI allowances set before the first billing period.

Economics models A/B/C, entry offers, capacity scenarios and the acquisition pilot live in
the private desks and the private ZIP.

## Architecture
- **Front end and server:** Next.js 16 App Router, React 19, TypeScript, deployed through
  OpenNext on Cloudflare Workers.
- **Three surfaces:**
  1. public marketing site, about 215 public URLs;
  2. client portal (`/portal`);
  3. staff workspace (`/workspace`): CRM, pipeline, proposals, agreements, billing,
     revenue, intelligence, automation, founder decisions.
- **Data:** SQLite or Postgres with 9 migrations.
- **Domain logic:** domain services in `src/server/` (commercial, workforce, AI consultant,
  agreements, notifications, outbox events).
- **Security:**
  - strict nonce CSP on private surfaces;
  - MFA for founder roles;
  - SSRF guard;
  - an env guard that ignores test switches in production;
  - noindex on private surfaces;
  - client data isolation (one client never sees another's).
- **AI:** "Ascervon Intelligence" consultant, with a rules fallback plus an optional model.
  Live AI stays disabled until a credential is securely configured. The Project Architect
  intake is written rules, not AI.
- **Demo framework:** 19 deterministic simulations in `src/components/demo/`.

## Strategic objectives
1. Phase II: a definitive creative overhaul to an exceptional, original, cinematic standard
   (see PHASE-II-DIRECTIVE).
2. Commercial readiness on existing paid infrastructure, with no new subscriptions unless
   authorised.
3. Service architecture expansion under BUILD, AUTOMATE and GROW (plus Ascervon Creative,
   under evaluation).
4. Security remediation of earlier credential exposures (separate workstream, private).

## Standing security constraints (verbatim in substance)
- Do not send real communications, create real charges or execute binding agreements
  during testing.
- Never request passwords through unsecured forms, or ask the founder to paste credentials
  into insecure places.
- One client's information is never accessible to another.
- Hidden routes are not access control.
- Never present mocks as operational.
- Do not activate outbound automation just because an integration exists.
- Do not reuse the real-estate production database.
- Do not describe app-level budgets as hard provider limits unless verified.
- Do not claim malware scanning exists.
- Never print secret values.
- Treat publicly committed credentials as compromised. Repository privacy changes alone
  are not remediation.
- No destructive history rewrites without coordination.
- Do not commit confidential materials to this public repository.

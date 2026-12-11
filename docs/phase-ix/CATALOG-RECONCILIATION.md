# Commercial catalog reconciliation and gap analysis

Phase IX, §19. No prices appear here; amounts live only in the database and in
the founder's private commercial desk, unapproved until approved.

## Where services are defined, and how they stay consistent

| System | Source | Guard |
| --- | --- | --- |
| Public service pages (18) | `src/content/commercial/services.ts` | — |
| Commercial register (37 services, 19 recurring) | `src/server/commercial/register.ts` | Domain test `commercial-architecture.cjs` (`registerIntegrity`) and `e2e/catalog-consistency.spec.ts` |
| Business systems (10) and managed services (14) | `src/content/offerings.ts` | `catalog-consistency.spec.ts`: every system's services exist; every follow-on is a real managed service; every managed service is backed by a register entry |
| Solutions consultant | `src/server/next/consultant-knowledge.ts` (reads the public pages; `TERMS` per service) | `catalog-consistency.spec.ts`: a term set for every public service, none for a service that does not exist |
| Project Architect | `src/content/architect.ts` | `catalog-consistency.spec.ts`: every recommended `/services/…` link is a published page |
| Proposals and CRM catalog | `services` table, seeded from the public pages | Proposal approval blocks unapproved or out-of-range pricing (`commercialReview`) |
| AGNTEI agents | `GET /api/workspace/capabilities` (v2) joins all of the above | A service is sellable only after a founder confirms deliverability |

A service cannot appear in one place without the others failing a test.

## The 19 recurring services against the 14 public managed services

| Register entry | Public managed service | Status |
| --- | --- | --- |
| managed_seo | SEO programme | public |
| managed_ai_visibility | AI search visibility monitoring | public |
| managed_agents | Supervised AI agents | public |
| ai_operations | AI operations | public |
| managed_automation | Managed automation operations | public |
| managed_integrations | Managed automation operations | public, **consolidated** into the same card (integrations are run the same way) |
| software_maintenance | Application maintenance and support | public |
| managed_infrastructure | Managed hosting and edge operations | public |
| paid_ads_management | Paid media management | public |
| email_program | Lifecycle email programme | public |
| content_program | Content and social programme | public |
| analytics | Analytics and reporting | public |
| continuous_optimization | Conversion optimisation programme | public |
| local_listings | Local listings and reviews | public |
| security_care | Security and access care | public |
| website_care | — | internal. **Recommend publishing** once the founder confirms deliverability: simple, common and ready |
| dedicated_engineering | — | internal. Publish **by arrangement** only after capacity exists beyond the founder |
| fractional_cto | — | internal. As above |
| ai_receptionist_service | — | internal, **future**: needs a telephony and voice vendor and per-state call-recording consent rules |

Nothing was published or unpublished in this phase. Publication is a founder decision (deliverability confirmation in Workspace → Commercial model).

## Gap analysis against the intended architecture

The Phase VIII brief allowed up to 60 capabilities. The register holds 37. Each
further capability a buyer might expect was classified rather than turned into a
page:

| Capability | Classification | Where it lives |
| --- | --- | --- |
| Landing pages, modernization | standalone in register; capability within Web design on the site | Web design page |
| API development, webhooks | capability within Back-end engineering | Back-end page and demo |
| MCP development | capability within Custom AI | Custom AI page |
| System integrations | capability within AI automation | AI automation page, integrations demo |
| CRM development | solution component | Revenue infrastructure system |
| Data pipelines, operational intelligence | capability within Marketing analytics; solution component | Data intelligence system |
| AI receptionists | solution component (AI receptionist system); managed engagement in future | /solutions |
| AI sales assistants | capability within AI agents | Agent page; the site's own consultant is the example |
| Multi-agent orchestration | capability within AI agents, by arrangement | Agent page |
| Mobile applications | **future offering** (no native mobile evidence) | register only |
| E-commerce builds | capability within Web app development, by arrangement | Ecommerce industry page |
| Product design | capability within Front-end and Web design | — |
| Cloud infrastructure | capability within Back-end; managed engagement | Managed hosting and edge operations |
| Enterprise SEO, programmatic SEO | capability within SEO | SEO page |
| AEO and GEO | capability within SEO; managed engagement | SEO page; AI search visibility monitoring |
| QA and automated testing | capability within every build (not sold alone) | — |
| Accessibility audits | capability within Web design and Front-end | — |
| Performance optimization | capability within Front-end; managed (Application care) | — |
| Security reviews | managed engagement | Security and access care |
| CI/CD and DevOps | capability within Back-end and managed hosting | — |
| Analytics implementation, server-side tracking | capability within Marketing analytics and Paid media | Paid media demo (tracking and consent) |
| Consent and privacy management | capability within Paid media, Email, Analytics | — |
| Document processing and extraction | capability within Custom AI | Custom AI demo |
| Chatbots | capability within Custom AI (retrieval assistants) | — |
| Voice AI beyond reception | future offering | — |
| RPA (screen automation) | **rejected**: brittle; API-first automation is offered instead | — |
| AI strategy workshops and training | future offering (fractional technology leadership) | register: fractional_cto |
| Technical due diligence | capability within fractional technology leadership | — |
| Video production, PR, influencer, affiliate marketing | **rejected** for now: outside verified capability | — |
| App store optimization | rejected with mobile until mobile exists | — |
| ABM and LinkedIn advertising | capability within Paid media | — |
| Reputation management | capability within Local SEO and Local listings | — |
| Copywriting | capability within Content and Web design | — |

No thin pages were created. A capability becomes a standalone page only when it
has its own buyer, its own problem, verified delivery and a demonstration or
published work behind it.

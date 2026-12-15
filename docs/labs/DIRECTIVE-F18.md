# Founder directive F-18D: commercial infrastructure, monetisation and acquisition (15 Dec 2026)

The founder's message opening "We are moving Ascervon Labs into its next major phase", received
on 15 Dec 2026. The label F-18D is assigned here for reference, following F-17D. The text is
recorded as received, with the founder's section numbers, and two exceptions:

- **One figure is withheld.** Section 2 names the hourly people cost the earlier model assumed.
  That figure is an internal commercial assumption, which this public repository does not hold
  (HANDOFF §3). It is replaced with "[the hourly people cost]"; the figure is in the founder's
  private file.
- It is quoted word for word, including words the banned-copy list otherwise keeps out of Labs
  copy (in the opening and section 8).

How each part is applied is in `DECISIONS.md` ("F-18D"), and the gap audit is
[37-GAP-AUDIT.md](37-GAP-AUDIT.md).

---

We are moving Ascervon Labs into its next major phase: commercial infrastructure, digital product monetization and customer acquisition.

Ascervon Labs must become a legitimate, scalable digital-product business that generates revenue independently of Ascervon's engineering, consulting, automation and marketing engagements.

It should establish the foundation for a world-class creative and engineering marketplace, not simply a collection of attractive free components.

## 1. Preserve and coordinate existing work

- Continue on claude/ascervon-labs.
- Review all existing Labs documentation, founder directives, commercial proposals and outstanding work before beginning.
- Coordinate with the Phase II owner. Do not overwrite approved homepage work or duplicate shared infrastructure.
- Respect the agreed merge sequence.
- Preserve the existing creative direction and Founding Collection.
- Do not deploy, purchase infrastructure or activate live payments without authorization.

## 2. Recalculate the economics

The previous commercial model assumes [the hourly people cost] of human development, support and maintenance.

That does not accurately represent our AI-assisted operating model.

Create a revised financial model separating:

- Actual incremental cash expenditure.
- Existing subscriptions and shared infrastructure.
- Additional AI inference costs.
- Founder and human labor opportunity costs.
- Transaction fees.
- Customer support.
- Product maintenance.
- Storage, bandwidth and database usage.

Reuse our existing paid Cloudflare account. Do not recommend unnecessary subscriptions or duplicate infrastructure.

Model operating costs at 100, 1,000, 10,000, 100,000 and 1,000,000 monthly visitors, distinguishing registered users from paying customers.

Include realistic low, medium and high scenarios without presenting speculative revenue as a forecast.

## 3. Build the unified account and entitlement foundation

Design and implement one Ascervon identity system that can eventually serve Labs, Studio, Intelligence, Marketplace, Academy and consulting clients.

Include:

- Email registration and verification.
- User profiles and account management.
- Saved resources and collections.
- Download history.
- Purchased products.
- Commercial licences.
- Subscription management.
- Team and agency entitlements.
- Secure premium downloads.
- Customer billing history.

Reuse the existing authentication and commercial infrastructure wherever appropriate. Do not create disconnected user databases.

## 4. Build the free-to-premium acquisition funnel

All free resource pages should remain publicly discoverable, indexable and useful.

Visitors should be able to experience the components, explore documentation and interact with demonstrations without registering.

Registration should unlock eligible downloads, exports, saved collections and other valuable features.

Build the foundation for:

- CRM integration.
- Acquisition source attribution.
- Resource-specific customer interests.
- Separate, transparent marketing consent.
- Automated welcome sequences.
- Educational email campaigns.
- Relevant premium product recommendations.
- Contextual Ascervon consulting offers.
- Unsubscribe and suppression management.

Do not activate outbound campaigns yet.

Avoid aggressive pop-ups, deceptive scarcity, spam and cheap marketing tactics. Every interaction should feel premium and sophisticated.

## 5. Establish the digital product infrastructure

Create a scalable commercial catalogue capable of supporting:

- Premium React components.
- Advanced animated sections.
- Complete website templates.
- Branding and identity systems.
- Figma resources.
- Motion libraries.
- Design systems.
- Dashboards and application interfaces.
- SaaS starter kits.
- Automation blueprints.
- AI agent frameworks.
- Business operating templates.
- Engineering playbooks.
- Digital documents and guides.

Every product must support appropriate previews, documentation, versioning, compatibility information, licences, entitlements, updates and related resources.

Implement secure test-mode checkout and verified payment-to-entitlement workflows.

Never grant access to premium files based solely on a client-side payment confirmation.

## 6. Create our first premium products

Prioritize commercializing the existing intellectual property before building dozens of unrelated products.

Develop:

1. Founding Collection Pro.
2. Premium brand identity production kits.
3. A complete production-quality website template.
4. An advanced motion and interaction collection.
5. A premium design-system package.

Each must provide substantial value beyond the free collection.

Keep proposed prices configurable and unpublished. Use the existing pricing recommendations for test scenarios, not as approved commercial commitments.

All products must be original, properly licensed, documented and independently tested.

## 7. Establish the Labs Pro membership foundation

Design the recurring membership architecture around:

- Individual professionals.
- Teams.
- Agencies.
- Enterprise customers.

Support premium collections, new releases, updates, commercial usage and additional capabilities.

Do not launch the subscription until the catalogue delivers sufficient recurring value. Avoid promising unlimited future products without a sustainable production plan.

## 8. Creative direction

This must not look like a generic template marketplace or an AI-generated storefront.

The commercial experience must match the existing Ascervon aesthetic:

- Cinematic motion.
- Exceptional typography.
- Interactive product demonstrations.
- Sophisticated editorial layouts.
- Custom product showcases.
- Premium account and checkout experiences.
- Purposeful differences between product categories.
- Impeccable mobile responsiveness.

The product experience itself should demonstrate why someone would hire Ascervon.

Do not redesign the existing Labs homepage unnecessarily. Extend its creative language into the commercial system.

## 9. Prepare the SEO acquisition engine

Every public resource should have a genuinely useful, independently discoverable page.

Build the foundation for search visibility around components, animation, design systems, website templates, branding tools, engineering resources and business automation.

Include proper metadata, canonical URLs, internal linking, accessible documentation, structured data where applicable and performant public previews.

Do not mass-produce thin, repetitive SEO pages.

## 10. Establish the future AGNTEI digital-product division

Design a department responsible for researching, producing, reviewing, maintaining and releasing digital products.

Define responsibilities for:

- Market research.
- Creative direction.
- Product design.
- Engineering.
- Documentation.
- Independent quality assurance.
- Licensing verification.
- Commercial analysis.
- Product maintenance.

No agent should independently publish products, approve pricing or bypass quality review.

Prepare the integration architecture without duplicating AGNTEI or activating autonomous expenditure.

## 11. Verification and deliverables

Begin with an implementation-gap audit against the work already completed. Then implement the missing commercial foundations in test mode, respecting shared-code ownership and integration boundaries.

Provide:

- Revised actual-cash-cost model.
- Commercial architecture.
- Founder pricing and licensing decision register.
- Working free-registration-to-premium-purchase test lifecycle.
- Premium product previews.
- Security and entitlement verification.
- Cloudflare compatibility and performance results.
- Desktop and mobile screenshots and recordings.
- Remaining launch blockers.

Use independent creative, engineering and security reviews.

The objective is not to create another lengthy proposal without execution.

The objective is to transform Ascervon Labs into a commercially functional, premium digital-product platform while keeping incremental operating costs exceptionally low.

---

## Founder answers in the same session (15 Dec 2026)

- **Premium source location:** a new private repository holds premium product source; this
  public repository keeps the free collection, previews and platform code. (Creating the
  repository from the session was refused by GitHub; the founder creates it.)
- **Test checkout:** the real Stripe Checkout and webhook code, tested end to end against a
  local simulated Stripe that signs its webhooks with a test secret. Real Stripe test mode
  follows when the founder allows the host and supplies a test key. Live mode stays off.

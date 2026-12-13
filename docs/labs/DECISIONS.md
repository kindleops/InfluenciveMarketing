# Labs decision record

These are the founder's decisions on the Labs plan, recorded from the founder's message
"Ascervon Labs: Strategic Approval & Initial Implementation" (13 Dec 2026, referred to here as
**F-13D-LABS**). Claude entered each record from that written instruction. The founder did
not enter them directly.

**Scope of the authorisation (F-13D-LABS §01).** These decisions authorise implementation
preparation and isolated development. They do **not** authorise public deployment,
publication, public repositories, purchases, DNS changes, paid APIs or other spending. Each
of those still needs explicit, separate authorisation.

| # | Decision | Status | Conditions recorded | Where it is applied |
|---|---|---|---|---|
| D1 | Six-division architecture under `ascervon.com/labs` | **Approved** | None | docs 03, 08 |
| D2 | MIT licence for eligible original free code | **Approved** | Each release needs dependency and asset verification first | doc 07; registry build licence checks |
| D3 | Licensing direction for kits and templates | **Approved in direction** | Counsel review. The licence must clearly separate *commercial use*, which is allowed, from *redistributing or reselling the creative assets unchanged*, which is not. | doc 07 §1 |
| D4 | Navigation placement | **Changed** | Labs gets prominent public navigation placement, a Labs mega-menu and a dedicated footer section. "Utility link only" is rejected. | doc 08 (revised) |
| D5 | Public GitHub distribution | **Approved** | A dedicated, sanitised distribution repository, not a mirror of this application. It needs a security and licensing review before launch. Creating it still needs authorisation at the time. | docs 05, 13 |
| D6 | Analytics | **Approved** | Aggregate and privacy-preserving only. No personal tracking and no fingerprinting. Page views, copies, downloads and registry requests are recorded as distinct events. A registry request is never presented as a confirmed installation. | docs 05 §7, 13 |
| D7 | WebAssembly on the image-processing route | **Approved** | Route-specific only, and subject to security verification | doc 05 §5.3; collection C4 |
| D8 | Individual division identities | **Approved as a creative direction** | Final values are set alongside the identity engagement | doc 03 §3 |
| D9 | Academy | **Full platform deferred** | Useful tutorials ship alongside released resources | doc 12; each resource page carries a tutorial |
| D10 | Project estimator | **Approved as a scope planner** | No public pricing | doc 11 |
| D11 | Signature components | **Approved with conditions** | Published only after the matching flagship **and** the rights to its assets are approved | doc 09; Appendix A |
| D12 | Five fictional kit concepts | **Approved** | Each name needs a name and trademark check before publication | doc 10 §4 |

## Further instructions in F-13D-LABS (recorded, not numbered decisions)

| Ref | Instruction | Applied in |
|---|---|---|
| §02 | Restructure the work into independently releasable collections. Start with a small, polished **Founding Collection**: 10 components, 2 brand kits, 3 tools, 1 playground and 1 complete example website. | doc 12 (rewritten) |
| §03 | Labs is a destination with its own flagship landing page, not a utility. No generic card grids as the primary creative direction. No registration, email or payment for free resources. | Labs homepage, doc 08 |
| §04 | Expand the long-term component architecture (cinematic, motion, functional, intelligence, commerce, sections). Do not build it all now. | doc 09 §6 |
| §05 | Complete example websites for fictional brands, connected to their kits | doc 14 |
| §06 | Brand Studio: browser-only, no paid generative AI. Deterministic type and geometric identity experiments, never claimed as unique or legally cleared. | doc 10 §1 |
| §07 | Verify every released component by installing it from a local registry file into a clean, independent app. Test in Chromium, Firefox and WebKit. Fix the image-module type errors on a fresh checkout. | doc 15; `package.json` `typecheck` now runs `next typegen` first |
| §08 | Find out whether OpenNext serves Labs routes as static assets or through the Worker, and measure costs. Use a sanitised distribution repository. Inspect every file before publication. **Do not rely on noindex or a preview flag as access control.** | docs 05, 06; the local-only Labs preview gate |
| §09 | An implementation-ready distribution plan for every release | doc 13 |
| §10 | The implementation sequence 1 to 12 | doc 12 |

## Findings that affect a decision

- **D3 and CC BY 4.0 (found while building Halvarre, 13 Dec 2026).** CC BY 4.0 lets anyone
  redistribute and even sell unchanged copies, so it cannot carry D3's condition that
  unchanged creative assets may not be redistributed or resold. To honour D3, the kits'
  creative assets (marks, imagery, layouts) need a custom licence, drafted by counsel. That
  licence would allow use and adaptation, including commercial use of what people make, but
  not redistribution or resale of the unchanged assets. Tokens and code can stay MIT. Until
  counsel decides, kit pages and their `LICENSE.txt` show the terms as **proposed**, and say
  plainly that CC BY alone does not prevent resale.

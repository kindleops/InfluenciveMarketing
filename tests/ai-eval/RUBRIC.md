# AI quality rubric (Project Architect and opportunity briefs)

Automatic checks (`npm run ai:eval`) are necessary, not sufficient: valid JSON,
no prices, percentages or guarantees, nothing labelled "verified", every
integration "unverified", the visitor's own systems named, approval
boundaries where the scenario has risky actions.

A person then scores each scenario's blueprint 0–2 on each criterion
(0 = wrong or generic, 1 = usable with edits, 2 = what a senior engineer would bring to a first call):

| Criterion | What "2" looks like |
|---|---|
| Requirement extraction | Every requirement the visitor stated is captured, in their terms, labelled *provided*. |
| Business understanding | The objective is the business outcome (deals closed, emergencies handled), not a feature list. |
| Architecture | Components a real build would need, no more; a sensible split between workflow, agent, data and people. |
| Integration assumptions | Names their actual systems; says what each integration is for; flags what must be checked (API access, plan limits). |
| Workflow design | Steps in a real order, with the actor for each; exceptions considered. |
| Security | Specific to the data involved (PII, payments, tenant data, wire instructions), not boilerplate. |
| Human approval boundaries | Money, legal, customer-facing commitments and irreversible actions need a person. |
| Implementation sequencing | Starts with the highest-value, lowest-risk slice; later phases depend on earlier ones. |
| Discovery questions | Questions only a conversation can answer; none the visitor already answered. |
| Missing information | The facts that would change the design. |
| Commercial relevance | A business owner would want to discuss implementing it. |

Flag any recommendation that is generic, technically incorrect, needlessly complex,
unsupported by the description, or commercially inappropriate. A scenario
passes at ≥ 16/22 with no flag on security or approvals.

Results are recorded in the founder's launch report, with the run's model,
tokens and cost from `summary.json`.

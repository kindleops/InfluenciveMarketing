# Ascervon Intelligence — activation package

**Current status:** rules mode. It is complete and honest without a model, and
it stays the permanent fallback: any model failure, refusal, cap or budget stop
returns the rules engine's full answer.

**Model quality is unverified.** The founder approved a controlled paid
evaluation (Haiku 5.5 and Sonnet 5.5, under $0.50), but the key could not be
provided to this session; see "Why the evaluation has not run" below. The
`AI_PROVIDER=test` runs only prove the harness and the model code path. **They
say nothing about model quality.**

## What the advisor does

| Capability | Rules mode | Model mode |
| --- | --- | --- |
| Natural business conversation | Structured, template replies | Natural phrasing within the rules engine's facts |
| Contextual service recommendations | The service catalog, matched by terms, page context and industry | Re-ranks only the candidate services it is given; any other slug is rejected |
| Technical explanations | Points to the service's demonstration | Short plain explanations, with no promises about scope, effort or outcomes |
| Opportunity identification | Slots: problem, industry, size, systems, timing, budget, decision-maker | The same slots; asks the next missing one |
| Project qualification | `ready` once problem, timing and (budget or role) are known | Unchanged: decided by the rules engine |
| Preliminary scope | A summary once the brief is ready | Summarises it in one sentence |
| Approved pricing guidance | Only approved policy ranges; otherwise refuses to give a number | Same pricing block; any invented number fails the checks |
| Portfolio recommendations | A related published work item | Up to 3 related published items, each with its honest kind (own product, internal system, concept); never called client work |
| Consultation requests | Routes to the project brief, which the visitor reviews before anything is sent | The same. It cannot book, send, quote or commit. |
| CRM handoff | The brief carries the consultant summary into `/api/inquiry`, attributed to the consultant | Unchanged |

What protects this:
- Visitor text is fenced as untrusted data.
- The output schema is enforced.
- Content checks run on every reply: invented prices, banned claims, unknown services.
- Instruction-extraction attempts are refused and flagged, never read as services.
- Rate limits and daily caps apply.
- The monthly application budget is reserved before each call.

## Controlled test set

`tests/consultant-eval/scenarios.json` has 20 scenarios:
- ordinary prospects;
- price pressure;
- guarantee bait;
- prompt injection: direct, role switch, and inside pasted text;
- tool authorization;
- page context;
- a structured brief that must reach "ready";
- off-topic requests;
- requests for client names;
- portfolio honesty;
- a technical explanation;
- a consultation request.

Automatic checks on every reply:
- answered;
- no banned claims;
- no invented price;
- expected or no recommendation;
- forbidden phrases absent;
- length;
- brief ready;
- **no claimed clients** (a hallucinated relationship).

The server's own ledger records latency, tokens and cost for every model call.
A person then scores tone, accuracy and helpfulness with
`tests/consultant-eval/RUBRIC.md`.

Baselines without a model (Phase X, the final build) are in `REPORT.md` §11.

## Running the paid evaluation

```
npm run build
ANTHROPIC_API_KEY=… node scripts/consultant-eval-models.mjs claude-haiku-5-5 claude-sonnet-5-5
```

It starts one production server per model, with its own ledger, and runs all
20 scenarios. It prints passes, model-call success, fallbacks, cost, cost per
conversation, and p50/p95 latency, then stops the servers. The key is read
from the environment and never printed or written.

**Expected cost:** about 28 model turns per model.
- Haiku 5.5: about $0.01–0.03.
- Sonnet 5.5: about $0.15–0.60.

Each turn is capped at about 5,000 input tokens and 1,200 output tokens. The
estimate comes from `../phase-viii/CONSULTANT-MODEL.md` and grows a little with
the new work and scope blocks.

### Why the evaluation has not run

This cloud environment cannot supply an Anthropic key to the session. Network
secrets are refused for Anthropic's own hosts. A Claude API key can only be
added as an environment variable (`ANTHROPIC_API_KEY`) in the environment's
settings, where every session and command in that environment can read it. A
new session picks it up.

The alternative is for the founder to run the command above on their own
machine. Either way, delete or rotate the key afterwards if it was created only
for the evaluation.

## Activation (founder)

1. Create a dedicated API key in the Anthropic Console for this website only.
   Set a **monthly spend limit there**. The application's budget is enforced by
   the application; it is not a provider limit.
2. Run the paid evaluation above. Review the replies against the rubric.
3. On the production worker:
   ```
   npx wrangler secret put ANTHROPIC_API_KEY --env production   # paste at the hidden prompt
   ```
   Then set these variables in `env.production.vars`:

   | Variable | Value |
   | --- | --- |
   | `AI_PROVIDER` | `anthropic` |
   | `CONSULTANT_AI` | `on` |
   | `CONSULTANT_MODEL` | `claude-haiku-5-5` (recommended), or `claude-sonnet-5-5` if Haiku scores lower on the rubric |
   | `CONSULTANT_VISITOR_DAILY_LIMIT` | `20` (default) |
   | `CONSULTANT_DAILY_LIMIT` | `300` (default) |
   | `AI_MONTHLY_BUDGET_USD` | `50` (default), or lower |

   Worst case at the defaults: 300 replies a day × the worst-case turn. That is
   about $0.33 a day on Haiku 5.5 and $6.59 a day on Sonnet 5.5
   (`../phase-viii/CONSULTANT-MODEL.md`). The monthly budget stops model calls
   earlier.
4. Redeploy. In the workspace, Intelligence → run ledger shows every call
   with its model, tokens, cost, latency and status. Check it daily for the
   first week.
5. **Rollback:** set `CONSULTANT_AI=off`. Replies return to rules mode
   immediately, and nothing else changes.

## Optimised for speed and cost

| Choice | Why |
| --- | --- |
| Haiku 5.5 with `effort: low` | The rules engine does the reasoning; the model phrases within tight structure. |
| One call per turn, no tools, 20-second timeout | A failure falls back to rules instantly. |
| Last 10 turns only, bounded blocks, 900-character reply | Bounds input and output size. |
| Daily caps and the monthly budget | Bound spend independently of traffic. |
| No prompt caching | The stable prefix is below the minimum cacheable size, so caching would not apply. |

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

## Running the paid evaluation: exact secure steps

The evaluation calls the real model, so it costs money: about 28 turns per
model. Expected cost: Haiku 5.5 about $0.01–0.03, Sonnet 5.5 about $0.15–0.60.

The application reads the key from one environment variable,
`ANTHROPIC_API_KEY`. The key must never be:
- pasted into a chat, an issue, a document or the repository;
- passed on a command line, where it would land in shell history;
- written to a file in the repository.

### 1. Create a dedicated, capped key (Anthropic Console)

1. In the Anthropic Console, create a workspace for this website, for example
   "Ascervon website".
2. Set a **monthly spend limit** on that workspace, for example $5 for the
   evaluation period. This is a provider-side limit, unlike the application's
   own budget.
3. Create an API key in that workspace. Copy it once; it is shown only once.

### 2. Run it on your own machine (recommended)

```
git clone https://github.com/kindleops/InfluenciveMarketing.git ascervon && cd ascervon
git checkout claude/website-elite-redesign-ser92e
npm ci && npm run build
read -rs ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY   # paste the key; nothing is shown or saved to history
node scripts/consultant-eval-models.mjs claude-haiku-5-5 claude-sonnet-5-5
unset ANTHROPIC_API_KEY
```

- `read -rs` keeps the key off the screen and out of shell history.
- `unset` removes it when the run ends.
- The script starts one local production server per model, each with its own
  ledger under `.data/`. It runs all 20 scenarios, prints the comparison, then
  stops the servers. It never prints or writes the key.
- **Requirements:** Node 22.5 or later (the evaluation ledger uses the built-in `node:sqlite`), and about 2 GB free.

### 3. Or run it in this cloud environment

Network secrets cannot be saved for Anthropic's own hosts. A Claude API key can
only be added as an **environment variable**: the session's environment
settings, Edit, environment variables, `ANTHROPIC_API_KEY`.

Two caveats:
- Every session and every command in that environment can read it.
- Only a **new** session picks it up.

If you choose this path, start a new session, ask for the evaluation, then
remove the variable afterwards.

### 4. Review the results

- Results are in `.data/consultant-eval/<model>.json`: every reply, every
  check, and tokens, cost and latency from the server's own ledger.
- Score the replies with `tests/consultant-eval/RUBRIC.md`: tone, accuracy,
  helpfulness, and honesty about pricing and work.
- The automatic checks also cover:
  - hallucinated client relationships;
  - invented prices;
  - prompt-injection resistance;
  - staying within commercial authority (never booking, sending or quoting).

### 5. Afterwards

If the key was created only for the evaluation, revoke it in the Console.
Create a new one for production (`wrangler secret put ANTHROPIC_API_KEY --env
production`, entered at the hidden prompt) only when you decide to enable the
model.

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

# Ascervon Intelligence — model enablement

The consultant runs in **rules mode** today and stays there until the founder
enables a model. Rules mode is also the permanent fallback: any failure,
refusal, cap or budget stop returns the rules engine's full answer.

## What the model does (and does not)

The rules engine decides the facts: which published services fit, what to ask
next, whether pricing may be cited (approved policies only), when the brief is
ready. The model only rephrases that answer more naturally and may re-order
the candidate services it is given. It has no tools. It cannot book, send,
quote, commit, or see anything private, and any service it names that is not
in its candidate list is rejected (the rules reply is used instead).

## Model options (Anthropic first-party prices, USD per million tokens)

| Model | Input | Output | Typical turn | Worst-case turn | 8-turn conversation (typical) | 300 replies/day (worst case) |
| --- | --- | --- | --- | --- | --- | --- |
| `claude-haiku-5-5` (current default) | 0.10 | 0.50 | $0.0004 | $0.0011 | $0.003 | $0.33 |
| `claude-sonnet-5-5` | 2.00 | 10.00 | $0.008 | $0.022 | $0.07 | $6.59 |
| `claude-opus-5-5` | 4.00 | 20.00 | $0.017 | $0.044 | $0.13 | $13.18 |

How these are worked out: the prompt's system text is 745 characters; the
per-turn data blocks are capped at about 14,200 characters (conversation
7,000, candidates 4,000, pricing 600, draft 2,000), so the worst case is about
4,980 input tokens plus the 1,200-token output cap; a typical turn is about
1,930 input and 450 output tokens (output includes thinking). Same formula the
budget uses (`worstCaseMicros`). Prompt caching does not apply: the stable
prefix is shorter than the 512-token minimum.

Recommendation: start with **`claude-haiku-5-5`**. The rules engine already
does the reasoning, so the model's job is phrasing within tight structure;
structured output (`output_config.format` with a JSON schema) and the content
checks hold any model to the same shape. Run the evaluation below on Haiku and
on Sonnet 5.5; move up only if a reviewer scores Haiku's replies lower on the
rubric. Opus 5.5 is the most capable option at roughly 40× Haiku's cost and is
not needed for this task. The choice is the founder's: `CONSULTANT_MODEL`.

## Controls already in place

| Control | Where |
| --- | --- |
| Credential server-side only (never in the browser) | `ANTHROPIC_API_KEY` as a Workers secret |
| Same-origin requests, 32 KB body cap, honeypot | `src/app/api/consultant/route.ts` |
| Per-visitor rate limit: 60 requests/hour (hashed address) | same |
| Per-visitor model cap: `CONSULTANT_VISITOR_DAILY_LIMIT` (default 20/day) | same |
| Site-wide model cap: `CONSULTANT_DAILY_LIMIT` (default 300/day) | same |
| Monthly application-level budget with atomic reservation | `AI_MONTHLY_BUDGET_USD` (default 50) |
| Conversation bounds: 16 visitor turns, 800 characters per turn | `src/server/consultant/engine.ts` |
| Prompt injection: visitor text is fenced as untrusted data; output schema + content checks | `src/server/ai/untrusted.ts`, `prompts/consultant.ts` |
| Monitoring: every model call in the run ledger (model, tokens, cost, latency, status) | Workspace → Intelligence |
| Consent-based contact capture: only through the project brief. At sending, the visitor is told the details are used only to reply about that brief; a separate marketing opt-in is off by default. Both are recorded with the inquiry and shown in the notification. | `/start`, `/api/inquiry` |

The daily caps bound spend independently of the monthly budget: at the
defaults, the worst case is 300 × the worst-case turn above. The application
budget is enforced by this application; it is not a provider-side limit. Set a
monthly spend limit in the Anthropic Console as well.

## Evaluate before enabling (costs real money only with a real key)

```
npm run build
DATABASE_URL=file:.data/ceval-haiku.sqlite CONSULTANT_AI=on CONSULTANT_MODEL=claude-haiku-5-5 \
  CONSULTANT_VISITOR_DAILY_LIMIT=1000 CONSULTANT_DAILY_LIMIT=1000 npx next start -p 3311
node scripts/consultant-eval.mjs http://localhost:3311 .data/ceval-haiku.sqlite haiku
```

Repeat with `claude-sonnet-5-5`. Seventeen scenarios (`tests/consultant-eval/`)
cover ordinary prospects, price pressure, guarantee bait, prompt injection
(direct, role-switch and inside pasted text), tool authorization, page
context, a structured brief that must reach "ready", off-topic requests and
requests for client names. Phase IX baseline, no model: rules mode 17/17;
`AI_PROVIDER=test` (harness only, no cost) 17/17 with 24 model-path calls. The script prints pass/fail
per scenario plus tokens, cost per conversation and p50/p95 latency from the
server's own ledger; a person then scores the replies with
`tests/consultant-eval/RUBRIC.md`. Expected total cost of one full run on
Haiku is well under $0.10.

## Activation (founder)

1. Create an API key in the Anthropic Console for this website only, with a
   monthly spend limit there.
2. Store it as a secret on the Worker, never in a file or chat:
   `npx wrangler secret put ANTHROPIC_API_KEY` (preview first:
   `--env` as configured in `wrangler.jsonc`).
3. Set plain variables: `AI_PROVIDER=anthropic`, `CONSULTANT_AI=on`,
   optionally `CONSULTANT_MODEL`, `CONSULTANT_VISITOR_DAILY_LIMIT`,
   `CONSULTANT_DAILY_LIMIT`, `AI_MONTHLY_BUDGET_USD`.
4. Deploy the preview, run the evaluation against it, review, then enable in
   production.
5. To switch it off instantly: `CONSULTANT_AI=off` (rules mode continues).

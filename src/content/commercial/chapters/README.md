# Chapters

The section under the film on a `/services/<service>/<industry>` page: the block's title, three chapters, then
"What we measure" (the page's `measures`, as rows). `components/decisions/chapters` draws it.

## Adding a batch

1. Create `chapters-<name>.ts` exporting a `ChapterSet` (`Record<"service/industry", Chapter[]>`).
2. In `index.ts`, add one import and one spread line.
3. Run the decisions e2e (`e2e/decisions.spec.ts`): it checks every converted page has three chapters with three
   different visual types and that every word of each visual is in the server HTML.

## A chapter

| Field    | Rule                                                                                       |
| -------- | ------------------------------------------------------------------------------------------ |
| `kicker` | Always empty now: a paragraph begins on its own words. The component prints nothing for it. |
| `title`  | The h3. Under 10 words, specific to this service in this industry. No closing period.      |
| `body`   | One or two paragraphs, 40–90 words in all.                                                 |
| `visual` | One of the types below. The three chapters on a page use three different types.            |

Write the copy fresh from the page's `angle` paragraphs (`combos*.ts`): the same substance, new sentences. Each
chapter makes one point; together they cover what the angle covered. The visual shows that chapter's point in the
industry's own artifacts, not a generic diagram.

## Visual types

Each type is a piece of printed matter on the page's porcelain, drawn as the thing it would be: `journey` a
timetable, `compare` a proof with a red pencil, `rulebook` a posted sheet, `annotate` a page with notes in its
margin, `route` lines that meet and part, `map` a town plan, `thread` a script, `query` the question set large,
`ledger` a page of an account book, `layers` a ruled register. No panel, no window bar. One line under the three
says they are examples. All text is server-rendered. Inline `Run`s: a plain string, `{ del }` struck, `{ ins }` inserted, `{ hi, n }`
highlighted (n points to an `annotate` note).

| Type       | Fields                                                                                                   | Suits                                                                    |
| ---------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `journey`  | `actor` (a role), `span?`, `steps[3–6]: { label, line, tag? }`                                           | How a customer, patient, lead or payment moves over time.                |
| `compare`  | `artifact`, `before` and `after: { label?, title?, runs }`, `note?`                                      | A rewrite: an ad, a listing, a page section, a post. Mark del and ins.   |
| `rulebook` | `title`, `source?` ("state board rules, the FTC Act…"), `rules[3–5]: { rule, detail?, stamp }`           | Regulated claims and checks. Stamps: passes, fixed, held, not-allowed.   |
| `annotate` | `doc`, `meta?`, `excerpt: { kind: "h" \| "p", runs }[]`, `notes[2–4]: { n, who, text }`                  | A document read closely: a disclosure, a brief, a release note, a reply. |
| `route`    | `title?`, `labels?` (3 column heads), `sources[2–4]`, `decision: { label, line? }`, `outcomes[2–3]: { label, line?, tone?, tag? }` | Where data, leads or requests go, and what a rule lets through.          |
| `map`      | `area`, `center: { label, x, y }`, `radius`, `pins[3–6]: { label, line?, x, y, outside? }`              | Local services: a service area and the places in or out of it.           |
| `thread`   | `channel`, `items[3–5]: { from (a role), text, tag?, tone?, when? }`                                     | Reviews, messages, alerts, approvals arriving.                           |
| `query`    | `surface: "search" \| "assistant"`, `query` (under ~45 characters), `answer?`, `cards[2–4]: { title, text, source, own? }` | Search and AI answers, which sources get cited.                         |
| `ledger`   | `title`, `columns: [left, right]`, `rows[4–6]: { item, left, right, flag? }` (exactly one flagged), `result` | Reconciliation: payments, inventory, claims, payouts. The only numeric type. |
| `layers`   | `title?`, `layers[3–6]: { name, line, tag? }`                                                             | Engineering and systems: where each control or piece lives.              |

Tones: `good`, `hold`, `stop`, `info`. Map coordinates are percentages of the map (x of its width, y of its
height; `radius` in percent of the width); keep pins about 12 apart and away from the centre's label, and inside
roughly 8–92.

## Rules

- **Honesty.** No results, clients, testimonials or prices presented as the company's own. Businesses in a visual are invented: use the
  page's demo business (`demo.identity` in `components/decisions/defs`) where it fits, or a generic one ("Lumber
  yard", "Health publisher"). Domains end in `.example`. Amounts in a `ledger` are illustrative.
- **People are roles.** "Implant dentist", "Privacy officer", "Partner bank, risk reviewer". Never a name.
- **Places are generic.** No real addresses or real businesses on a `map`.
- **Legal and policy claims** are stated carefully ("most state boards", "usually asks for") and match the page's
  angle and FAQs. Do not add a rule the page's own content does not already support; list any new one in the PR.
- **Banned in copy** (e2e checks the page): `%`, "2x"-style multiples, guarantee claims, "trusted by",
  "award-winning", "industry-leading", "best-in-class", "world-class", "cutting-edge", "state-of-the-art",
  "game-changing", "our clients", "we've helped", "proven results", "track record", "studies show",
  "according to", "unlock", "leverage", "supercharge", "seamless".
- **Short words in visuals.** A step's `line`, a rule's `detail`, a layer's `line`: one line at desktop, about
  60 characters. Labels and tags: 1–3 words.
- **Distinct.** Three different types per page, chosen for the service in the industry; do not repeat the hero film's
  scene as a visual.

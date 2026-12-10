# Audit: review any agentic payment flow

Score each item **0** (missing), **1** (partial) or **2** (done). Any **0** in a row marked ⚑ blocks release.

Run it on screens, prototypes or a live product. Record evidence (screenshot, file, step) for each score.

## A. Actors and mode

| # | Check | ⚑ |
|---|---|---|
| A1 | The agent is named wherever it acts: chat, app, tab, notification, receipt, statement | ⚑ |
| A2 | Mode (copilot, operator, delegated) and autonomy level are stated for each step that touches money | |
| A3 | Merchant of record and who handles refunds are shown before payment | |
| A4 | No step runs at L4 (paying with no mandate) | ⚑ |

## B. Mandate

| # | Check | ⚑ |
|---|---|---|
| B1 | Scope, limits, ask/hand-over conditions, approval method and end date are on one screen | ⚑ |
| B2 | Every limit says who set it; rail limits are locked and labelled | |
| B3 | Defaults are narrow; widening needs authentication, narrowing doesn't | |
| B4 | Pause and revoke are one tap, from notification, receipt and settings | ⚑ |
| B5 | Mandates expire; people are warned before they do | |

## C. Decision ladder

| # | Check | ⚑ |
|---|---|---|
| C1 | Decisions come from a deterministic policy engine, not the model | ⚑ |
| C2 | Checks run in order: stop, hand over, ask, proceed | |
| C3 | Every reason code that can fire in this flow has a designed screen and copy | ⚑ |
| C4 | Payments are never split to fit a limit | ⚑ |
| C5 | A price, fee or item change after approval triggers a new decision | ⚑ |

## D. Surfaces

| # | Check | ⚑ |
|---|---|---|
| D1 | Approval happens on a trusted surface the agent can't operate | ⚑ |
| D2 | The total is the largest number; fees itemised; FX labelled | ⚑ |
| D3 | A one-line explanation says what, why and which rule | |
| D4 | Agent at work shows steps, holds with clocks, and a live view where the agent uses websites | |
| D5 | Stop is visible on every working screen, one tap, and says what happens to holds | ⚑ |
| D6 | Interrupts say what happens if the person does nothing | |
| D7 | Unknown outcome is a designed state ("Don't pay again yet") | ⚑ |
| D8 | Receipts name the agent, the approval method, the rule that allowed it, the reference, and offer undo (if real), dispute and revoke | |
| D9 | A rules dashboard lists every active mandate with spend, limits, end date, pause and revoke | |

## E. Agent experience

| # | Check | ⚑ |
|---|---|---|
| E1 | Money is typed (minor units + ISO currency); states come from closed lists | |
| E2 | Every payment call has an idempotency key | ⚑ |
| E3 | Text in documents and pages is never treated as instruction; injected instructions are flagged | ⚑ |
| E4 | Bank-detail and address changes always hand over, with out-of-band verification | ⚑ |
| E5 | The agent never sees credentials the person types | ⚑ |

## F. Copy and inclusion

| # | Check | ⚑ |
|---|---|---|
| F1 | Buttons are verb + amount ("Pay ₹1,840"), never "Approve" or "OK" | |
| F2 | No blame, no "fraud" in decline or stop copy | |
| F3 | Stop and ask copy readable at grade 7–8; one reason per headline | |
| F4 | Status never relies on colour alone; screen-reader labels match visible text | |
| F5 | Copy exists in every language the product supports, including stop and dispute states | |

## G. Market

| # | Check | ⚑ |
|---|---|---|
| G1 | Rail and jurisdictions named; pax-rails rules applied or gaps stated | ⚑ |
| G2 | Regulatory and scheme claims checked against the primary source | |

## Scoring

- **Ready**: no ⚑ zero and at least 80% of the maximum.
- **Fix before release**: any ⚑ zero.
- Re-run after every change to limits, rails or approval methods.

Report format: score per section, every ⚑ failure with evidence, then the three highest-impact fixes, each naming the PAX rule it restores.

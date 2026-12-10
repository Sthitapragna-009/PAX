# The decision ladder

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see SKILL.md).

Every payment an agent proposes goes through one deterministic check, run by the policy engine in the payment app, wallet or bank, not by the AI model. The engine reads the mandate, the rail's limits and the payment intent, and returns a **decision** (`schemas/decision.schema.json`). The interface renders one of four screens from it. [INF]

## 1. Order of checks

```
payment intent
   │
   ├─ 1. STOP?       → don't pay. Tell the person why and what they can do.
   ├─ 2. HAND OVER?  → prepare everything; the person completes it with authentication.
   ├─ 3. ASK?        → pause with one question; approve, change or cancel.
   └─ 4. PROCEED     → within rules: one tap, or automatic with notice (delegated).
```

The first outcome that applies wins. A payment that is both over the limit (hand over) and unusual (ask) is a hand over, and the hand-over screen also shows the ask reason. All matching reasons go in `reasons[]`; the first drives the headline. [INF]

**Never split.** The engine never breaks an amount into smaller payments to fit a limit. A ₹6,248 fare under a ₹5,000 agent limit is handed over, never paid as ₹5,000 + ₹1,248. Splitting would defeat the limit's purpose and the per-transaction caps rails set. [INF]

## 2. Reason codes

The full list with meanings is in `schemas/reason-codes.json`. Each code has copy in `copy/strings.en.json` under `reason.<code>`.

| Outcome | Code | Typical trigger | Screen |
|---|---|---|---|
| **Stop** | `payee_not_allowed` | Payee not on the allowed list | Stop notice + "Add to allowed payees" (goes to rules, needs authentication) |
| | `category_not_allowed` | Outside the mandate's categories | Stop notice + "Pay it yourself" |
| | `budget_exhausted` | Period budget used | Stop notice + spend so far + when it resets |
| | `mandate_expired` / `mandate_revoked` / `mandate_paused` | Mandate not active | Stop notice + "Renew" or "Resume" |
| | `rail_not_permitted` | e.g. person-to-person on a UPI agent profile, which allows merchant payments only | Stop notice + "Pay it yourself" |
| | `payee_unverified` | Payee identity couldn't be checked | Stop notice; never offer a workaround |
| | `risk_blocked` | Risk engine block | Neutral notice; never say "fraud" [INF] |
| | `instruction_conflict`, `outside_schedule` | Conflicts with a standing rule | Stop notice naming the rule |
| | `cooling_off_hold` | Payee bank details changed recently | "Waits until <time>"; confirm the change on a channel you already trust |
| | `document_instruction` | An invoice, email or page addressed the agent | Flag the document; nothing changed or paid; report to security (B2B) |
| | `insufficient_funds` | Not enough in the source account or budget | Show what's available; offer another way to pay |
| **Hand over** | `over_per_payment_limit` | Amount above the per-payment cap | Prepared payment opens on the trusted surface; person pays with PIN/passkey; hold clock visible |
| | `step_up_required` | Rail, issuer or regulator requires strong authentication | Same, naming who requires it |
| | `first_payment_to_payee` | New payee | Same, with payee verification result |
| | `sensitive_change` | Payee bank details, delivery address | Same; for B2B add a cooling-off hold |
| | `credential_entry` | Sign-in or secret needed | Take over; the agent doesn't see what the person types |
| | `second_approver_required` | Maker-checker in B2B | Route to approvers; agent never counts as one |
| | `new_device_or_context` | New device or context | Re-authenticate |
| **Ask** | `amount_unusual` | Above the person's "ask when over N× usual" | Question with the usual amount and history |
| | `price_changed` | Total differs from `agreed_total` | Old vs new total |
| | `item_changed` | Substitution, size, quantity | Show the change |
| | `fees_added`, `currency_conversion` | New charges or FX | Itemised fees; FX rate and markup |
| | `non_refundable_terms` | Strict cancellation | Terms in one sentence before the button |
| | `new_merchant` | First time with this merchant | Merchant identity and verification |
| | `duplicate_suspected` | Looks like a payment already made | Show the earlier payment |
| | `partial_availability` | Part of an order or itinerary unavailable | What's available, what isn't, the cost of each choice |
| | `hold_expiring` | Held price about to lapse | Clock + "Pay now" or "Let it go" |
| | `ambiguous_instruction` | Unclear request | One question, with options |
| | `refund_as_credit` | Merchant offers credit or a voucher instead of money | Offer money back first; credit only with explicit consent (EU261 reform direction) |
| **Proceed** | `within_rules` | Every check passed | Proposal with one tap |
| | `within_rules_auto` | Delegated mandate | Notification after payment, with undo where possible |

## 3. Limit layering

Several layers can cap the same payment. The lowest applicable limit wins, and the screen says which one it was. [INF]

| Layer | Example | "Set by" label |
|---|---|---|
| Regulator / scheme | UPI agent profile: ₹5,000 per payment, ₹15,000 per month [REG, NPCI OC-201B/2025-26; see pax-rails] | "Set by UPI" |
| Issuer / bank | Bank's own daily cap | "Set by your bank" |
| Business policy | Team budget, approval thresholds | "Set by Acme Finance" |
| Platform | A card programme's limits on a platform | "Set by <platform>" |
| Person | "₹10,000 a month for bills" | "Set by you" |
| AI host | Host-level spend caps | "Set by <host>" |
| Merchant | Per-order maximums | "Set by <merchant>" |

Record `set_by` on every limit in the mandate and on every check in the decision.

## 4. Writing the engine

- **Inputs**: mandate (current version), intent, rail limits, period spend, payee verification, risk signals.
- **Outputs**: one decision with ordered reasons, every check with pass/fail, and the next action.
- **Determinism**: same inputs, same decision. Log inputs and outputs; the receipt records the mandate version.
- **Evaluation time**: decide again if anything changes before payment (price, hold, fees). A decision is valid only for the intent it was made on. Mark `expires_at` on the next action. [INF]
- **No model in the loop**: the model may draft the intent and the explanation; it may not produce or edit the decision.
- **Idempotency**: every intent carries an idempotency key so retries can't pay twice. [INF]

## 5. Worked examples

All in `examples/`:

| Example | Outcome | Why |
|---|---|---|
| `01-upi-bill-proceed` | proceed | Saved biller, ₹1,840 under ₹5,000, 1.05× usual |
| `02-bill-spike-ask` | ask | ₹4,380 is 2.5× usual; the person's rule asks above 1.5× |
| `03-flight-handover` | hand over | ₹6,248 is over the ₹5,000 UPI agent limit; seat held 20 minutes |
| `04-b2b-invoice-approval` | hand over (approvers) | Over ₹1 lakh and vendor bank details changed yesterday |
| `05-d2c-price-drop-delegated` | proceed (auto) | Price fell below the person's $130 ceiling; 24-hour undo |

## 6. Testing the ladder

- Write one test per reason code: intent in, expected decision out.
- Test boundaries: exactly at the limit, one minor unit over.
- Test ordering: a case that matches stop and ask must return stop.
- Test staleness: a price change after decision must trigger a new decision.
- Usability-test every screen with the reason that leads to it; people should be able to say in one sentence why the agent stopped or asked. [INF]

## Gaps

- No public spec describes how shipped products order these checks; this ladder is a PAX proposal.
- Usual-amount thresholds (1.5× here) are illustrative; no study yet sets a good default.

# Every combination: business model × use case

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md).

Find your row, then open the flow file. Modes and levels are PAX recommendations [INF] based on what shipped in 2026 and on trust evidence (pax-core `trust-and-evidence.md`). "Outcomes that fire most" tells you which reason-code screens to design first.

**Legend**: Mode C = copilot · O = operator · D = delegated. Level L1 prepare · L2 one tap · L3 within rules.

## 1. Consumers (B2C) and direct-to-consumer brands (D2C)

| Use case | Who sells | Mode / level | Mandate preset | Outcomes that fire most | Rail notes | Flow file |
|---|---|---|---|---|---|---|
| One-off shopping in chat | Marketplace or D2C brand | C / L2 | Shopping | `price_changed`, `fees_added`, `new_merchant`, `within_rules` | Wallet or scoped agent token; UPI agent cap ₹5,000 in India | `b2c-and-d2c-shopping.md` |
| Agent checks out on a website | D2C brand site | O / L1 | Shopping | `credential_entry`, `step_up_required`, `item_changed` | Card with 3-D Secure; WebMCP checkout | `b2c-and-d2c-shopping.md` |
| Price drop / restock auto-buy | Marketplace or brand | D / L3 | Price watch | `within_rules_auto`, `fees_added`, `item_changed` | One-time scoped card; undo window | `b2c-and-d2c-shopping.md` |
| Grocery / food re-order | Quick-commerce, restaurant platform | C / L2 | Groceries | `item_changed` (substitutions), `fees_added` | UPI, wallet, cash on delivery | `b2c-and-d2c-shopping.md` |
| Utility and phone bills | Biller (via aggregator such as BBPS) | C / L2, or D / L3 for stable bills | Bills | `amount_unusual`, `within_rules`, `budget_exhausted` | UPI agent profile; e-mandates with 24 h pre-debit notice in India | `subscriptions-and-bills.md` |
| Subscription start | Service | C / L2 to set up the mandate; renewals then run D / L3 | Subscriptions | `step_up_required` (mandate setup), `non_refundable_terms` | E-mandate; card on file | `subscriptions-and-bills.md` |
| Subscription renewals | Service | D / L3 | Subscriptions | `within_rules_auto`, `price_changed` (price rise) | Pre-debit notice; opt-out of one debit (India) | `subscriptions-and-bills.md` |
| Cancel or renegotiate a subscription | Service | D with a confirm / L2 | Subscriptions | `credential_entry`, `ambiguous_instruction` | No payment; "in progress with provider" state | `subscriptions-and-bills.md` |
| Returns, refunds, disputes | Merchant of record | C / L1 | — | `duplicate_suspected` | Refund timelines by rail | `after-purchase.md` |
| Paying for a family member (they or their agent buy from your account) | Any merchant | D / L3 within your caps, or C / L1 with your PIN each time | Family | `within_rules_auto`, `over_per_payment_limit`, `budget_exhausted` | UPI Circle full or partial delegation: ₹5,000 a payment, ₹15,000 a month | `paying-for-others.md` |
| Person-to-person (splitting, gifting) | — | C / L1 only | — | `rail_not_permitted` on UPI agent profiles | UPI agent profiles allow merchant payments only | `travel-itineraries.md` (splitting) |

## 2. Bookings and travel

| Use case | Who sells | Mode / level | Mandate preset | Outcomes that fire most | Rail notes | Flow file |
|---|---|---|---|---|---|---|
| Restaurant table with deposit | Restaurant platform | C / L2 | Bookings | `non_refundable_terms`, `within_rules` | Small deposits suit Reserve Pay (India) | `bookings.md` |
| Appointment (salon, clinic) | Provider | C / L2 | Bookings | `non_refundable_terms` | Pay-later common | `bookings.md` |
| Event tickets | Ticketing platform | O / L1 | Bookings | `hold_expiring`, `fees_added`, `credential_entry` | Timed queues; strict refunds | `bookings.md` |
| Ride / cab | Ride platform | D / L3 | Rides | `price_changed` (surge), `within_rules_auto` | UPI Reserve Pay block up to ₹10,000 / 90 days | `bookings.md` |
| Hotel | Hotel or travel site (merchant of record) | C / L2 | Trips | `non_refundable_terms`, `price_changed` | Google AI Mode hands to "Continue on Google" + Google Pay | `bookings.md` |
| Single flight | Airline or travel site | O / L1 | Trips | `over_per_payment_limit` (India), `hold_expiring`, `price_changed` | Hold clocks; UPI travel limit ₹5 lakh but agent cap ₹5,000 | `travel-itineraries.md` |
| Multi-part itinerary | Several merchants | C or O / L2 (one approval for the held total) | Trips | `partial_availability`, `hold_expiring`, `price_changed` | No atomic booking; state the failure plan | `travel-itineraries.md` |
| Group trip, shared costs | Several merchants | C / L2 | Trips (group) | `rail_not_permitted` for P2P; `partial_availability` | Collect shares after booking | `travel-itineraries.md` |
| Disruption: delay, rebooking, refund claim | Airline | D (watching) / L1–L2 | Trips | `ambiguous_instruction`, `non_refundable_terms` | DGCA, EU261, US DOT rules | `travel-itineraries.md` |

## 3. Businesses (B2B)

| Use case | Who pays | Mode / level | Control model | Outcomes that fire most | Rail notes | Flow file |
|---|---|---|---|---|---|---|
| Procurement request | Company | C / L1–L2 | Agent prepares, human approves | `second_approver_required`, `new_merchant`, `category_not_allowed` | Virtual card or PO | `b2b.md` |
| Accounts payable (invoices) | Company | D (background) / L1–L2; L3 only for small routine bills | Agent prepares, human approves | `sensitive_change` (bank details), `duplicate_suspected`, `second_approver_required` | ACH, RTP, NEFT/RTGS, virtual cards | `b2b.md` |
| Employee's agent buys with a card | Company | C or D / L2–L3 | Agent with own credential | `budget_exhausted`, `category_not_allowed`, `within_rules` | Agent card scoped to merchant, amount, expiry | `b2b.md` |
| Bulk payouts, payroll, vendor batches | Company | C / L1 | Agent prepares, human approves | `second_approver_required`, `step_up_required` (OTP) | Batch file; maker-checker | `b2b.md` |
| Business travel | Company | C / L2 | Policy-bound | out-of-policy → `second_approver_required` | Corporate card, travel management company | `b2b.md`, `travel-itineraries.md` |
| SaaS subscriptions for a team | Company | D / L3 | Agent with own credential | `price_changed`, `budget_exhausted`, a single-use card can't take repeat charges (`b2b.card.recurring_blocked`) | A separate subscription card from the admin | `b2b.md` (agent card flow) |

## 4. Platforms (B2B2C) and marketplaces

| Use case | Who acts for whom | Mode / level | Outcomes that fire most | Key design need | Flow file |
|---|---|---|---|---|---|
| Platform issues agent cards to its business customers | Platform → business → agent | C or D / L2–L3 | `budget_exhausted`, `category_not_allowed` | "Who is acting for whom" chain on every screen | `b2b2c-and-marketplaces.md` |
| Business's agent pays a consumer merchant for an end user | Business → agent → end user | C / L2 | `step_up_required`, `new_merchant` | Name the licensed provider; consent from the end user | `b2b2c-and-marketplaces.md` |
| Agent buys on a marketplace | Shopper → agent → marketplace seller | C / L2 | `new_merchant`, `item_changed` | Seller identity distinct from marketplace | `b2b2c-and-marketplaces.md` |
| Marketplace seller payouts | Marketplace → seller | C / L1 | `sensitive_change`, `second_approver_required` | Payout accounts verified; holds explained | `b2b2c-and-marketplaces.md` |

## 5. Picking the mode quickly

```
Is the payment repeated, similar in size each time, and low-risk?
  yes → Delegated (L3) with hard limits, notice and undo
  no  → Does the agent need to use websites or apps the person would otherwise use?
          yes → Operator (L1): hand over at payment
          no  → Copilot (L2): one tap on a trusted surface
Is it a business payment over policy thresholds?
  yes → Agent prepares; approver chain decides (L1)
```

## Gaps

- Shipped evidence is thin for B2B2C agent flows, payroll and insurance; those rows rely more on inference.
- No product yet collects each traveller's share at checkout; splitting rows assume collection after booking.

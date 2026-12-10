---
name: pax-flows
description: Step-by-step agentic payment flows for every business model and use case, built on the PAX framework. Covers B2C and D2C shopping (copilot checkout, operator checkout on websites, price-drop auto-buy, grocery re-orders), bills and subscriptions (BBPS, e-mandates, cancelling and renegotiating), returns, refunds and disputes after an agent bought, single bookings (tables, appointments, tickets, rides, hotels), multi-part travel itineraries (holds and clocks, failure plans, group splits, disruptions), paying for someone else (UPI Circle, family members and their agents), B2B (procurement, accounts payable, agent cards, payouts, business travel, admin consoles) and B2B2C platforms and marketplaces. Each flow lists actors, mandate, happy path, decision points, states, failure cases, copy keys, data objects and shipped examples. Use with pax-core when designing or reviewing any flow where an agent prepares or makes a payment.
---

# pax-flows

The same agent pattern looks different when a family pays a bill, a brand sells shoes, an airline holds a seat or a finance team pays a supplier. This skill is the flow library.

Always load **pax-core** first (actors, modes, decision ladder, surfaces). Load **pax-rails** for the rail and market, and **pax-copy** for wording.

## How to use this skill

1. **Find the row** in `references/matrix.md`: business model × use case gives the mode, level, mandate preset, the outcomes that fire most and the flow file.
2. **Open the flow file** and follow its template: actors, mandate, happy path, decision points, states, failure cases, copy keys, data objects, shipped examples.
3. **Design every state listed**, not just the happy path.
4. **Validate data** against the PAX schemas and pull wording from the copy library (`schemas/` and `copy/` in the repo, bundled inside each skill zip).
5. **Run the pax-core audit.**

| Reference | Load it for |
|---|---|
| `references/matrix.md` | Every combination of business model and use case, with recommended mode and the flow to use |
| `references/b2c-and-d2c-shopping.md` | Copilot checkout, operator checkout on websites, price-drop and restock auto-buy, grocery and food re-orders, what D2C brands must expose to agents |
| `references/subscriptions-and-bills.md` | Bill payment, BBPS, e-mandates and pre-debit notices, subscription setup, cancelling and renegotiating, unusual bills |
| `references/after-purchase.md` | Order tracking, returns, refunds, cancellations, disputes and chargebacks when an agent bought; liability |
| `references/bookings.md` | Restaurant tables, appointments, event tickets, rides, hotels |
| `references/travel-itineraries.md` | Flights and multi-part trips: three clocks, hold fees, failure plans, partial failure, schedule changes, group splits, business travel, India, EU and US refund rules |
| `references/paying-for-others.md` | One person's money, another person's purchase: UPI Circle full and partial delegation, family members and their agents, receipts to both, who set the limit |
| `references/b2b.md` | Procurement, accounts payable, agent cards, bulk payouts, business travel, admin consoles, prompt injection in invoices |
| `references/b2b2c-and-marketplaces.md` | Platforms issuing agent credentials, embedded finance, marketplaces, seller payouts, the "acting for whom" chain |

## Rules that apply to every flow

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]**.

1. **Agents prepare; people or policies release money.** Every shipped 2026 flow kept a human confirm or a pre-signed rule at the moment of payment. [PRAC]
2. **Name the merchant of record** before payment. Refunds and support usually stay with them. [PRAC]
3. **Hold what can be held, pay last,** and show every clock. [INF]
4. **State the failure plan and its cost before payment** in multi-part flows; no shipped product books several merchants all-or-nothing. [PRAC/INF]
5. **Sensitive changes always hand over**: payee bank details, delivery address, sign-ins. [INF]
6. **In B2B, the agent never approves and never counts as an approver.** The requester never approves their own request. [PRAC]
7. **Show who is acting for whom** in B2B2C chains: platform, business, agent, person. [INF]
8. **Never call a non-refundable fee a deposit.** The US FTC's $35M settlement with Hopper (July 2026) covered its fee practices, including calling a non-refundable fee a deposit. [REG]

This skill is design guidance, not legal or compliance advice.

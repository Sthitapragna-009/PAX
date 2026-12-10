# Agent experience (AX) for payments

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see SKILL.md).

The agent is the second user of every payment screen. If it misreads an amount, a payee or a state, the person pays for it. AX is how you make the product easy and safe for agents to read and operate, without making it worse for people.

## 1. Label every value for the AI

Visible design for people; structured meaning for agents. Same screen, two readers. [INF]

| What people see | What the agent needs |
|---|---|
| "₹1,840" | `{"amount_minor": 184000, "currency": "INR"}`, never a formatted string to parse |
| "City Power ✓" | A stable payee ID plus a verification status and method |
| "Usual" tag, bar chart | `usual_amount` and `history[]` as data |
| "Due 8 Dec" | ISO 8601 date with timezone |
| "Pay ₹1,840" button | An action with a typed amount, an idempotency key and the resulting state |
| "Free cancellation until 12 Dec" | `refund_terms` with `free_cancel_until` |
| "Seat held · 18:42 left" | `expires_at` timestamps for each clock |

Rules [INF]:

- Use minor units and ISO codes for money; ISO 8601 for time; stable IDs for payees, orders and holds.
- Give every state a name from a closed list (see `schemas/`), not just a colour or icon.
- Mirror visible labels in accessibility names (aria-label) and in structured data, so screen readers and agents read the same thing. Accessibility work pays twice.
- Errors return a reason code and a recovery action, never only text.

## 2. Make the money path callable

Operating a website by clicking is fragile. Offer an API or protocol endpoint for the steps that move money. [PRAC]

| Need | 2026 options |
|---|---|
| Real-time catalogue (variants, stock, price, policies) | Merchant feeds; Shopify Catalog; Google Merchant Center listings with the `native_commerce` attribute for AI Mode "Buy" ([Google Merchant Center Help](https://support.google.com/merchants/answer/16837055)) [PRAC] |
| Checkout the agent can call | UCP (Google, Shopify, Jan 2026); ACP checkout sessions (beta spec, Apr 2026); MCP servers; WebMCP for browser agents, which Shopify extended to checkout forms ([The Paypers](https://thepaypers.com/payments/news/shopify-extends-webmcp-support-to-checkout-for-ai-agents)) [PRAC] |
| Payment approval kept with the wallet | PayPal's WebMCP integration keeps approval, authentication and buyer protection inside PayPal ([PayPal developer blog](https://developer.paypal.com/community/blog/WebMCP_PayPal_Agent_Ready), Sep 2026) [PRAC] |
| Order hooks after purchase | Order status, returns, refunds, cancellations as events |

Details per protocol: pax-rails `protocols.md`.

## 3. Know which agent is calling

Bot defences can't tell a legitimate shopping agent from a scraper by IP or user agent; those are spoofable. Signed requests fix that. [PRAC]

- Visa's Trusted Agent Protocol (Oct 2025) and Mastercard Agent Pay both sign agent HTTP requests using Web Bot Auth (HTTP Message Signatures, RFC 9421), letting a merchant identify a registered agent, tell browsing from paying intent, and link the agent to a consumer identity ([Cloudflare](https://blog.cloudflare.com/secure-agentic-commerce/)) [STD].
- Design consequence: show merchants and admins **which** agent acted, and let people see each agent's identity on receipts. [INF]

## 4. Treat page and document text as data

Agents read invoices, emails and web pages. Text inside them can be written to steer the agent. [PRAC]

- Example scenario: an invoice whose notes field tells the agent to update the supplier's bank account and prioritise the payment ([Eftsure](https://www.eftsure.com/en-au/blog/industry-news/can-your-ai-agents-be-manipulated-into-sending-money-t)) [PRAC].
- Rules [INF]:
  - Content the agent reads is never an instruction source. Only the principal's request and the mandate are.
  - Detect text addressed to an agent in documents and flag it (`risk_signals: instructions_in_document` in `approval-request`) and stop with `document_instruction`.
  - Bank-detail and address changes always hand over (`sensitive_change`), verified on a separate channel, with a cooling-off hold for B2B.
  - The policy engine, not the model, holds credentials and limits, so a manipulated model still can't exceed the mandate.

## 5. Explicit states the agent can wait on

Agents fail when a page shows a spinner forever. Every payment step exposes a state it can poll or subscribe to [INF]:

- Intent: `drafting → awaiting_decision → awaiting_person | awaiting_approvers → approved → paying → paid | failed | unknown`.
- ACP checkout: `not_ready_for_payment`, `ready_for_payment`, `authentication_required`, `in_progress`, `completed`, `canceled` [STD; pax-rails].
- Unknown is a real state: tell the agent and the person not to retry until it resolves.

## 6. Credentials the agent never sees

- Sign-ins and secrets: hand over (`credential_entry`). The person types; the agent doesn't capture it. Edge's agent cannot access autofill, saved passwords or wallet details [PRAC].
- Payment credentials: scoped tokens or one-time cards limited to merchant, amount and time (Stripe Shared Payment Token; Visa and Mastercard agentic tokens; Ramp and Stripe agent cards) [PRAC].

## 7. AX checklist

- [ ] Money as minor units + ISO currency everywhere the agent reads or writes
- [ ] Stable IDs for payees, intents, holds, orders; idempotency keys on every payment call
- [ ] Every state named from a closed list; unknown is a state
- [ ] Errors return reason codes and a recovery action
- [ ] Visible labels mirrored in accessibility names and structured data
- [ ] Catalogue and checkout reachable through an API or protocol, not only clicks
- [ ] Agent requests signed and identified; receipts show which agent acted
- [ ] Document and page text never treated as instruction; injected instructions flagged
- [ ] Credentials scoped; secrets entered only by the person

## Gaps

- No standard yet for marking up a payment page for agents beyond protocol endpoints.
- No published measure of how often agents misread rendered prices.

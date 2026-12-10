# Agent payment protocols

Status as of 4 Dec 2026. Tags: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (Source types: see pax-core SKILL.md).

Method: the AP2 spec and type files, the ACP RFCs and changelogs, Stripe docs and the Visa TAP README were read directly. Items marked *(secondary)* come from analysts or press and were not checked against a primary page. "Shipped" means live; "announced" means stated, not verified as live.

None of these protocols is a payment rail. They carry consent, identity and checkout data on top of cards, wallets, bank transfers or stablecoins [INF].

## At a glance

| Protocol | Owner | Status (Dec 2026) | Agent may | Human must |
|---|---|---|---|---|
| AP2 v0.2 | FIDO Alliance (from Google) | Evolving spec; no public production volume | Sign closed mandates inside an open mandate (not-present mode) | Sign a closed mandate (present) or approve constraints (not present) on a trusted surface |
| ACP | OpenAI and Stripe | Beta spec, latest 2026-04-17 | Drive a checkout session; pay with a one-time delegated token | Complete 3DS or sign-in when the session asks |
| UCP (Google) | Google | Shipped to select merchants, early access; US (Jan 2026) and Canada (Nov 2026) | Fill the cart and checkout | Confirm "Review your order" with Google Pay |
| Visa Intelligent Commerce + TAP | Visa | Live transactions in Europe from Jul 2026 | Present a signed agent identity; request a credential per purchase | Confirm each purchase instruction with a Payment Passkey |
| Mastercard Agent Pay + Verifiable Intent | Mastercard | Live in the US (Citi and U.S. Bank cardholders first, Oct 2025; all US cardholders enabled by 28 Nov 2025); global rollout from 2026; Verifiable Intent v0.1 | Use agentic tokens scoped by merchant, amount, time | Authenticate with a passkey; intent bound into a VI record |
| PayPal agentic services | PayPal | Shipped (Oct 2025), merchant access by request | Prepare the purchase on an AI surface | Approve inside PayPal |
| Stripe Issuing for agents | Stripe | Announced 29 Apr 2026; GA vs preview unclear | Spend on its own virtual card within card controls | Set controls (business) or approve each spend in Link (consumer) |
| x402 | x402 Foundation (Linux Foundation) | Operational 14 Jul 2026 | Pay per request from a stablecoin wallet | Usually nothing per payment; funds the wallet |

## 1. AP2 (Agent Payments Protocol) v0.2

- The v0.2 spec titles itself "Agentic Payment Protocol (v0.2)" [STD] ([AP2 spec v0.2](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md)).
- v0.1 (Sep 2025) used Intent, Cart and Payment Mandates. v0.2 (28 Apr 2026) replaces them with **Checkout Mandates** (what is bought) and **Payment Mandates** (the payment), each **open** or **closed**, plus signed Receipts [STD] ([AP2 spec v0.2](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md), 28 Apr 2026).
- Google gave AP2 to the FIDO Alliance with v0.2 [PRAC] ([FIDO Alliance](https://fidoalliance.org/google-donates-agent-payments-protocol-to-fido-alliance/), 29 Apr 2026). A FIDO Agentic Authentication working group took AP2 and Mastercard Verifiable Intent as first inputs *(secondary)* [PRAC] ([Stellagent](https://stellagent.ai/insights/passkeys-agentic-commerce-authorization), Apr 2026). One source dates the contribution to May 2026 *(secondary)* ([Chargeflow](https://www.chargeflow.io/fr/blog/agentic-commerce-chargebacks-liability)); the dates conflict.
- Mandates are SD-JWTs with versioned `vct` identifiers such as `mandate.checkout.open.1`; matching is exact [STD] ([AP2 spec](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md), Apr 2026).

**Roles (five)** [STD] ([AP2 spec](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md), Apr 2026)

| Role | Job | PAX actor |
|---|---|---|
| Shopping Agent | Finds and assembles; treated as a potential attacker | Agent |
| Credential Provider | Scopes the payment credential | Rail / issuer (wallet) |
| Merchant | Inventory, price, discount integrity | Merchant / payee |
| Merchant Payment Processor | Processes payment | Rail / issuer |
| Trusted Surface | Gets informed consent before a mandate is signed | Policy engine + approval surface |

The Trusted Surface "MUST be non-agentic", and all validation runs in deterministic code [STD] ([AP2 spec](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md), Apr 2026). This is PAX rules 5 (trusted surface) and 6 (rules outside the model).

**Modes** [STD] ([AP2 spec](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md), Apr 2026)

| | Human Present (direct) | Human Not Present (autonomous) |
|---|---|---|
| Person approves | The closed checkout and its payment | A set of constraints (open mandates) |
| Who signs closed mandates | The person, on the trusted surface | The agent, with its own Agent Key |
| Binding | – | Open mandate carries the agent's public key (`cnf`); `exp` as short as the task allows |
| Re-use | – | No new open mandate until the previous one returns a rejection receipt |
| Verifier sees | Closed mandates | Closed mandates (always) |
| PAX mode | Copilot, L2 | Delegated, L3 |

The spec notes that human-present flows can often be replaced by a normal e-commerce checkout [STD]. Agent-to-agent delegation is out of scope [STD].

**Open-mandate constraints** [STD] ([payment_mandate.md](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/payment_mandate.md), [checkout_mandate.md](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/checkout_mandate.md), Apr 2026)

| Constraint | Meaning |
|---|---|
| `payment.amount_range` | min/max with currency |
| `payment.budget` | running total ≤ max, used with recurrence |
| `payment.agent_recurrence` | `frequency` (e.g. MONTHLY), `max_occurrences` |
| `payment.allowed_payees` / `allowed_payment_instruments` / `allowed_pisps` | who can be paid, with what, through which initiator |
| `payment.execution_date` | `not_before` / `not_after` |
| `payment.reference` | binds to the open Checkout Mandate |
| `checkout.allowed_merchants` | merchant allow-list |
| `checkout.line_items` | acceptable items and quantities |

A closed Payment Mandate carries `transaction_id`, `payee`, `payment_amount` (minor units) and `payment_instrument`. A closed Checkout Mandate wraps a merchant-signed `checkout_jwt` with `order_id`, `merchant`, `line_items`, `total_price` [STD].

**Receipts and disputes.** The merchant must return a Checkout Receipt and a signed Payment Receipt goes to the agent, credential provider and network; a failure receipt carries the error [STD]. Mandates plus receipts give dispute evidence (hash checks), but the dispute procedure and liability split are out of scope [STD] ([AP2 spec](https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md); [DeepInspect](https://www.deepinspect.ai/blog/agent-payments-protocol-ap2), 2026). A merchant can return `unresolved_constraint` to pull the person back in [STD] ([AP2 flows](https://ap2-protocol.org/ap2/flows/index.md), 2026).

**What it means for the UI** [INF]: build two screens, a constraint editor (payees, amount range, budget, recurrence, window, items, expiry) and a closed-mandate approval sheet rendered by non-agentic code. Show mandate state: active → used → receipt (accepted or rejected).

## 2. ACP (Agentic Commerce Protocol)

- Apache-2.0 beta, maintained by OpenAI and Stripe. Versions 2025-09-29 to 2026-04-17; the last added Cart, Feed, Orders, Delegate Authentication (3DS2) and an MCP binding [STD] ([ACP README](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol); [changelog 2026-04-17](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/changelog/2026-04-17.md)).

**Checkout session `status`** [STD] ([rfc.agentic_checkout.md](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/rfcs/rfc.agentic_checkout.md), v2026-01-16)

`not_ready_for_payment` · `ready_for_payment` · `authentication_required` · `in_progress` · `completed` · `canceled`. In `authentication_required` the client must return an `authentication_result`, or the server answers `requires_3ds`. Error codes include `payment_declined`, `requires_sign_in` and `requires_3ds` [STD] ([rfc.agentic_checkout.md](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/rfcs/rfc.agentic_checkout.md)). `intervention_required` means the agent can't do a step the merchant enforces [STD] ([changelog 2026-01-30](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/changelog/2026-01-30.md)).

**Order `status`** (2026-04-17): `created`, `confirmed`, `manual_review`, `processing`, `shipped`, `delivered`, `canceled`, with `adjustments[]` for refunds, credits, returns, disputes and chargebacks. Carts have no status lifecycle [STD] ([changelog 2026-04-17](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/changelog/2026-04-17.md)).

**Delegated payment Allowance** [STD] ([rfc.delegate_payment.md](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/rfcs/rfc.delegate_payment.md), 2026): `reason` (must be `one_time`), `max_amount` (minor units), `currency`, `checkout_session_id`, `merchant_id`, `expires_at`. The token dies at `expires_at`. Multi-use tokens and refunds are out of scope.

**Stripe Shared Payment Token (SPT)** [PRAC] ([Stripe docs](https://docs.stripe.com/agentic-commerce/concepts/shared-payment-tokens.md?agent-seller=agent), preview API 2026-09-30)

| SPT status | Meaning | Webhook |
|---|---|---|
| `active` | Usable within `usage_limits` (currency, max_amount, expires_at), one seller | `.active` |
| `requires_action` | 3DS or bank UI needed; agent surface must show it | `.requires_action` |
| `deactivated` | Terminal: consumed, expired or revoked (`deactivated_reason`) | `.used`, `.deactivated` |

The agent can revoke an SPT. SPTs work for cards, Link, Apple Pay, Google Pay, Klarna and Affirm; for Affirm and Klarna the buyer must navigate and confirm. Available in the US, Canada and listed European countries [PRAC]. SPTs began carrying Mastercard agentic tokens on 3 Mar 2026 *(secondary)* [PRAC] ([atlas.merces.ai](https://atlas.merces.ai/p/mastercard-agent-pay/)).

**OpenAI's March 2026 change.** On 24 Mar 2026 OpenAI let merchants use their own checkout and refocused ChatGPT on discovery [PRAC] ([agenticcommerceprotocol.info](https://agenticcommerceprotocol.info/instant-checkout); [Swell](https://www.swell.is/content/agentic-commerce-protocol-explained)). The pullback was public by early March 2026 ([Digital Commerce 360](https://www.digitalcommerce360.com/2026/03/06/openai-shifts-checkout-plans-agentic-commerce-strategy/), 6 Mar 2026) and confirmed on 24 Mar; other dates (launch 29 Sep 2025, 4% fee late Jan 2026) vary between sources, and the current Instant Checkout scope was not verified on an OpenAI page [PRAC] ([INITE](https://inite.ai/en/blog/agentic-commerce-after-instant-checkout); [GaaS News](https://gaasnews.com/platforms/agentic-commerce-chatgpt-setback/)).

**What it means for the UI** [INF]: ACP's statuses are a ready status vocabulary. `authentication_required` and `requires_action` are hand-over states; the bank UI must appear on screen. After March 2026 many ChatGPT purchases are hand-offs to the merchant's own checkout.

## 3. UCP and Google checkout

- Announced 11 Jan 2026, designed to work with AP2. Checkout uses Google Pay with methods and addresses from Google Wallet [PRAC] ([TechCrunch](https://www.techcrunch.com/2026/01/11/google-announces-a-new-protocol-to-facilitate-commerce-using-ai-agents/); [Merchant Center help](https://support.google.com/merchants/answer/16837055)).
- US only for participating merchants at launch; only listings with `native_commerce` show "Buy" [PRAC] ([Merchant Center help](https://support.google.com/merchants/answer/16837055), 2026). Canada added 4 Nov 2026 [PRAC] (per the UI patterns report).
- The checkout example shows status `ready_for_complete`; the full status enum was not found [STD] ([Google Developers Blog](https://developers.googleblog.com/en/under-the-hood-universal-commerce-protocol-ucp/), 11 Jan 2026).
- Flow ends on a pre-filled **"Review your order"** sheet; orders appear in "My orders" [PRAC] ([9to5Google](https://9to5google.com/2026/01/11/gemini-ai-mode-checkout/), 11 Jan 2026).

**What it means for the UI** [INF]: a copilot flow at L2. The Google Pay sheet is the trusted surface; the merchant stays merchant of record.

## 4. Visa Intelligent Commerce, Trusted Agent Protocol, Payment Passkey

- **TAP** (14 Oct 2025, with Cloudflare): the agent signs HTTP requests (RFC 9421) with timestamp, session ID, key ID and algorithm, bound to the domain and to browse vs pay. It can carry consented identifiers such as PARs and loyalty numbers [STD] ([visa/trusted-agent-protocol](https://github.com/visa/trusted-agent-protocol)).
- **VIC API** *(secondary)*: enrol a card, then create, update, cancel and confirm purchase **instructions**; the person confirms an instruction with a **Visa Payment Passkey** before the agent asks for credentials [STD] ([atlas.merces.ai](https://atlas.merces.ai/orbit/visa-intelligent-commerce/), checked 11 Oct 2026).
- Payment Passkey links tokens to the person's device passkey [PRAC] ([Visa 10-K](https://www.sec.gov/Archives/edgar/data/1403161/000140316126000134/v-20260930.htm), FY ending 30 Sep 2026). Visa says no party sees the biometrics [PRAC] ([PaymentExpert](https://paymentexpert.com/2026/07/07/visa-preparing-agentic-commerce/), 7 Jul 2026).
- Live European purchases, all passkey-authenticated to support SCA, from 2 Jul 2026 *(secondary)* [PRAC] ([agenticcommerceprotocol.info](https://agenticcommerceprotocol.info/analysis/visa-europe-agentic-commerce-tap-passkeys)).

**What it means for the UI** [INF]: one passkey step per instruction. Show the instruction's limits in the passkey prompt context; TAP is invisible to the person but lets merchants stop blocking the agent.

## 5. Mastercard Agent Pay and Verifiable Intent

- **Live.** Announced Sep 2025 ([Mastercard](https://www.mastercard.com/us/en/news-and-trends/press/2025/september/mastercard-unveils-new-tools-and-collaborations-to-power-smarter.html), 10 Sep 2025). On the Oct 2025 earnings call the CEO said the first agentic transaction had run on the network and Citi and U.S. Bank cardholders could use Agent Pay [PRAC] ([Digital Commerce 360](https://www.digitalcommerce360.com/2025/10/31/mastercard-agentic-commerce-is-here/), 31 Oct 2025). All US cardholders were to be enabled by 28 Nov 2025, with global deployment after [PRAC, secondary] ([American Banker](https://www.americanbanker.com/payments/news/mastercard-adds-agentic-ai-technology-ahead-of-black-friday)). First authenticated agentic transaction in India: New Delhi, June 2026 [PRAC, secondary] ([Reuters via Deccan Chronicle](https://www.deccanchronicle.com/technology/india-preparing-framework-to-let-ai-agents-make-small-upi-payments-without-approval-1983986), 1 Sep 2026).
- **Agent Pay Trust Framework** (30 Sep 2026): identity, intent, controls, execution and intelligence signals that tell banks and merchants when an agent is involved and what it was asked to do. Mastercard's own example is a trip planner that books flight, hotel and transport with a single approval [PRAC] ([Mastercard](https://www.mastercard.com/europe/en/news-and-trends/press/2026/september/new-trust-and-intelligence-services.html)). Mastercard projects one in 10 consumers routinely using agents to buy by 2030 [PRAC].
- **Verifiable Intent** (5 Mar 2026, with Google, open source) binds verified identity, the instructions given to the agent and the resulting transaction into one record [STD] ([FIDO Alliance](https://fidoalliance.org/mastercard-ai-payments-passkeys-fido-alliance/), 16 Apr 2026).
- *(secondary)* Agentic tokens can be scoped by merchant, amount or time. VI fields include `amount_range`, `budget`, `allowed_merchants`, `allowed_payees`; L3 layers live at most one hour. VI 0.1 has no revocation protocol and leaves disputes out of scope [STD] ([atlas.merces.ai](https://atlas.merces.ai/p/mastercard-agent-pay/), 2026).

**What it means for the UI** [INF]: passkeys prove who approved; VI proves what was approved. Show both a readable intent summary and the identity step. Revocation must be built by the issuer or app, not the protocol.

## 6. PayPal

- 28 Oct 2025: "agent ready" and "store sync"; the merchant stays merchant of record [PRAC] ([PayPal newsroom](https://newsroom.paypal-corp.com/2025-10-28-PayPal-Launches-Agentic-Commerce-Services-to-Power-AI-Driven-Shopping)).
- Approval, authentication and buyer protection stay inside PayPal; the buyer approves [PRAC] ([PayPal developer blog](https://developer.paypal.com/community/blog/WebMCP_PayPal_Agent_Ready), 16 Sep 2026).

**What it means for the UI** [INF]: copilot, L2. The PayPal sheet is the trusted surface; name PayPal Buyer Protection in the receipt.

## 7. Stripe Issuing for agents and Link

- Announced 29 Apr 2026: one virtual card per agent with spend limits, merchant category controls, custom authorisation rules, single-use cards and `agent_id` / `task_id` metadata. GA vs private preview is unclear [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/agents); [Nevermined](https://nevermined.ai/blog/stripe-issuing-review), 19 Aug 2026).
- Card controls stay in force for payments funded through an SPT [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/agents/programmatic-checkout), 2026).
- Link (consumer): connect the agent by OAuth, approve each spend request in Link after a notification; the agent never sees raw credentials. Limits and "pre-authorize" modes are planned [PRAC] ([Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay), 29 Apr 2026).

**What it means for the UI** [INF]: per-agent cards make "spend per agent" and per-agent revoke natural. Label card controls as set by the business or issuer.

## 8. x402

- Coinbase contributed x402 to the Linux Foundation (2 Apr 2026); operational 14 Jul 2026 [PRAC] ([Linux Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications)).
- HTTP 402 plus a wallet signature; usually USDC on Base; batch vouchers since May 2026 [PRAC] ([Decrypt](https://decrypt.co/382551/what-is-x402-how-ai-agents-pay-with-crypto), Nov 2026).
- Usage figures conflict: about $42M total to 1 Nov 2026 (Decrypt) vs "$50 billion" (Solana webinar). Treat the second as unreliable [RES].
- An AP2 x402 extension is reported with conflicting dates *(secondary)* ([Refonte Learning](https://www.refontelearning.com/blog/agentic-commerce-ai-agent-payment-protocols)).

**What it means for the UI** [INF]: no per-payment human step, so the wallet balance is the hard limit. Show a funded budget, a running spend log and a pause, not an approval card.

## 9. Mapping to PAX schemas

| Protocol object | PAX schema and field |
|---|---|
| AP2 open Checkout Mandate | `mandate.scope.allowed_payees` (← `allowed_merchants`), `scope.categories` (← `line_items`) |
| AP2 open Payment Mandate | `mandate.limits[]` (← `amount_range.max` per payment; `budget` per period), `payment_method` (← `allowed_payment_instruments`), `valid_from`/`valid_until` (← `execution_date`, `exp`), `agent` (← `cnf` key) |
| AP2 closed Checkout Mandate | `payment-intent.payee`, `line_items`, `totals.total` |
| AP2 closed Payment Mandate | `payment-intent.payment_method`; `receipt.approved` (person or agent key) |
| AP2 Checkout / Payment Receipt | `receipt` (`rail_reference`, `status`); a rejection receipt → `payment-intent.status = failed` |
| ACP checkout session | `payment-intent` (`not_ready_for_payment` → `drafting`; `ready_for_payment` → `awaiting_person`; `authentication_required` → `awaiting_person` with a hand over; `in_progress` → `paying`; `completed` → `paid`; `canceled` → `cancelled`) |
| ACP Allowance / Stripe SPT `usage_limits` | `payment_method.token_scope` (`max_amount`, `merchant_ids`, `single_use`, `expires_at`) |
| ACP Order + `adjustments[]` | `receipt.status` (`manual_review` → `pending`; refunds → `refunded` / `partially_refunded`; disputes → `disputed`) |
| UCP "Review your order" | `approval-request` / `decision.next_action = confirm_tap` |
| Visa VIC instruction | `mandate` with `authorised_with = passkey`; `payment_method.type = agent_token` |
| Mastercard VI record | `mandate.limits[]`, `scope.allowed_payees`; evidence for `receipt.allowed_by` |
| Stripe Issuing agent card | `payment_method.type = virtual_card`; controls → `mandate.limits[]` with `set_by = business_policy` or `issuer` |
| x402 payment | `payment-intent.kind = one_time`; `payment_method.type = stablecoin`; `receipt.approved.method = auto_within_rules` |

All rows are [INF]. TAP and similar agent-identity protocols verify the **agent** to the merchant, not the payee [INF].

## 10. Protocol signals → PAX outcomes

| Signal | PAX outcome | Reason code |
|---|---|---|
| ACP `authentication_required`, `requires_3ds`; SPT `requires_action` | hand_over | `step_up_required` |
| ACP `requires_sign_in` | hand_over | `credential_entry` |
| ACP `intervention_required` | hand_over | `step_up_required` or `credential_entry` (take over) |
| AP2 Human Present closed mandate; UCP review; PayPal approval; Link spend request; VIC passkey | proceed after tap, or hand_over if the passkey is the step | `within_rules` / `step_up_required` |
| AP2 `unresolved_constraint` | ask | `ambiguous_instruction` or `item_changed` |
| AP2 rejection receipt; ACP `payment_declined` | stop (show failure) | `risk_blocked` or rail failure |
| SPT `deactivated` (expired / revoked) | stop | `mandate_expired` / `mandate_revoked` |
| Amount above `amount_range.max`, VI `amount_range`, SPT `max_amount` | hand_over | `over_per_payment_limit` |
| Payee outside `allowed_payees` / `allowed_merchants` | stop | `payee_not_allowed` |
| `budget` used | stop | `budget_exhausted` |
| AP2 Human Not Present within constraints; x402 | proceed | `within_rules_auto` |

All rows are [INF].

## Gaps

- No AP2 release after v0.2.0 confirmed; no public production volume or live issuers.
- UCP's full checkout status enum not found; only `ready_for_complete`.
- Current scope of ChatGPT Instant Checkout not verified on an OpenAI page; secondary dates conflict.
- Visa developer docs for exact VIC instruction fields were not read; VIC API shape is secondary.
- Mastercard token-scoping parameter names and the timing of the global rollout not confirmed in a primary source.
- No ACP, Stripe, AP2 or VI rules on dispute liability beyond `adjustments[]` and evidence hashes.
- Stripe Issuing for agents: GA vs preview unclear. Stripe's Machine Payments Protocol not researched.
- No protocol documents India/UPI support. AP2's `allowed_pisps` hints at account-to-account use [INF].

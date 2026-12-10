# B2B2C, embedded finance and marketplaces: who is acting for whom

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Research cut-off: 4 Dec 2026. "Read" dates mark pages with no publish date.

Here one company's agent pays with money or credentials another company provides, often for a third person. Ownership is split, so the screens must say who is who. Ask first: **whose agent is it, whose money is it, who is it for, who was paid, and who answers when it goes wrong?**

## 1. The chain

The clearest shipped B2B2C infrastructure is Stripe's: platforms issue agent cards to their own business customers or sellers, and each business sets its own limits [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/agents?locale=en-GB), 29 Apr 2026). PAX infers this chain [INF]:

**Platform (issuer or program manager) → business customer (cardholder, sets limits) → agent (scoped token or single-use card) → end user or employee (sees the request, approves or is covered by policy)**. The merchant sees a network token or an agent-identified transaction (Visa Trusted Agent Protocol) [PRAC] ([TAP README](https://github.com/visa/trusted-agent-protocol), launched 14 Oct 2025).

| Layer | PAX actor (`actor.type`) | Controls | Must see | Limit `set_by` |
|---|---|---|---|---|
| Platform | `platform` | Program, brand, program limits, suspension | Every agent card it issued | `platform` (`issuer` where the issuing bank sets the limit) |
| Business customer | `business` | Its own limits, merchant categories, auth rules | Each agent, each card, each payment | `business_policy` |
| Agent | `agent` (with `provider`) | Nothing it was not given | Its own scope | — |
| End user | `person` | Approve, decline, disconnect | Who acts, for whom, with whose money | `person` |
| Merchant | `merchant` | Refunds and support, as merchant of record | That an agent is acting, and for whom | `merchant` |
| Rail or issuer | — | Authorisation, network rules | — | `rail`, `issuer` |

**Liability: what is known** (Dec 2026)
- Liability appears to follow the cardholder or account owner under existing card rules, because agents pay on cards the business owns. No new liability framework was found [INF].
- Visa's B2B guide leaves it open: "How do participants in payment processes hold agents accountable for outcomes?" [PRAC] ([Visa Agentic AI hub](https://corporate.visa.com/en/solutions/commercial-solutions/knowledge-hub/agentic-ai-hub.html), read 4 Dec 2026).
- US: under Reg E a transfer by someone the consumer gave the access device to is not "unauthorized"; no regulator or court has settled how this applies to AI agents [REG, via secondary] ([SOL Research](https://solresearch.institute/posts/agentic-payments-know-your-agent), 2026; 12 CFR 1005.2(m)). Revoking the agent and telling the bank is what makes later transfers unauthorised [INF].
- UK: the FCA expects firms to tell customers when an AI agent is dealing with them, what consent and authorisation apply, what tasks it may do, and its financial limits [REG] ([PaymentExpert](https://paymentexpert.com/2026/11/25/agentic-payments-fca-regulation/), statement of 24 Nov 2026).
- EU: under the new Payment Services Regulation, the commercial-agent exclusion covers only agents acting for one side of a transaction. This is about legal agents, not AI, but it matters for platform intermediaries [REG, analysis] ([Freshfields](https://www.freshfields.com/en/our-thinking/blogs/risk-and-compliance/psd3-psr-what-the-eus-new-payments-rules-mean-for-your-business-102mrom), 2026). The EBA says payment providers stay accountable for AI outcomes [REG, speech] ([EBA](https://www.eba.europa.eu/sites/default/files/2026-10/76bb7c6b-29df-4211-b827-2e6b35225067/Payments%20Tomorrow%20Conference%20speech.pdf), 16 Oct 2026).
- India: an RBI Deputy Governor said an institution "cannot outsource the consequence" [REG, speech, secondary] ([Rango](https://rango.design/articles/global-fintech-fest-2026-launches), Sep 2026).

PAX position [INF]: until rules settle, show the chain on every money screen, and name one place to complain for each problem type (§ "Who is acting for whom").

---

## (a) Platform issues agent cards to its business customers
**Model** B2B2C · **Mode** delegated · **Level** L2–L3 · **Typical rail** commercial virtual card from the platform's issuing program; scoped token at checkout

**Actors** Platform (vertical SaaS or fintech) · Issuing provider and bank · Business customer (admin, cardholder) · Business's agent · Merchant

**Mandate** `principal`: the business; `set_up_by`: the business admin; `limits[]` from the business (`business_policy`) and the program (`platform`, or `issuer` where the issuing bank sets it); `payment_method.type: virtual_card` with `token_scope`; `authorised_with: passkey` or `admin_approval`. See `schemas/mandate.schema.json`.

**Happy path**
1. [platform] Turns on agent cards in its product. Stripe pitches this to vertical SaaS so agents spend "under the platform's own brand" [PRAC] ([Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay), 29 Apr 2026).
2. [person] The business admin adds an agent and sets limits, merchant categories and authorisation rules. Stripe lets cardholders configure their own [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/agents?locale=en-GB)).
3. [person] The admin approves the mandate with strong authentication.
4. [agent] Takes a task and requests a card for it. Stripe cards carry `agent_id` and `task_id` [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/agents), 29 Apr 2026).
5. [engine] Checks business limits first, then program limits.
6. [agent] Pays with a scoped Shared Payment Token, without card credentials [PRAC] ([Stripe programmatic checkout](https://docs.stripe.com/issuing/agents/programmatic-checkout), read 4 Dec 2026).
7. [rail] Authorises in real time; card controls apply to every authorisation, token-funded ones included [PRAC] (same).
8. [platform] Shows the payment in the business's feed for real-time reconciliation, a stated Stripe use case [PRAC] ([Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay)).

**Decision points** `budget_exhausted`, `category_not_allowed`, `payee_not_allowed`, `risk_blocked` (stop; Stripe runs fraud checks at authorisation) · `over_per_payment_limit` (hand over to the business admin) · `price_changed`, `fees_added` (ask).

**States to design** agent cards off · on, no agents · agent active · card per task · declined (which layer) · paused by the business · paused by the platform · card closed.

**Failure and edge cases**
- *Declined* → say which layer: the business's limit, the program limit or the network. A program limit is not the business's mistake [INF].
- *Platform pauses the program* → every agent shows "paused by {platform}" with the platform's support contact [INF].
- *Business brings its own agent* → registry shows the agent `provider`, so support knows the agent is not the platform's [INF].
- *Business customer leaves the platform* → cards terminate; open tasks are told to stop [INF].
- *Status unclear* → Stripe calls Issuing for agents new; Nevermined calls it private preview (19 Aug 2026) [PRAC] ([Nevermined](https://nevermined.ai/blog/stripe-issuing-review)). Design for limited rollout.

**Copy keys**
- `b2b.platform.enable_agent_cards`: Let your AI agents pay with {platform} cards
- `b2b.platform.cardholder_sets_limits`: You set each agent's limits. {platform} can also set program limits.
- `b2b.platform.declined_layer`: Declined by the {layer} limit, set by {set_by}.
- `b2b.platform.paused_by_platform`: Paused by {platform}. Contact {platform} support.
- `b2b.platform.agent_provider`: Agent made by {provider}, not by {platform}.
- `surface.dashboard.left_this_period`: {amount} left this {period}
- `surface.receipt.platform_card`: Paid {amount} at {merchant} by {agent}, on {business}'s {platform} card.
- Reason keys (text in library): `reason.budget_exhausted`, `reason.category_not_allowed`, `reason.payee_not_allowed`, `reason.risk_blocked`, `reason.over_per_payment_limit`, `reason.price_changed`, `reason.fees_added`

**Data objects** `schemas/mandate.schema.json` · `schemas/payment-intent.schema.json` (`on_behalf_of`) · `schemas/decision.schema.json` (`checks[].limit_set_by`) · `schemas/receipt.schema.json`

**Shipped examples** Stripe Issuing for agents: per-agent cards, merchant category controls, custom authorisation rules, single-use cards invalidated after use (announced 29 Apr 2026, status unclear) [PRAC]. Default "Issuing for your business" program limits: 25 cards/week, $5,000/week, $500 per card per day [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/for-your-business), read 4 Dec 2026). Stripe Treasury for agents targets founders' treasury tasks (28 Oct 2026) [PRAC] ([FinTech Global](https://fintech.global/2026/10/28/stripe-brings-agentic-ai-to-startup-treasury-operations/)).

**Sources** [Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay) · [Stripe docs](https://docs.stripe.com/issuing/agents) · [Stripe programmatic checkout](https://docs.stripe.com/issuing/agents/programmatic-checkout)

---

## (b) End user approves a third-party agent on a platform wallet
**Model** B2B2C (agent company → wallet platform → person) · **Mode** copilot · **Level** L2 · **Typical rail** card saved in the wallet, passed as a scoped token

**Actors** Person · Agent (third-party AI) · Wallet platform · Merchant · Issuer

**Mandate** `principal`: the person; `agent.provider`: the AI host; `approval.method: tap` on the wallet app (trusted surface); no `auto_with_notice` until the wallet offers limits.

**Happy path** (Stripe Link wallet, 29 Apr 2026 [PRAC] ([Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay); [TechCrunch](https://techcrunch.com/2026/04/30/stripe-link-digital-wallet-ai-agents-shopping/), 30 Apr 2026))
1. [person] Connects the agent to the wallet with OAuth, on the wallet's own screen.
2. [agent] Builds the purchase.
3. [agent] Sends a spend request with its context.
4. [platform] Notifies the person.
5. [person] Approves on the web or in the wallet app.
6. [rail] The merchant gets a scoped credential. The agent never gets raw card details.
7. [person] Tracks spend and manages connected agents in the wallet.
Stripe plans spending limits and "pre-authorize" modes (announced, not shipped) [PRAC].

**Decision points** `proceed` → `confirm_tap` on the wallet for each request · `new_merchant`, `price_changed` (ask) · `credential_entry` (hand over) · once pre-authorise ships: `within_rules_auto`.

**States to design** connect consent · connected · request waiting (with expiry) · approved · declined · expired · agent disconnected.

**Failure and edge cases**
- *Person doesn't respond* → the request expires; the agent is told; nothing is charged [INF].
- *Request context is vague* → the wallet shows amount, merchant, agent, provider and purpose from the intent; it never shows the agent's free text alone [INF].
- *Too many requests* → group them by task with one total; offer "Disconnect this agent" in the notification per PAX rule 11 (revoke in one tap) [INF].
- *Agent asks the person to type card details in chat* → refuse; point to the wallet [INF].

**Copy keys**
- `surface.rules.connect_agent`: {agent} by {provider} wants to pay with your {wallet}. It will never see your card number.
- `surface.proposal.spend_request`: {agent} asks to spend {amount} at {merchant} for: {purpose}
- `surface.handover.approve_in_wallet`: Approve in the {wallet} app
- `surface.handover.request_expires`: This request ends at {time}. Nothing is charged if you ignore it.
- `surface.dashboard.connected_agents`: Agents that can ask to use your {wallet}
- `surface.dashboard.disconnect_agent`: Disconnect {agent}
- Reason keys (text in library): `reason.new_merchant`, `reason.price_changed`, `reason.credential_entry`, `reason.within_rules`

**Data objects** `schemas/mandate.schema.json` · `schemas/payment-intent.schema.json` · `schemas/decision.schema.json` · `schemas/receipt.schema.json`

**Shipped examples** Stripe Link agent wallet (29 Apr 2026) [PRAC] ([Unite.ai](https://www.unite.ai/stripe-hands-ai-agents-a-wallet-ushering-in-agentic-purchasing/)). PayPal keeps approval, authentication and buyer protection inside PayPal for agent checkouts (16 Sep 2026) [PRAC] ([PayPal developer blog](https://developer.paypal.com/community/blog/WebMCP_PayPal_Agent_Ready)).

**Sources** [Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay) · [TechCrunch](https://techcrunch.com/2026/04/30/stripe-link-digital-wallet-ai-agents-shopping/)

---

## (c) Embedded: a business's agent pays a consumer merchant for an end user
**Model** B2B2C · **Mode** copilot · **Level** L2 · **Typical rail** corporate card or travel account; UPI in India

**Actors** Employer (principal) · Employee (end user, requester) · Agent (employer's, or reached through an AI host) · Consumer merchant (airline, hotel, restaurant) · Merchant of record

**Mandate** `principal`: the business; `payment-intent.on_behalf_of`: the employee; `scope.categories` (travel, meals); `limits[]` per trip or day with `set_by: business_policy`; `ask_when: non_refundable, fees_added, currency_conversion`; out-of-policy routes to a manager.

**Happy path**
1. [person] The employee asks for a trip, or lunch for the team.
2. [agent] Splits the request into tasks. Amex GBT's A2A layer interprets requests and routes each task [PRAC] ([Travel Weekly](https://travelweekly.com.au/amex-global-business-travel-launches-egencia-ai-booking-connector-for-claude/), 2026).
3. [engine] Checks company policy: pre-approved suppliers, limits, approvals. Skift calls policy the enabling infrastructure for agent booking [RES, trade press] ([Skift](https://skift.com/2026/08/02/amex-gbt-kayak-ai-agentic-booking-business-travel/), 2 Aug 2026).
4. [person] The employee confirms once if in policy. In Razorpay and NPCI's Claude demo a team lunch on Zomato is paid over UPI after one confirmation [PRAC] ([Razorpay](https://razorpay.com/newsroom/?p=4701), 20 Feb 2026).
5. [person] A manager approves if out of policy.
6. [rail] Pays the merchant with the company credential.
7. [person] The employee sees that the company paid, not them, and the booking details.
8. [agent] Sends the receipt to the expense system.

**Decision points** `second_approver_required` (out of policy) · `non_refundable_terms`, `fees_added`, `currency_conversion`, `partial_availability` (ask) · `category_not_allowed` (stop).

**States to design** request · options in policy / out of policy · waiting for manager · confirmed · paid by company · booking changed by merchant · refunded to company.

**Failure and edge cases**
- *Employee adds a personal item* → the agent cannot put it on the company credential. It offers a separate order the employee pays and confirms. This is two purchases, not a split payment [INF].
- *Refund* → goes back to the company card; the employee sees where it went [INF].
- *Hotel incidentals or later charges* → say before booking who pays them [INF].
- *Employee doesn't know an agent booked it* → a gap in the sources; PAX requires a notice naming agent, company and merchant [INF].
- Full travel cases (holds, partial bookings): see [travel-itineraries.md](travel-itineraries.md#business-trip-under-company-policy).

**Copy keys**
- `b2b.employee.booked_for_you`: {company}'s agent booked {item} for you.
- `b2b.employee.charged_to_company`: Charged to {company}, not to you.
- `b2b.employee.personal_item`: {item} isn't covered by {company}. Pay for it separately?
- `b2b.employee.refund_to_company`: Refund of {amount} goes back to {company}'s card.
- `b2b.employee.later_charges`: Extra charges at {merchant} are paid by {payer}.
- `b2b.travel.in_policy`: In policy: {rule}.
- `b2b.travel.out_of_policy`: Out of policy: {rule}. Needs {approver}'s approval.
- Reason keys (text in library): `reason.second_approver_required`, `reason.non_refundable_terms`, `reason.fees_added`, `reason.currency_conversion`, `reason.partial_availability`, `reason.category_not_allowed`

**Data objects** `schemas/payment-intent.schema.json` (`on_behalf_of`) · `schemas/approval-request.schema.json` (`requested_for`) · `schemas/receipt.schema.json` (`on_behalf_of`, `merchant_of_record`)

**Shipped examples** Amex GBT Egencia connector in Claude for travellers and enterprise agents (2026) [PRAC] ([PYMNTS](https://www.pymnts.com/news/artificial-intelligence/2026/amex-gbt-empowers-claude-to-book-corporate-travel/)). Navan Ava via A2A with Gemini [PRAC] ([Navan](https://navan.com/anywhere), read 4 Dec 2026). Stripe: fintechs can embed agent cards for real-time expense control [PRAC] ([Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay)).

**Sources** [Skift](https://skift.com/2026/08/02/amex-gbt-kayak-ai-agentic-booking-business-travel/) · [Razorpay](https://razorpay.com/newsroom/?p=4701) · [Travel Weekly](https://travelweekly.com.au/amex-global-business-travel-launches-egencia-ai-booking-connector-for-claude/)

---

## (d) Agent buying on a marketplace
**Model** marketplace · **Mode** copilot or operator · **Level** L1–L2 · **Typical rail** the marketplace's checkout (card, UPI, wallet)

Evidence is thin: no marketplace-specific agent buying flow was found. Most of this is [INF].

**Actors** Person or business buyer · Agent · Marketplace (platform, often payment collector) · Third-party sellers · Rail

**Mandate** `scope.allowed_payees` can name the marketplace; `ask_when: new_merchant` applies to **sellers**, not only the marketplace; `selection_rule` records why a seller was chosen.

**Happy path**
1. [agent] Searches and compares listings; records `alternatives_considered` and `selection_rule`.
2. [agent] Builds one cart. If it has several sellers, one total with a per-seller breakdown, with no stacked charges without a total, per PAX rule 8 (never split, never stack).
3. [engine] Checks each seller: new to this buyer, verified, refund terms.
4. [person] Approves on a trusted surface. The card names the seller and the marketplace separately.
5. [rail] Pays. [merchant] Each seller ships.
6. [agent] Receipt names each seller, who handles refunds, and the order reference.

Business buyers can order fractional quantities: ACP added decimal quantity support for B2B on 17 Apr 2026 [STD] ([ACP changelog](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/changelog/2026-04-17.md)).

**Decision points** `new_merchant` (new seller), `item_changed`, `partial_availability`, `price_changed`, `duplicate_suspected` (ask) · `payee_unverified` (stop, seller not verified).

**States to design** comparing · cart (one or many sellers) · seller unverified · approved · paid · partly shipped · refund by seller.

**Failure and edge cases**
- *Seller changes the item or runs out* → ask; never swap sellers silently [INF].
- *Some sellers fail* → show which items are coming and which are refunded [INF].
- *Marketplace or seller as merchant of record is unclear* → show "Sold by {seller}, on {marketplace}" and who owns refunds. PayPal's store sync keeps the merchant as merchant of record on AI channels (28 Oct 2025) [PRAC] ([PayPal](https://newsroom.paypal-corp.com/2025-10-28-PayPal-Launches-Agentic-Commerce-Services-to-Power-AI-Driven-Shopping)).

**Copy keys**
- `b2b.marketplace.sold_by`: Sold by {seller} on {marketplace}
- `b2b.marketplace.refunds_by`: Refunds and support: {party}
- `b2b.marketplace.sellers_total`: {count} sellers, one total: {total}
- `b2b.marketplace.new_seller`: First time buying from {seller}.
- `b2b.marketplace.why_this_seller`: Chosen because: {selection_rule}
- Reason keys (text in library): `reason.new_merchant`, `reason.item_changed`, `reason.partial_availability`, `reason.price_changed`, `reason.duplicate_suspected`, `reason.payee_unverified`

**Data objects** `schemas/payment-intent.schema.json` (`context.selection_rule`, `line_items`) · `schemas/decision.schema.json` · `schemas/receipt.schema.json` (`merchant_of_record`)

**Shipped examples** None found for agent buying on third-party seller marketplaces with seller-level disclosure (Dec 2026).

**Sources** [ACP changelog](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/changelog/2026-04-17.md) · [PayPal](https://newsroom.paypal-corp.com/2025-10-28-PayPal-Launches-Agentic-Commerce-Services-to-Power-AI-Driven-Shopping)

---

## (e) Marketplace seller payouts and seller-side agent spend
**Model** marketplace · **Mode** copilot · **Level** L1–L2 · **Typical rail** bank transfer; cross-border options are cards, ACH, instant payments, local schemes, stablecoins

No public source on agents deciding to pay out to sellers was found. This flow mirrors B2B bulk payouts ([b2b.md](b2b.md), flow d) [INF]. Visa expects agents to choose among cards, ACH, instant payments, local schemes and regulated stablecoins for marketplace cross-border payouts. That is an expectation, not shipped [PRAC] ([Visa](https://corporate.visa.com/en/solutions/commercial-solutions/knowledge-hub/global-payments-local-payouts.html), read 4 Dec 2026).

**Actors** Marketplace operations (maker, checker) · Payout agent · Policy engine · Sellers · Rail

**Happy path**
1. [engine] The settlement period closes.
2. [agent] Computes each seller's payout: sales, minus fees, refunds and reserves, with line items.
3. [agent] Checks each seller's bank details are verified and unchanged.
4. [engine] Decides per seller, then for the batch.
5. [person] The checker reviews totals by currency and seller count, and exceptions.
6. [person] The releaser authenticates. [rail] Pays.
7. [merchant] Each seller sees a payout statement with the breakdown and who prepared it.

**Seller-side spend** Marketplaces can issue cards to sellers so agents pay suppliers, logistics and fulfilment [PRAC] ([Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay), 29 Apr 2026). Use flow (a) with the seller as the business customer.

**Decision points** `sensitive_change` (seller bank change), `second_approver_required`, `step_up_required` (hand over) · `payee_unverified` (stop, KYC incomplete) · `amount_unusual`, `duplicate_suspected`, `currency_conversion` (ask).

**States to design** period open · computing · exceptions · ready for review · waiting for release · sent · held for a seller (reason, next step) · failed · status unknown.

**Failure and edge cases**
- *Seller bank details changed* → hold that seller's payout; verify out of band (b2b.md, flow b) [INF].
- *Payout held* → tell the seller a neutral reason and one next step; never "fraud" (reason-codes `risk_blocked`) [INF].
- *Settles in minutes* → Visa reports agentic cross-border pilots settling in under five minutes [PRAC] ([Visa](https://corporate.visa.com/en/solutions/commercial-solutions/knowledge-hub/agentic-ai-agents-and-security.html), read 4 Dec 2026). Run every check before release [INF].
- *Partial batch failure* → per-seller status; retry only failed rows with the same idempotency key [INF].

**Copy keys**
- `b2b.payout.prepared`: {count} seller payouts ready: {total}
- `b2b.payout.breakdown`: Sales {sales}, fees {fees}, refunds {refunds}, reserve {reserve}
- `b2b.payout.method_chosen`: Paying {seller} by {rail}: {why}.
- `b2b.payout.held`: Your payout of {amount} is on hold: {reason}. {next_step}
- `b2b.payout.prepared_by`: Prepared by {agent}, released by {releaser}.
- `surface.receipt.payout_statement`: Payout {payout} for {period}: {amount} to {masked_account}.
- Reason keys (text in library): `reason.sensitive_change`, `reason.second_approver_required`, `reason.step_up_required`, `reason.payee_unverified`, `reason.amount_unusual`, `reason.duplicate_suspected`, `reason.currency_conversion`, `reason.risk_blocked`

**Data objects** `schemas/payment-intent.schema.json` (`kind: payout`) · `schemas/approval-request.schema.json` · `schemas/receipt.schema.json`

**Shipped examples** None found for agent-decided seller payouts (Dec 2026). Tipalti offers mass payouts with an AP agent (22 Oct 2026) [PRAC] ([Tipalti](https://tipalti.com/press/tipalti-ap-agent-agentic-ai/)).

**Sources** [Visa payouts](https://corporate.visa.com/en/solutions/commercial-solutions/knowledge-hub/global-payments-local-payouts.html) · [Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay)

---

## Who is acting for whom: the chain display

A strip shown on every money screen in these flows. It answers five questions in a fixed order [INF]:

| # | Question | Field |
|---|---|---|
| 1 | Who is acting? | `paid_by_agent.name` + `provider` |
| 2 | For whom? | `on_behalf_of` (and `requested_for` in B2B) |
| 3 | Whose money? | `payment_method.label`, the business, the issuer and the platform |
| 4 | Paid to whom? | `payee.display_name`, `merchant_of_record`, seller and marketplace |
| 5 | Approved how, under which rule? | `approved.method`, `approved.by`, `allowed_by.summary`, each limit's `set_by` |

**Where it appears** connect screen · approval card · agent-at-work header · receipt · end-user notification · dispute form · admin feed row.

**Rules** [INF unless tagged]
- Name the agent and its maker, never only the brand it runs under. The FCA expects firms to tell customers when an AI agent is dealing with them [REG] (24 Nov 2026, above).
- Name the business whose money it is, and the platform that issued the credential, separately.
- Name the layer behind every limit, per PAX rule 7 (say who set each limit). If the platform set it, use `set_by: platform` and say so.
- One complaint route per problem type: wrong item → merchant of record; charge not recognised → card issuer or business admin; agent did something it shouldn't → business admin, then agent provider. No source allocates this yet, so treat it as a default to check with legal.
- Merchants see an agent-identified transaction (Visa TAP, Mastercard Agent Pay) [PRAC]; the person sees the same identity.
- Keep it short on mobile: lines 1, 2 and 4 visible, 3 and 5 behind "Details".

**Copy keys**
- `b2b.chain.acting`: {agent} by {provider}
- `b2b.chain.acting_for`: Acting for {principal}
- `b2b.chain.requested_by`: Asked by {person}
- `b2b.chain.whose_money`: Paid with {business}'s {method}, issued by {issuer} through {platform}
- `b2b.chain.paid_to`: Paid to {payee}. Seller of record: {merchant}.
- `b2b.chain.approved`: Approved by {approver} with {method}, under {rule}
- `b2b.chain.limits_set_by`: Limits set by {set_by}
- `b2b.chain.details`: Details
- `b2b.chain.is_ai`: {agent} is an AI agent. It can {can}. It can't {cant}.
- `b2b.chain.complain_wrong_item`: Wrong item? Contact {merchant}.
- `b2b.chain.complain_unknown_charge`: Don't recognise this charge? Contact {contact}.
- `b2b.chain.complain_agent`: Agent did something it shouldn't? Tell {admin}.
- `surface.receipt.on_behalf`: Paid by {agent} for {end_user}, with {business}'s {method}.

---

## Gaps
- No public document allocates liability or dispute handling for agent-initiated B2B2C payments. The complaint routes above are PAX defaults.
- How an employee sees an agent-booked charge is undocumented beyond Link's approval request.
- No public source covers agents deciding marketplace seller payouts, payroll or insurance claim payouts.
- No marketplace shows seller-level disclosure in an agent checkout; flow (d) is inference.
- Stripe Issuing for agents status is unclear (new vs private preview). Link spending limits and pre-authorise modes are announced, not shipped.
- Visa's multi-rail payout choice is an expectation, not a product.
- UK and EU guidance is consultation or speech, not agent-specific law. US Reg E's application to agents is unresolved. The RBI quote is from a secondary summary.

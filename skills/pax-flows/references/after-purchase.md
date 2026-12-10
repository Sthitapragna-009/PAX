# After the purchase: cancel, return, refund, dispute

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Status as of 4 Dec 2026.

What happens after an agent buys is the weakest part of agentic commerce today. Receipts are mostly the merchant's email. Dispute rules for agent purchases are largely unwritten. This file covers who owns what, who is liable, the dispute reasons that are specific to agents, order tracking, a full post-purchase state model, and four flows.

## Who owns what after an agent buys

| Task | Owner | Evidence |
|---|---|---|
| Returns, refunds, support | The merchant of record | Google agentic checkout: merchant keeps customer data, settlement, fulfilment, returns and support [PRAC] ([BigCommerce](https://www.bigcommerce.com/articles/ecommerce/google-agentic-checkout/), 2026). In ChatGPT's former Instant Checkout, merchants ran order management, refunds and support [PRAC] ([Checkout.com](https://cfworker-www.checkout.com/blog/openai-agentic-commerce-shift), Apr 2026) |
| Where returns start | The merchant's own storefront | Amazon Buy for Me sends returns and exchanges to the storefront where the agent bought [PRAC] ([TechCrunch](https://techcrunch.com/?p=2989387), Apr 2025) |
| Tracking and returns through the agent | Not live on Google yet | UCP lists post-purchase tracking and returns as coming, not live [STD] ([Google Developers: UCP](https://developers.google.com/universal-commerce-protocol), seen Dec 2026) |
| Support questions | The agent can route them | Alexa for Shopping answers questions about refunds and unrecognised charges (~29 Oct 2026) [PRAC] ([About Amazon](https://www.aboutamazon.com/news/retail/alexa-for-shopping-new-capabilities)) |
| Dispute preparation (merchant side) | Merchant ops agents | PayU Agent HQ and Cashfree Relay prepare disputes, retry failed payments and confirm cash-on-delivery orders (GFF, Sep 2026) [PRAC] ([Inc42](https://inc42.com/features/the-latest-payments-battle-point-ai-agents-for-merchants/)) |

So, for the person, the agent is a concierge after payment, not the party of record [INF]. Every receipt must say who to contact for what: merchant, agent provider, or card issuer or bank [INF].

## Liability

| Rule or commitment | What it says | Tag and source |
|---|---|---|
| **Visa Core Rules, Oct 2026 (4.1.23.10)** | The cardholder is responsible for the actions of a registered agent provider. No agent-specific dispute procedure exists | [REG, secondary] via a vendor blog ([Chargeflow](https://www.chargeflow.io/blog/ai-agent-chargeback-liability), 2026). **Weak:** not checked against the Visa rulebook |
| **Dispute codes** | Agent disputes use standard codes: Visa 10.4, 13.2, 13.3; Mastercard 4837, 4841, 4853 | [REG, secondary] via vendor blog ([Chargeflow](https://www.chargeflow.io/blog/agentic-commerce-chargebacks-liability)) |
| **Visa CE3.0, from 24 Oct 2026** | Counts prior purchases at more than one merchant, which helps agent orders with no store history | [REG, secondary] via vendor blog ([Chargeflow](https://www.chargeflow.io/blog/agentic-commerce-chargebacks-liability)) |
| **Monitoring ratios** | Agent disputes still count toward Visa VAMP and Mastercard ratios. Visa's merchant threshold tightened from 2.2% to 1.5% on 1 Apr 2026 | [REG, secondary] ([Chargeflow](https://www.chargeflow.io/blog/ai-agent-chargeback-liability); [Coincub](https://coincub.com/blog/ai-agent-chargebacks-liability-risks-for-merchants/)) |
| **Amex Agent Purchase Protection** | Announced 14 Apr 2026. The only network pledge to absorb agent error; future tense, with eligibility conditions | [PRAC] announced, not confirmed shipped ([Coincub](https://coincub.com/blog/ai-agent-chargebacks-liability-risks-for-merchants/)). **Weak:** secondary source |
| **Consent records** | AP2 was contributed to the FIDO Alliance in spring 2026 (sources differ: late April or May). Mastercard Verifiable Intent (Mar 2026) is also a FIDO input. Most consent records still don't reach merchants automatically | [STD] ([FIDO Alliance](https://fidoalliance.org/google-donates-agent-payments-protocol-to-fido-alliance/), 29 Apr 2026; [Chargeflow FR](https://www.chargeflow.io/fr/blog/agentic-commerce-chargebacks-liability), May date) |
| **Open question** | Who bears loss is largely undecided. The core question becomes "Did the human actually authorize this specific purchase?" | [PRAC] ([Worldpay](https://worldpay.com/insights/articles/agentic-commerce-liability-is-still-being-written), 2026) |
| **Dispute infrastructure** | Almost entirely unaddressed, per Chargebacks911 | [PRAC] ([The Paypers](https://thepaypers.com/fraud-and-fincrime/news/chargebacks911-warns-of-dispute-risk-gap-in-agentic-payments), 2026) |
| **India** | UAP liability provisions are not public ([Free Press Journal](https://www.freepressjournal.in/tech/india-may-soon-let-ai-agents-make-upi-payments-without-manual-approval-each-time), Sep 2026). Business Standard reports that NPCI's chief called for a regulatory framework for AI systems in fintech ([Business Standard](https://www.business-standard.com/finance/news/npci-chief-dilip-asbe-bats-for-regulatory-framework-for-fintech-ai-systems-126052901413_1.html), May 2026) | [PRAC] |
| **US Regulation E** | A transfer by someone the consumer "furnished" an access device to is not unauthorised (12 CFR 1005.2(m)). Practitioners split on whether an agent counts, and no regulator or court has settled it. Revoking the agent matters: telling the bank is what can make later transfers unauthorised. See pax-rails `eu-uk-us.md` §3 | [REG] + [INF] |
| **Merchant of record** | Owns refunds and support unless stated otherwise | PAX actor model (pax-core `model.md` §2); see table above |

Design consequences [INF]:
- **Keep the consent record with the receipt.** The receipt's `allowed_by` (mandate ID and version), `approved` (method and time) and the decision's `checks` are the evidence for "did the human authorise this?". Let the person export them for a dispute.
- **Name the cardholder's responsibility honestly.** Under the Visa rule above, an agent's mistake within the rules may stay the cardholder's problem. Set rules screens should say so in one line.
- **Intent mismatch is the hard case.** The agent stayed within limits but bought the wrong thing. Existing codes handle it worst [PRAC] ([Coincub](https://coincub.com/blog/ai-agent-chargebacks-liability-risks-for-merchants/)). Route it to the merchant's return first.

## Dispute reasons specific to agents

The receipt schema lists six reasons (`receipt.actions.dispute_reasons`). Two are new with agents [INF].

| Reason | Person says | Contact first | Evidence to attach [INF] |
|---|---|---|---|
| `agent_bought_wrong_item` | My agent bought the wrong thing | Merchant (return) | Original request, `payment-intent` line items, approval |
| `agent_not_allowed` | My agent wasn't allowed to buy this | Agent provider, then issuer or bank | Mandate version, decision `checks` |
| `not_received` | It never arrived | Merchant, then issuer | Order ID, tracking status |
| `not_as_described` | It's not what was described | Merchant, then issuer | Product listing the agent saw |
| `charged_twice` | I was charged twice | Merchant, then issuer | Both rail references, `idempotency_key` |
| `did_not_authorise` | I don't recognise this payment | Issuer or bank | Receipt showing no matching mandate |

Which network code fits each reason is not in the sources [INF]. For `agent_not_allowed`, the engine re-runs the original decision. If the payment did break the mandate, that is a PAX or agent-provider failure, not the merchant's: say so [INF].

## Order tracking states

Google's "My orders" hub lists order ID, status (Processing, Shipped, Delivered), merchant, total and payment method [PRAC] ([Google Search Help](https://support.google.com/websearch/answer/16833721?hl=en), seen Dec 2026). Swiggy's agent tracks delivery in the chat [PRAC] ([Swiggy](https://www.swiggy.com/corporate/?p=16731), Jan 2026). After Shop sign-in, an agent can search Shop-tracked orders [PRAC] ([shopify.dev agents.txt](https://shopify.dev/docs/agents.txt)). Slow confirmation hurts: one tester got a Perplexity order confirmation hours later [PRAC] ([How-To Geek via Yahoo](https://tech.yahoo.com/ai/articles/perplexity-ai-shopping-agent-proves-193743202.html)). Proof of purchase mostly comes from the merchant's email and the wallet's history [PRAC] ([PayPal](https://history.paypal.com/us/money-hub/article/how-paypal-powers-ai-shopping), seen Dec 2026). No official structured agent-purchase receipt from OpenAI, Google, Anthropic or Microsoft was found [INF, research gap, Dec 2026].

## Full post-purchase state model

PAX's post-purchase model, built on the receipt and intent schemas [INF]. Pre-payment states (watching, triggered, proposed, awaiting approval, paying) are in the shopping and bills files.

| Stage | State | Entered when | Schema status | Next actor | Basis |
|---|---|---|---|---|---|
| Payment | Paid | Rail confirms | `receipt.status: paid` | merchant | [INF] |
| Payment | Pending | Cash on delivery, or rail still settling | `pending` | rail / courier | [INF] |
| Payment | Failed | Rail declines | `payment-intent.status: failed` | person | [PRAC] Google failure notices |
| Payment | Unknown | No confirmation in time | `unknown` | engine checks; no retry | [PRAC] Google: check orders before retrying |
| Order | Placed | Merchant returns order ID | `paid` | merchant | [PRAC] Shopify, Swiggy |
| Order | Undo open | Delegated buy inside its window | `paid`, `actions.undo_until` set | person | [PRAC] Amazon 24 h |
| Order | Processing | Merchant accepts | `paid` | merchant | [PRAC] Google |
| Order | Shipped | Carrier has it | `paid` | courier | [PRAC] Google |
| Order | Out for delivery | Last mile | `paid` | courier | [INF] |
| Order | Delivered | Courier confirms | `paid` | person | [PRAC] Google |
| Cancel | Cancel requested | Person or agent asks | `paid` | merchant | [INF] |
| Cancel | Cancelled | Merchant confirms | `refunded` or `reversed` | rail | [INF] |
| Return | Return requested | Started on merchant site | `paid` | person ships | [INF] |
| Return | Return in transit | Item sent back | `paid` | merchant | [INF] |
| Refund | Refund pending | Merchant approved refund | `paid` | rail | [INF] |
| Refund | Refunded | Money back on the method | `refunded` | none | schema |
| Refund | Partly refunded | Part of the order refunded | `partially_refunded` | none | schema |
| Dispute | Dispute open | Person disputes with issuer | `disputed` | issuer | schema |
| Dispute | Resolved for you | Issuer reverses | `reversed` | none | schema |
| Dispute | Closed, not reversed | Issuer finds for merchant | `paid` | person | [INF] |

Transition rules [INF]:
- **Unknown never retries.** Check the merchant and rail first; Google's copy says check orders and email before retrying [PRAC] ([Google Search Help](https://support.google.com/websearch/answer/16833721?hl=en)).
- **Refunded only when the money is back.** "Refund approved" and "refunded" are different states.
- **A dispute pauses the rule.** When `disputed` opens on an agent purchase, offer to pause the mandate that allowed it (`reason.mandate_paused` on later intents).
- **Undo is shown only where real.** `undo_until` appears only when the merchant and rail can actually cancel.

**Copy keys**
- `commerce.status_placed`: Order placed
- `commerce.status_processing`: Processing
- `commerce.status_shipped`: Shipped
- `commerce.status_out_for_delivery`: Out for delivery
- `commerce.status_delivered`: Delivered
- `commerce.status_unknown`: We're checking with {merchant}. Don't order again yet.
- `commerce.status_pending_cod`: Pay {amount} when it arrives
- `commerce.status_failed`: Payment didn't go through. Nothing was charged.
- `commerce.check_orders_first`: Check your orders and email before trying again.
- `commerce.cancel_requested`: Cancellation requested from {merchant}
- `commerce.cancelled`: Order cancelled. {amount} goes back to {method}.
- `commerce.return_requested`: Return started with {merchant}
- `commerce.return_in_transit`: Return on its way to {merchant}
- `commerce.refund_pending`: {merchant} approved your refund of {amount}. It isn't back yet.
- `commerce.refunded`: {amount} refunded to {method}
- `commerce.partially_refunded`: {amount} of {total} refunded to {method}
- `commerce.dispute_open`: Dispute open with {issuer}
- `commerce.dispute_won`: {issuer} returned {amount} to you.
- `commerce.dispute_lost`: {issuer} closed the dispute. The payment stands.
- `reason.mandate_paused`: {agent} is paused

## A. Cancel within the undo window

**Model** marketplace | D2C · **Mode** delegated (after an auto-buy) or copilot · **Level** L3 or L2 · **Typical rail** card or UPI

**Actors** Principal; agent that bought; merchant of record; rail.

**Mandate** `approval.undo_window_minutes` on the mandate; `receipt.actions.undo_until` on the receipt [INF].

**Happy path**
1. [agent] Sends the after-purchase notice with the undo clock. Amazon Auto Buy notifies after ordering and allows free cancellation for 24 hours [PRAC] ([About Amazon](https://aboutamazon.com/news/retail/amazon-rufus-ai-assistant-personalized-shopping-features), Nov 2025). Design guidance shows an "Undo available for 15 minutes" countdown on an action timeline [STD, design article] ([Smashing Magazine](https://smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/), Feb 2026).
2. [person] Taps Cancel order from the notice or receipt [INF].
3. [agent] Sends the cancel to the merchant's order API, or hands over to the merchant site if none exists [INF].
4. [merchant] Confirms. [rail] Refunds or reverses [INF].
5. [agent] Updates the receipt and asks once: stop future auto-buys too? [INF]

**Decision points** The ladder does not run on cancellations; no money goes out. If the person also revokes, later intents stop with `reason.mandate_revoked` [INF].

**States to design** undo open · cancel requested · cancelled · refund pending · refunded · window closed (return instead) [INF]

**Failure and edge cases**
- Window closed or already shipped. PAX: switch to the return flow; say why [INF].
- Merchant has no cancel API. PAX: hand over to the merchant's order page [INF].
- Cash-on-delivery order. PAX: cancel; nothing to refund [INF].

**Copy keys**
- `surface.receipt.undo_until`: Undo until {time}
- `surface.receipt.cancel_cta`: Cancel order
- `surface.receipt.revoke_cta`: Stop {agent} buying for me
- `commerce.cancel_requested`: Cancellation requested from {merchant}
- `commerce.cancelled`: Order cancelled. {amount} goes back to {method}.
- `commerce.window_closed`: The free cancellation time has passed. You can still return it.
- `commerce.stop_future`: Stop future auto-buys from this rule too?
- `reason.mandate_revoked`: {agent} is turned off

**Data objects** `receipt`, `mandate` · **Shipped examples** Amazon Auto Buy 24-hour cancel; Amazon's "Cancel my Auto Buy request" [PRAC, weak: deals forum] ([Slickdeals](https://slickdeals.net/f/19119676-amazon-auto-buy-feature-automatic-purchase-at-target-price-app-only-via-rufus)) · **Sources** As linked above.

## B. Return and refund through the merchant

**Model** marketplace | D2C · **Mode** copilot or operator · **Level** L1 · **Typical rail** refund to the original method

**Actors** Principal; agent as concierge; merchant of record (owns the return); rail.

**Mandate** None needed to start a return. Refunds to a different method count as a sensitive change [INF].

**Happy path**
1. [person] "Return the shoes" [INF].
2. [agent] Finds the order from its own receipt, reads the merchant's return terms, shows the deadline [INF].
3. [agent] Starts the return on the merchant's site (operator) or API. Hands over at sign-in [INF].
4. [merchant] Accepts the return. [agent] Tracks it and the refund [INF].
5. [rail] Refund lands. [agent] Updates the receipt to `refunded` [INF].

**Decision points**

| Reason code | Fires when | Outcome [INF] |
|---|---|---|
| `credential_entry` | Merchant account sign-in needed | hand over |
| `sensitive_change` | Refund to a different method or address | hand over |
| `ambiguous_instruction` | Several matching orders | ask |

**States to design** eligible · return requested · return in transit · received · refund pending · refunded · partly refunded · return refused [INF]

**Failure and edge cases**
- Return deadline passed. PAX: say so; offer the merchant's support contact [INF].
- Refund slow. PAX: show the date the merchant approved it; offer "where is my refund?" (flow D) [INF].
- No agent return API exists yet. PAX: the agent prepares and hands over [INF].

**Copy keys**
- `reason.credential_entry`: Sign in to continue
- `reason.sensitive_change`: {payee}'s payment details changed
- `reason.ambiguous_instruction`: Which one did you mean?
- `commerce.return_at_merchant`: Start a return on {merchant}'s site
- `commerce.return_deadline`: Return by {date}
- `commerce.return_requested`: Return started with {merchant}
- `commerce.refund_pending`: {merchant} approved your refund of {amount}. It isn't back yet.
- `commerce.refunded`: {amount} refunded to {method}
- `commerce.sold_by`: Sold by {merchant}. Returns and refunds go to them.

**Data objects** `receipt`, `agent-run` · **Shipped examples** Amazon Buy for Me returns via storefront (Apr 2025); Alexa for Shopping refund tracking (Oct 2026) · **Sources** As linked above.

## C. Dispute or chargeback when an agent bought

**Model** any · **Mode** any · **Level** any · **Typical rail** card (chargeback); UPI or bank (complaint to the bank)

**Actors** Principal; agent provider; merchant of record; issuer or bank.

**Mandate** Read-only here. The `receipt.allowed_by` and decision `checks` are evidence [INF].

**Happy path**
1. [person] Taps Report a problem on the receipt [INF].
2. [agent] Asks which of the six reasons applies, in plain words [INF].
3. [engine] For `agent_not_allowed`, re-runs the original checks against the mandate version on the receipt [INF].
4. [agent] Routes: merchant first for wrong item, not received, not as described; issuer or bank for not recognised. Shows who handles it [INF].
5. [agent] Builds an evidence pack: request, intent, decision checks, approval method and time, rail reference [INF].
6. [person] Files with the merchant or issuer. The agent never files with the issuer in the person's name without a hand-over [INF].
7. [agent] Tracks the dispute state on the receipt and offers to pause the rule [INF].

**Decision points** Pausing or revoking the mandate fires `reason.mandate_paused` or `reason.mandate_revoked` on later intents [INF].

**States to design** reason chosen · contacted merchant · dispute open · evidence sent · resolved for you · closed, not reversed [INF]

**Failure and edge cases**
- The agent acted within the rules but bought the wrong thing. PAX: merchant return first; then explain that the issuer may treat it as authorised [INF, from the Visa rule above].
- The payment broke the mandate. PAX: say so plainly; the agent provider owns that failure [INF].
- Never use the word "fraud" to the person; say "I don't recognise this payment" [INF, from `reason-codes.json`].

**Copy keys**
- `surface.receipt.dispute_cta`: Report a problem
- `surface.receipt.approved_how`: Approved by {method} at {time}
- `surface.receipt.allowed_by`: Allowed by: {rule_summary}
- `surface.receipt.export_record`: Download approval record
- `commerce.dispute_wrong_item`: My agent bought the wrong thing
- `commerce.dispute_not_allowed`: My agent wasn't allowed to buy this
- `commerce.dispute_not_received`: It never arrived
- `commerce.dispute_not_as_described`: It's not what was described
- `commerce.dispute_charged_twice`: I was charged twice
- `commerce.dispute_not_recognised`: I don't recognise this payment
- `commerce.contact_merchant`: {merchant} handles this. Start with them.
- `commerce.contact_issuer`: {issuer} handles this. Here's what to send.
- `commerce.contact_agent_provider`: This is our mistake. {agent_provider} will fix it.
- `commerce.dispute_open`: Dispute open with {issuer}
- `commerce.pause_rule`: Pause the rule that allowed this?
- `reason.mandate_paused`: {agent} is paused
- `reason.mandate_revoked`: {agent} is turned off

**Data objects** `receipt`, `decision`, `mandate`, `payment-intent` · **Shipped examples** None found for consumer-facing agent disputes [INF] · **Sources** Liability table above.

## D. "Where is my refund?" and unrecognised charges

**Model** any · **Mode** copilot · **Level** L0 · **Typical rail** n/a

**Actors** Principal; agent; merchant; issuer or bank.

**Mandate** None; read access to receipts [INF].

**Happy path**
1. [person] Asks about a charge or refund. Alexa for Shopping takes both kinds of question [PRAC] ([About Amazon](https://www.aboutamazon.com/news/retail/alexa-for-shopping-new-capabilities), Oct 2026).
2. [agent] Matches the charge to an agent receipt by amount, merchant and rail reference [INF].
3. [agent] Answers in one line: who paid, for whom, under which rule, current state [INF].
4. If no match: [agent] says it found no agent payment and starts flow C with `did_not_authorise` [INF].

**Decision points** None; no payment [INF].

**States to design** matched · refund pending with date · refunded · no match found [INF]

**Failure and edge cases** The charge shows under a different merchant name than the receipt. PAX: show both names and the rail reference [INF].

**Copy keys**
- `surface.receipt.paid_by`: Paid by {agent} for you
- `surface.receipt.ref`: Reference {rail_ref}
- `commerce.charge_matched`: This was {agent}, buying {item} from {merchant} on {date}.
- `commerce.charge_no_match`: None of your agents made this payment.
- `commerce.refund_pending`: {merchant} approved your refund of {amount}. It isn't back yet.

**Data objects** `receipt` · **Shipped examples** Alexa for Shopping billing support (Oct 2026) · **Sources** As linked above.

## Gaps

- No regulator guidance (CFPB, FTC, RBI) specific to agent-made purchases was found. How Regulation E's "furnished" rule applies to agents is unsettled (pax-rails `eu-uk-us.md` §3).
- The Visa rule, dispute codes, CE3.0 and VAMP figures come from chargeback-vendor blogs (Chargeflow, Coincub), not the network rulebooks. Amex's protection is announced, not confirmed live.
- No live agent-initiated return or refund API was found; Google lists it as coming.
- No mapping from agent dispute reasons to specific network reason codes is in the sources.
- No shipped product shows a structured agent receipt or a dispute flow that names the agent and the rule.
- How UPI refunds and cash-on-delivery cancellations work for agent orders is not covered.
- India's UAP liability terms are not public.

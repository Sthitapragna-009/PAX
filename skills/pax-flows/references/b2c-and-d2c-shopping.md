# B2C and D2C shopping flows

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Status as of 4 Dec 2026. "Shipped" means live for real users, sometimes early access only. "Announced" means stated as coming.

This file covers an agent buying goods for a person in four ways: in a chat, on a merchant website, on a standing rule, and re-ordering groceries in India. It ends with what a D2C brand must expose to agents and what changes on its own site.

## What the evidence says first

- Shipped agents do the legwork, then stop for a human confirm or a pre-signed rule before money moves (Amazon Auto Buy and UPI Reserve Pay are delegated exceptions). Payment usually runs through a wallet the person already uses (Google Pay, PayPal, a saved card) [PRAC] ([9to5Google](https://9to5google.com/2026/01/11/gemini-ai-mode-checkout/), Jan 2026; [Meta Newsroom](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/), Sep 2026).
- The merchant stays seller of record. It keeps customer data, settlement, fulfilment, returns and support [PRAC] ([Google Merchant Center Help](https://support.google.com/merchants/answer/16837055?hl=en), seen Dec 2026; [BigCommerce](https://www.bigcommerce.com/articles/ecommerce/google-agentic-checkout/), 2026).
- OpenAI launched in-chat Instant Checkout on 29 Sep 2025 [PRAC] ([OpenAI](https://openai.com/index/buy-it-in-chatgpt/)). In Mar 2026 it said the first version lacked flexibility and moved checkout to merchant apps or sites [PRAC] ([MediaPost](https://www.mediapost.com/publications/article/413807/openai-admits-commerce-and-advertising-are-not-eas.html), Mar 2026). One analysis put it as "The merchant owns the checkout, not the AI platform" [PRAC] ([Checkout.com](https://checkout.com/blog/openai-agentic-commerce-shift), 20 Apr 2026).
- Comfort drops as the agent gets closer to money. In Visa's survey, 58% of US consumers were comfortable with agents comparing prices, 38% with them completing a purchase and 27% with unlimited autonomous spending [RES] ([Chain Store Age](https://chainstoreage.com/visa-consumers-businesses-grow-acceptance-ai-agents), undated, seen Dec 2026). Forrester found three-quarters of US, UK and Canadian adults uncomfortable with autonomous agent payment, even with preset limits [RES] ([Forrester](https://www.forrester.com/blogs/consumers-arent-ready-to-delegate-payments-to-ai-agents/), blog 15 Jun 2026; survey fielded April 2026).
- A CHI 2025 study (248 participants) found that editing an agent's plan did not improve calibrated trust. Involvement at execution time gave the steadier benefit [RES] ([He, Demartini & Gadiraju](https://repository.tudelft.nl/file/File_2ec586e0-3350-46b3-8a33-86d7f8c5041f), 2025). So the gate belongs at the payment, not only at the plan [INF].

| Flow | Mode | Level | Who completes payment | Main trust device [INF] |
|---|---|---|---|---|
| A. Buy in chat | copilot | L2 | Person, one confirm on a wallet sheet | Exact total, seller, return terms |
| B. Checkout on a website | operator | L1 | Person, after Take over | Live steps, Stop, private payment screen |
| C. Price-drop / restock auto-buy | delegated | L3 | Engine, within a ceiling | Ceiling, notice after, undo window |
| D. Grocery re-order (India) | copilot | L2 | Person, one tap or cash on delivery | Item swaps and fees shown before the tap |

## A. Copilot purchase in chat (marketplace or D2C store)

**Model** marketplace | D2C · **Mode** copilot · **Level** L2 · **Typical rail** card through a wallet (Google Pay, PayPal, Shop Pay); UPI in India; a single-use or scoped agent token

**Actors** Principal: the shopper. Agent: the chat assistant (named). Policy engine: in the wallet or payment app. Merchant: seller of record. Rail: card network token, or UPI.

**Mandate** A standing copilot mandate with `mode: copilot`, `use_case: shopping`, `approval.method` of `biometric` or `passkey`, and `ask_when` including `price_change` and `fees_added`. Each approved `payment-intent` becomes the closed mandate for one cart. Use `payment_method.token_scope` (`merchant_ids`, `max_amount`, `single_use`) to bind the credential to that cart (`schemas/mandate.schema.json`, `schemas/common.schema.json`) [INF].

**Happy path**
1. [person] Asks for a product in plain words [INF].
2. [agent] Shows product cards with price, seller and a Sponsored label on paid placements. Google tags "Sponsored deal" and ChatGPT marks organic results [PRAC] ([Google Search Help](https://support.google.com/websearch/answer/16833721?hl=en), seen Dec 2026; [OpenAI](https://openai.com/index/buy-it-in-chatgpt/), Sep 2025).
3. [agent] Builds the cart through the merchant's checkout API and applies discounts the merchant returns. UCP has a discount extension; a code is applied, not automatic [STD] ([Google Developers Blog](https://developers.googleblog.com/en/under-the-hood-universal-commerce-protocol-ucp/), 11 Jan 2026).
4. [agent] Creates a `payment-intent`: line items, fees, taxes, total, payee, `refund_terms`, and `agreed_total` = the total shown [INF].
5. [engine] Runs the ladder. If every check passes: `proceed`, `reason.within_rules`, next action `confirm_tap` [INF].
6. [person] Sees the proposal on a wallet sheet the agent does not control. Google's flow ends on a pre-filled "Review your order" page with Google Pay [PRAC] ([9to5Google](https://9to5google.com/2026/01/11/gemini-ai-mode-checkout/), Jan 2026). Confirms with a passkey or biometric. Visa Intelligent Commerce asks for a passkey on each purchase instruction [STD] ([Visa Developer](https://developer.visa.com/capabilities/visa-intelligent-commerce/overview), seen Dec 2026).
7. [rail] Charges a credential scoped to one merchant and one amount. OpenAI's ACP tokens were authorised only for a set amount and merchant [STD] ([OpenAI](https://openai.com/index/buy-it-in-chatgpt/), Sep 2025).
8. [merchant] Creates the order and returns an order ID [PRAC] ([shopify.dev agents.txt](https://shopify.dev/docs/agents.txt), seen Dec 2026).
9. [agent] Shows a receipt that names the agent, the rule, the seller of record and the order status [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `payee_unverified` | The seller can't be verified | stop; offer to search other sellers |
| `credential_entry` | The merchant needs sign-in (for example Shop sign-in) | hand over to a sign-in sheet the model can't see |
| `step_up_required` | The issuer or network wants a passkey or 3-D Secure | hand over on the wallet sheet |
| `over_per_payment_limit` | Total above the person's per-order limit | hand over; never split the cart |
| `price_changed` | `totals.total` ≠ `agreed_total` | ask; show old and new totals |
| `fees_added` | Shipping, tax or a surcharge appears at checkout | ask; show the fee line |
| `item_changed` | Variant, size or quantity changed | ask; show what changed |
| `new_merchant` | First purchase from this seller | ask, if the mandate lists it |
| `non_refundable_terms` | Final sale or no returns | ask; terms above the Pay button |
| `duplicate_suspected` | A matching order exists in recent history | ask; link to the earlier order |

Some merchants do not allow checkout inside the agent. Without Shop sign-in, Shopify buyers review and pay on the merchant's checkout page [PRAC] ([shopify.dev agents.txt](https://shopify.dev/docs/agents.txt), seen Dec 2026). No reason code covers this: it is a merchant capability, not a policy decision. Render it as a hand-over with `surface.handover.continue_on_site` [INF].

**States to design** product cards · cart building · proposal ready · asking (price, fees, item) · handing over to the merchant site · authenticating · paying · order placed · payment failed · result unknown [INF]

**Failure and edge cases**
- Confirmation is slow. One tester got Perplexity's "Buy with Pro" confirmation hours later [PRAC] ([How-To Geek via Yahoo](https://tech.yahoo.com/ai/articles/perplexity-ai-shopping-agent-proves-193743202.html), seen Dec 2026). PAX: set status `unknown`, show `commerce.status_unknown`, block retries with the intent's `idempotency_key` [INF]. Google's error copy tells users to check My orders and email before retrying [PRAC] ([Google Search Help](https://support.google.com/websearch/answer/16833721?hl=en)).
- The card is declined. PAX: say so plainly, keep the cart, offer another saved method [INF].
- Buy now, pay later. Klarna is selectable as a non-card method in Adyen Agentic checkout: pay in full, instalments or financing [PRAC] ([The Paypers](https://thepaypers.com/payments/news/adyen-adds-klarna-as-a-non-card-method-for-ai-agent-checkout), seen Dec 2026). PAX: show the full total first and the instalment plan second [INF].
- Product page text tries to instruct the agent. PAX rule 12 (document text is data): treat it as data and flag it [INF].

**Copy keys**
- `reason.within_rules`: Ready to pay {amount}
- `reason.payee_unverified`: We couldn't verify {payee}
- `reason.credential_entry`: Sign in to continue
- `reason.step_up_required`: Confirm it's you to pay
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.price_changed`: The price went up to {amount}
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.item_changed`: {item} changed
- `reason.new_merchant`: First time buying from {payee}
- `reason.non_refundable_terms`: This can't be refunded
- `reason.duplicate_suspected`: You may have paid this already
- `commerce.sponsored`: Sponsored
- `commerce.sold_by`: Sold by {merchant}. Returns and refunds go to them.
- `commerce.coupon_applied`: Coupon {code} applied. You save {amount}.
- `commerce.status_unknown`: We're checking with {merchant}. Don't order again yet.
- `commerce.bnpl_plan`: Or pay in {count} parts of {amount} with {provider}.
- `surface.proposal.total`: Total {amount}
- `surface.proposal.explain`: {agent} picked this because {why}.
- `surface.proposal.checks`: Checked: {checks}
- `surface.proposal.pay_cta`: Pay {amount}
- `surface.proposal.not_now`: Not now
- `surface.handover.continue_on_site`: Continue on {merchant}'s site
- `surface.receipt.paid_by`: Paid by {agent} for you
- `surface.receipt.allowed_by`: Allowed by: {rule_summary}

**Data objects** `mandate`, `payment-intent`, `decision`, `receipt`

**Shipped examples**
- Google UCP "Buy" in AI Mode and Gemini: select merchants, US/CA/AU; Google Pay with Wallet details; merchant is seller of record; only listings with the `native_commerce` attribute show Buy [PRAC] ([Google Merchant Center Help](https://support.google.com/merchants/answer/16837055?hl=en), seen Dec 2026). Early access for select US merchants per one partner [PRAC] ([BigCommerce](https://www.bigcommerce.com/articles/ecommerce/google-agentic-checkout/)).
- Shopify Agentic Storefronts: one channel to ChatGPT, Copilot, Gemini and AI Mode (Dec 2025 to Jan 2026). With Shop sign-in, the agent completes checkout after the buyer confirms the total and payment method [PRAC] ([MediaPost](https://www.mediapost.com/publications/article/411923/shopify-google-co-develop-agentic-shopping-standa.html), Jan 2026; [shopify.dev agents.txt](https://shopify.dev/docs/agents.txt)).
- Meta Muse (US, 8 Sep 2026) pauses for sign-off, then pays with a one-time card from Link by Stripe [PRAC] ([Meta Newsroom](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/)). The card's fields (merchant, item, total, delivery, return policy) come from a secondary write-up only [PRAC, weak] ([TechJournal](https://techjournal.org/meta-muse-personal-ai-agent)).
- Amazon Buy for Me buys from a brand's own site using the person's primary address and card; selection grew from 65K to over half a million products [PRAC] ([About Amazon](https://aboutamazon.com/news/retail/alexa-for-shopping-ai-assistant), May 2026; [About Amazon](https://aboutamazon.com/news/retail/amazon-agentic-ai-gen-ai-shopping)). Counter-signal: one agency calls Alexa for Shopping mainly a discovery layer [PRAC, weak] ([Tinuiti](https://tinuiti.com/blog/amazon/amazon-agentic-commerce/)).

**Sources** As linked above.

## B. Operator agent checking out on a merchant website

**Model** D2C | marketplace · **Mode** operator · **Level** L1 · **Typical rail** the person's own card, wallet or UPI, entered by the person

**Actors** Principal: the shopper, watching or away. Agent: a browser agent in a marked tab. Policy engine: in the browser or payment app. Merchant: the website's owner. Rail: whatever the site's checkout takes.

**Mandate** `mode: operator`, `hand_over_when: [{condition: credential_entry}, {condition: sensitive_change}]`, approval at the payment step only. The `agent-run` object drives the working screen: `steps`, `holds`, `needs_you`, `controls` [INF].

**Happy path**
1. [agent] Shows a plan card: sites, approach, budget. The person taps Start. Claude and Gemini auto browse both show a plan to approve before the agent starts [PRAC] ([Claude Help Center](https://support.claude.com/en/articles/12902446); [Chrome Help](https://support.google.com/chrome/answer/16821166?hl=en), seen Dec 2026).
2. [agent] Works in a marked tab. Gemini badges it with a cursor and sparkle; Claude uses a coloured tab group [PRAC] ([9to5Google](https://9to5google.com/2026/01/28/chrome-gemini-auto-browse/), Jan 2026).
3. [agent] Fills the cart and shows live steps. In one test, Comet filled a 20-item Instacart cart in about five minutes, then stopped [PRAC] ([Yahoo/Mashable](https://www.yahoo.com/life/articles/m-testing-perplexity-ai-browser-093500746.html)).
4. [agent] Reaches payment and builds a `payment-intent` from the page's own cart total [INF].
5. [engine] Hand over, `reason.credential_entry` or `reason.step_up_required` [INF].
6. [person] Gets a needs-you banner. Gemini shows a notification at the top of the browser, then asks the person to "Take over task" for payments, terms or account creation [PRAC] ([Chrome Help](https://support.google.com/chrome/answer/16821166?hl=en), seen Dec 2026).
7. [person] Pays on the merchant's page. The screen says the agent can't see it [INF]. OpenAI's legacy agent stopped taking screenshots during takeover; Edge's agent cannot access autofill, passwords or wallet data [PRAC] ([OpenAI Help](https://help.openai.com/articles/11752874); [Microsoft Support](https://support.microsoft.com/microsoft-copilot/browse-with-copilot), seen Dec 2026).
8. [person] Gives the task back. [agent] Reads the confirmation page and records the order ID [INF].
9. [agent] Shows a receipt: approved by the person on the merchant's site, no agent credential used [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `payee_unverified` | Site domain or merchant doesn't match a verified payee | stop. Testers tricked Comet into buying from a fake store [PRAC, weak] ([geotoolbox](https://geotoolbox.ai/blog/perplexity-comet)) |
| `credential_entry` | Sign-in or card entry | hand over |
| `sensitive_change` | Shipping address differs from saved | hand over |
| `item_changed` | Cart quantity or variant differs from the request | ask before handing over |
| `fees_added` | Fees appear on the last page | ask |
| `hold_expiring` | The site reserves the cart on a timer | ask; show the clock |

Google warns that auto browse can order without permission or add the wrong quantity [PRAC] ([Chrome Help](https://support.google.com/chrome/answer/16821166?hl=en)). So the agent shows the cart lines next to the original request before handing over [INF].

**States to design** plan card · working (live steps) · needs you · taken over (agent paused, screen private) · given back · stopped · completed · failed [INF]

**Failure and edge cases**
- The site blocks the agent as a bot. PAX: hand over with the cart link, not a retry loop [INF]. Signed agents are the long-term fix; see "Agent verification" below.
- Shopify WebMCP now lets browser agents read, update and submit checkout forms, including Shop Pay [PRAC] ([The Paypers](https://thepaypers.com/payments/news/shopify-extends-webmcp-support-to-checkout-for-ai-agents), rollout date not given). At L1, PAX still hands the payment step to the person [INF].
- The person closes the tab mid-task. PAX: state `stopped`, show what was done and nothing paid [INF].
- Some agents refuse purchases. Claude in Chrome blocks purchases in every permission mode [PRAC] ([Claude Help Center](https://support.claude.com/en/articles/12902446), seen Dec 2026).

**Copy keys**
- `reason.payee_unverified`: We couldn't verify {payee}
- `reason.credential_entry`: Sign in to continue
- `reason.step_up_required`: Confirm it's you to pay
- `reason.sensitive_change`: {payee}'s payment details changed
- `reason.item_changed`: {item} changed
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.hold_expiring`: Your hold ends in {time_left}
- `surface.work.start_cta`: Start task
- `surface.work.status`: {agent} is working on {merchant}'s site
- `surface.work.cart_ready`: Cart ready: {count} items, {amount}
- `surface.work.stop`: Stop
- `surface.work.take_over`: Take over
- `surface.work.give_back`: Give back
- `surface.work.needs_you`: {agent} needs you
- `surface.work.private_screen`: {agent} can't see this screen.
- `surface.handover.title`: Your turn to pay
- `surface.handover.if_nothing`: If you do nothing, nothing is paid.

**Data objects** `agent-run`, `payment-intent`, `decision`, `receipt`

**Shipped examples** Gemini in Chrome auto browse (Jan 2026), Browse with Copilot in Edge, Opera Neon (Sep 2025), Perplexity Comet, Claude in Chrome [PRAC] (sources above).

**Sources** As linked above.

## C. Delegated price-drop or restock auto-buy

**Model** marketplace | D2C · **Mode** delegated · **Level** L3 · **Typical rail** saved card or agent token; UPI Reserve Pay in India

**Actors** Principal: the shopper, not present. Agent: a shopping agent watching price or stock. Policy engine: decides at trigger time. Merchant: seller of record. Rail: card or UPI.

**Mandate** `mode: delegated`; `scope.allowed_payees` = the one seller; `limits` = the price ceiling, `period: payment`, `set_by: person`; `ask_when: fees_added, item_changed`; `approval.method: auto_with_notice`, `undo_window_minutes` only where the merchant allows; `notify: [after_payment, on_stop]`; `valid_until`. See `examples/05-d2c-price-drop-delegated` [INF].

**Happy path**
1. [person] Sets the rule on the product: exact item, variant, seller, ceiling, end date [INF].
2. [agent] Watches. Amazon checks prices every 30 minutes [PRAC] ([Modern Retail](https://www.modernretail.co/technology/marketplace-briefing-amazons-shopping-bot-rufus-can-now-automatically-buy-products-for-you-when-prices-drop/), Nov 2025).
3. [agent] Price hits the ceiling, or stock returns. Builds a `payment-intent` with the live total [INF].
4. [engine] Checks payee, ceiling, fees, variant, budget, expiry. Outcome `proceed`, `reason.within_rules_auto` [INF].
5. [rail] Charges the saved method [INF].
6. [merchant] Places the order [INF].
7. [agent] Notifies after: what was bought, the price, which rule, the undo clock [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `over_per_payment_limit` | Final total is above the ceiling | hand over: not bought; offer to buy at the new price. Google's version does not buy if the price rises [PRAC] ([Google Pay Help](https://support.google.com/googlepay/answer/16421147)) |
| `fees_added` | Shipping or tax pushes the total up | ask |
| `item_changed` | Different variant or seller | ask |
| `partial_availability` | Fewer units than set | ask |
| `duplicate_suspected` | The person bought it some other way | ask |
| `budget_exhausted` | Period budget used | stop |
| `mandate_expired` | The watch has ended | stop; warn before it ends |

**States to design** watch active · checking · triggered · buying · bought (undo open) · cancelled in undo window · not bought (price, stock, card) · watch ending soon · watch ended · paused [INF]

**Failure and edge cases**
- The card fails. Google sends failure notices for stock, price or card problems by email and notification [PRAC] ([Google Pay Help](https://support.google.com/googlepay/answer/16421147), seen Dec 2026). PAX: name the cause; keep the watch active [INF].
- The rule is forgotten. Amazon requests expire after six months [PRAC] ([About Amazon](https://aboutamazon.com/news/retail/amazon-rufus-ai-assistant-personalized-shopping-features), Nov 2025). PAX: notify before expiry; the dashboard lists every watch [INF].
- Undo is not always possible. Offer undo only where the merchant can cancel (`receipt.actions.undo_until`) [INF].

**Copy keys**
- `reason.within_rules_auto`: {agent} paid {amount} to {payee}
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.item_changed`: {item} changed
- `reason.partial_availability`: Only part of this is available
- `reason.duplicate_suspected`: You may have paid this already
- `reason.budget_exhausted`: {agent} has used this month's budget
- `reason.mandate_expired`: {agent}'s access ended on {end_date}
- `surface.rules.watch_price`: Buy when the price drops to {amount} or less
- `surface.rules.watch_stock`: Buy when it's back in stock, up to {amount}
- `surface.rules.until`: Until {date}
- `surface.rules.set_by`: set by {set_by}
- `commerce.auto_bought`: {agent} bought {item} for {amount}.
- `commerce.not_bought_price`: Not bought. The price went up to {amount}.
- `commerce.not_bought_stock`: Not bought. {item} is out of stock.
- `commerce.not_bought_card`: Not bought. {method} was declined.
- `commerce.watch_ending`: Your watch on {item} ends {date}.
- `surface.receipt.undo_until`: Undo until {time}
- `surface.receipt.revoke_cta`: Stop {agent} buying for me
- `surface.dashboard.title`: Agents that can pay

**Data objects** `mandate`, `payment-intent`, `decision`, `receipt`

**Shipped examples**
- Amazon Auto Buy (Prime, Nov 2025): a checkbox on a price alert; buys with the default card and address; notifies after; free 24-hour cancellation [PRAC] ([About Amazon](https://aboutamazon.com/news/retail/amazon-rufus-ai-assistant-personalized-shopping-features); [Modern Retail](https://www.modernretail.co/technology/marketplace-briefing-amazons-shopping-bot-rufus-can-now-automatically-buy-products-for-you-when-prices-drop/)). **Conflict:** a May 2026 report describes the flow as alert, then notification, then asking Alexa to buy [PRAC] ([Axios](https://axios.com/2026/05/13/amazon-alexa-ai-shopping-assistant), 13 May 2026). Unclear whether the Alexa for Shopping rename changed the flow.
- Google "Buy for me with GPay" (Nov 2025): the person confirms details and total first; it buys only at the same price or lower [PRAC] ([Google Pay Help](https://support.google.com/googlepay/answer/16421147)).
- Amazon "Update Me When" restock alerts and price history (Oct 2026) [PRAC] ([About Amazon](https://www.aboutamazon.com/news/retail/alexa-for-shopping-new-capabilities)). Scheduled Actions add to cart for review rather than paying [PRAC] ([About Amazon](https://aboutamazon.com/news/retail/alexa-for-shopping-ai-assistant)).
- The two auto-buy designs differ on reversibility. Amazon controls fulfilment and buys first with undo; Google relies on outside merchants and confirms first [INF, from the UI patterns report].

**Sources** As linked above.

## D. Grocery or food re-order (India, Swiggy-style)

**Model** marketplace (food and quick commerce) · **Mode** copilot · **Level** L2 · **Typical rail** UPI with one confirmation; cash on delivery; UPI Reserve Pay for a pre-set budget

**Actors** Principal: the household buyer. Agent: a general chat assistant using the platform's MCP server. Policy engine: in the UPI app or payment partner. Merchant: the delivery platform. Rail: UPI, or cash at the door.

**Mandate** Copilot default: `mode: copilot`, `use_case: shopping`, `scope.allowed_payees` = the platform, `ask_when: item_changed, fees_added, price_change`. A delegated budget, where offered, adds `limits` with `set_by: person` and a rail limit with `set_by: rail` [INF]. UPI Reserve Pay lets a customer pre-approve a limit against one brand, debited until used, without a PIN each time [PRAC] ([Razorpay Sprint 2026](https://razorpay.com/sprint/26), 2026).

**Happy path**
1. [person] "Reorder my usual groceries" [INF].
2. [agent] Pulls the last order, checks stock, applies the best coupon and gets the saved address. Swiggy's MCP supports search, cart building, offers, addresses, ordering and delivery tracking [PRAC] ([Swiggy](https://www.swiggy.com/corporate/?p=16731), 28 Jan 2026).
3. [agent] Builds the proposal: items, swaps, missing items, coupon, delivery and other fees, total [INF].
4. [engine] Checks fees, swaps and the address. Outcome `proceed` if nothing changed from the usual order [INF].
5. [person] Confirms once. In Razorpay's UPI demo on Claude, the agent places a Zomato order after a single confirmation [PRAC] ([Razorpay newsroom](https://razorpay.com/newsroom/?p=4701), 20 Feb 2026). Or picks cash on delivery.
6. [merchant] Places the order. [agent] Tracks delivery in the chat [PRAC] ([Swiggy](https://www.swiggy.com/corporate/?p=16731)).

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `partial_availability` | Some usual items are out | ask; list missing items |
| `item_changed` | A substitute is proposed | ask per swap, with price |
| `fees_added` | Delivery, handling or late-night fees appear | ask |
| `price_changed` | The coupon no longer applies | ask; show new total |
| `sensitive_change` | Delivery address differs from saved | hand over |
| `duplicate_suspected` | A similar order was placed recently | ask |
| `budget_exhausted` | Reserve Pay or period budget used | stop |
| `rail_not_permitted` | Request is a person-to-person payment | stop |

**States to design** proposal · asking (swaps, fees) · confirmed (UPI) · confirmed (cash on delivery, unpaid) · placed · out for delivery · delivered · cancelled [INF]

**Failure and edge cases**
- Cash on delivery has no rail reference at order time. PAX: receipt status `pending` until delivery; total due at the door shown clearly [INF]. Swiggy MCP orders were reported as cash on delivery [PRAC, weak] ([Analytics Insight](https://www.analyticsinsight.net/news/swiggy-orders-now-possible-through-chatgpt-gemini-claude-40000-items-available), Jan 2026).
- A swap the person would never accept. PAX: a "never swap" list in the mandate; until then, ask per swap [INF].
- Agent-led UPI without per-payment approval is not live nationwide. As of 5 Sep 2026 none had launched publicly [PRAC] ([LoansJagat](https://www.loansjagat.com/news/ai-india-payment-core-razorpay-cashfree-ai-agents)). Design L3 grocery only for rails that support it [INF].

**Copy keys**
- `reason.within_rules`: Ready to pay {amount}
- `reason.partial_availability`: Only part of this is available
- `reason.item_changed`: {item} changed
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.price_changed`: The price went up to {amount}
- `reason.sensitive_change`: {payee}'s payment details changed
- `reason.duplicate_suspected`: You may have paid this already
- `reason.budget_exhausted`: {agent} has used this month's budget
- `reason.rail_not_permitted`: {agent} can't make this kind of payment
- `commerce.reorder_ready`: Your usual order from {merchant} is ready: {count} items, {amount}.
- `commerce.substitute`: {item} is out. Swap for {substitute} at {amount}?
- `commerce.missing_items`: Not available today: {items}
- `commerce.coupon_applied`: Coupon {code} applied. You save {amount}.
- `commerce.coupon_invalid`: Coupon {code} no longer works. New total {amount}.
- `commerce.cod`: Pay {amount} in cash on delivery
- `commerce.status_out_for_delivery`: Out for delivery
- `surface.proposal.pay_cta`: Pay {amount}
- `surface.proposal.limit_left`: {amount} left this {period}

**Data objects** `mandate`, `payment-intent`, `decision`, `receipt`

**Shipped examples**
- Swiggy MCP (28 Jan 2026): Food, Instamart (40,000+ products) and Dineout, from ChatGPT, Claude, Gemini and Cursor [PRAC] ([Swiggy](https://www.swiggy.com/corporate/?p=16731); [exchange4media](https://www.exchange4media.com/industry-briefing-news/swiggy-launches-model-context-protocol-to-enable-orders-via-chatgpt-and-other-ai-tools-151410.html)). **Weak:** a LinkedIn post says it was live for developers and pilots, not all consumers ([LinkedIn](https://in.linkedin.com/in/nikhitaps)).
- Zomato, Zepto and Zerodha had MCP integrations earlier [PRAC] ([AIM](https://analyticsindiamag.com/ai-news/swiggy-now-lets-you-order-via-chatgpt), Jan 2026). **Conflict:** YourStory says Zomato's AI was mostly recommendations, not full third-party ordering ([YourStory](https://yourstory.com/2026/01/swiggy-lets-users-order-through-chatgpt-claude-gemini), Jan 2026).
- Razorpay, NPCI and OpenAI agentic payments on UPI Circle and UPI Reserve Pay (Oct 2025) [PRAC] ([Business Standard](https://www.business-standard.com/companies/news/razorpay-npci-and-openai-launch-agentic-payments-on-chatgpt-125100900601_1.html)). Its consumer setup UI is not documented.
- NPCI's Unified Agent Protocol, with groceries among first uses, was **reported only** (Sep 2026); NPCI did not confirm [PRAC, weak] ([Deccan Chronicle/Reuters](https://www.deccanchronicle.com/technology/india-preparing-framework-to-let-ai-agents-make-small-upi-payments-without-approval-1983986)).

**Sources** As linked above.

## What a D2C brand must expose so agents buy correctly

| Expose | What it means | Shipped or specified | Tag |
|---|---|---|---|
| **Catalog and feeds** | Real-time variants, stock, price and policies in a feed agents read | Shopify Catalog: list once, syndicated to ChatGPT, Copilot and the Shop app ([Shopify blog](https://www.shopify.com/ca/blog/how-agentic-commerce-works)). Klarna's Agentic Product Protocol takes Google Merchant, Shopify, Facebook Catalog, CSV or JSON feeds (Dec 2025) ([Klarna](https://www.klarna.com/international/press/introducing-klarnas-agentic-product-protocol/)). Google listed its real-time Catalog as coming soon in Mar 2026 ([Google blog](https://blog.google/products-and-platforms/products/shopping/ucp-updates/)) | [PRAC] |
| **Feed quality** | Incomplete attributes or poor images get a product excluded from Klarna's protocol | ([American Banker](https://www.americanbanker.com/payments/news/inside-klarnas-agentic-product-protocol)) | [PRAC] |
| **Eligibility flag** | Google shows Buy only on products with `native_commerce` in Merchant Center | ([Google Merchant Center Help](https://support.google.com/merchants/answer/16837055?hl=en)) | [PRAC] |
| **Checkout API** | UCP checkout over REST, MCP, AP2 or A2A; a Merchant Profile declares version `2026-01-11`, capabilities `checkout`, `fulfillment`, `discount`, and payment handlers such as `google_pay`, `shop_pay` | ([Shopify News](https://www.shopify.com/news/ai-commerce-at-scale), 11 Jan 2026; [Shopify UCP](https://www.shopify.com/hk-en/ucp)) | [STD] |
| **Checkout states** | UCP shows `ready_for_complete`; every authorisation is said to carry cryptographic proof of consent. The full status list was not found | ([Google Developers Blog](https://developers.googleblog.com/en/under-the-hood-universal-commerce-protocol-ucp/), Jan 2026) | [STD] |
| **Integration choice** | Google offers native checkout (default) or embedded checkout in an iframe for approved merchants | ([Google Developers](https://developers.google.com/merchant/ucp?authuser=2)) | [PRAC] |
| **Account linking** | Identity linking for loyalty and member pricing; listed as coming soon on Google in Mar 2026. Shopify: Shop sign-in lets the agent complete checkout and search orders | ([Google blog](https://blog.google/products-and-platforms/products/shopping/ucp-updates/); [shopify.dev agents.txt](https://shopify.dev/docs/agents.txt)) | [PRAC] |
| **Order hooks** | UCP lists order management; post-purchase tracking and returns are listed as coming | ([Google Developers: UCP](https://developers.google.com/universal-commerce-protocol)) | [STD] |
| **Agent verification** | Visa Trusted Agent Protocol (14 Oct 2025) and Mastercard Agent Pay both use Web Bot Auth signatures. Merchants can identify a registered agent, tell browsing from paying, and link the agent to the consumer. User-agent and IP checks can be spoofed | ([Visa](https://corporate.visa.com/en/sites/visa-perspectives/newsroom/visa-unveils-trusted-agent-protocol-for-ai-commerce.html); [Cloudflare](https://blog.cloudflare.com/secure-agentic-commerce/)) | [STD] |
| **Agent order record** | Tag agent orders and store the agent identity, token and consent record to defend chargebacks | ([Chargeflow](https://www.chargeflow.io/blog/agentic-commerce-chargebacks-liability), vendor blog) | [PRAC, weak] |

Visa cited a 4,700% surge in AI-driven traffic to US retail sites when launching TAP [PRAC] ([Visa](https://corporate.visa.com/en/sites/visa-perspectives/newsroom/visa-unveils-trusted-agent-protocol-for-ai-commerce.html), Oct 2025). Amazon's robots.txt blocked nearly 50 AI user agents by early 2026 [PRAC] ([Tinuiti](https://tinuiti.com/?p=25719)). A brand must decide which agents it lets in, and say so in its bot rules [INF].

From Spring '26 (17 Jun 2026), building on Shopify's agentic layer no longer needs approval [PRAC] ([Shopify](https://www.shopify.com/news/spring-26-edition-dev)). Shopify's agent docs still say completing checkout inside an agent needs Shopify's permission [PRAC] ([shopify.dev agents.txt](https://shopify.dev/docs/agents.txt), seen Dec 2026). **Possible conflict**; check both before advising a merchant.

## What changes on the brand's own site

- **Checkout becomes agent-operable.** Browser agents can fill and submit Shopify checkout through WebMCP [PRAC] ([The Paypers](https://thepaypers.com/payments/news/shopify-extends-webmcp-support-to-checkout-for-ai-agents)). Forms must accept agent-filled values and label fields clearly [INF].
- **The site is the fallback checkout.** Without Shop sign-in, the buyer finishes on the merchant's page [PRAC] ([shopify.dev agents.txt](https://shopify.dev/docs/agents.txt)). The page should open with the agent's cart intact and say where the order came from [INF].
- **Policy pages become agent inputs.** Advice to merchants: audit product data, verify Merchant Center, test AI checkout, document all policies [PRAC] ([eCommerce Fastlane](https://ecommercefastlane.com/universal-commerce-protocol-explained/), 13 Feb 2026). Write returns and shipping terms as structured fields, not only prose [INF].
- **Returns land here.** Amazon Buy for Me sends returns to the storefront where the agent bought [PRAC] ([TechCrunch](https://techcrunch.com/?p=2989387), Apr 2025). Order history should show "Placed by {agent}" and the return path should not require the agent [INF].
- **Bot management gets a signed-agent tier.** Allow verified agents through; challenge unsigned ones [INF, from Cloudflare above].
- **The brand may run its own agent.** Google lets merchants add a branded Business Agent in Search; Direct Offers can include agentic checkout [PRAC] ([TechCrunch](https://www.techcrunch.com/2026/01/11/google-announces-a-new-protocol-to-facilitate-commerce-using-ai-agents/), 11 Jan 2026).

**Copy keys**
- `commerce.placed_by_agent`: Placed by {agent} for {customer}
- `commerce.return_at_merchant`: Start a return on {merchant}'s site
- `surface.handover.continue_on_site`: Continue on {merchant}'s site

## Gaps

- No primary source shows the UI for a mid-checkout price rise or a stock-out swap in Google or Shopify agent flows. Decision rows for these are PAX inference.
- UCP's full checkout status list (including escalation states) was not retrieved; only `ready_for_complete` is confirmed.
- No source on paying one agent order from two funding sources (for example UPI plus points).
- Amazon Buy for Me notification wording was not found. The Auto Buy flow conflicts between sources (see flow C).
- Swiggy MCP consumer availability and its payment method rest on secondary or low-reliability sources.
- NPCI UAP is reported, not confirmed. The Razorpay Reserve Pay setup UI is not documented.
- No Flipkart agent checkout found. WooCommerce and BigCommerce native agent checkout were not confirmed.
- Exact layouts of Copilot Checkout, Comet's confirm card and the Muse approval card were not verified from primary screenshots.

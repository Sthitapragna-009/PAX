# Travel itineraries

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Research cut-off: 4 Dec 2026.

Flights, trains, hotels and add-ons, often from several sellers, paid at different times. Single bookings are in `bookings.md`. The worked example is `examples/03-flight-handover/`.

## 1. Three clocks, not one

Air runs on offer → order → pay. A held order can have three different deadlines [PRAC] ([Duffel: holding orders](https://duffel.com/docs/guides/holding-orders-and-paying-later), checked 4 Dec 2026).

| Clock | Meaning | Field (Duffel → PAX) | Show it as |
|---|---|---|---|
| Offer validity | How long this price and seat can be ordered | offer expiry → `clocks.offer_expires_at` | "Offer valid for 12 min" |
| Price guarantee | Price is fixed until then. If empty, only the seat is held and the price can change | `price_guarantee_expires_at` → `clocks.price_guaranteed_until` | "Price held until 18:40" |
| Payment deadline | After it, the seat is released; a new order is needed | `payment_required_by` → `clocks.payment_required_by` | "Pay by 21:00 or the seat goes" |

Rules:
- Show the **earliest clock that matters**, in local time, beside the pay action per PAX rule 9 (every clock visible) [INF].
- If the guarantee has lapsed, **re-price before pay** and treat any change as `price_changed` [INF].
- The paid amount and currency must match the order total exactly [PRAC] ([Duffel changelog](https://changelog.duffel.com/announcements/you-now-have-to-confirm-the-amount-and-currency-when-paying-for-an-order), checked 4 Dec 2026). Price with the chosen payment method, since card surcharges change the total [PRAC] ([Duffel: accurate price](https://duffel.com/docs/guides/getting-an-accurate-price-before-booking), checked 4 Dec 2026).
- Not every fare can be held (`requires_instant_payment`). Say "this fare must be paid now" up front [PRAC] (Duffel guide, above).
- Airline limits vary. Finnair's NDC hold allows up to 72 h before auto-cancel and re-prices unpaid orders [PRAC] ([Finnair NDC](https://easy.finnair.com/au-en/finnair-ndc/finnair-ndc-capabilities), checked 4 Dec 2026).
- US carriers must hold a fare 24 h without payment or allow free cancellation within 24 h [REG] ([The Manual, quoting DOT](https://themanual.com/travel/price-hopper-airfare-freeze-tool); secondary, weak).

## 2. Hold fees are never deposits

Hopper sold Price Freeze as a refundable deposit at launch [PRAC] ([VentureBeat](https://venturebeat.com/ai/hoppers-price-freeze-taps-ai-to-identify-and-lock-in-airfare-deals), 2019). Today the fee is non-refundable; if the price drops you pay the lower price [PRAC] ([Hopper Help Center](https://help.hopper.com/en_us/price-freeze-for-flights-how-to-redeem-your-price-freeze-ry2fKOtv), checked 4 Dec 2026). On 2 Jul 2026 the FTC settled with Hopper for $35M. Hopper had "continued to market the Price Freeze fee as a 'deposit'" after the switch; the order bans that and requires express informed consent before any fee [REG] ([FTC](https://www.ftc.gov/node/333933); [Covington](https://www.insideprivacy.com/united-states/federal-trade-commission/ftc-settles-with-hopper-over-hidden-fee-practices/), Jul 2026).

| Money | Label | Consent |
|---|---|---|
| Refundable, or counts toward the fare | Deposit | One tap |
| Kept whatever happens | Hold fee, not refundable | Separate unticked opt-in naming the amount [INF] |

Set `hold_fee.refundable` in the itinerary; the copy follows the field, never the merchant's own label [INF].

## 3. Several sellers, no atomic checkout

No shipped consumer agent books several merchants all-or-nothing (Dec 2026) [INF]. Products avoid it: Google allows one booking per session [PRAC] ([Google Travel Help](https://support.google.com/travel/answer/17216079?hl=en), checked 4 Dec 2026); Meta Muse books flights through Duffel and hotels by browsing OTA sites, as separate transactions [PRAC] ([Skift](https://skift.com/2026/09/09/meta-says-its-muse-agent-books-travel-heres-what-that-actually-means/), 9 Sep 2026). One trip can touch an airline, a hotel, a car firm and an insurer, each its own merchant of record [PRAC] ([PCI Proxy](https://www.pci-proxy.com/blog-posts/the-pci-problem-with-ai-travel-agents-and-conversational-booking), vendor; checked Dec 2026). Engineers use the saga pattern: compensating cancellations and refunds in reverse order [PRAC] ([Data Science Collective](https://medium.com/data-science-collective/your-ai-agent-didnt-fail-it-stopped-halfway-cc5a6cc58b0c), secondary). In travel those compensations lose money, because each fare has its own terms [INF].

| `booking_policy.strategy` | How | Use when | Cost if a part fails |
|---|---|---|---|
| `hold_all_then_pay` | Hold every holdable part, ask once for the total, pay each seller | Air hold orders, free-cancel hotels, card or Reserve Pay blocks exist | Low: unpaid holds cancel for nothing [PRAC] ([Duffel SDK types](https://cdn.jsdelivr.net/npm/@duffel/api@4.25.0/dist/booking/OrderCancellations/OrderCancellationsTypes.d.ts)) |
| `pay_each_on_approval` | Approve and pay one part at a time | A part can't be held; the person wants to decide piece by piece | Whatever the paid parts' refund terms allow |
| `bundle_single_seller` | One seller sells the package, one payment | A package is offered | Seller's terms; not verified in agent surfaces [INF] |

Before any payment, show `on_failure` and `failure_cost_note` in money, not words [INF]. Book the scarce or non-refundable part last, unless it is the reason for the trip [INF].

## 4. India specifics

| Topic | Fact | Tag |
|---|---|---|
| UPI travel cap | ₹5 lakh per payment, ₹10 lakh a day to verified travel merchants, from 15 Sep 2025. Banks may set lower caps | [REG] ([News On AIR](https://www.newsonair.gov.in/npci-raises-upi-person-to-merchant-transaction-limit-to-%E2%82%B95-lakh), Sep 2025) |
| Agent limit | UPI agent (AI) profiles under NPCI OC-201B (8 Oct 2025, closed pilot): ₹5,000 a payment, ₹15,000 a month, merchant payments only. Summarised from Khaitan & Co and PSP docs; circular not read directly. NPCI's separate Unified Agent Protocol is on hold (Nov 2026) | [REG] (see pax-rails `india-upi.md`) |
| DGCA 48 h | Free cancel or change within 48 h of booking, only on the airline's own site, for departures 7+ days (domestic) or 15+ days (international) away | [REG] ([News On AIR](https://www.newsonair.gov.in/dgca-revises-ticket-refund-rules-for-airlines), 26 Feb 2026; [Business Standard](https://www.business-standard.com/amp/industry/aviation/dgca-introduces-48-hour-free-cancellation-window-ticket-refund-rules-126022601276_1.html)) |
| DGCA refunds | Card: 7 days. Agent or portal: 14 working days, and the airline is responsible. Effective about 26 Mar 2026 | [REG] (News On AIR, above; [Sansa Legal](https://www.sansalegal.com/post/dgca-new-air-travel-rules-2026-48-hour-free-cancellation-window-for-passengers), secondary) |
| IRCTC AskDisha | Voice booking; from a mobile number it finds the UPI ID and sends a payment request to the default UPI app | [PRAC] ([Analytics Insight](https://www.analyticsinsight.net/press-release/upi-introduces-voice-command-payments-ticket-booking-gets-easier), Aug 2024) |
| MakeMyTrip Myra 2.0 | Voice, 8 languages, in-chat payment for flights, hotels, buses; assists ~3,000 bookings a day; the CEO called the agentic payments part early; payment rails not disclosed | [PRAC] ([NewsDrum/PTI](https://www.newsdrum.in/business/makemytrip-unveils-upgraded-version-of-travel-booking-chatbot-myra-11831054), 13 May 2026; [MediaNama](https://www.medianama.com/2026/08/223-makemytrip-ai-myra2-0-bookingq1-fy27-earnings-call/), 21 Aug 2026; [MediaNama](https://www.medianama.com/2026/10/223-makemytrip-ai-agents-platforms-bookings/), 27 Oct 2026) |

**Two different caps:** ₹5 lakh is UPI's cap for a person paying a travel merchant; ₹5,000 is the cap for an agent profile. When an agent pays, the agent cap applies, so most flights hand over. Read the real limit from `mandate.limits[]`; never hard-code it [INF].

---

## Flight held, paid later

**Model** B2C (airline or OTA as merchant of record) · **Mode** copilot or operator · **Level** L1–L2 · **Typical rail** UPI or card, through the airline or an API seller

**Actors** Principal · Agent ("Trip agent") · Policy engine · Merchant (airline) · Rail

**Mandate** route, dates, cabin, max fare in `limits[]` with `set_by`; `ask_when` hold expiring and price changed (`schemas/mandate.schema.json`)

**Happy path**
1. [agent] Searches; marks which fares can be held and which must be paid now.
2. [merchant] Creates a hold order; [agent] records all three clocks.
3. [agent] Shows the earliest clock beside Pay; offers to remind before it ends.
4. [agent] Re-prices with the chosen payment method if the guarantee lapsed.
5. [engine] Checks total against limits and the agreed total.
6. [person] Pays on the trusted surface (PIN, passkey, 3-D Secure).
7. [merchant] Tickets; [agent] files the receipt with refund terms.

**Decision points** `hold_expiring` → ask · `price_changed` (after re-price) → ask · `fees_added` (card surcharge) → ask · `non_refundable_terms` → ask · `over_per_payment_limit` → hand over, never split (see example 03)

**States to design** offer (clock) · held, price fixed · held, seat only · re-priced · awaiting payment · paid, ticketing · ticketed · hold expired · offer expired

**Failure and edge cases**
- Offer expired while deciding: re-search, show the same flight's new price [PRAC] ([Nowah](https://nowah.xyz/blog/chat-to-booking-agents-multi-step-flows), secondary).
- Paying after the deadline fails (`past_payment_required_by_date`) [PRAC] ([Duffel Payments API v2](https://duffel.com/docs/api/v2/payments)). Block Pay once the clock ends [INF].
- Person offered a paid "price freeze": use the hold-fee rule in section 2.

**Copy keys**
- `travel.clock_offer`: Offer valid for {time_left}
- `travel.clock_price`: Price held until {time}
- `travel.clock_space_only`: Seat held until {time}. The price can change before you pay.
- `travel.clock_pay_by`: Pay by {time} or the seat is released.
- `travel.must_pay_now`: This fare can't be held. Pay now or pick another.
- `travel.repriced`: Was {old}, now {new}. Pay {new}?
- `travel.method_surcharge`: {method} adds {fee}. Total {total}.
- `travel.hold_fee`: Hold fee {amount}. Not refundable, even if you don't book.
- `travel.hold_fee_consent`: I agree to pay {amount} that I won't get back.
- `travel.hold_fee_price_drop`: If the price drops, you pay the lower price.
- `surface.work.holding`: Holding {item}
- `surface.work.stop_releases`: Stop releases the hold. Nothing is charged.
- `surface.handover.pay_by_pin`: Your turn: pay {amount} to {merchant} with your UPI PIN.
- `reason.hold_expiring`: Your hold ends in {time_left}
- `reason.price_changed`: The price went up to {amount}
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.non_refundable_terms`: This can't be refunded
- `reason.over_per_payment_limit`: This one's yours to pay

**Data objects** itinerary (`clocks`, `price_guaranteed`, `hold_fee`) · agent-run (`holds[]`) · payment-intent · decision

**Shipped examples** Duffel hold-and-pay-later on 200+ airlines [PRAC] ([Duffel changelog](https://changelog.duffel.com/announcements/hold-order-pay-later-support-expanded-across-200-airlines), checked Dec 2026). Mindtrip flights with PayPal in chat (6 May 2026) [PRAC] ([Sabre](https://www.sabre.com/resources/newsroom/mindtrip-launches-travels-first-all-in-one-agentic-ai-flight-booking-experience-powered-by-partnership-with-sabre-and-paypal/)).

**Sources** [Duffel guide](https://duffel.com/docs/guides/holding-orders-and-paying-later) · [Duffel Payments API](https://duffel.com/docs/api/payments) · [FTC](https://www.ftc.gov/node/333933)

---

## Multi-merchant trip and partial failure

**Model** B2C across several merchants · **Mode** copilot or operator · **Level** L2 · **Typical rail** mixed (card, UPI, wallet)

**Actors** Principal · Agent · Policy engine · Merchants (airline, hotel, transfer, each merchant of record) · Rails

**Mandate** trip scope, total budget, `booking_policy.strategy` and `on_failure` chosen before payment (`schemas/itinerary.schema.json`)

**Happy path** (`hold_all_then_pay`)
1. [agent] Builds the plan; marks each part holdable or pay-now, with refund terms.
2. [person] Picks the strategy and failure plan, seeing the cost of failure in money.
3. [agent] Holds every holdable part; shows per-part status and the earliest clock.
4. [engine] Evaluates each part's intent; the person sees one total with each seller listed.
5. [person] Approves the total once.
6. [rail] Pays each seller separately, non-refundable part last. Each payment is checked on its own; one seller's payment is never split.
7. [agent] Shows per-part status until every part is ticketed or confirmed.

**Decision points** `hold_expiring` (any part) → ask · `price_changed` · `fees_added` (one part) → ask for that part · `partial_availability` → ask · `over_per_payment_limit` (one part) → hand over for that part · `non_refundable_terms` (incl. cancelling to compensate) → ask · `duplicate_suspected` (retrying a failed payment) → ask · `refund_as_credit` (a compensation refund comes as credit) → ask

**States to design** plan · strategy chosen · holding (per part) · total ready · paying (per part) · booked · partially booked · cancellation quote (clock) · refunding (per part) · refunded · credited · kept · failed

**Failure and edge cases**
- **A part fails after others are paid.** (1) [agent] stops all further payments and shows booked, failed and unpaid parts. (2) [agent] gets a cancellation quote for dependent parts: Duffel's shows refund amount, destination (card, balance, voucher, credit) and its own expiry [PRAC] ([Duffel cancellations](https://duffel.com/docs/api/order-cancellations), checked 4 Dec 2026). (3) [engine] applies `on_failure`: `ask` (default), `cancel_dependents` or `keep_what_booked`. (4) [person] chooses. (5) [agent] runs compensations in reverse order; each receipt shows its refund and due date [INF].
- A refund can come as airline credit, not cash [PRAC] ([Duffel changelog](https://changelog.duffel.com/announcements/refunds-to-airline-credits)). Say so in the failure plan; ask with `refund_as_credit`; never accept credit for the person [INF].
- Clocks differ by part: never stack holds without showing the total and the first expiry per PAX rule 8 (never split, never stack) [INF].
- Payment status unknown after a timeout: show "checking", never retry blind. Retries can refund twice; use one idempotency key per undo [PRAC] ([Towards AI](https://pub.towardsai.net/your-ai-agent-failed-halfway-who-undoes-the-charge-d027a1cae73c?gi=b1bd62f18097), secondary).

**Copy keys**
- `travel.strategy_hold_all`: Hold everything, then pay once you approve the total.
- `travel.strategy_each`: Approve and pay each part on its own.
- `travel.strategy_bundle`: Book it all from one seller.
- `travel.failure_plan`: If {part} fails after {paid_part} is paid: {action}. You'd get back {refund} of {paid}.
- `travel.total_held`: {count} parts held · {total} to pay · first hold ends {time}
- `travel.separate_sellers`: {count} sellers, {count} payments. Each handles its own refunds.
- `travel.partial_booked`: {booked} booked. {failed} failed. Nothing else was charged.
- `travel.failure_choices`: Find another {part} · Cancel {paid_part} and get {refund} back · Keep it
- `travel.refund_as_credit`: {merchant} refunds this as credit, not money. Accept credit?
- `reason.refund_as_credit`: {merchant} offers credit, not money back
- `travel.refund_due`: Refund of {amount} due by {date}.
- `travel.status_checking`: Checking with {merchant}. I won't pay again until I know.
- `surface.work.leg_status`: {part}: {status}
- `surface.receipt.refund_to`: Refund goes to {destination}.
- `reason.hold_expiring`: Your hold ends in {time_left}
- `reason.price_changed`: The price went up to {amount}
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.partial_availability`: Only part of this is available
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.non_refundable_terms`: This can't be refunded
- `reason.duplicate_suspected`: You may have paid this already

**Data objects** itinerary (`booking_policy`, `components[].depends_on`, `totals`, `status: partially_booked`) · agent-run · payment-intent (`itinerary_id`, `idempotency_key`) · decision · receipt per seller

**Shipped examples** None atomic, and no shipped partial-failure UX found (Dec 2026). Meta Muse books flights and hotels as separate transactions (Sep 2026) [PRAC] (Skift, above).

**Sources** [Duffel cancellations](https://duffel.com/docs/api/order-cancellations) · [PCI Proxy](https://www.pci-proxy.com/blog-posts/the-pci-problem-with-ai-travel-agents-and-conversational-booking) · [Data Science Collective](https://medium.com/data-science-collective/your-ai-agent-didnt-fail-it-stopped-halfway-cc5a6cc58b0c) (secondary) · [Durable Workflow](https://durable-workflow.com/blog/building-a-durable-ai-travel-agent-with-laravel/) (secondary)

---


## Supplier schedule change and rebooking

**Model** B2C or B2B · **Mode** delegated (watching) · **Level** L2 (L3 only inside a business rebooking policy) · **Typical rail** fare difference by card or UPI

**Actors** Principal · Agent · Policy engine · Merchant (airline) · API seller

**Mandate** what the agent may accept alone (e.g. under 30 min change), else ask (`schemas/mandate.schema.json`)

**Happy path**
1. [merchant] Changes the schedule. Duffel sends an airline-initiated-change webhook; it can be accepted, changed further, or cancelled for a refund [PRAC] ([Duffel webhooks](https://duffel.com/docs/api/v1/webhooks), checked 4 Dec 2026).
2. [agent] Checks knock-on effects on dependent parts (hotel check-in, transfers).
3. [agent] Offers accept / pick another / cancel, each with its cost.
4. [engine] Fare difference or new fees → ask.
5. [person] Chooses; [agent] acts through the merchant of record or deep-links to it.

**Decision points** `item_changed` → ask · `price_changed` (fare difference) → ask · `credential_entry` (airline site) → hand over

**States to design** change detected · options with cost · accepted · rebooked · cancelled, refunding · needs airline

**Failure and edge cases**
- Duffel refunds go to the seller's balance first; the seller must then refund the customer [PRAC] ([Duffel order changes](https://duffel.com/docs/api/order-changes)). Show the extra step in the refund date [INF].
- Day-of changes on Muse bookings go through the airline [PRAC] ([PhocusWire](https://www.phocuswire.com/news/technology/meta-launches-ai-agent-travel-booking), Sep 2026). AI Mode bookings can't be edited there [PRAC] (Google Travel Help, above).

**Copy keys**
- `travel.schedule_changed`: {airline} changed your flight: {old} → {new}.
- `travel.change_options`: Accept the new time · Pick another flight · Cancel for {refund}
- `travel.knock_on`: The new flight lands {time}. Your {part} starts {time}.
- `travel.waiver_available`: {airline} lets you change for free until {date}.
- `surface.handover.airline_only`: Day-of changes go through {airline}. Open {airline}.
- `reason.item_changed`: {item} changed
- `reason.price_changed`: The price went up to {amount}
- `reason.credential_entry`: Sign in to continue

**Data objects** itinerary (`status: changed_by_supplier`) · payment-intent · decision · receipt

**Shipped examples** Navan monitors airline waivers and offers compliant rebooking [PRAC] ([Navan](https://navan.com/blog/business-travel-booking-tools-last-minute-changes), vendor). Sabre partner agents do reissues in production (Jun 2026); Navan's cancellation rebooking is a design goal; Spotnana's agents are announced (Jul 2026) [PRAC] ([Accomy](https://accomy.com/blog/agentic-ai-in-corporate-travel-the-shift-to-autonomous-booking/), 21 Oct 2026; single secondary source).

**Sources** [Duffel webhooks](https://duffel.com/docs/api/v1/webhooks) · [Duffel airline credits](https://duffel.com/docs/guides/using-airline-credits)

---

## Group trip and splitting costs

**Model** B2C, several principals · **Mode** copilot · **Level** L2 · **Typical rail** organiser's card or UPI; UPI requests per traveller [INF]

**Actors** Organiser (payer) · Travellers · Agent · Policy engine · Merchants · Rails

**Mandate** `travellers[]` with `share_percent`; `split.method`: `one_payer`, `collect_before_booking` or `settle_after` (`schemas/itinerary.schema.json`)

**Happy path** (`one_payer` then `settle_after`: the only pattern available today [INF])
1. [agent] Proposes shares before anyone pays.
2. [person] Organiser approves shares and the booking total.
3. [rail] Organiser pays; holds give the group time to agree.
4. [agent] Logs shares to a ledger and sends payment requests; each traveller pays from their own app.
5. [agent] Shows who has paid back.

**Decision points** `over_per_payment_limit` (group total) → hand over · `hold_expiring` (waiting on the group) → ask · `rail_not_permitted` (agent paying people directly) → stop

**States to design** shares proposed · shares agreed · paid by organiser · requests sent · partly settled · settled

**Failure and edge cases**
- `collect_before_booking` is not shipped anywhere found; the hold clock must cover it or it fails [INF].
- An agent-made split moves real money between people; Splitwise agent integrations add confirmation steps [PRAC] ([FlowRunner](https://flowrunner.ai/integrations/splitwise), vendor).

**Copy keys**
- `travel.split_who_pays`: Who pays? One person now · Everyone before booking · Settle later
- `travel.split_one_payer`: You pay {total} now. Others pay you back.
- `travel.split_requests_sent`: Asked {count} people for {amount} each.
- `travel.split_paid_status`: {paid} of {count} have paid you back.
- `travel.split_collect_first`: I'll book when everyone has paid. Held until {time}.
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.hold_expiring`: Your hold ends in {time_left}
- `reason.rail_not_permitted`: {agent} can't make this kind of payment

**Data objects** itinerary (`travellers`, `split`) · payment-intent · receipt

**Shipped examples** No agent collects shares at checkout (Dec 2026). Lobby raised $2.2M for group bookings (Mar 2026) [PRAC] (Accomy, secondary).

**Sources** [Nowah: group travel](https://nowah.xyz/blog/group-travel-hardest-ai-problem) (vendor) · [QX Labs](https://www.qxlabs.com/integrations/splitwise) (vendor)

---

## Business trip under company policy

**Model** B2B (company pays; traveller books) · **Mode** copilot · **Level** L2 · **Typical rail** company card or central billing (not documented)

**Actors** Traveller · Company (principal) · Approver · Agent · Policy engine · Merchants

**Mandate** `purpose: business`; `limits[]` with `set_by: business_policy`; `hand_over_when` out of policy (`schemas/mandate.schema.json`)

**Happy path**
1. [agent] Builds options inside policy and marks `in_policy` per part.
2. [engine] In-policy → proceed with one tap. Out-of-policy → `second_approver_required`.
3. [merchant] Holds the seat while the manager approves [PRAC] ([Duffel changelog](https://changelog.duffel.com/announcements/ann_YKY7CTN1I86Fb), checked Dec 2026).
4. [person] Approver decides in the company's existing approval flow.
5. [rail] Booked and billed to the company.

**Decision points** `second_approver_required` → hand over (`route_to_approvers`) · `hold_expiring` → ask · `category_not_allowed` → stop

**States to design** in policy · out of policy, awaiting approver (hold clock) · approved · declined, hold released · booked

**Failure and edge cases**
- Approval slower than the hold: tell the traveller and approver the clock together [INF].

**Copy keys**
- `travel.in_policy`: Within {company}'s travel policy
- `travel.out_of_policy`: {amount} over policy. Sent to {approver}. Seat held until {time}.
- `travel.approval_waiting`: Waiting for {approver}. The hold ends {time}.
- `travel.approval_declined`: {approver} declined. I released the hold.
- `travel.billed_to`: Billed to {payer}
- `reason.second_approver_required`: Needs approval from {approver_role}
- `reason.hold_expiring`: Your hold ends in {time_left}
- `reason.category_not_allowed`: This isn't something {agent} can buy

**Data objects** mandate · itinerary (`purpose`, `in_policy`) · approval-request · decision

**Shipped examples** As documented (Accomy, 21 Oct 2026; single secondary source): Perk MCP actions, out-of-policy to existing approvals (Aug 2026); SAP Concur Joule, in-policy only (Apr 2026); Navan Slack booking, admin approvals "coming soon" (Oct 2026) [PRAC]. Kayak for Business, policy-grounded with human take-over (31 Jul 2026) [PRAC] ([PhocusWire](https://www.phocuswire.com/news/technology/kayak-for-business-adds-ai-capabilities), 28 Jul 2026).

**Sources** [Accomy](https://accomy.com/blog/agentic-ai-in-corporate-travel-the-shift-to-autonomous-booking/) · [Navan](https://navan.com/blog/ai-tools-corporate-travel-policy-compliance) (vendor)

---

## India booking with a UPI payment request

**Model** B2C (IRCTC, airline or OTA) · **Mode** copilot · **Level** L1–L2 · **Typical rail** UPI collect or intent, then card or net banking

**Actors** Principal · Agent · Policy engine · Merchant · Rail (UPI, issuing bank)

**Mandate** `rail: upi`; `limits[]` with rail, bank and person caps, each with `set_by` (`schemas/mandate.schema.json`)

**Happy path** (AskDisha pattern)
1. [agent] Books by voice or chat; offers "book direct" when the DGCA 48 h window matters.
2. [engine] Checks the payment against the lowest applicable limit.
3. [rail] Sends a payment request to the person's default UPI app.
4. [person] Approves with UPI PIN in their own app (trusted surface).
5. [merchant] Confirms; receipt shows refund route and timeline.

**Decision points** `over_per_payment_limit` (agent cap) → hand over; never split · `step_up_required` (PIN) → hand over · `non_refundable_terms` → ask

**States to design** request sent · approved in app · declined or expired · bank cap hit · booked

**Failure and edge cases**
- Bank cap below ₹5 lakh: offer another method; never split [INF].
- OTA booking loses the 48 h free window: show the trade-off before booking [INF].
- IRCTC's Rolling Deposit Scheme is a closed wallet; refunds stay inside [PRAC] ([Wikipedia](https://en.wikipedia.org/wiki/Indian_Railway_Catering_and_Tourism_Corporation), secondary).

**Copy keys**
- `travel.upi_request_sent`: Payment request sent to {upi_app}. Approve it there with your PIN.
- `travel.upi_bank_limit`: Your bank's UPI limit is below {amount}. Pay another way.
- `travel.dgca_direct`: Booked on {airline}'s site: free to cancel or change for 48 hours.
- `travel.dgca_portal`: Booked through {portal}: no free 48 hours. {airline} refunds within 14 working days.
- `travel.book_direct_choice`: Book on {airline}'s site to keep the free 48 hours, or on {portal} for {difference} less?
- `travel.wallet_closed`: Refunds go to your {wallet} balance, not your bank.
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.step_up_required`: Confirm it's you to pay
- `reason.non_refundable_terms`: This can't be refunded

**Data objects** mandate (`limits[].set_by`) · payment-intent · decision · receipt

**Shipped examples** AskDisha voice payments (Aug 2024); AskDisha 2.0 lets the person choose UPI, card or net banking [PRAC] ([Asianet](https://newsable.asianetnews.com/gallery/technology/irctc-ticket-booking-book-train-tickets-by-voice-ai-tech-in-indian-railways-rba-sswn9r)). Myra 2.0 in-chat payment; its CEO calls the agentic payment part early [PRAC] ([MediaNama](https://www.medianama.com/2026/08/223-makemytrip-ai-myra2-0-bookingq1-fy27-earnings-call/), 21 Aug 2026).

**Sources** [News On AIR: UPI](https://www.newsonair.gov.in/npci-raises-upi-person-to-merchant-transaction-limit-to-%E2%82%B95-lakh) · [News On AIR: DGCA](https://www.newsonair.gov.in/dgca-revises-ticket-refund-rules-for-airlines) · [Gulf News](https://gulfnews.com/business/aviation/new-india-airline-refund-rules-proposed-heres-how-uae-travellers-could-benefit-1.500333103)

---

## Refunds and delay compensation claims

**Model** B2C · **Mode** delegated (watching) · **Level** L1 (agent prepares; person submits) · **Typical rail** refund to source; EU payout by bank transfer

**Actors** Principal · Agent · Merchant (airline, responsible even for OTA bookings in India) · Regulator rules

**Mandate** permission to watch bookings and draft claims; no permission to accept vouchers (`schemas/mandate.schema.json`)

**Rules the agent tracks**

| Rule | What it sets | Tag |
|---|---|---|
| EU261 today | 3 h+ arrival delay: €250 / €400 / €600; 5 h+: may abandon with refund; refunds include OTA booking fees (CJEU) | [REG] ([Aviospace](https://aviospace.org/eu-261-law-establishing-eu-air-passenger-rights/); secondary) |
| EU261 reform | Agreed 15 Jun 2026; Parliament 7 Jul 2026; keeps 3 h and amounts; claim within 9 months; airline answers in 30 days; rights notice within 96 h; vouchers only with explicit consent, nothing pre-selected; bank transfer default; applies about Oct 2027 | [REG] ([FlightClaim24](https://flightclaim24.com/blog/eu261-reform-what-changes); [g8trip](https://g8trip.com/travel-tips/eu261-compensation-rules-2026-explained); secondary, dates inconsistent) |
| US DOT | Refunds within 7 business days (card) or 20 days (other); applies to ticket agents | [REG] ([Federal Register](https://www.govinfo.gov/content/pkg/FR-2024-08-12/html/2024-17602.htm), 12 Aug 2024) |
| DGCA | Card 7 days; agent or portal 14 working days | [REG] (section 4) |

**Happy path**
1. [agent] Detects a delay or cancellation; checks which rule applies.
2. [agent] Shows the amount, the claim deadline and the refund due date.
3. [agent] Drafts the claim. [person] Sends it from their own account.
4. [merchant] Answers; [agent] tracks the response deadline and refund.

**Decision points** `credential_entry` (airline account) → hand over · voucher or credit offered → ask (`refund_as_credit`)

**States to design** eligible · claim drafted · sent · airline reply due · paid · refused · voucher offered

**Failure and edge cases**
- Never accept a voucher for the person; the reform requires explicit consent [INF].
- Refund overdue: show the legal deadline and the escalation route [INF].

**Copy keys**
- `travel.claim_eligible`: Your flight arrived {hours} hours late. You may be owed {amount}.
- `travel.claim_deadline`: Claim by {date}.
- `travel.claim_ready`: I filled in the claim. Check it and send it yourself.
- `travel.airline_reply_due`: {airline} must reply by {date}.
- `travel.no_voucher`: I won't accept a voucher for you. Money or voucher: you choose.
- `travel.refund_overdue`: Your refund was due {date}. Here's how to chase it.
- `travel.refund_due`: Refund of {amount} due by {date}.
- `surface.handover.sign_and_send`: Your turn: send it from your account. I can't sign for you.
- `reason.credential_entry`: Sign in to continue
- `reason.refund_as_credit`: {merchant} offers credit, not money back

**Data objects** itinerary · receipt (`refund_terms`, `status`) · agent-run

**Shipped examples** No consumer agent files EU261 or DGCA claims (Dec 2026). Myra resolves 53%+ of post-booking queries without a human [PRAC] (MediaNama, 27 Oct 2026); its CEO: "A travel platform is accountable for delivery."

**Sources** [Federal Register](https://www.govinfo.gov/content/pkg/FR-2024-08-12/html/2024-17602.htm) · [ClaimEU261](https://www.claimeu261.com/en/eu261-reform) (secondary)

---

## Gaps

- **EU261 reform dates** come from secondary sites and conflict (application 22 or 23 Oct 2027). Not confirmed in EUR-Lex.
- **Agent filing of claims**: whether an AI agent may file for a passenger was not established.
- **Agent limit ₹5,000** comes from OC-201B as summarised by Khaitan & Co and PSPs; the NPCI circular PDF was not read directly (see pax-rails `india-upi.md`).
- **Business travel** status rests on one secondary source; no primary docs show how agent-made corporate bookings are paid.
- **Bundles**: single-seller packages through agent surfaces were not verified.
- **No shipped partial-failure or group-collect UX** was found.
- **Amadeus hold rules** and typical airline hold-fee levels were not verified.

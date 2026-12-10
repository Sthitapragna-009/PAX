# Single bookings

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Research cut-off: 4 Dec 2026.

One booking, one merchant, one payment. This file covers tables, appointments, event tickets, rides and hotels. Multi-part trips are in `travel-itineraries.md`.

## 1. What shipped bookings have in common (Dec 2026)

- **The agent assembles, the person taps pay, the merchant of record fulfils.** No consumer product found lets an agent book travel without a final human confirmation [INF], drawn from Google AI Mode, Mindtrip, Meta Muse and Myra ([Google Travel Help](https://support.google.com/travel/answer/17216079?hl=en); [Sabre newsroom](https://www.sabre.com/resources/newsroom/mindtrip-launches-travels-first-all-in-one-agentic-ai-flight-booking-experience-powered-by-partnership-with-sabre-and-paypal/); [Travolution](https://www.travolution.com/en/article/meta-launches-muse-a-general-purpose-personal-ai-agent-set-to-impact-travel); checked 4 Dec 2026).
- **The merchant of record is the supplier or the OTA**, never the AI surface. Google says it is not a party to AI Mode hotel bookings; the partner handles changes and refunds [PRAC] ([Google Travel Help](https://support.google.com/travel/answer/17216079?hl=en), checked 4 Dec 2026).
- **Cancellation terms come right before payment.** Google's hotel flow puts a cancellation-policy review step just before Google Pay [PRAC] ([Google blog](https://blog.google/products-and-platforms/products/search/book-travel-ai-mode/), Aug 2026).
- **The gate belongs at execution, not at the plan.** In a CHI 2025 study (248 people), editing a plan did not improve calibrated trust; involvement at execution did [RES] ([He, Demartini & Gadiraju](https://repository.tudelft.nl/file/File_2ec586e0-3350-46b3-8a33-86d7f8c5041f), 2025).
- **Familiar wallets carry the trust.** Visa found 36% trust bank-backed AI and 28% trust independent agents [RES] ([Chain Store Age, Visa B2AI](https://chainstoreage.com/visa-consumers-businesses-grow-acceptance-ai-agents), undated; checked Dec 2026).

## 2. Pick the money object before the flow

A booking often blocks money rather than taking it. Name the object correctly on every surface.

| Booking | Money object | Fits rail | Why | Tag |
|---|---|---|---|---|
| Restaurant table | Refundable deposit, or block released after the meal | Card pre-auth; UPI Reserve Pay | Cards support pre-auth and chargebacks; Reserve Pay is UPI's only block primitive | [INF] |
| Appointment | Often nothing now; a saved card for a late-cancel fee | Card | The money moment is a future fee, so disclose it now | [INF] |
| Event tickets | Full payment now, usually non-refundable | Card with 3-D Secure; wallet | Cart timers are short; payment is a hand-over step | [INF] |
| Cab or ride | Block once, debit per ride | UPI Reserve Pay (≤ ₹10,000, ≤ 90 days; one block per merchant or one per user, sources conflict) | Small, frequent, predictable amounts | [REG, secondary] via PSP docs |
| Hotel | Prepay through the platform; partner is merchant of record | Google Pay (card) | Shipped pattern in AI Mode | [PRAC] |

Naming rule: call money a **deposit** only if it is refundable or counts toward the bill. Otherwise call it a **fee, not refundable**. The FTC's July 2026 order against Hopper bans calling a fee a deposit and requires express informed consent before any fee [REG] ([FTC](https://www.ftc.gov/node/333933), 2 Jul 2026).

---

## Restaurant table with deposit

**Model** B2C, or marketplace through a reservation platform · **Mode** copilot · **Level** L2 · **Typical rail** card pre-authorisation; UPI Reserve Pay where offered [INF]

**Actors** Principal (diner) · Agent ("Dining agent") · Policy engine · Merchant (restaurant, or the platform as merchant of record) · Rail (card issuer or UPI bank)

**Mandate** `use_case: bookings`; `scope.categories: ["restaurant"]`; `limits[]` per booking with `set_by`; `ask_when` includes non-refundable terms and new merchants; `approval` one tap (`schemas/mandate.schema.json`)

**Happy path**
1. [person] Asks for a table: party size, date, time, area.
2. [agent] Finds slots and shows deposit terms on each option, not at the end.
3. [merchant] Holds the slot for a short time; [agent] shows the hold clock.
4. [engine] Checks payee, amount, terms and limits; returns proceed with `confirm_tap`, or ask.
5. [person] Approves on the trusted surface (wallet or bank sheet).
6. [rail] Blocks the deposit (pre-auth or Reserve Pay); nothing is captured yet.
7. [merchant] Confirms. [agent] Shows the receipt: amount blocked, cancel-by time, no-show charge, who to contact.
8. [rail] After the meal the block is released or taken off the bill; [agent] tells the person which.

**Decision points**

| Where | Code | Outcome |
|---|---|---|
| Step 4 | `non_refundable_terms` (forfeit on no-show or late cancel) | ask |
| Step 4 | `new_merchant` · `fees_added` (service charge appears) | ask |
| Step 4 | `over_per_payment_limit` (deposit per head × party) | hand over; never split per head |
| Step 3–5 | `hold_expiring` · `partial_availability` (slot gone, smaller table) | ask |
| Step 1 | `ambiguous_instruction` ("Friday" when two Fridays fit) | ask |

**States to design** options with terms · slot held (clock) · awaiting tap · blocked, not charged · confirmed · cancel window open · cancel window closed · released · charged for no-show · cancelled by venue

**Failure and edge cases**
- Slot taken during approval: re-search, offer the nearest slot as an ask; never book a different time silently [INF].
- Venue booking needs the person's account: `credential_entry`, hand over; the agent does not see the sign-in. ChatGPT Work's cloud browser sends credentials to the browser, not the model [PRAC] ([MacStories](https://macstories.net/stories/hands-on-with-chatgpt-works-new-cloud-browser-feature/), Jul 2026).
- Person already has a Reserve Pay block elsewhere: sources conflict on one block per merchant or one per user, and Pine Labs says issuing banks currently allow only one per user [PRAC] ([Pine Labs FAQ](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay/faqs), checked 4 Dec 2026). Design for the stricter one: fall back to card and say why [INF].
- Agent holds two venues for the same night: `duplicate_suspected`; release one before asking. No stacked holds without a total per PAX rule 8 (never split, never stack) [INF].
- No-show charge disputed: receipt links to the merchant of record first, then the dispute path [INF].

**Copy keys**
- `booking.deposit_refundable`: Deposit {amount}. Refundable until {time}, then kept if you don't come.
- `booking.fee_non_refundable`: Booking fee {amount}. Not refundable.
- `booking.blocked_not_charged`: {amount} blocked on {method}. Not charged yet.
- `booking.block_released`: {merchant} released the {amount} block.
- `booking.no_show_fee`: If you don't show up, {merchant} keeps {amount}.
- `booking.slot_moved`: {time} is gone. {new_time} is free. Book that instead?
- `surface.work.holding`: Holding {item}
- `surface.receipt.merchant_of_record`: {merchant} is the seller. Changes and refunds go to them.
- `reason.non_refundable_terms`: This can't be refunded
- `reason.new_merchant`: First time buying from {payee}
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.hold_expiring`: Your hold ends in {time_left}
- `reason.partial_availability`: Only part of this is available
- `reason.ambiguous_instruction`: Which one did you mean?
- `reason.duplicate_suspected`: You may have paid this already

**Data objects** mandate · payment-intent (`kind: deposit` or `hold`, `refund_terms`) · decision · receipt

**Shipped examples** None found in PAX sources for agent-booked tables with deposits (Dec 2026). Reserve Pay is documented for hotel and travel bookings, not restaurants [PRAC] ([Cashfree](https://www.cashfree.com/docs/payments/upi-reserve-pay/reserve-pay), checked 4 Dec 2026).

**Sources** [FTC Hopper order](https://www.ftc.gov/node/333933) · [Pine Labs Reserve Pay](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay) · [MacStories](https://macstories.net/stories/hands-on-with-chatgpt-works-new-cloud-browser-feature/)

---

## Appointment (salon, clinic, service visit)

**Model** B2C or marketplace · **Mode** copilot; delegated for repeat visits · **Level** L1–L2 (L3 only for a saved repeat booking) · **Typical rail** none now; card on file for a late-cancel fee [INF]

**Actors** Principal · Agent · Policy engine · Merchant (provider, or booking platform) · Rail (card issuer, only if a fee is charged)

**Mandate** `scope.allowed_payees` (the person's usual providers); `ask_when` any card-on-file request; `schedule` for when visits may be booked (`schemas/mandate.schema.json`)

**Happy path**
1. [person] Asks for a visit; [agent] reads the person's calendar constraints if allowed.
2. [agent] Finds a slot and reads the cancellation fee before offering it.
3. [engine] No payment now: checks the fee terms only. A card-on-file request becomes an ask.
4. [person] Confirms the slot and the fee terms in one tap.
5. [merchant] Confirms. Receipt states: no charge today, fee {amount} if cancelled after {time}.
6. [agent] Reminds the person before the cancel-by time, not after [INF].

**Decision points** `non_refundable_terms` (late-cancel fee) → ask · `credential_entry` (card must be entered on the provider site) → hand over · `outside_schedule` → stop · `first_payment_to_payee` (prepay at a new provider) → hand over

**States to design** slot offered with fee · confirmed, no charge · card saved for fee · cancel-by reminder · cancelled free · fee charged

**Failure and edge cases**
- Provider wants a card saved: the agent never types card numbers; hand over with the agent paused [INF]. Edge's agent cannot access wallet data [PRAC] ([Microsoft Support](https://support.microsoft.com/microsoft-copilot/browse-with-copilot), checked Dec 2026).
- Person misses the cancel-by time: say so plainly; do not cancel automatically if the fee then applies [INF].
- A "free" booking that later charges a fee: receipt shows the fee terms captured at booking time [INF].

**Copy keys**
- `booking.no_charge_today`: No charge today.
- `booking.late_cancel_fee`: Cancel after {time} and {merchant} charges {amount}.
- `booking.cancel_by_reminder`: Cancel by {time} to avoid the {amount} fee.
- `booking.card_for_fee`: {merchant} wants a card saved for the late fee. Add it yourself.
- `reason.credential_entry`: Sign in to continue
- `reason.outside_schedule`: {agent} can't pay right now
- `reason.first_payment_to_payee`: First payment to {payee}
- `reason.non_refundable_terms`: This can't be refunded

**Data objects** mandate · payment-intent (only when a fee or prepay exists) · decision · receipt

**Shipped examples** None found in PAX sources (Dec 2026).

**Sources** [Microsoft Support: Browse with Copilot](https://support.microsoft.com/microsoft-copilot/browse-with-copilot)

---

## Event tickets with timed queues

**Model** B2C or marketplace (ticket platform as merchant of record) · **Mode** operator · **Level** L1 · **Typical rail** card with 3-D Secure or a wallet [INF]

**Actors** Principal · Agent (in a marked browser tab) · Policy engine · Merchant (ticket platform) · Rail (issuer)

**Mandate** event, maximum tickets, maximum price per ticket and in total, seating rules ("together only"), `hand_over_when` payment (`schemas/mandate.schema.json`)

**Happy path**
1. [person] Approves a plan card: event, quantity, price ceiling, seating rule. Gemini auto browse and Claude show a plan before starting [PRAC] ([Chrome Help](https://support.google.com/chrome/answer/16821166?hl=en), checked Dec 2026).
2. [agent] Joins the queue in a marked tab. Queue time is shown as waiting, with no money at stake.
3. [merchant] Lets the agent in; [agent] picks seats within the rules; the cart timer starts.
4. [agent] Shows the cart clock and the full total with fees.
5. [engine] Payment always hands over in operator mode.
6. [person] Gets the needs-you banner, takes over, pays with 3-D Secure or passkey. Gemini asks people to take over for payments, terms and account creation [PRAC] ([Chrome Help](https://support.google.com/chrome/answer/16821166?hl=en), checked Dec 2026).
7. [agent] Gets the task back, checks the confirmation, files the receipt.

**Decision points**

| Where | Code | Outcome |
|---|---|---|
| Step 3 | `partial_availability` (not enough seats together) | ask |
| Step 4 | `fees_added` · `price_changed` (dynamic pricing) | ask |
| Step 4 | `non_refundable_terms` | ask |
| Step 5 | `credential_entry` · `step_up_required` | hand over |
| Step 5 | `over_per_payment_limit` | hand over; never split into two orders |
| Any | `duplicate_suspected` (two tabs reach checkout) | ask |

**States to design** plan approved · in queue (no money) · in, choosing seats · cart held (clock) · needs you · taken over · paid, waiting for tickets · tickets issued · cart expired · sold out

**Failure and edge cases**
- Two clocks look alike: the queue clock costs nothing; the cart clock loses the seats. Show only the cart clock as a countdown [INF].
- Wrong quantity: Google warns auto browse can order the wrong quantity [PRAC] ([Chrome Help](https://support.google.com/chrome/answer/16821166?hl=en), checked Dec 2026). The engine checks quantity against the mandate before hand-over [INF].
- Cart expires during hand-over: say what was lost; rejoin only if the person asks [INF].
- Site blocks automation or asks for a CAPTCHA: hand over; never try to bypass it [INF].
- Fake or look-alike seller: security testers tricked Comet into buying from a fake store [PRAC] ([geotoolbox](https://geotoolbox.ai/blog/perplexity-comet), 2026; secondary). Use `payee_unverified` → stop.

**Copy keys**
- `booking.queue_waiting`: In the queue for {event}. Nothing is held or charged yet.
- `booking.cart_timer`: Seats held for {time_left}. Then they go back on sale.
- `booking.seats_apart`: Only {count} seats together. Take them, or {total} seats apart?
- `booking.ticket_total`: {count} tickets · {price} + {fees} fees = {total}
- `booking.cart_expired`: The seats were released before payment. Nothing was charged.
- `surface.work.in_queue`: Waiting in the queue · your place is kept
- `surface.handover.take_over_checkout`: Your turn: pay on {site}. I can't see this screen.
- `surface.handover.give_back`: Done paying? Give the task back and I'll check the tickets.
- `reason.partial_availability`: Only part of this is available
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.price_changed`: The price went up to {amount}
- `reason.non_refundable_terms`: This can't be refunded
- `reason.credential_entry`: Sign in to continue
- `reason.step_up_required`: Confirm it's you to pay
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.duplicate_suspected`: You may have paid this already
- `reason.payee_unverified`: We couldn't verify {payee}

**Data objects** mandate · agent-run (`holds[]`, `controls.stop_effect`, `needs_you`) · payment-intent · decision · receipt

**Shipped examples** Gemini in Chrome auto browse take-over (Jan 2026) [PRAC] ([9to5Google](https://9to5google.com/2026/01/28/chrome-gemini-auto-browse/)). Claude in Chrome blocks purchases in every permission mode [PRAC] ([Claude Help Center](https://support.claude.com/en/articles/12902446), checked Dec 2026). No ticket-queue agent found.

**Sources** [Chrome Help: auto browse](https://support.google.com/chrome/answer/16821166?hl=en) · [9to5Google](https://9to5google.com/2026/01/28/chrome-gemini-auto-browse/) · [geotoolbox](https://geotoolbox.ai/blog/perplexity-comet)

---

## Cab or ride on UPI Reserve Pay

**Model** B2C (ride platform as merchant) · **Mode** delegated · **Level** L3 · **Typical rail** UPI Reserve Pay

**Actors** Principal · Agent ("Rides agent") · Policy engine · Merchant (ride platform) · Rail (UPI, issuing bank, NPCI)

**Mandate** `rail: upi`; `limits[]` = block amount (`set_by: person`, ceiling ₹10,000 `set_by: rail`), per-ride limit; `valid_until` ≤ 90 days; `scope.person_to_person: false`; `authorised_with: pin` (`schemas/mandate.schema.json`)

**Happy path**
1. [person] Sets up the block once with UPI PIN: amount, merchant, expiry.
2. [rail] Blocks the amount. Reserve Pay lets a merchant debit many times against one block of up to ₹10,000 [REG, secondary] ([Pine Labs docs](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay), checked 4 Dec 2026).
3. [agent] Books a ride when asked or on a schedule.
4. [engine] Checks fare against per-ride limit, usual fare and block balance.
5. [rail] Debits the fare from the block.
6. [agent] Notifies after each ride: fare, balance left, block expiry.
7. [person] Can release the rest of the block from the notification or the rules dashboard.

**Decision points** `amount_unusual` (surge over the person's threshold) → ask · `fees_added` (cancellation or waiting charge) → ask · `budget_exhausted` (block used up) → stop · `mandate_expired` (90 days) → stop · `rail_not_permitted` (paying a driver person-to-person) → stop · `within_rules_auto` → proceed

**States to design** block set up · active with balance and expiry · ride booked · ride paid from block · low balance · block used up · block expiring · block released

**Failure and edge cases**
- Rail needs no pre-debit notice for Reserve Pay [REG, secondary] ([Pine Labs docs](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay), checked 4 Dec 2026). PAX still notifies after every debit per PAX rule 10 (receipts name the agent and the rule) [INF].
- Fare over the block balance: stop and ask for a top-up or another method; never take two debits for one ride [INF].
- **Conflict on block count.** Secondary summaries of OC-228 say one active block **per merchant** [REG, secondary] ([javajack circular index](https://javajack.github.io/broking-kyc/reference/circulars/npci/); [tomcn.uk](https://tomcn.uk/news/2026-09-02-npci-uap-upi-circle-agentic-payments)). Pine Labs says issuing banks currently allow only one Reserve Pay mandate **per user** [PRAC] ([Pine Labs FAQ](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay/faqs), checked 4 Dec 2026). The sources conflict; design for the stricter one: if the person already has a block, explain which merchant holds it.
- App not supported: Pine Labs lists Paytm, Navi and BHIM, with PhonePe and Google Pay coming soon [PRAC] ([Pine Labs FAQ](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay/faqs), checked 4 Dec 2026).
- Ride cancelled after debit: refund goes back to source; show the expected date [INF].

**Copy keys**
- `booking.reserve_block`: {amount} blocked for {merchant} until {date}. Used {used}, {left} left.
- `booking.ride_paid`: Ride paid: {amount} from your block. {left} left.
- `booking.block_low`: Only {left} left in your ride block.
- `booking.block_one_only`: Your bank allows one Reserve Pay block. {merchant} already has it.
- `booking.release_block`: Release the rest ({left})
- `surface.receipt.rule_used`: Paid by {agent} for you, under your {rule} rule.
- `reason.amount_unusual`: Pay {amount} to {payee}?
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.budget_exhausted`: {agent} has used this month's budget
- `reason.mandate_expired`: {agent}'s access ended on {end_date}
- `reason.rail_not_permitted`: {agent} can't make this kind of payment
- `reason.within_rules_auto`: {agent} paid {amount} to {payee}

**Data objects** mandate · payment-intent (`kind: hold` for setup, `one_time` per ride) · decision · receipt (`spent_this_period`, `left_this_period`)

**Shipped examples** Reserve Pay is live at PSPs (Pine Labs, Cashfree; checked 4 Dec 2026) [PRAC]. NPCI's Unified Agent Protocol reportedly named cab bookings as a first use case [PRAC] ([Yahoo Finance](https://finance.yahoo.com/technology/ai/articles/india-eyes-ai-driven-upi-084800065.html), Sep 2026) but **did not launch** at GFF 2026 [PRAC] ([Appbrew](https://www.appbrew.com/blogs/ai-agents-and-upi), 5 Nov 2026; secondary). Razorpay, NPCI and OpenAI's pilot uses Reserve Pay and UPI Circle for pre-set limits [PRAC] ([Razorpay](https://razorpay.com/blog/razorpay-unveils-agentic-payments-on-chatgpt-with-npci-indias-first-ai-powered-conversational-payment-experience/), Oct 2025).

**Sources** [Pine Labs Reserve Pay](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay) · [Pine Labs FAQ](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay/faqs) · [Cashfree](https://www.cashfree.com/docs/payments/upi-reserve-pay/reserve-pay) · [Appbrew](https://www.appbrew.com/blogs/ai-agents-and-upi)

---

## Hotel through a platform checkout ("Continue on Google")

**Model** B2B2C (AI platform, OTA or hotel as merchant of record) · **Mode** copilot · **Level** L2 · **Typical rail** card through Google Pay

**Actors** Principal · Agent (AI Mode) · Policy engine (platform rules) · Merchant (hotel or OTA, merchant of record) · Rail (card issuer via Google Pay)

**Mandate** closed mandate per booking: property, dates, guests, room, total, refund terms (`schemas/payment-intent.schema.json`)

**Happy path** (Google AI Mode, US, from 27 Aug 2026 [PRAC] ([Google Travel Help](https://support.google.com/travel/answer/17216079?hl=en), checked 4 Dec 2026))
1. [person] Searches, picks a property, confirms dates and guests.
2. [agent] Shows "Continue on Google" next to partner options.
3. [person] Picks room and rate; enters guest name and phone.
4. [agent] Shows the cancellation policy before payment.
5. [person] Taps "Go to Payment", checks the summary, confirms with Google Pay.
6. [merchant] Processes payment; confirmation email usually within 5–10 minutes.
7. [agent] Shows the confirmation number. Changes and refunds go to the partner.

**Decision points** `price_changed` · `fees_added` (taxes, resort fees) → ask · `non_refundable_terms` (rate) → ask · `ambiguous_instruction` (dates, guest count) → ask · `category_not_allowed` (child occupancy unsupported) → stop here, offer "Visit site" · `duplicate_suspected` (retry before the email arrives) → ask

**States to design** options with "Continue on" and "Visit site" · room and rate · policy review · payment summary · paid, confirmation pending · confirmed · not bookable here

**Failure and edge cases**
- One booking per session; a second room needs a new thread [PRAC] ([Google Travel Help](https://support.google.com/travel/answer/17216079?hl=en), checked 4 Dec 2026). Say so before the person plans two rooms [INF].
- Eligibility: signed in, 18+, Google Pay method, US billing address; no child occupancy [PRAC] (same source). Check before the room step, not at payment [INF].
- Loyalty numbers, points and partner promo codes are not supported [PRAC] (same source). Warn before payment that benefits may be lost [INF].
- Confirmation is slow: show "paid, waiting for confirmation" and do not let a retry book twice. Google's order help tells people to check My orders and email before retrying [PRAC] ([Google Search Help](https://support.google.com/websearch/answer/16833721?hl=en), checked Dec 2026).
- Bookings cannot be edited in AI Mode afterwards [PRAC] ([Google Travel Help](https://support.google.com/travel/answer/17216079?hl=en)). The receipt deep-links to the merchant of record [INF].

**Copy keys**
- `booking.continue_on`: Continue on {platform}
- `booking.visit_site`: Book on {partner}'s site
- `booking.one_per_session`: One booking per chat here. Start a new chat for the next one.
- `booking.loyalty_lost`: Points, promo codes and member numbers don't apply when you book here.
- `booking.children_not_supported`: Rooms with children can't be booked here. Finish on {partner}.
- `booking.cant_edit_here`: To change or cancel, contact {merchant}. This chat can't edit the booking.
- `booking.platform_not_party`: {platform} isn't the seller. {merchant} takes the payment and handles refunds.
- `surface.receipt.confirmation_pending`: Paid. {merchant} usually confirms within {minutes} minutes. Don't book again.
- `surface.receipt.merchant_of_record`: {merchant} is the seller. Changes and refunds go to them.
- `reason.price_changed`: The price went up to {amount}
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.non_refundable_terms`: This can't be refunded
- `reason.ambiguous_instruction`: Which one did you mean?
- `reason.category_not_allowed`: This isn't something {agent} can buy
- `reason.duplicate_suspected`: You may have paid this already

**Data objects** payment-intent (`refund_terms.free_cancel_until`) · decision · receipt (`merchant_of_record`, `rail_reference` = confirmation number)

**Shipped examples** Google AI Mode hotels, 10 launch partners incl. Booking.com, Expedia, Marriott, Hilton (27 Aug 2026) [PRAC] ([Skift](https://skift.com/2026/08/27/googles-agentic-hotel-booking-tool-comes-to-ai-mode/)); partner list from secondary sources. ChatGPT's Expedia and Booking.com apps click out to the partner to pay [PRAC] ([Upgraded Points](https://upgradedpoints.com/news/expedia-booking-apps-live-inside-chatgpt/), 2026). Meta Muse books hotels by browsing OTA sites, with approval before purchase [PRAC] ([Skift](https://skift.com/2026/09/09/meta-says-its-muse-agent-books-travel-heres-what-that-actually-means/), 9 Sep 2026).

**Sources** [Google Travel Help](https://support.google.com/travel/answer/17216079?hl=en) · [Google blog](https://blog.google/products-and-platforms/products/search/book-travel-ai-mode/) · [Skift](https://skift.com/2026/08/27/googles-agentic-hotel-booking-tool-comes-to-ai-mode/) · [PhocusWire](https://www.phocuswire.com/news/technology/google-ai-mode-hotel-booking-agentic-flights-loyalty)

---

## Gaps

- **No source covers restaurants, appointments or ticket queues.** Those three flows are PAX inference built from transferable patterns (take-over, holds, Reserve Pay, the FTC fee rule). Validate with real venue and ticketing platforms.
- **Reserve Pay rules come from PSP docs and a secondary site**, not the NPCI circular. The one-block rule conflicts (per user vs per merchant).
- **NPCI's Unified Agent Protocol** is on hold, not shipped (Nov 2026). The ₹5,000 per payment and ₹15,000 a month agent caps used in PAX come from OC-201B agent profiles (summarised by Khaitan & Co; circular not read directly), not from UAP.
- **Hotel prepay vs pay-at-property** is not documented in Google AI Mode. Amadeus as technical partner is unverified (secondary).
- **Meta Muse hotel payment** (whose card, Link or autofill) and its cancellation UX are not in primary sources.
- **No shipped receipt** names the agent and the rule that allowed a booking; receipts are merchant emails.

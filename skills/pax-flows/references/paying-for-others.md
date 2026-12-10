# Paying for someone else

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Status as of 10 Dec 2026.

One person's money, another person's purchase, and sometimes an agent in between: a daughter covers her mother's groceries and phone recharge, a parent gives a student a monthly allowance, a family pays a helper's travel. Forrester predicts that humans paying for other humans will be the surprise winner of the agentic payments hype, because it needs the same checks as agent payments: who pays, who receives, and what was intended [RES] ([Forrester](https://forrester.com/blogs/predictions-2027-the-seedlings-of-disruptive-payments-innovation-take-root), 2026). Business versions of this chain (platform → business → agent → end user) are in `b2b2c-and-marketplaces.md`.

## What the evidence says first

- **UPI Circle is the India rail for this.** A primary account holder adds a secondary user. With full delegation the secondary pays alone within ₹5,000 a payment and ₹15,000 a month. With partial delegation every payment comes back to the primary for their UPI PIN. Secondaries never hold a UPI PIN [PRAC] (pax-rails `india-upi.md` §1).
- **UPI Circle also carries AI agents.** OC-201B lets an AI profile join a Circle as a secondary, merchant payments only, with the same caps [REG, secondary] (pax-rails `india-upi.md` §2). The Razorpay, NPCI and OpenAI pilot ran on UPI Circle plus Reserve Pay [PRAC] ([TechCrunch](https://techcrunch.com/?p=3055954)).
- **The chain has three parties, not two.** The payer owns the money, the person decides what they need, and the agent (if any) does the work. Each needs to see a different slice of the same payment [INF].
- **Shipped products show the money, not the chain.** No product we found shows on one receipt who paid, for whom, through which agent and under whose limit [PRAC] [INF]. That is the screen to design.

| Flow | Mode | Level | Money moves when [INF] |
|---|---|---|---|
| A. Family member pays within your limits | delegated | L3 | Within the payer's caps: the family member (or their agent) pays; the payer is notified |
| B. Every payment comes back to you | copilot | L1–L2 | The payer approves each request with their UPI PIN |

## A. Family member pays within your limits

**Model** B2C (person → person's purchases) · **Mode** delegated · **Level** L3 within the payer's caps · **Typical rail** UPI Circle full delegation; a scoped card or wallet sub-account elsewhere

**Actors** Principal: the payer, who owns the account. Person: the family member who makes the purchase (the beneficiary). Agent: optional, acting for the family member, for example a grocery agent in an AI app. Policy engine: the payer's UPI app or bank. Merchant: the shop or biller. Rail: UPI.

**Mandate** `principal` = the payer; `set_up_by` = the payer; `use_case: shopping` or `bills`; `limits` with `set_by: person` (the payer's own limit, labelled with the payer's name on screen) under the rail cap (`set_by: rail`, ₹5,000 a payment and ₹15,000 a month, `source_note` naming UPI Circle); `scope.allowed_payees` or categories if the payer chose them; `approval.method: auto_with_notice`; `notify: [after_payment, on_stop]` to the payer and the family member; `valid_until`. Each `payment-intent` and `receipt` sets `on_behalf_of` = the family member [INF].

**Happy path**
1. [principal] Adds the family member to their Circle, chooses full delegation, a monthly amount and, optionally, shops or categories. Confirms with UPI PIN [PRAC].
2. [person] Asks their agent, or shops themselves: "Order the usual groceries."
3. [agent] Builds the cart and a `payment-intent` with `on_behalf_of` = the family member and the payer's mandate id [INF].
4. [engine] Checks payee, the payer's monthly amount, the rail caps and the usual basket. Outcome `proceed`, `reason.within_rules_auto` [INF].
5. [rail] Pays from the payer's account [PRAC].
6. [person] Sees "Paid from {payer}'s account" and what is left this month. [principal] Gets a receipt naming the family member, the agent, the shop and the limit used. Both can see the same "left this month" figure [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `within_rules_auto` | Inside the payer's limits | proceed; notify both |
| `over_per_payment_limit` | Above ₹5,000, or above the payer's own per-payment limit | hand over to the payer: a request in their app, paid with their UPI PIN; never split |
| `budget_exhausted` | This month's amount used | stop; tell the family member when it resets and offer "Ask {payer} for more" |
| `payee_not_allowed` | A shop or category the payer didn't allow | stop; offer to ask the payer |
| `rail_not_permitted` | The agent tries to pay a person (AI profiles are merchant-only) | stop; the family member can pay the person themselves if full delegation allows it |
| `amount_unusual` | Much higher than this person's usual basket | ask the family member first; the payer is not interrupted |
| `mandate_revoked` | The payer removed the family member or the agent | stop; the family member sees who turned it off and when |
| `sensitive_change` | The agent tries to change the delivery address or add a new payee | hand over to the family member, and tell the payer |

**States to design** invited · active · paying · paid (two receipts) · needs the payer · paused by the payer · removed · month reset [INF]

**Failure and edge cases**
- The payer's account is short of money. PAX: stop with `insufficient_funds`; tell the family member plainly without showing the payer's balance [INF].
- The family member and the payer disagree about a purchase. PAX: the payer can turn off the agent without removing the person; the receipt offers "Report a problem" to both [INF].
- The agent has its own limit set by the AI app. PAX: show three limits with who set each: payer, AI app, rail. The lowest wins (rule 7, say who set each limit) [INF].
- Privacy inside families. PAX: the payer sees shop, amount and category; item-level detail is the family member's choice [INF].

**Copy keys**
- `reason.within_rules_auto`: {agent} paid {amount} to {payee}
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.budget_exhausted`: {agent} has used this month's budget
- `reason.payee_not_allowed`: {agent} can't pay {payee}
- `reason.mandate_revoked`: {agent} is turned off
- `reason.insufficient_funds`: Not enough money to pay {amount}
- `proxy.paid_from`: Paid from {payer}'s account
- `proxy.paid_for`: {person} paid {amount} to {payee} from your account
- `proxy.paid_for_agent`: {agent} paid {amount} to {payee} for {person}, from your account
- `proxy.left_month`: {amount} left from {payer} this month
- `proxy.limit_set_by`: Limit set by {payer}
- `proxy.ask_payer`: Ask {payer} for more
- `proxy.request_sent`: Sent to {payer} to approve
- `proxy.turned_off_by`: {payer} turned this off on {date}
- `proxy.remove_agent`: Turn off {agent} for {person}
- `surface.receipt.on_behalf`: Paid by {agent} for {end_user}, with {business}'s {method}.

**Data objects** `mandate` (`principal`, `set_up_by`), `payment-intent` (`on_behalf_of`), `decision`, `receipt` (`on_behalf_of`)

**Shipped examples** UPI Circle full and partial delegation (BHIM from 25 Nov 2025) [PRAC] ([Business Standard](https://www.business-standard.com/finance/news/upi-circle-delegated-payments-bhim-new-users-lalitha-nataraj-125112500479_1.html)); the Razorpay, NPCI and OpenAI pilot on UPI Circle and Reserve Pay [PRAC]. No shipped receipt names payer, person and agent together [INF].

**Sources** As linked above.

## B. Every payment comes back to you

**Model** B2C · **Mode** copilot · **Level** L1–L2 · **Typical rail** UPI Circle partial delegation ("approve every payment")

**Actors** As in flow A. The payer is also the approver for every payment.

**Mandate** As in flow A, with `approval.method: pin`: the payer's choice to approve every payment. No `hand_over_when` entry is needed, because the PIN step comes from the rail on every payment [INF].

**Happy path**
1. [person] Or their agent builds the cart.
2. [engine] Outcome `hand_over` with `reason.step_up_required`: the payment needs the payer's PIN [INF].
3. [principal] Gets a request in their UPI app: who it's for, the shop, the amount, the agent if any, and a clock if the cart or slot is held. Pays with UPI PIN or declines [PRAC].
4. [person] Sees "Approved by {payer}" or "Declined by {payer}" and nothing else of the payer's account [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `step_up_required` | Every payment | hand over to the payer |
| `hold_expiring` | The payer hasn't answered and the slot or cart expires soon | ask the family member whether to keep waiting; remind the payer once |
| `new_merchant` | First payment to this shop | ask the payer, with the shop's verified name |

**States to design** request sent · seen · approved · declined · expired · paid [INF]

**Failure and edge cases**
- Requests pile up. PAX: group them by person in the payer's app, oldest first, with each clock visible (rule 9) [INF].
- The payer approves the wrong request. PAX: the receipt offers undo where the merchant allows it, and "Report a problem" [INF].

**Copy keys**
- `reason.step_up_required`: Confirm it's you to pay
- `reason.hold_expiring`: Your hold ends in {time_left}
- `reason.new_merchant`: First time buying from {payee}
- `proxy.request_sent`: Sent to {payer} to approve
- `proxy.approved_by`: Approved by {payer}
- `proxy.declined_by`: {payer} declined this
- `proxy.request_title`: {person} wants to pay {amount} to {payee}

**Data objects** `payment-intent` (`on_behalf_of`), `decision`, `receipt`

**Shipped examples** UPI Circle partial delegation [PRAC] (pax-rails `india-upi.md` §1).

**Sources** As linked above.

## Gaps

- UPI Circle's exact secondary-side screens differ by app and were not compared.
- How AI profiles and family secondaries share one monthly cap is not stated in the public sources.

# Subscriptions and bills

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Status as of 4 Dec 2026.

Recurring money is where delegation already works: people let rules pay the same biller every month. This file covers paying recurring bills, setting up a subscription with a standing debit, getting an agent to cancel or renegotiate one, and stopping to ask when a bill looks wrong.

## What the evidence says first

- Two delegation models coexist. One confirms each payment (Shopify, Google). The other pre-authorises an envelope: a target price, a UPI Reserve Pay limit, a CRED or Setu rule [INF]. Bills use the envelope.
- Most bill "agents" in India are rules, not language models. CRED's autopay pays credit-card bills on a set date; it is rule-based [PRAC] ([CRED newsroom](https://newsroom.cred.club/cred-adds-multibill-payment-and-autopay-to-simplify-credit-card-bill-payments/), undated, seen Dec 2026). No CRED, PhonePe or Paytm language-model agent paying BBPS bills for users was found [INF, gap in sources].
- Subscription agents are slow. Cancellations and negotiations need the provider to act, so they take days [PRAC] ([9to5Google](https://9to5google.com/2026/10/14/rocket-moneys-rowan-is-a-financial-ai-assistant-youll-actually-want-to-text-sponsored/), 14 Oct 2026; **weak: sponsored article**). The interface needs an "in progress with provider" state [INF].
- **RBI E-mandate Framework 2026** (21 Apr 2026) covers cards, PPIs and UPI. AFA (an extra authentication factor) is needed at registration and on the first debit. A pre-debit notice must arrive at least 24h before each debit, and lets the person skip that one debit or cancel the mandate. Later debits need no extra authentication up to ₹15,000 each, or ₹1,00,000 for insurance premiums, mutual fund subscriptions and credit card bills [REG] ([RBI Master Direction](https://rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13374)). Details and other UPI rules: pax-rails `india-upi.md`.

| Flow | Mode | Level | Money moves when [INF] |
|---|---|---|---|
| A. Recurring bill payment | delegated | L3 | Saved biller, usual amount, under limit: automatically, with notice |
| B. Subscription setup with e-mandate | delegated | L3 after setup | After a notice before each debit |
| C. Cancel or renegotiate | delegated, confirm each action | L2 | No payment; the agent acts on the account |
| D. Unusual bill | delegated, drops to ask | L2 for this bill | Only after the person answers |

## A. Recurring bill payment (utilities, BBPS, UPI)

**Model** B2C · **Mode** delegated · **Level** L3 · **Typical rail** UPI; bills fetched and paid through BBPS; funds set aside in advance

**Actors** Principal: the household. Agent: a named bills agent. Policy engine: in the payment app. Payee: the biller (electricity, gas, broadband, card issuer). Rail: UPI.

**Mandate** `use_case: bills`; `scope.allowed_payees` = saved billers with `verification.status: verified`; `allow_new_payees: false`; `limits` with `set_by: person` and any rail limit with `set_by: rail`; `ask_when: [{condition: amount_over_usual, factor: 1.5}]`; `approval.method: auto_with_notice`; `notify: [before_payment, after_payment, on_stop]`; `inactivity_expiry_days`. `examples/01-upi-bill-proceed` is the copilot variant: a copilot mandate with `approval.method: tap`, so the person taps once and the outcome is `within_rules`. A delegated L3 version would use `auto_with_notice` and `within_rules_auto`, with the pre-debit notice before each debit [INF].

**Happy path**
1. [merchant] The biller issues a bill. [agent] Fetches it. Setu's agent pulls a household's bills into one chat view [PRAC] ([Setu blog](https://setu.co/blog/Agentic-Bill-Payments-on-Claude-and-ChatGPT), 9 Dec 2025).
2. [agent] Builds a `payment-intent`: `kind: recurring_charge`, `context.usual_amount`, `context.history`, `context.source_document` = the bill number [INF].
3. [engine] Checks saved biller, limits, usual amount, schedule, duplicates. Outcome `proceed`, `reason.within_rules_auto` [INF].
4. [person] Gets a notice before payment. CRED notifies when a bill is generated, before it pays and after it pays [PRAC] ([CRED newsroom](https://newsroom.cred.club/cred-adds-multibill-payment-and-autopay-to-simplify-credit-card-bill-payments/)).
5. [rail] Pays. Setu pays from pre-blocked funds [PRAC] ([Setu blog](https://setu.co/blog/Agentic-Bill-Payments-on-Claude-and-ChatGPT)).
6. [agent] Sends a receipt: biller, amount, rule, UPI reference, money left this month [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `payee_not_allowed` | A bill from a biller not saved | stop; offer to save it (that becomes a first payment) |
| `first_payment_to_payee` | First bill to a newly saved biller | hand over; person pays this one |
| `over_per_payment_limit` | Bill above the per-payment limit | hand over; never split |
| `amount_unusual` | Above the person's "usual" rule | ask (flow D) |
| `duplicate_suspected` | Same bill already paid, for example by hand | ask; show the earlier payment |
| `budget_exhausted` | Monthly bills budget used | stop; tell the person before the due date |
| `mandate_paused` | Person paused autopay | stop; remind before due date |
| `step_up_required` | The rail or issuer needs a PIN | hand over |

**States to design** bill found · scheduled (notice sent) · paying · paid · failed · result unknown · paused · needs you · due soon and unpaid [INF]

**Failure and edge cases**
- The biller's system doesn't confirm. PAX: status `unknown`; do not pay again; check with the biller and show the UPI reference [INF].
- Funds set aside run short. PAX: say how much is missing and when the bill is due; offer to pay the full amount by hand. Never pay part [INF].
- Bill text contains instructions. PAX rule 12 (document text is data): a bill is data [INF].

**Copy keys**
- `reason.within_rules_auto`: {agent} paid {amount} to {payee}
- `reason.payee_not_allowed`: {agent} can't pay {payee}
- `reason.first_payment_to_payee`: First payment to {payee}
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.amount_unusual`: Pay {amount} to {payee}?
- `reason.duplicate_suspected`: You may have paid this already
- `reason.budget_exhausted`: {agent} has used this month's budget
- `reason.mandate_paused`: {agent} is paused
- `reason.step_up_required`: Confirm it's you to pay
- `subs.bill_found`: {biller} bill: {amount}, due {date}
- `subs.pre_debit`: {agent} will pay {amount} to {biller} on {date}.
- `subs.skip_once`: Skip this payment
- `subs.pause`: Pause autopay
- `subs.bill_paid`: Paid {amount} to {biller}
- `subs.funds_set_aside`: {amount} set aside for bills from {method}
- `subs.due_unpaid`: Not paid yet. {biller} is due {date}.
- `surface.receipt.paid_by`: Paid by {agent} for you
- `surface.receipt.allowed_by`: Allowed by: {rule_summary}
- `surface.receipt.ref`: Reference {rail_ref}
- `surface.dashboard.spent`: {agent}: {spent} of {limit} this {period}

**Data objects** `mandate`, `payment-intent`, `decision`, `receipt`

**Shipped examples**
- Setu (Pine Labs) agentic bill payments on Claude and ChatGPT, phased from 9 Dec 2025: UPI and BBPS, anomaly alerts, user-set limits and approvals, pre-blocked funds [PRAC] ([Setu blog](https://setu.co/blog/Agentic-Bill-Payments-on-Claude-and-ChatGPT); [Yahoo Finance](https://finance.yahoo.com/news/setu-pine-labs-launches-agentic-113029273.html)).
- Cashfree's wallet for AI agents, starting with bill payments; 100+ agent developers integrated [PRAC] ([Analytics Insight](https://www.analyticsinsight.net/news/cashfree-wallet-can-ai-agents-now-pay-your-bills), undated).
- CRED multibill and autopay (rule-based): set date, up to ₹2 lakh per bill, three notices, pause or stop any time [PRAC] ([CRED newsroom](https://newsroom.cred.club/cred-adds-multibill-payment-and-autopay-to-simplify-credit-card-bill-payments/); [NewsBytes](https://www.newsbytesapp.com/news/science/cred-introduces-multi-bill-payments-autopay-for-credit-card-bills/story)).
- Pine Labs P3P (Jun 2026): agent completes UPI payments after one upfront authorisation [PRAC] ([Forkast](https://forkast.news/?p=129798)).
- NPCI's Unified Agent Protocol, with bill payments among first uses, was **reported only** (1 Sep 2026). NPCI did not confirm, and a 21 Sep summary still called it intended [PRAC, weak] ([Deccan Chronicle/Reuters](https://www.deccanchronicle.com/technology/india-preparing-framework-to-let-ai-agents-make-small-upi-payments-without-approval-1983986); [IBTimes](https://www.ibtimes.co.in/global-payment-systems-converge-frictionless-intelligent-commerce-code-less-horizon-meets-906261)).

**Sources** As linked above.

## B. Subscription setup with e-mandate (pre-debit notice)

**Model** B2C | D2C · **Mode** delegated · **Level** L3 after setup · **Typical rail** UPI AutoPay or card e-mandate; UPI Reserve Pay for a brand budget

**Actors** Principal: the subscriber. Agent: finds the plan and prepares the mandate. Policy engine. Merchant: the subscription provider. Rail: UPI or card network; the bank or UPI app is the trusted surface.

**Mandate** Two layers [INF]. The rail mandate is created at the bank or UPI app. The PAX mandate records it: `use_case: subscriptions`; `scope.allowed_payees` = the one provider; `limits` = max per debit (`set_by: person`) plus any regulator or rail limit (`set_by: regulator` or `rail`, with `source_note` naming the circular, for example the RBI E-mandate Framework 2026); `approval.notify: [before_payment, after_payment]`; `valid_until`; `authorised_with: pin`. The setup itself is a `payment-intent` with `kind: recurring_setup`; each debit is `kind: recurring_charge`.

**Happy path**
1. [agent] Finds the plan and shows a setup card: provider, plan, amount per period, max per debit, first debit date, end date, how to cancel [INF].
2. [engine] Hand over, `reason.step_up_required`: the setup is authenticated once on the rail [INF]. Pine Labs P3P needs one upfront authorisation [PRAC] ([Forkast](https://forkast.news/?p=129798), Jun 2026). Reserve Pay pre-approves a limit against a brand, then needs no PIN per debit [PRAC] ([Razorpay Sprint 2026](https://razorpay.com/sprint/26)).
3. [person] Authenticates in the UPI or bank app, not in the chat [INF].
4. [rail] Mandate active. [agent] Shows it on the rules dashboard [INF].
5. [agent] Before each debit, sends a notice with amount, date, Skip and Pause. Pattern from CRED's before-payment notice [PRAC] ([CRED newsroom](https://newsroom.cred.club/cred-adds-multibill-payment-and-autopay-to-simplify-credit-card-bill-payments/)). In India the notice must arrive at least 24h before the debit, with skip-one and cancel options [REG] ([RBI Master Direction](https://rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13374)).
6. [engine] On the debit date, checks amount against max and the last price. `proceed`, `reason.within_rules_auto` [INF].
7. [rail] Debits. [agent] Sends a receipt naming the mandate [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `step_up_required` | Mandate creation, the first debit, or a later debit over ₹15,000 (₹1,00,000 for insurance, mutual funds, card bills) | hand over to the UPI or bank app for AFA [REG] |
| `first_payment_to_payee` | First debit to a new provider | hand over, or confirm in the setup step |
| `price_changed` | Renewal price higher than last time | ask before the debit, inside the notice |
| `over_per_payment_limit` | Debit above the mandate maximum | hand over; the rail mandate would refuse anyway |
| `non_refundable_terms` | Annual plan with no refund | ask at setup |
| `currency_conversion` | Provider bills in another currency | ask at setup; show the converted amount |
| `mandate_paused` | Person paused it | stop; remind before the next debit date |

**States to design** setup card · authenticating · active · notice sent · skipped · debiting · paid · failed · paused · cancelled · expired [INF]

**Failure and edge cases**
- A free trial turns paid. PAX: the setup card shows the first paid date; a notice goes out before it [INF].
- The person ignores the notice. The debit goes ahead under the rule. PAX: do not promise an undo; card and UPI recurring refunds are not covered by the sources [INF].
- The subscription is billed by an app store or another platform. It may not be manageable here (flow C) [INF].

**Copy keys**
- `reason.step_up_required`: Confirm it's you to pay
- `reason.first_payment_to_payee`: First payment to {payee}
- `reason.price_changed`: The price went up to {amount}
- `reason.over_per_payment_limit`: This one's yours to pay
- `reason.non_refundable_terms`: This can't be refunded
- `reason.currency_conversion`: This is charged in {currency}
- `reason.mandate_paused`: {agent} is paused
- `reason.within_rules_auto`: {agent} paid {amount} to {payee}
- `subs.setup_title`: Set up autopay for {merchant}
- `subs.setup_max`: Up to {amount} each {period}
- `subs.setup_first`: First payment {amount} on {date}
- `subs.setup_ends`: Ends {date}, or when you cancel
- `subs.notice_promise`: You'll get a notice before each payment.
- `subs.pre_debit`: {agent} will pay {amount} to {biller} on {date}.
- `subs.skip_once`: Skip this payment
- `subs.pause`: Pause autopay
- `subs.trial_ends`: Your free trial ends {date}. Then {amount} each {period}.
- `surface.rules.set_by`: set by {set_by}
- `surface.handover.title`: Your turn to pay
- `surface.dashboard.revoke`: Revoke

**Data objects** `mandate`, `payment-intent` (`kind: recurring_setup`, `recurring_charge`), `decision`, `receipt`

**Shipped examples** UPI Reserve Pay (Razorpay, 2026); Razorpay, NPCI and OpenAI on UPI Circle and Reserve Pay (Oct 2025) [PRAC] ([Business Standard](https://www.business-standard.com/companies/news/razorpay-npci-and-openai-launch-agentic-payments-on-chatgpt-125100900601_1.html)); Pine Labs P3P (Jun 2026); CRED autopay notices. AP2 v0.2 open mandates (which replaced the v0.1 Intent Mandate) capture conditions for purchases made while the human is not present [STD] ([AP2](https://ap2-protocol.org/), seen Dec 2026).

**Sources** As linked above.

## C. Agent cancels or renegotiates a subscription

**Model** B2C · **Mode** delegated, with a confirm for each action · **Level** L2 · **Typical rail** none at the moment of action; the provider's billing continues until it confirms

**Actors** Principal: the subscriber. Agent: a money-management agent (Rowan-style). Policy engine. Provider: the subscription or bill company. Platform biller: Apple, Google Play, Amazon, Roku or PayPal, when the subscription is billed there.

**Mandate** `use_case: subscriptions`; `hand_over_when: [{condition: credential_entry}, {condition: sensitive_change}]`; every action confirmed. Cancellation moves no money, so it runs on `agent-run` (`status`, `steps`, `needs_you`), not on a `payment-intent` [INF].

**Happy path**
1. [agent] Spots something. Rowan noticed two HBO subscriptions and asked whether to cancel one; it spotted a $15 internet-bill rise and offered to negotiate [PRAC] ([Rocket Money](https://www.rocketmoney.com/learn/personal-finance/what-is-rowan), seen Dec 2026).
2. [person] Replies in plain words, for example by SMS [PRAC] ([Barchart/PRNewswire](https://www.barchart.com/story/news/4024692/rocket-money-s-rowan-rewrites-what-ai-can-do-in-personal-finance), Aug 2026).
3. [agent] Repeats the exact action back: which account, cancel or negotiate, from when [INF].
4. [engine] Checks scope: provider allowed, not platform-billed, no other negotiation running [INF].
5. [agent] Contacts the provider. State: in progress with provider, for days [PRAC] ([9to5Google](https://9to5google.com/2026/10/14/rocket-moneys-rowan-is-a-financial-ai-assistant-youll-actually-want-to-text-sponsored/), sponsored).
6. [merchant] The provider confirms, refuses or asks for something [INF].
7. [agent] Reports the result: cancelled and last charge, or new price, or no change [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `ambiguous_instruction` | "Cancel HBO" with two HBO accounts | ask which one |
| `credential_entry` | Provider needs the person's sign-in or identity check | hand over; the agent never sees it |
| `sensitive_change` | Negotiation would change plan tier or contract length | ask the person to confirm themselves |
| `instruction_conflict` | Person earlier said "keep this one" | stop; show the earlier rule |
| `category_not_allowed` | Provider type outside what the person allowed | stop |

Two limits are not reason codes, because no payment is involved. Rocket Money can't cancel subscriptions billed through Apple, Google Play, Amazon, Roku or PayPal, and runs one negotiation at a time [PRAC] ([Money Crashers](https://www.moneycrashers.com/rocket-money-review/), review site, undated). PAX shows `subs.platform_billed` with where to cancel, and `subs.queued` for the next negotiation [INF].

**States to design** suggested · confirmed · queued · in progress with provider · needs you · cancelled · lower price agreed · no change · failed · can't do here (platform-billed) [INF]

**Failure and edge cases**
- The provider is slow. PAX: show the start date and the last update; never show a cancellation as done until the provider confirms [INF].
- A charge arrives while cancellation is in progress. PAX: tell the person; it is not a new failure; link the receipt [INF].
- The provider makes a retention offer. PAX: bring it back as a question; do not accept for the person [INF].

**Copy keys**
- `reason.ambiguous_instruction`: Which one did you mean?
- `reason.credential_entry`: Sign in to continue
- `reason.sensitive_change`: {payee}'s payment details changed
- `reason.instruction_conflict`: This goes against one of your rules
- `reason.category_not_allowed`: This isn't something {agent} can buy
- `subs.duplicate_found`: You pay for {service} twice. Cancel one?
- `subs.negotiate_offer`: Ask {agent} to try for a lower price
- `subs.confirm_action`: {agent} will {action} {service}. Go ahead?
- `subs.in_progress`: Working on it with {provider}. This can take a few days.
- `subs.queued`: {agent} is already negotiating with {other}. {provider} is next.
- `subs.needs_you_provider`: {provider} needs something from you: {request}
- `subs.cancelled`: {service} cancelled. Last charge {amount} on {date}.
- `subs.lowered`: {provider} lowered your bill to {amount} a {period}.
- `subs.no_change`: {provider} didn't agree to a lower price. Nothing changed.
- `subs.retention_offer`: {provider} offered {offer} to stay. Take it?
- `subs.platform_billed`: {service} is billed through {platform}. {agent} can't cancel it. Cancel it in {platform}.
- `surface.work.stop`: Stop

**Data objects** `agent-run`, `mandate`, `receipt` (for any savings result) [INF]

**Shipped examples**
- Rocket Money Rowan (25–26 Aug 2026), built with Anthropic, over SMS: renegotiates bills, cancels subscriptions, sets up savings transfers; select subscribers on the new Premium Plus tier at first [PRAC] ([Barchart/PRNewswire](https://www.barchart.com/story/news/4024692/rocket-money-s-rowan-rewrites-what-ai-can-do-in-personal-finance); [The Paypers](https://thepaypers.com/fintech/news/rocket-money-launches-rowan-ai-agent-for-personal-finance)).
- Amazon Alexa for Shopping added subscription management and refund tracking among 100+ new actions (~29 Oct 2026) [PRAC] ([About Amazon](https://www.aboutamazon.com/news/retail/alexa-for-shopping-new-capabilities)).

**Sources** As linked above.

## D. Unusual bill: stop and ask

**Model** B2C · **Mode** delegated, drops to ask · **Level** L2 for this bill · **Typical rail** UPI or BBPS (India); card or bank debit (US)

**Actors** As in flow A.

**Mandate** `ask_when: [{condition: amount_over_usual, factor: 1.5}]`; `context.usual_amount` from the last bills. See `examples/02-bill-spike-ask`: ₹4,380 against a usual ₹1,760, 2.5×, rule asks above 1.5× [INF].

**Happy path**
1. [agent] Fetches a bill far above the usual amount [INF].
2. [engine] Outcome `ask`, `reason.amount_unusual`, with `params` for factor, usual and amount. Every other check passed and is listed [INF].
3. [person] Gets a notification and a card: amount, usual amount, last three bills, due date, bill number [INF]. Setu alerts before paying when a usual ₹1,500 electricity bill jumps to ₹4,000 [PRAC] ([Setu blog](https://setu.co/blog/Agentic-Bill-Payments-on-Claude-and-ChatGPT), Dec 2025).
4. [person] Chooses: Pay {amount}, Not now, or Check the bill. In the US pattern, also: try for a lower price [PRAC] ([Rocket Money](https://www.rocketmoney.com/learn/personal-finance/what-is-rowan)).
5. [rail] If Pay: pays after the mandate's approval method. [agent] Receipt says "Approved by you after a question" [INF].
6. If Not now: [agent] reminds before the due date. Nothing is paid without an answer [INF].

**Decision points**

| Reason code | Fires when | Outcome and PAX response [INF] |
|---|---|---|
| `amount_unusual` | Bill above the person's factor | ask |
| `fees_added` | Bill includes a late fee or new surcharge | ask; show the fee line |
| `duplicate_suspected` | Bill matches one already paid | ask |
| `over_per_payment_limit` | Spike also exceeds the per-payment limit | hand over (checked before ask) |

**States to design** question open · reminded · paid after question · not paid (person chose) · due soon, unanswered · checking bill · negotiating [INF]

**Failure and edge cases**
- No answer by the due date. PAX: do not pay; send a final reminder; show any late fee only if the biller states one [INF].
- Seasonal bills (summer cooling). PAX: show the history so the person sees the pattern; let them raise the factor for those months [INF].
- The person says "always pay this biller". PAX: offer to change the rule, as a separate confirmed step that bumps `mandate.version` [INF].

**Copy keys**
- `reason.amount_unusual`: Pay {amount} to {payee}?
- `reason.fees_added`: There's a new {fee_name} of {fee}
- `reason.duplicate_suspected`: You may have paid this already
- `reason.over_per_payment_limit`: This one's yours to pay
- `subs.spike`: {biller} bill is {amount}. You usually pay about {usual}.
- `subs.bill_history`: Last bills: {history}
- `subs.check_bill`: Check the bill
- `subs.negotiate_offer`: Ask {agent} to try for a lower price
- `subs.due_unpaid`: Not paid yet. {biller} is due {date}.
- `subs.change_rule`: Always pay {biller} up to {amount}?
- `surface.proposal.pay_cta`: Pay {amount}
- `surface.proposal.not_now`: Not now
- `surface.proposal.checks`: Checked: {checks}
- `surface.receipt.approved_after_question`: Approved by you after a question

**Data objects** `mandate`, `payment-intent`, `decision`, `receipt`

**Shipped examples** Setu anomaly alert (Dec 2025); Rowan bill-rise offer (Aug 2026) [PRAC] (above).

**Sources** As linked above.

## Gaps

- NPCI's own UPI AutoPay circulars were not read; the RBI E-mandate Framework 2026 was (see pax-rails `india-upi.md`).
- No regulator guidance (CFPB, FTC, RBI) specific to agent-made recurring payments was found.
- NPCI UAP is reported, not launched; its liability terms are not public.
- No language-model agent from CRED, PhonePe or Paytm that pays BBPS bills for users was found; CRED's autopay is rule-based.
- Rowan's async behaviour is documented in a sponsored article; its cancellation limits come from a review site, not Rocket Money.
- PAX schemas have no object for non-payment actions (cancel, negotiate); flow C uses `agent-run`. A future `account-action` object may be needed.
- How refunds work for a disputed recurring UPI or card debit is not covered by the sources.

# Choosing a rail

Status as of 4 Dec 2026. Tags: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (Source types: see pax-core SKILL.md). Details and sources for each rail are in `protocols.md`, `india-upi.md` and `eu-uk-us.md`; this file only adds sources for facts not covered there.

Use it in order: pick the row for the use case and market (table 1), read the limits and authentication that follow (table 2), then design for the outcomes that will fire most (table 3). Every pick in this file is a PAX inference [INF] unless tagged otherwise.

## 1. Use case × market → rail and mode

| Use case | Market | Best-fit rail / protocol (Dec 2026) | PAX mode · level | Why |
|---|---|---|---|---|
| One-off shopping cart | US | Google UCP + Google Pay; merchant checkout via ACP (SPT); PayPal; Stripe Link | Copilot · L2 | Shipped, wallet sheet is the trusted surface |
| One-off shopping cart | EU / UK | Visa Intelligent Commerce + passkey; Mastercard Agent Pay; Stripe SPT (listed countries) | Copilot · L2 | Passkey meets SCA |
| One-off shopping cart | India | UPI with PIN (Razorpay-style single confirmation); cash on delivery | Copilot · L1–L2 | UPI Circle AI profiles are still CUG |
| Groceries, low-value repeats | India | UPI Reserve Pay per merchant, or a UPI Circle AI profile (OC-201B, if in the CUG) | Delegated · L3 (Reserve Pay); Copilot · L2 with a tap within caps (AI profile) | Only rails that allow no-PIN agent debits |
| Low-value repeats | US / EU | Agentic network token with budget (Mastercard VI, Visa instruction); AP2 Human Not Present (spec only) | Delegated · L3 | Scoped token is the limit |
| Recurring bills | India | e-mandate / UPI AutoPay; BBPS via a bill agent; Reserve Pay | Delegated · L3 | RBI framework gives notice and opt-out |
| Recurring bills | US / EU / UK | Card or bank mandate held by the biller; agent watches and asks | Copilot · L2 | Agent rules for these rails not found |
| Price-drop auto-buy | US | Google "Buy for me with GPay" (buys only at or below confirmed total) | Delegated · L3 | Ceiling set by the person |
| Travel and bookings | India | UPI P2M with PIN; card | Copilot or operator · L1–L2 | Reserve Pay (₹10,000) and UPI Circle (₹5,000) are too small |
| Travel and bookings | US | Google AI Mode hotels → Google Pay; browser agent hands over at payment | Copilot · L2 or operator · L1 | Merchant of record stays the hotel or OTA |
| Travel and bookings | EU / UK | VIC + passkey (live programme purchases reported Jul 2026, secondary) | Copilot · L2 | SCA via passkey |
| Business spend, SaaS, suppliers | US / global | One virtual card per agent (Stripe Issuing, Ramp, Mercury); card controls | Delegated · L3 | Controls live in the card |
| Invoices, accounts payable | US | ACH / wire / RTP or virtual card, human approves writes; Visa VIC + TAP supplier-portal pilot | Copilot · L2 (approver chain) | Maker-checker is standard |
| Payouts | India | RazorpayX payout agent → OTP approval page | Copilot · L2 | Shipped beta, OTP per payout |
| Machine-to-machine (APIs, data) | Global | x402 stablecoin (USDC on Base) | Delegated · L3 | No per-payment human step |

Sources for facts not in sibling files: UPI travel P2M cap raised to ₹5 lakh per payment and ₹10 lakh per 24h from 15 Sep 2025, banks may set lower [REG] ([Paytm blog citing NPCI](https://paytm.com/blog/news/upi-higher-transaction-limits-sep-2025)); Google "Buy for me with GPay" ceiling rule [PRAC] ([Google Pay Help](https://support.google.com/googlepay/answer/16421147), Nov 2025); Ramp scoped cards and lowest-cost rail choice [PRAC] ([Ramp blog](https://ramp.com/blog/agentic-payments), 14 Apr 2026); Mercury agent cards [PRAC] ([PYMNTS](https://www.pymnts.com/?p=4071149)); Visa BILL / Billtrust pilot [PRAC] ([Visa](https://corporate.visa.com/en/sites/visa-perspectives/press-releases/three-capabilities-for-automated-payments.html), 21 Oct 2026); RazorpayX payout agent [PRAC] ([Razorpay](https://razorpay.com/newsroom/for-the-first-time-in-india-businesses-on-razorpayx-can-now-bank-with-ai-agents-that-work-while-they-sleep/), 1 Jun 2026).

## 2. Limits and authentication that follow

`set_by` uses the values in `common.schema.json#/$defs/limit`.

| Rail / protocol | Hard limits | `set_by` | Authentication | Undo / revoke |
|---|---|---|---|---|
| UPI with PIN | Normal UPI limits; travel P2M ₹5 lakh | rail, issuer | UPI PIN every payment | UPI dispute; no undo |
| UPI Circle AI profile (OC-201B) | ₹5,000 / payment; ₹15,000 / month / device; ₹5,000 first 24h; P2M only | rail | 2FA in primary app at link | Delink in primary app; 6-month idle revoke *(single source)* |
| UPI Reserve Pay | ≤ ₹10,000 block; ≤ 90 days; one block per merchant or one per user (sources conflict) | rail, issuer | Once, at block | Revoke in UPI app; unused funds released |
| RBI e-mandate / AutoPay | AFA-free ≤ ₹15,000 (₹1,00,000 insurance, MF, card bills) | regulator | AFA at setup, first debit, changes | 24h pre-debit notice; skip one or cancel |
| Google UCP / Google Pay | Merchant cart total | merchant | Google Pay confirm | Merchant returns; "My orders" |
| ACP delegated token / Stripe SPT | One-time; `max_amount`; one seller; `expires_at` | ai_host, issuer | 3DS when issuer, seller or rules require | Agent can revoke SPT; refunds out of ACP scope |
| Visa Intelligent Commerce | Instruction limits (fields not verified) | person, issuer | Payment Passkey per instruction | Cancel instruction |
| Mastercard Agent Pay + VI | Token by merchant, amount, time; VI `amount_range`, `budget`; L3 ≤ 1 hour | person, issuer | Passkey | No VI revocation protocol; key removal or expiry |
| PayPal | PayPal account rules | issuer | PayPal approval | Buyer Protection |
| Stripe Issuing agent card | Per-agent limits, categories; default program 25 cards/week, $5,000/week, $500/card/day | business_policy, issuer | Business sets controls; Link: per-spend approval | Single-use cards die after use; cancel card |
| x402 | Wallet balance | person | Wallet signature (automatic) | None per payment; stop by defunding |
| AP2 open mandates (spec) | `amount_range`, `budget`, `agent_recurrence`, `execution_date`, allow-lists | person | Signed on trusted surface | Short `exp`; rejection receipt before re-use |

Stripe default program limits [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/for-your-business), 2026).

## 3. Outcomes that will fire most

| Rail × mode | stop | hand_over | ask | proceed |
|---|---|---|---|---|
| UPI with PIN · copilot | rare | **every payment** (`step_up_required`) | `price_changed`, `fees_added` | – |
| UPI Circle AI profile · copilot | **`rail_not_permitted`** (P2P), `budget_exhausted` (₹15,000) | **`over_per_payment_limit`** (> ₹5,000) | `amount_unusual`, `new_merchant` | `within_rules` (explicit tap within caps) |
| Reserve Pay · delegated | **`budget_exhausted`**, **`mandate_expired`** (90 days) | – | `amount_unusual` | **`within_rules_auto`** |
| e-mandate / AutoPay · delegated | `mandate_revoked` (person opted out) | `step_up_required` (> ₹15,000, first debit) | **`amount_unusual`** (bill spike) | **`within_rules_auto`** after 24h notice |
| UCP / PayPal / Link · copilot | `payee_unverified` | `credential_entry` (account link) | `price_changed`, `item_changed`, `non_refundable_terms` | **`within_rules`** (one tap) |
| ACP / SPT · copilot | `mandate_expired` (token) | **`step_up_required`** (3DS), `credential_entry` (sign-in) | `price_changed`, `fees_added` | `within_rules` |
| Visa / Mastercard passkey · copilot | `payee_not_allowed` | **`step_up_required`** (passkey per instruction) | `item_changed`, `currency_conversion` | `within_rules` |
| Agentic token with budget · delegated | **`budget_exhausted`**, `mandate_expired` | `over_per_payment_limit` | `new_merchant`, `item_changed` | `within_rules_auto` |
| Browser agent on merchant site · operator | `risk_blocked` | **`credential_entry`**, **`step_up_required`** (take over at payment) | `hold_expiring`, `partial_availability` | – |
| Travel booking · copilot or operator | – | `over_per_payment_limit` (bank cap) | **`non_refundable_terms`**, **`hold_expiring`**, `currency_conversion`, `price_changed` | `within_rules` |
| Agent virtual card · delegated (B2B) | **`category_not_allowed`**, `payee_not_allowed` | `second_approver_required`, `first_payment_to_payee` | `amount_unusual`, `duplicate_suspected` | `within_rules_auto` |
| AP / payouts · copilot (B2B) | `payee_unverified` | **`second_approver_required`**, `sensitive_change` (bank details), `step_up_required` (OTP) | `duplicate_suspected`, `amount_unusual` | `within_rules` |
| x402 · delegated | **`budget_exhausted`** (wallet) | – | – | **`within_rules_auto`** |

Bold = the outcome to design first for that row [INF].

## 4. Decision steps

1. **Is the payee a person?** On UPI agent profiles, stop: P2P is not allowed [REG] (OC-201B). Use UPI with PIN instead.
2. **What is the amount against the rail's per-payment cap?** Above it: hand over; see PAX rule 8 (never split). Below a tiny cap, still check the month and first-24h caps.
3. **Is the person present at the moment of payment?** Yes → copilot, closed mandate, one tap or PIN. No → delegated, open mandate, notice and undo.
4. **Does the market require strong authentication per payment?** EU card: plan a passkey or 3DS hand-over. India: UPI PIN unless delegated or e-mandate exempt [REG].
5. **Who is merchant of record?** If not the AI host, refunds and support go to the merchant; say so on the proposal and receipt [PRAC] (Google, PayPal, ChatGPT checkout all keep the merchant as MoR).
6. **Can the rail undo?** UPI and x402 cannot; Amazon-style 24h cancel needs the merchant to own fulfilment [PRAC] (UI patterns report). If no undo, ask before paying instead of notifying after.
7. **Is the rail live for this person?** UPI Circle AI profiles are CUG; UAP is on hold; Mastercard Agent Pay is live for US cardholders, with other markets rolling out; Stripe Issuing for agents may be preview; Amex protection is announced. Design a fallback to UPI with PIN or a wallet sheet [INF].

## 5. Worked examples

All [INF], built on the tables above.

**Electricity bill, India, monthly.** Rail: e-mandate / UPI AutoPay, or a Setu-style bill agent on BBPS. Mode delegated, L3. Limits: person's cap, plus RBI's ₹15,000 AFA-free ceiling (`set_by = regulator`). Expect `within_rules_auto` most months, `amount_unusual` when the bill jumps (Setu's ₹1,500 → ₹4,000 example), and the 24h pre-debit notice with "Skip this one" every time.

**Weekly groceries, India, ₹2,000 a week.** Rail: UPI Reserve Pay (₹10,000 block, 90 days) with one grocer, or a UPI Circle AI profile if the user is in the CUG. Mode delegated, L3. ₹8,000 a month fits Reserve Pay; on UPI Circle it fits the ₹15,000 monthly cap. Expect `budget_exhausted` near week five on Reserve Pay and design the "renew block" prompt. A ₹6,000 festival order on UPI Circle triggers `over_per_payment_limit` → UPI PIN.

**Hotel booking, EU, €640, non-refundable rate.** Rail: Visa Intelligent Commerce with a Payment Passkey, or the hotel's own checkout. Mode copilot, L2. Expect `non_refundable_terms` (ask) first, then `step_up_required` (hand over to the passkey). Merchant of record is the hotel or OTA; the receipt says so.

**SaaS seats, US business, $300 a month.** Rail: one Stripe Issuing virtual card for the procurement agent, locked to the vendor's category, $500 per day. Mode delegated, L3. Expect `within_rules_auto`, `category_not_allowed` if the agent tries another vendor type, and `second_approver_required` above the business threshold.

**Paid API calls, any market.** Rail: x402 from a funded USDC wallet. Mode delegated, L3. The only real control is the wallet balance and a pause; show a running spend log.

## 6. Anti-patterns

- Splitting a ₹9,000 order into two ₹4,500 UPI Circle debits to fit the ₹5,000 cap. Breaks PAX rule 8 (never split) and the intent of the cap [INF].
- Treating Reserve Pay as a travel rail: ₹10,000 is below most bookings [INF].
- Showing only the person's limit when the rail's limit is lower. People can't tell which layer blocked the payment [INF].
- Promising UAP, Amex Agent Purchase Protection or Visa VIC limits as shipped facts [INF].
- Auto-paying bills without surfacing the RBI pre-debit notice and its opt-out [REG].
- Approving in chat only, when the rail has a trusted surface (UPI app, wallet sheet, passkey prompt) [STD] (AP2 trusted surface).

## Gaps

- Agent rules for US and EU recurring bills (card-on-file, merchant-initiated transactions, SEPA or ACH debits) not researched.
- Visa VIC instruction limit fields not verified; Mastercard token parameter names not confirmed.
- OC-201B "explicit user action" clause may mean AI-profile debits still need a tap; unverified.
- No India B2B agent rail (UPI for business, NACH) researched.
- Stripe Issuing for agents GA status and Link "pre-authorize" mode timing unknown.
- Agent use of BNPL (Klarna, Affirm) limited to buyer-navigated flows on SPT; no other BNPL agent rules found.

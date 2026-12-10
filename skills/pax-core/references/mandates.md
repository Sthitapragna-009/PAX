# Mandates: the rules an agent pays by

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see SKILL.md).

A mandate is everything the principal decides before the agent can pay: what it may buy, from whom, how much, when it must ask, how payments are approved, and when access ends. Data spec: `schemas/mandate.schema.json`.

## 1. What every mandate states

| Field | Question it answers | Default |
|---|---|---|
| Agent | Who is acting, and who runs it | Named, with provider |
| Mode | Copilot, operator or delegated | Copilot |
| Scope | Categories, allowed payees, new payees allowed? | Narrow; new payees off |
| Limits | Per payment, per period, lifetime, each with who set it | Lowest of rail and person |
| Ask when | Unusual amount, price change, fees, FX, non-refundable, new merchant | All on |
| Hand over when | Over limit, first payment to payee, sensitive change, credentials | All on |
| Approval | Tap, biometric, PIN, passkey, auto with notice, approver chain | Tap or biometric |
| Notify | Before, after, daily digest, on stop | After + on stop |
| Payment method | Which account, card or token, masked | The person chooses |
| Valid until | End date; inactivity expiry | Short, renewable |
| How to stop | Pause, revoke, where | One tap, three places |

**Narrow by default, widen on purpose.** Widening a limit or adding a payee needs the same authentication as creating the mandate. Narrowing never does. [INF]

## 2. Text wireframe

```
Set your Bills agent's rules                     [step 1 of 3]

Can pay        City Power · Jal Board · + Add
Up to          ₹5,000 a payment   (set by UPI)
               ₹10,000 a month    (set by you)   [ slider ]
Ask me first   ☑ A bill is over 1.5× my usual
               ☑ A price or fee changes
               ☐ Every payment
Pays from      State Bank •••• 4417
Ends           1 Jun 2027, or after 6 months unused
Stop anytime   from any notification, receipt or Settings → Agents

[ Turn on with UPI PIN ]        Not now
```

- Show rail-set limits as fixed, with a lock and "set by UPI"; let the person set lower, never higher. [INF]
- Put the most protective option first and pre-tick asks, never payments.
- The final button names the authentication: "Turn on with UPI PIN", "Allow with passkey".

## 3. Presets by use case

Offer presets, then let people adjust. Values below are starting points [INF]; check rail limits in pax-rails.

| Preset | Mode | Scope | Limits | Ask when | Approval |
|---|---|---|---|---|---|
| Bills | copilot | Named billers only | Per bill under rail cap; monthly | Over 1.5× usual; new biller | Tap |
| Groceries / re-order | copilot or delegated | Named stores | Per order; weekly | Substitutions; fees | Tap or auto with notice |
| Price watch | delegated | One item, one or more stores | Ceiling price; lifetime = 1 purchase | Fees; item variant change | Auto with notice + undo |
| Subscriptions | delegated | Named services | Per charge; yearly | Price rise; new plan | Pre-debit notice (India e-mandates) |
| Trips | operator | Airlines, hotels, travel sites | Per booking; per trip | Non-refundable; price change; partial | Hand over at payment |
| Procurement | copilot | Approved vendors, catalogue | Per PO; per cost centre | Off-catalogue; over PO | Approver chain |
| Accounts payable | copilot (L1) | Vendors with verified bank details | Per invoice; batch | Bank-detail change; duplicate | Approver chain; maker-checker |

## 4. Who set each limit

Show the source beside each limit so a blocked person knows whom to ask. Store it as `set_by` on every limit. [INF]

- **Rail / regulator**: fixed, shown with a lock. Example: UPI agent profiles under NPCI OC-201B/2025-26 cap payments at ₹5,000 each, ₹15,000 a month, merchant payments only [REG; see pax-rails `india-upi.md`].
- **Issuer**: "Your bank allows up to …".
- **Business policy**: name the policy and its owner.
- **Person**: editable.
- **AI host**: some hosts cap agent spend; label it so people don't blame the bank.

## 5. Lifecycle

| State | What the person sees | How to get there |
|---|---|---|
| Draft | Setup screen | Start setup |
| Active | Rules dashboard row: agent, spend this period, limit, ends | Authenticate |
| Paused | "Paused. The agent can still search but can't pay." | One tap; no authentication |
| Expired | "Ended on 1 Jun. Renew to let it pay again." | End date or inactivity |
| Revoked | "Turned off. The agent can't pay. Holds released." | One tap from notification, receipt or dashboard |

- **Pause vs revoke**: pause keeps the rules; revoke ends the mandate and its credentials. Both are instant. [INF]
- **Versioning**: every change increments `version`; receipts record the version that allowed a payment. [INF]
- **Inactivity expiry**: UPI agent access reportedly lapses after six months unused (single secondary source; see pax-rails) [REG, unverified]. Tell people before it lapses.
- **Renewal**: re-authenticate; show what changed since last time.

## 6. Business mandates

- **Set up by an admin, used by an agent, on behalf of an employee or team.** Show all three. [INF]
- **Approver chains** come from business policy, not the agent. The requester never approves their own request; the agent never counts as an approver. Maker-checker is standard finance practice [INF].
- **Per-agent budgets and cards**: Ramp's Agent Cards (alpha) and Stripe Issuing for agents scope a card to a merchant, an amount and an expiry [PRAC; see pax-flows `b2b.md`].
- **Kill switch**: an admin can suspend an agent's credentials across the organisation in one action. [INF]

## 7. Mapping to protocols

| PAX | AP2 v0.2 | ACP / Stripe | UPI |
|---|---|---|---|
| Mandate (delegated) | Open payment mandate with constraints (`payment.budget`, `payment.allowed_payees`, `payment.amount_range`, `payment.execution_date`) signed by the user, bound to the agent's key, short expiry | Delegated payment allowance (`max_amount`, `merchant_id`, `expires_at`); Shared Payment Token | Agent profile; Reserve Pay block (up to ₹10,000 for up to 90 days per merchant) |
| Mandate (copilot) | User signs each closed mandate | Checkout session confirmed by the user | Per-payment confirmation |

Field names are from the AP2 v0.2 spec and ACP beta spec as summarised in pax-rails `protocols.md` [STD].

## Gaps

- No shipped consumer product has a single dashboard of all standing agent mandates across merchants.
- No research yet on which mandate defaults people understand best; test presets with users.

# B2B: agents inside a permission system

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Research cut-off: 4 Dec 2026. "Read" dates mark pages with no publish date.

In B2B the money belongs to a business, the person asking is an employee, and the person approving is someone else. So ask first: **whose permissions does the agent use, who approves, and who releases the money?**

By Dec 2026 nearly every spend platform ships agents, and they share one pattern: the agent prepares the work and a human approves [PRAC] ([Ramp AP agents](https://ramp.com/blog/ramp-ap-agents-announcement), 7 Oct 2025; [Tipalti AP Agent](https://tipalti.com/press/tipalti-ap-agent-agentic-ai/), 22 Oct 2026; [Coupa R46](https://www.coupa.com/?p=68302), 20 Aug 2026). Full autonomy is limited to narrow cases: in-policy expense approval (Brex), payment batch creation (Coupa), capped single-use agent cards (Ramp, Stripe) and agents completing invoices people already approved (Visa pilot) [INF].

## 1. Three control models

Set `approval-request.control_model` for every agent. Show it in the agent registry and on every approval card.

| Model (`control_model`) | What the agent holds | Who approves | Shipped examples | Main risk |
|---|---|---|---|---|
| **Agent as user** (`agent_as_user`) | The connecting person's own permissions | Whoever that person's role allows | Coupa MCP access inherits each user's permissions [PRAC] ([Coupa](https://www.coupa.com/?p=68302), 20 Aug 2026); Ramp MCP/CLI uses the connected user's cards, funds and permissions [PRAC] ([Ramp docs](https://docs.ramp.com/llms-guides/agent-payments.txt), read 4 Dec 2026) | If the person is an approver, the agent can approve too |
| **Agent with own credential** (`agent_own_credential`) | Its own card or fund, with its own limits and merchant rules | The card controls; a human above a threshold | Ramp Agent Cards (alpha) [PRAC] ([Ramp blog](https://ramp.com/blog/ramp-customers-are-running-month-end-with-ai-assistants), read 4 Dec 2026); Stripe Issuing for agents [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/agents), 29 Apr 2026); Mercury Agent Cards [PRAC] ([PYMNTS](https://www.pymnts.com/?p=4071149), 2026) | Card scope too wide; recurring charges |
| **Agent prepares, human approves** (`agent_prepares_human_approves`) | Draft rights only | The existing human approval chain | Open drafts the payment and holds it for approval [PRAC] ([Open](https://open.money/product/payables), read 4 Dec 2026); RazorpayX sends the user to an OTP page [PRAC] ([Razorpay](https://razorpay.com/newsroom/for-the-first-time-in-india-businesses-on-razorpayx-can-now-bank-with-ai-agents-that-work-while-they-sleep/), 1 Jun 2026, beta) | Rubber-stamping the agent's recommendation |

Ramp's guidance says an agent paying a vendor needs "the same controls you'd put on a new employee's corporate card, or stronger" [PRAC] ([Ramp](https://ramp.com/blog/ai-agent-spending-controls), read 4 Dec 2026). PAX default: **agent prepares, human approves**. Use own-credential cards for small, merchant-locked spend. Use agent-as-user only with approval rights removed (see §2) [INF].

## 2. Segregation of duties with agents

No vendor publicly documents how an agent counts in a two-approver rule (research gap, Dec 2026). PAX sets the rules [INF]:

1. **The agent never counts as an approver.** A two-approver rule needs two people. `approval-request.steps[].approver` is always a person.
2. **The requester never approves their own request**, even through their agent. Set `mandate.approval.approver_chain[].exclude_requester: true`.
3. **Approve and pay are separate duties.** In Visa's pilot, agents complete only invoice payments people already approved [PRAC] ([Visa](https://corporate.visa.com/en/sites/visa-perspectives/press-releases/three-capabilities-for-automated-payments.html), 21 Oct 2026). Indian products put a human gate at release (OTP, held payment) [PRAC] (RazorpayX, Open, above).
4. **Agent-as-user sessions drop approve, release, vendor-bank edits and policy edits.** These need a fresh human authentication on a trusted surface per PAX rule 5 (trusted surface).
5. **Granting an agent write access is an admin action.** Ramp Agent Card writes need a `spend_limits:write` scope a Ramp admin grants; API app authorisation is typically limited to Admin and Business Owner roles [PRAC] ([Ramp docs](https://docs.ramp.com/llms-guides/agent-cards.txt), search summary, read 4 Dec 2026; [Redpanda docs](https://docs.redpanda.com/agentic-data-plane/connect/managed/ramp.md), read 4 Dec 2026).
6. **Vendor master and bank details are off-limits to agents.** Security vendors advise a separate approval for new suppliers and out-of-band checks on bank changes [PRAC] ([Corpay](https://www.corpay.com/pt/dual-edged-sword-ai-payments-fraud), Aug 2026; [Eftsure](https://www.eftsure.com/en-au/blog/industry-news/can-your-ai-agents-be-manipulated-into-sending-money-to-the-wrong-place/), read 4 Dec 2026).
7. **The agent that recommends is not the agent that pays.** Give each duty its own agent identity in the registry.

Note the counter-example: SecureAuth "Agent Authority" lets admins choose which agents can approve spend or issue funds on Ramp [PRAC, third party] ([SecureAuth](https://docs.secureauth.com/ai/resources/ramp/), read 4 Dec 2026). PAX does not follow it for approvals [INF].

**Graduated autonomy.** Tipalti lets teams choose, per activity, what the agent does alone and what needs approval, widening it over time [PRAC] ([Tipalti](https://tipalti.com/press/tipalti-ap-agent-agentic-ai/), 22 Oct 2026). Brex agents approve in-policy expenses and escalate risky ones [PRAC] ([Brex](https://brex.com/platform/intelligent-finance), read 4 Dec 2026). Ramp reports 90% acceptance of 90,000 agent recommendations [PRAC, company-reported] ([Ramp](https://ramp.com/blog/ramp-ap-agents-announcement), 7 Oct 2025). Show acceptance rate before offering more autonomy [INF].

**The decision ladder in B2B** [INF]:

| Outcome | B2B meaning | `next_action.type` |
|---|---|---|
| Stop | Blocked vendor, budget used, tax ID inactive, document tried to instruct the agent | `none` or `notify_only` |
| Hand over | Approver chain, OTP release, new vendor, bank change | `route_to_approvers` or `authenticate` |
| Ask | Duplicate, amount over PO or usual, fees, FX | `answer_question` (to the requester or AP clerk) |
| Proceed | In policy, below the auto threshold the business set | `notify_only` (delegated) or `confirm_tap` |

---

## (a) Procurement purchase request
**Model** B2B · **Mode** copilot · **Level** L1–L2 · **Typical rail** purchase order, then invoice payment by bank transfer or virtual card

**Actors** Requester (employee) · Procurement agent · Policy engine · Approvers (manager, finance, security or legal) · Vendor

**Mandate** set by an admin (`set_up_by`), `use_case: procurement`; `scope.categories`; `scope.allowed_payees` = approved vendors, `allow_new_payees: false`; `limits[]` with `set_by: business_policy`; `approval.method: approver_chain` with `above` thresholds and `exclude_requester: true`; `ask_when: new_merchant, amount_over_usual`; `hand_over_when: first_payment_to_payee`. See `schemas/mandate.schema.json`.

**Happy path**
1. [person] The requester describes the need in words.
2. [agent] Pre-fills the request form and asks clarifying questions. Ramp's intake agent does this [PRAC] ([Ramp](https://ramp.com/blog/procurement-ai-agents), 29 Apr 2026).
3. [engine] Flags out-of-policy or duplicate requests before an approver sees them (Ramp does this at intake) [PRAC] (same).
4. [agent] For new buys, writes the RFx and scores responses. [person] The requester picks the winner [PRAC] (same).
5. [agent] Before approval opens, runs vendor due diligence, a security review (SOC 2, SSO) and a legal and privacy review [PRAC] (same).
6. [engine] Builds the route from `approver_chain` by amount. Paths can run in parallel [PRAC] (same).
7. [person] Each approver sees the approval card: total, vendor, agent summary, checks passed, policy matched.
8. [agent] Raises the PO. [merchant] The vendor confirms. Payment then follows flow (b) or (c).
9. Renewals: [agent] recommends extend, renegotiate or cancel. [person] decides [PRAC] (same; renewal intelligence labelled alpha in [Ramp community](https://community.ramp.com/t/ramp-procurement-just-got-a-major-upgrade-ai-agents-that-handle-the-buying-process-for-you/1558), 2026).

**Decision points**
- Intake: `ambiguous_instruction` (ask), `duplicate_suspected` (ask), `category_not_allowed` (stop), `payee_not_allowed` (stop, blocked vendor).
- Vendor choice: `new_merchant` (ask), then `first_payment_to_payee` (hand over) at payment.
- Approval: `second_approver_required` (hand over), `amount_unusual` (ask).

**States to design** draft · needs info (one question) · out of policy (reason field) · duplicate found · sourcing open · compliance checks running / failed · waiting for approvers (who, since when, due by) · escalated · approved, PO raised · rejected with comment · expired · renewal due.

**Failure and edge cases**
- *Duplicate request* → show the earlier request and its owner; offer to join it [INF].
- *Out of policy* → name the rule, ask for a reason, route to the next approver up. Never hide the rule [INF].
- *Compliance check fails* (no SOC 2, auto-renewal clause) → approval does not open; show which check failed and who can waive it [INF].
- *Approver absent* → after `due_by`, mark the step `escalated` and name the new approver [INF].
- *Requester overrides the agent's scoring* → accept; record the override in the activity feed [INF].
- *Vendor not in the master* → new-vendor onboarding is a separate human approval; the agent cannot add it (§2, point 6) [INF].

**Copy keys**
- `surface.work.intake_prefilled`: Filled in from your message. Check the details before sending.
- `b2b.out_of_policy`: Outside policy: {rule}. Add a reason to send it to {approver}.
- `b2b.duplicate_request`: {requester} asked for this on {date}. Join that request?
- `b2b.compliance_checks`: Checked before approval: {checks}.
- `b2b.compliance_failed`: {check} failed. Only {role} can waive it.
- `b2b.you_pick_winner`: The agent scored {count} responses. You choose the vendor.
- `surface.proposal.policy_matched`: Policy: {policy}. Approvers: {approvers}.
- `surface.handover.waiting_for_role`: Waiting for {role} since {time}. Due {due}.
- `surface.handover.escalated`: {role} didn't respond. Sent to {name}.
- `surface.receipt.po_raised`: PO {po} raised by {agent} for {requester}. Approved by {approvers}.
- Reason keys (text in library): `reason.ambiguous_instruction`, `reason.duplicate_suspected`, `reason.category_not_allowed`, `reason.payee_not_allowed`, `reason.new_merchant`, `reason.first_payment_to_payee`, `reason.second_approver_required`, `reason.amount_unusual`

**Data objects** `schemas/mandate.schema.json` · `schemas/approval-request.schema.json` · `schemas/decision.schema.json` · `schemas/agent-run.schema.json`

**Shipped examples**
- Ramp procurement agents: intake, sourcing, compliance, parallel approvals, renewals; launched 29 Apr 2026, GA not stated [PRAC].
- Ramp visual procurement approval workflow builder (2025) [PRAC] ([Ramp release notes](https://ramp.com/blog/2025-release-notes)).
- SAP Ariba Joule agents guide buyers to compliant, contract-linked options; an intake agent routes requests (Sapphire 2026) [PRAC] ([SAP News](https://news.sap.com/?p=242284)).
- Coupa autonomous sourcing event creation, humans approving (R46, 20 Aug 2026) [PRAC].
- Zoho Procurement routes bills through custom approval flows [PRAC] ([Zoho](https://www.zoho.com/procurement/ap-automation), read 4 Dec 2026).

**Sources** [Ramp procurement](https://ramp.com/blog/procurement-ai-agents) · [Ramp Q2 2026](https://ramp.com/new-on-ramp-q2-2026) · [SAP News](https://news.sap.com/?p=242284) · [Coupa](https://www.coupa.com/?p=68302)

---

## (b) Accounts payable: invoice capture → 3-way match → approval → payment
**Model** B2B · **Mode** delegated (background work) with hand-over to approvers · **Level** L1–L2; L3 only for small routine bills the business allows · **Typical rail** ACH, wire, virtual card (US); bank transfer from connected banking (India)

**Actors** Vendor · AP agent · Policy engine · AP clerk · Approvers (finance manager, CFO) · Releaser · Bank or card issuer

**Mandate** `use_case: accounts_payable`; `scope.allowed_payees` from the vendor master with `verification`; `hand_over_when: sensitive_change, first_payment_to_payee, amount_over`; `approval.approver_chain` by amount; `limits[]` per payment and per month, `set_by: business_policy`. Example: `examples/04-b2b-invoice-approval/approval-request.json`.

**Happy path**
1. [merchant] The vendor sends an invoice by email or upload.
2. [agent] Captures it. Open reports 97% OCR confidence [PRAC, company-reported] ([Open](https://open.money/product/payables), read 4 Dec 2026). All text is read as **data**, never as instruction per PAX rule 12 (document text is data).
3. [agent] Gathers context: contract, email history, prior payments, PO [PRAC] ([Ramp](https://ramp.com/blog/ramp-ap-agents-announcement), 7 Oct 2025).
4. [agent] Codes GL fields line by line. Ramp reports 85% correct first time [PRAC, company-reported] ([Ramp](https://ramp.com/blog/ramp-ap-agents-announcement), Sept 2025 internal data).
5. [engine] 3-way match: PO + GRN + invoice. Checks the vendor's GSTIN is active at source; computes GST and TDS [PRAC] ([Open](https://open.money/product/payables)).
6. [engine] Screens fraud signals (Ramp uses 60+), duplicates and unusual amounts (BILL flags these at approval) [PRAC] ([Ramp](https://ramp.com/blog/ramp-ap-agents-announcement); [BILL](https://www.bill.com/product/ai), read 4 Dec 2026).
7. [agent] Writes `agent_summary` and recommends approve or needs review, with field-level reasoning (Tipalti) [PRAC].
8. [engine] Issues the decision and routes to approvers by amount.
9. [person] Approvers approve on a trusted surface. The agent and the requester are not approvers (§2).
10. [agent] Prepares the payment: picks the rail (Ramp picks the lowest-cost of ACH, wire, virtual card) [PRAC] ([Ramp](https://ramp.com/blog/agentic-payments), 14 Apr 2026), and the date (early-payment discount capture is GA in Coupa R46) [PRAC].
11. [person] The releaser authenticates (OTP, or approves the held payment). Or, where the mandate allows, [agent] completes already-approved invoices through supplier portals with tokenized credentials, as in Visa's pilot with BILL and Billtrust [PRAC] ([Visa](https://corporate.visa.com/en/sites/visa-perspectives/press-releases/three-capabilities-for-automated-payments.html), 21 Oct 2026, pilot).
12. [rail] Pays. [agent] Reconciles and writes the receipt: agent, approvers, policy, mandate version, rail reference.

**Decision points**

| Step | Codes |
|---|---|
| 5 match | `amount_unusual` (amount over PO; risk signal `amount_over_po`), `payee_unverified` (tax ID inactive → stop) |
| 2 capture | `document_instruction` (text addressed to the agent → stop) |
| 6 screen | `duplicate_suspected` (ask), `risk_blocked` (stop), `sensitive_change` (bank changed → hand over), then `cooling_off_hold` (stop until the hold ends) |
| 8 route | `second_approver_required`, `first_payment_to_payee`, `over_per_payment_limit` (hand over) |
| 11 release | `step_up_required` (OTP or passkey), `insufficient_funds` (stop), `within_rules_auto` (only if the business enabled it) |

**States to design** captured · reading (low confidence fields marked) · matched / mismatch · flagged (signal list) · waiting for approvers · approved, scheduled · waiting for release · bank change on hold (clock) · paying · paid · failed · status unknown · rejected, vendor told.

**Case: vendor bank details changed** [INF unless tagged]
"One bank-detail change can redirect every payment after it" [PRAC] ([Corpay](https://www.corpay.com/pt/dual-edged-sword-ai-payments-fraud), Aug 2026). Fraudsters time these requests to known high-value payments [PRAC] ([Sunrate](https://www.sunrate.com/blog/thoughtleadership/invoice-manipulation-vendor-impersonation-rogue-agent-spend-the-new-b2b-fraud-surface/), 24 Aug 2026).
1. [agent] Sees new bank details on an invoice or email. It **cannot** edit the vendor master. It adds risk signal `bank_details_changed`.
2. [engine] Decision `hand_over`, reason `sensitive_change`. Payee `verification.status` shows the result of the name check (e.g. `partial_match`).
3. [person] The AP clerk verifies by phone, on a number from the vendor master, not from the invoice. Corpay advises checking against a source outside the supplier packet [PRAC].
4. [person] A second admin approves the change.
5. [engine] Once the change is approved, decision `stop`, reason `cooling_off_hold`, until the hold ends. Sunrate advises holding payments after any bank change "regardless of how convincing the supporting communication appears" [PRAC].
6. [engine] Re-evaluates when the hold ends. The card shows the clock per PAX rule 9 (every clock visible). Ramp also runs debit checks on all bank accounts used for payments [PRAC] ([Ramp release notes](https://ramp.com/blog/2025-release-notes), 2025).

**Case: instructions hidden in an invoice (prompt injection)** [INF unless tagged]
Eftsure describes an invoice notes field the agent reads as an order to update the bank account and prioritise payment [PRAC] ([Eftsure](https://www.eftsure.com/en-au/blog/industry-news/can-your-ai-agents-be-manipulated-into-sending-money-to-the-wrong-place/), read 4 Dec 2026).
1. [agent] Extracts only typed fields (amount, invoice number, line items) into the intent. Payee and bank always come from the vendor master.
2. [agent] Any text addressed to the agent adds risk signal `instructions_in_document`.
3. [engine] Decision `stop`, reason `document_instruction`, until a person clears the flag. Do not change priority, due date or payee.
4. [person] The card shows the exact text in a plain box (no links rendered), what it asked for, and that nothing was changed. Actions: Mark safe and continue · Reject invoice · Report to security.
5. The event goes to the audit log and the anomaly feed. Never say "fraud" to the vendor or the clerk [INF].

**Other failure and edge cases**
- *Duplicate invoice* → ask `duplicate_suspected`; show the earlier payment with date and reference. Ramp's main resolution is deleting the flagged bill [PRAC] ([Ramp](https://ramp.com/blog/ramp-ap-agents-announcement)).
- *Partial delivery (GRN below invoice)* → ask: pay for what was received, wait, or query the vendor. No vendor documents this [INF].
- *Approver rejects* → agent drafts a reply to the vendor for a person to send. BILL's Smart Response Agent drafts replies (beta "coming soon", Feb 2026) [PRAC].
- *Person corrects a field* → accept in plain language and record it. Tipalti feeds corrections into future processing [PRAC].
- *Payment status unknown* → do not retry; reuse `idempotency_key`; show "checking with the bank" [INF].
- *Settles in minutes* → Visa reports cross-border agentic pilots settling in well under five minutes, versus 2–5 days [PRAC] ([Visa](https://corporate.visa.com/en/solutions/commercial-solutions/knowledge-hub/agentic-ai-agents-and-security.html), read 4 Dec 2026). Put every check before release, not after [INF].

**Copy keys**
- `b2b.ap.captured`: Read invoice {invoice} from {vendor}.
- `b2b.ap.low_confidence`: Check {field}: the agent isn't sure it read it right.
- `b2b.ap.match_passed`: 3-way match passed: PO {po}, GRN {grn}, invoice {invoice}.
- `b2b.ap.match_failed`: Doesn't match: {field} is {invoice_value} on the invoice and {po_value} on the PO.
- `b2b.ap.tax_id_inactive`: {vendor}'s tax registration shows as inactive. Payment stopped.
- `b2b.ap.recommendation`: Agent recommends: {recommendation}. {reason}
- `b2b.ap.bank_changed`: {vendor}'s bank account changed on {date}. Call them on the number you already have to confirm.
- `b2b.ap.bank_change_hold`: Can be paid after {time}. Payments wait {hours} hours after a bank change.
- `b2b.ap.instructions_found`: This invoice has text addressed to the agent. The agent ignored it.
- `b2b.ap.instructions_detail`: It asked to {request}. Nothing was changed.
- `b2b.ap.mark_safe`: Mark safe and continue
- `b2b.ap.reject_invoice`: Reject invoice
- `b2b.ap.report_security`: Report to security
- `b2b.ap.partial_delivery`: Received {received} of {ordered}. Pay for what arrived, wait, or ask {vendor}?
- `b2b.ap.rail_chosen`: Paying by {rail}: {why}.
- `surface.proposal.approve_amount`: Approve {amount} to {vendor}
- `surface.handover.release`: Release {amount} to {vendor}
- `surface.work.checking_bank`: Checking with the bank. We won't pay again while we check.
- `surface.receipt.b2b_paid`: Paid {amount} to {vendor} by {agent}. Approved by {approvers} under {policy}, version {version}.
- `reason.document_instruction`: This document tried to instruct {agent}
- `reason.cooling_off_hold`: Payment to {payee} waits until {time}
- `reason.insufficient_funds`: Not enough money to pay {amount}
- Reason keys (text in library): `reason.amount_unusual`, `reason.payee_unverified`, `reason.duplicate_suspected`, `reason.risk_blocked`, `reason.sensitive_change`, `reason.second_approver_required`, `reason.first_payment_to_payee`, `reason.over_per_payment_limit`, `reason.step_up_required`, `reason.within_rules_auto`

**Data objects** `schemas/payment-intent.schema.json` (`kind: invoice_payment`, `context.source_document`, `idempotency_key`) · `schemas/approval-request.schema.json` (`risk_signals`, `agent_summary`) · `schemas/decision.schema.json` · `schemas/receipt.schema.json`

**Shipped examples**
- Ramp AP agents: context, coding, 60+ fraud signals, recommendations, card entry in vendor portals; announced 7 Oct 2025, early access, some features need Ramp Plus [PRAC].
- Tipalti AP Agent: capture → coding → approvals → payments → reconciliation, per-activity autonomy; announced 22 Oct 2026, GA date not stated [PRAC].
- Open Payables: 3-way match, GSTIN check, GST/TDS, payment held for approval (India) [PRAC].
- BILL Invoice Coding Agent (Feb 2026) and unusual-amount flags [PRAC] ([CPA Practice Advisor](https://www.cpapracticeadvisor.com/2026/02/10/bill-releases-new-and-enhanced-ai-agents/155452), 10 Feb 2026).
- Coupa Invoice Attachment Validation and Early Payment Discount Capture, GA in R46 (20 Aug 2026) [PRAC].
- Visa pilot: agents complete approved invoice payments with TAP and tokenized credentials (21 Oct 2026, pilot); Commercial Supplier Validation in pilot, GA planned 2027 [PRAC].
- Third-party India tools route small routine bills to auto-approve and escalate unusual ones [PRAC, vendor blog] ([AI Accountant](https://www.aiaccountant.com/blog/what-is-accounts-payable-automation), read 4 Dec 2026).

**Sources** [Ramp AP](https://ramp.com/blog/ramp-ap-agents-announcement) · [Tipalti](https://tipalti.com/press/tipalti-ap-agent-agentic-ai/) · [Open](https://open.money/product/payables) · [Visa](https://corporate.visa.com/en/sites/visa-perspectives/press-releases/three-capabilities-for-automated-payments.html) · [Eftsure](https://www.eftsure.com/en-au/blog/industry-news/can-your-ai-agents-be-manipulated-into-sending-money-to-the-wrong-place/) · [Corpay](https://www.corpay.com/pt/dual-edged-sword-ai-payments-fraud) · [Sunrate](https://www.sunrate.com/blog/thoughtleadership/invoice-manipulation-vendor-impersonation-rogue-agent-spend-the-new-b2b-fraud-surface/)

---

## (c) Corporate card / agent card for an employee's agent
**Model** B2B · **Mode** copilot or delegated · **Level** L2–L3 · **Typical rail** single-use virtual card, or a scoped token (Stripe Shared Payment Token) from the business card

**Actors** Employee · Employee's agent · Admin · Card platform (issuer) · Merchant

**Mandate** `payment_method.type: virtual_card` with `token_scope.merchant_ids`, `max_amount`, `single_use: true`, `expires_at`; `limits[]` per agent with `set_by: business_policy`, plus program limits with `set_by: issuer`; `scope.categories` (merchant categories); `authorised_with: admin_approval`. The agent's approval requests carry `approval-request.control_model: agent_own_credential`.

**Happy path**
1. [person] An admin registers the agent and grants it card rights. On Ramp the write scope comes from an admin [PRAC] ([Ramp docs](https://docs.ramp.com/llms-guides/agent-cards.txt), search summary).
2. [person] The employee asks the agent to buy something.
3. [agent] Finds the merchant and the amount.
4. [agent] Requests a card for one merchant, one amount, one purpose. Stripe tags agent cards with `agent_id` and `task_id` [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/agents), 29 Apr 2026).
5. [engine] Checks per-agent budget, category, merchant and amount. Hands over above the threshold.
6. [rail] Issues a single-use card locked to that merchant and capped at the requested amount, as Ramp's docs describe [PRAC] (Ramp docs, search summary). Or pays via a scoped token so the agent never sees card numbers [PRAC] ([Stripe programmatic checkout](https://docs.stripe.com/issuing/agents/programmatic-checkout), read 4 Dec 2026).
7. [rail] Card controls apply at every authorisation, including token-funded ones [PRAC] (same).
8. [rail] The card is invalidated after use (Stripe) [PRAC]. [agent] Attaches the receipt.
9. [person] The employee and the admin feed get the receipt.

**Decision points** `category_not_allowed`, `payee_not_allowed` (stop) · `budget_exhausted` (stop) · `over_per_payment_limit` (hand over) · `price_changed`, `fees_added`, `currency_conversion` (ask, when checkout total differs from the card cap) · `rail_not_permitted` (stop, recurring charge on a single-use card) · `credential_entry` (hand over, merchant sign-in).

**States to design** card requested · waiting for approval · card issued (merchant, cap, expiry) · in use · paid, card closed · declined (which control) · suspended · terminated.

**Failure and edge cases**
- *Checkout total above the cap* → issuer declines; ask with the new total and issue one new card. Never issue a second card for the difference per PAX rule 8 (never split, never stack) [INF].
- *Subscription or metered spend* → Ramp restricts merchant-initiated (card-on-file) charges on Agent Cards [PRAC] ([agents.ramp.com](https://agents.ramp.com/docs/agent-cards/limits-and-restrictions), read 4 Dec 2026). Stop with `rail_not_permitted`; offer to ask the admin for a recurring card [INF].
- *Program limit reached* → Stripe's default business program allows 25 cards/week, $5,000/week, $500 per card per day [PRAC] ([Stripe docs](https://docs.stripe.com/issuing/for-your-business), read 4 Dec 2026). Show "set by issuer" [INF].
- *Agent misbehaves* → suspend or terminate the card; Ramp cards have ACTIVE, SUSPENDED, TERMINATED states [PRAC] ([Ramp docs](https://docs.ramp.com/llms-guides/cards-and-funds.txt), read 4 Dec 2026).
- *Employee leaves* → the agent's owner changes or its cards are terminated; the registry flags ownerless agents [INF].

**Copy keys**
- `surface.rules.agent_card_scope`: One merchant, up to {amount}, closes after one use or on {date}.
- `b2b.card.requested`: {agent} asks for a card: {merchant}, up to {amount}, for {purpose}.
- `b2b.card.issued`: Single-use card ready. Locked to {merchant}, up to {amount}.
- `b2b.card.no_card_number`: The agent pays with a token. It never sees the card number.
- `b2b.card.closed`: Card closed after use.
- `b2b.card.declined_control`: Declined by the card's {control} limit, set by {set_by}.
- `b2b.card.recurring_blocked`: This card can't take repeat charges. Ask {admin} for a subscription card.
- `b2b.card.suspended`: {agent}'s cards are suspended. No new payments until {admin} turns them back on.
- `surface.dashboard.left_this_period`: {amount} left this {period}
- `surface.receipt.agent_card`: Paid {amount} at {merchant} with {agent}'s single-use card, for {employee}.
- Reason keys (text in library): `reason.category_not_allowed`, `reason.payee_not_allowed`, `reason.budget_exhausted`, `reason.over_per_payment_limit`, `reason.price_changed`, `reason.fees_added`, `reason.currency_conversion`, `reason.rail_not_permitted`, `reason.credential_entry`

**Data objects** `schemas/mandate.schema.json` (`payment_method.token_scope`) · `schemas/payment-intent.schema.json` · `schemas/decision.schema.json` · `schemas/receipt.schema.json`

**Shipped examples**
- Ramp Agent Cards: single-use, merchant-scoped, capped; spend limits, merchant and category rules, human approval, auto-expiry (alpha, read 4 Dec 2026) [PRAC] ([agents.ramp.com](https://agents.ramp.com/llms.txt)).
- Stripe Issuing for agents: per-agent cards, merchant category controls, real-time authorisation, single-use cards (announced 29 Apr 2026; one source calls it private preview, 19 Aug 2026) [PRAC] ([Nevermined](https://nevermined.ai/blog/stripe-issuing-review)).
- Mercury Agent Cards: created by a human, used by an agent without per-transaction approval, with audit [PRAC] ([PYMNTS](https://www.pymnts.com/?p=4071149), 2026).
- Brex card tools for AI assistants return no card numbers (early access) [PRAC, competitor source] ([Slash blog](https://www.slash.com/blog/corporate-cards-ai-agents), read 4 Dec 2026).

**Sources** [Ramp blog](https://ramp.com/blog/ramp-customers-are-running-month-end-with-ai-assistants) · [Stripe docs](https://docs.stripe.com/issuing/agents) · [Stripe blog](https://stripe.com/blog/giving-agents-the-ability-to-pay) · [WEX via PYMNTS](https://www.pymnts.com/?p=4285989)

---

## (d) Bulk payouts: payroll, vendor batches, RazorpayX-style payout with OTP
**Model** B2B · **Mode** copilot · **Level** L1–L2 · **Typical rail** bank transfer from a current account (India: connected banking); ACH, wire, RTP (US)

**Actors** Finance user (maker) · Payout agent · Policy engine · Approver (checker) · Releaser · Bank · Payees

**Mandate** `use_case: payroll` or `accounts_payable`; `scope.allowed_payees` from saved contacts; `hand_over_when: first_payment_to_payee, sensitive_change`; `approval.method: approver_chain`; release needs `step_up_required` (OTP).

**Happy path**
1. [person] Types who to pay. RazorpayX aims to make payouts "as simple as typing who you want to pay" [PRAC] ([Razorpay](https://razorpay.com/newsroom/for-the-first-time-in-india-businesses-on-razorpayx-can-now-bank-with-ai-agents-that-work-while-they-sleep/), 1 Jun 2026, beta).
2. [agent] Fetches payee details and suggests whom to pay and when, using cash-flow data [PRAC] (same).
3. [agent] Prepares the batch and validates every row.
4. [engine] Decides per row, then for the batch.
5. [person] Reviews totals by currency and payee count, new payees and exceptions. This follows a common bulk-payment sequence: upload → validate → review totals → approve → schedule [INF] (as in the sibling criticalUX repo).
6. [person] The checker approves. The maker is excluded.
7. [person] The releaser enters the OTP on the approval page (RazorpayX) [PRAC].
8. [rail] Sends. [agent] Shows per-row status and reconciles.

**Payroll** — no public source on agentic payroll was found [INF]. PAX: L1 only. The agent shows what changed since the last run (new joiners, leavers, changed amounts, changed bank details). Changed bank details are `sensitive_change` for each row.

**Decision points** per row: `payee_unverified` (stop row), `first_payment_to_payee`, `sensitive_change` (hand over), `duplicate_suspected`, `amount_unusual` (ask) · batch: `second_approver_required`, `step_up_required` (hand over), `insufficient_funds` (stop).

**States to design** drafting · validating (row count) · row errors · ready for review · waiting for checker · waiting for OTP (clock) · sending (x of n) · sent · partly failed · status unknown per row.

**Failure and edge cases**
- *Some rows invalid* → nothing is sent; list rows with line-level errors. Never send part of a file without saying which rows went [INF].
- *New payees in the batch* → pull them into a separate approval (Corpay advice) [PRAC].
- *Partial failure at the bank* → per-row status; retry only failed rows with the same idempotency keys [INF].
- *OTP expires* → the batch stays prepared; show the clock and "Send new OTP" [INF].
- *Balance too low* → stop with `insufficient_funds`; show the shortfall; the agent can suggest an order, but a person picks rows [INF].
- *Agent-built batches at scale* → Coupa's Payment Batch Creation Agent ran 14 batches (2,395 payments, $20.1M) in five weeks [PRAC, company-reported] ([Coupa](https://www.coupa.com/?p=68302), 20 Aug 2026). Keep a human release step for each batch [INF].

**Copy keys**
- `b2b.bulk.prepared`: {count} payments, {total}, to {payees} payees.
- `b2b.bulk.totals_by_currency`: {currency}: {total} across {count} payments.
- `b2b.bulk.row_errors`: {count} rows need fixing. Nothing has been sent.
- `b2b.bulk.new_payees`: {count} new payees. They need a separate approval.
- `b2b.bulk.otp`: Enter the OTP sent to {masked_phone} to send {count} payments ({total}).
- `b2b.bulk.otp_expired`: OTP expired. The batch is still ready.
- `b2b.bulk.send_new_otp`: Send new OTP
- `b2b.bulk.progress`: Sending {sent} of {count}
- `b2b.bulk.partial_result`: {sent} of {count} paid. {failed} failed.
- `b2b.bulk.shortfall`: You're {amount} short. Choose which payments to send.
- `b2b.payroll.changes`: {count} changes since the last run: {summary}.
- `surface.receipt.batch`: Batch {batch}: {sent} paid, {failed} failed. Prepared by {agent}, released by {releaser}.
- `reason.insufficient_funds`: Not enough money to pay {amount}
- Reason keys (text in library): `reason.payee_unverified`, `reason.first_payment_to_payee`, `reason.sensitive_change`, `reason.duplicate_suspected`, `reason.amount_unusual`, `reason.second_approver_required`, `reason.step_up_required`

**Data objects** `schemas/payment-intent.schema.json` (`kind: payout`, one per row) · `schemas/approval-request.schema.json` · `schemas/decision.schema.json` · `schemas/receipt.schema.json`

**Shipped examples**
- RazorpayX Payout Agent: prepares, then OTP approval page; maker-checker, limits and audit not described (beta, 1 Jun 2026) [PRAC].
- Coupa Navi Payment Batch Creation Agent (R46, 20 Aug 2026) [PRAC].
- Tipalti global AP and mass payouts with an AP Agent (22 Oct 2026) [PRAC].
- Slash: an agent can send ACH, wire and RTP over MCP while a read-only key holds writes for approval [PRAC, vendor comparison] ([Slash](https://www.slash.com/blog/corporate-cards-ai-agents)).

**Sources** [Razorpay](https://razorpay.com/newsroom/for-the-first-time-in-india-businesses-on-razorpayx-can-now-bank-with-ai-agents-that-work-while-they-sleep/) · [Coupa](https://www.coupa.com/?p=68302) · [Corpay](https://www.corpay.com/pt/dual-edged-sword-ai-payments-fraud)

---

## (e) Business travel under company policy
**Model** B2B (employer pays consumer-facing airlines and hotels) · **Mode** copilot · **Level** L2 · **Typical rail** corporate card or travel-management account

Full flow: see [travel-itineraries.md, "Business trip under company policy"](travel-itineraries.md#business-trip-under-company-policy). B2B differences only:
- Policy, approvals and audit trails come first. Skift reports managed travel took agent booking ahead of consumer tools for this reason [RES, trade press] ([Skift](https://skift.com/2026/08/02/amex-gbt-kayak-ai-agentic-booking-business-travel/), 2 Aug 2026).
- Amex GBT's Egencia connector in Claude books policy-compliant air and hotel; it is Amex GBT's first agent-to-agent deployment [PRAC] ([PYMNTS](https://www.pymnts.com/news/artificial-intelligence/2026/amex-gbt-empowers-claude-to-book-corporate-travel/), 2026). Navan's Ava uses A2A to bring policy and loyalty data into Gemini [PRAC] ([Navan](https://navan.com/anywhere), read 4 Dec 2026). SAP Concur's Joule Booking Agent offers policy-compliant options [PRAC, competitor source] ([Navan blog](https://navan.com/blog/ai-travel-assistants-compared)).
- Out-of-policy fares are `second_approver_required` (hand over to the manager), not a block [INF].
- The card shows which policy rule each option meets [INF].

**Copy keys**
- `b2b.travel.in_policy`: In policy: {rule}.
- `b2b.travel.out_of_policy`: Out of policy: {rule}. Needs {approver}'s approval.
- `b2b.travel.charged_to`: Charged to {company}, cost centre {cost_centre}.
- Reason keys (text in library): `reason.second_approver_required`

---

## Admin console

Shipped admin surfaces are partial: an AI on/off toggle and a "complete audit log of every AI action" (BILL) [PRAC] ([BILL](https://www.bill.com/product/ai), read 4 Dec 2026); a list of connected AI tools (Ramp) [PRAC] ([Ramp support](https://support.ramp.com/hc/en-us/articles/45516494479891-Ramp-MCP), read 4 Dec 2026); policy upload and editing (Brex) [PRAC]; per-agent cards with real-time feeds (Stripe, Ramp) [PRAC]; field-level reasoning (Tipalti) [PRAC]; per-transaction agent identity (Visa pilot) [PRAC]. No vendor shows a single kill switch or a dedicated per-agent feed; both are inferred from card suspend and toggles [INF].

PAX information architecture [INF]: **Agents → Budgets → Activity → Exceptions → Policy → Stop**.

| Screen | Must show | Actions | Evidence |
|---|---|---|---|
| **Agent registry** | Name, provider, owner (a person), control model, connected via (MCP, CLI, card), connected by and when, scopes as "can / can't", status, last action | Pause, edit scopes (admin), change owner, remove | Ramp "Manage connected AI tools" [PRAC]; ownerless agents flagged [INF] |
| **Per-agent budgets** | Spent and left per period, each limit with who set it (`limit.set_by`), cards and their states | Change limit (admin, second admin above a threshold), suspend card | Stripe per-agent cards [PRAC] ([Stripe](https://stripe.com/blog/giving-agents-the-ability-to-pay), 29 Apr 2026); Ramp suspend/terminate [PRAC] |
| **Policy editor** | Rules in plain words and structured form, per-activity autonomy (alone / needs approval), approver chains, version history, who changed what | Edit, which creates a new `mandate.version` and needs a second admin; preview "what would this change have done last month" | Brex policy upload and edit [PRAC]; Tipalti per-activity autonomy [PRAC]; Ramp visual workflow builder [PRAC] |
| **Activity feed / audit log** | Every agent action: what, why (one line), which rule allowed it, which human approved, mandate version, rail reference; filters by agent, person, vendor | Export, open the intent, dispute | BILL audit log [PRAC]; Tipalti reasoning trail [PRAC]; Coupa auditable MCP [PRAC]; Visa shows which agent acted and what it was allowed [PRAC] |
| **Exceptions queue** | Flagged items with signal list, due date, who owns each | Verify, override with reason, reject, delete | Ramp: main resolution is deleting flagged bills [PRAC] |
| **Kill switch** | One control per agent and one for all agents; plain effect statement; what is not undone | Stop (no confirm for per-agent pause; one confirm for all agents) | Implicit in card suspend, MCP revoke, AI toggle [PRAC]; PAX rule 4 (Stop one tap) |
| **Anomaly alerts** | Pattern, agent, amount, first seen, link to items | Review, pause agent, dismiss with reason | Brex agents monitor spend 24/7 [PRAC]; BILL flags unusual amounts [PRAC] |
| **Trust metrics** | Recommendation acceptance rate, overrides, fraud flagged, per agent | Widen or narrow autonomy | Ramp 90% acceptance, $1M+ flagged [PRAC, company-reported] |

Rules for the console [INF]:
- The audit log is visible to customers and exportable [INF] (as in the sibling criticalUX repo).
- Kill switch effect must be honest: it stops new payments; it does not reverse sent ones.
- Patterns need context beyond one expense. Brex's team cites repeated $74 purchases when receipts are required from $75 [PRAC, secondary] ([latent.space wiki](https://latent.space/wiki/brex-ed289fa3/)).
- Why it matters: Ramp cites a 2026 Cloud Security Alliance survey in which 65% of enterprises running agents had an agent incident in 12 months, and 35% of those lost money [RES, secondary via Ramp] ([Ramp](https://ramp.com/blog/ai-agent-spending-controls)).
- "You can't change this" states name who can [INF] (as in the sibling criticalUX repo).

**Copy keys**
- `surface.dashboard.agent_owner`: Owner: {person}
- `surface.dashboard.no_owner`: No owner. Assign one or pause this agent.
- `surface.dashboard.connected_via`: Connected via {channel} by {person} on {date}
- `surface.dashboard.control_model`: How it works: {control_model}
- `surface.dashboard.scopes`: Can: {can}. Can't: {cant}.
- `surface.dashboard.budget`: {spent} of {budget} this {period}
- `surface.dashboard.limit_set_by`: Limit set by {set_by}
- `surface.dashboard.policy_version`: Version {version}, changed by {person} on {date}
- `surface.dashboard.policy_change_pending`: Waiting for a second admin to approve this change.
- `surface.dashboard.policy_preview`: Last month, this change would have affected {count} payments.
- `surface.rules.autonomy_alone`: Agent does this alone
- `surface.rules.autonomy_needs_approval`: Needs approval
- `surface.dashboard.feed_line`: {agent} {action}. Allowed by {rule}. Approved by {approver}.
- `surface.dashboard.export_log`: Export audit log
- `surface.dashboard.exception_owner`: {owner} to review by {date}
- `surface.dashboard.pause_agent`: Pause {agent}
- `surface.dashboard.stop_all`: Stop all agents
- `surface.dashboard.stop_all_effect`: Cards are suspended and connections paused. Payments already sent are not reversed.
- `surface.dashboard.anomaly`: {agent}: {pattern} since {date}. Review.
- `surface.dashboard.acceptance_rate`: People accepted {rate} of {agent}'s recommendations.
- `surface.dashboard.no_permission`: Only {role} can change this. Ask {name}.

---

## Gaps
- No vendor documents how an agent counts in a two-approver rule; PAX's "agent never counts" is a design rule, not observed practice.
- No vendor shows an explicit segregation-of-duties screen for agents, a single kill switch or a per-agent activity feed.
- Ramp Agent Card approval mechanics (who approves, thresholds, kill switch) come from search summaries only.
- GA status is unstated for Ramp procurement agents, Tipalti AP Agent and Stripe Issuing for agents. Mastercard's HSBC B2B agentic pilot rests on a LinkedIn post only and is not used here.
- Brex's acquisition by Capital One is reported by Fast Company and a secondary wiki; it does not change the patterns here.
- No source covers agent handling of partial deliveries, or disputes and chargebacks on agent-initiated B2B card payments.
- No public source covers agentic payroll. No Nacha or The Clearing House rules for agent-initiated ACH or RTP were found.
- India B2B rails for agents (UPI for business, NACH) were not researched.
- Business travel payment mechanics (company card vs central billing) are not documented; see the gaps in `travel-itineraries.md`.

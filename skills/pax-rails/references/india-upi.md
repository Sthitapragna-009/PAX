# India: UPI and RBI rules for agent payments

Status as of 4 Dec 2026. Tags: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (Source types: see pax-core SKILL.md). NPCI circulars count as [REG].

**Source warning.** npci.org.in returned HTTP 403, so the NPCI circular PDFs (OC-201B, OC-228) were **not read directly**. Their details come from Khaitan & Co, PSP docs (Razorpay, Cashfree, Pine Labs) and secondary blogs. Each single-source item is flagged. RBI master directions were read directly.

## At a glance

| Rail or rule | Status | Key limits | Human step | Source |
|---|---|---|---|---|
| UPI Circle, full delegation | Live (BHIM from 25 Nov 2025) | ₹5,000 per payment, ₹15,000 per month | Primary sets up; secondary pays alone | NPCI press release, 2024 |
| UPI Circle, partial delegation | Live | Normal UPI limits | Primary approves each payment with UPI PIN | NPCI, 2024 |
| UPI Circle for IoT and AI profiles (OC-201B) | Pilot, closed user group | ₹5,000 per payment, ₹15,000 per month per device, ₹5,000 in first 24h; P2M only; max 5 devices | 2FA to link; then within caps | Khaitan & Co, Nov 2025 |
| UPI Reserve Pay (OC-228) | Live via PSPs | Block ≤ ₹10,000, ≤ 90 days; one block per merchant or one per user (sources conflict) | Authorise the block once | PSP docs |
| RBI E-mandate Framework 2026 | In force | AFA-free ≤ ₹15,000; ≤ ₹1,00,000 for insurance, mutual funds, card bills | AFA at setup and first debit; 24h notice | RBI, 21 Apr 2026 |
| RBI Authentication Directions | Compliance by 1 Apr 2026 | – | Two factors per digital payment unless exempt | RBI, 25 Sep 2025 |
| Unified Agent Protocol (UAP) | **On hold**, not launched | Unknown | Unknown | Press, Sep–Nov 2026 |

## 1. UPI Circle (base rules)

- Full delegation: up to ₹15,000 a month and ₹5,000 a payment. Partial delegation keeps normal UPI limits [REG] ([NPCI press release](https://www.npci.org.in/PDF/npci/press-releases/2024/NPCI-Press-Release-RBI-Governor-Launches-Key-Digital-Payment-Initiatives-at-Global-Fintech-Festival-2024.pdf), Aug 2024).
- Partial ("Approve Every Payment"): each request returns to the primary, who enters the UPI PIN. Full ("Spend With Limits"): the secondary pays within the cap. Secondaries use an app passcode or biometrics and never hold a UPI PIN [PRAC] ([Paytm FAQ](https://paytm.com/faqs/upi/how-does-upi-circle-work), 2026).
- Partial-delegation secondaries cannot set up UPI autopay or Lite payments [REG] ([NPCI UPI Circle FAQ](https://npci.org.in/what-we-do/upi-circle/faqs)).
- Purpose code 87; APIs include ReqDelegateAdd and ReqMandate; the remitter bank checks the monthly cap [STD] ([Oracle FLEXCUBE docs](https://docs.oracle.com/en/industries/financial-services/banking-payments/14.8.2.0.0/inuug/upi-circle.html)).
- BHIM launched full delegation on 25 Nov 2025 [PRAC] ([Business Standard](https://www.business-standard.com/finance/news/upi-circle-delegated-payments-bhim-new-users-lalitha-nataraj-125112500479_1.html)).

## 2. Agent profiles under OC-201B (8 Oct 2025)

Primary PDF not read. Main source: [Khaitan & Co ERGO](https://www.khaitanco.com/sites/default/files/2025-11/ERGO%20-%20Enabling%20Agentic%20Payments%20%20on%20UPI%20Rails%20-%2020%20November%202025.pdf), 20 Nov 2025 [REG].

| Rule | Detail |
|---|---|
| Who | IoT devices and software (AI) profiles inside UPI Circle |
| Per payment | ₹5,000 |
| Per month | ₹15,000 per device |
| First 24h after a new delegation | ₹5,000 total (cooling period) |
| Payment types | Domestic P2M only. No P2P, no cross-border |
| Devices | NPCI-authorised only; up to 5 per primary user; one primary app per device; close proximity when linking |
| Linking | Primary app uses 2FA and gets explicit consent; secondary PSP verifies by OTP |
| Every payment | Device ID and user ID (profile ID for software) validated by the issuer before debit |
| Primary app must offer | Limit management, delinking, online dispute resolution |
| Failures | RBI turnaround-time and compensation rules (20 Sep 2019) apply |
| Access | Restricted user group first |

Single-source clauses *(not checked against the PDF)* [REG, secondary] ([tomcn.uk](https://tomcn.uk/news/2026-09-02-npci-uap-upi-circle-agentic-payments), 2 Sep 2026): AI profiles start in a closed user group (CUG); purpose code BH; auto-revoke after 6 months idle; IoT debits only on explicit user action. If the last clause holds, a fully autonomous AI debit may not be allowed yet [INF].

The Khaitan summary does not say how liability splits between the primary user, secondary, banks and NPCI [REG].

## 3. UPI Reserve Pay (OC-228, 8 Oct 2025)

Primary PDF not read.

- Renames SBMD (Single Block Multiple Debit) to UPI Reserve Pay. All UPI funding sources (savings, current, OD, RuPay credit card, credit lines). Failed debits retried up to 3 times in 24h [REG, secondary] ([javajack circular index](https://javajack.github.io/broking-kyc/reference/circulars/npci/)).
- Block up to ₹10,000, valid up to 90 days, many partial debits until used or expired. Unused funds auto-release. The customer revokes from their UPI app [PRAC] ([Razorpay docs](https://razorpay.com/docs/payments/recurring-payments/upi-reserve-pay.md); [Cashfree docs](https://www.cashfree.com/docs/payments/upi-reserve-pay/reserve-pay); [Pine Labs FAQ](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay/faqs), 2026).
- No pre-debit notice is required [PRAC] ([Pine Labs docs](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay), 2026). Razorpay says no repeated approvals or PIN entry [PRAC] ([Razorpay Sprint 2026](https://razorpay.com/sprint/26)).
- **Conflict on block count.** Secondary summaries of OC-228 say one active block **per merchant** [REG, secondary] ([javajack circular index](https://javajack.github.io/broking-kyc/reference/circulars/npci/); [tomcn.uk](https://tomcn.uk/news/2026-09-02-npci-uap-upi-circle-agentic-payments)). Pine Labs says issuing banks currently allow only one Reserve Pay mandate **per user** [PRAC] ([Pine Labs FAQ](https://www.pinelabs.com/docs/online-payments/upi-reserve-pay/faqs)). The sources conflict; design for the stricter one. Pine Labs lists Paytm, Navi and BHIM as supported, with PhonePe and Google Pay "coming soon".
- The ₹10,000 cap is for purpose code 77; code 76 (securities brokers) allows ₹5 lakh *(single source)* [REG, secondary] ([tomcn.uk](https://tomcn.uk/news/2026-09-02-npci-uap-upi-circle-agentic-payments)).

## 4. RBI E-mandate Framework 2026 (RBI/DPSS/2026-27/396, 21 Apr 2026)

Covers cards, PPIs and UPI. Read directly [REG] ([RBI Master Direction](https://rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13374); [RBI PDF](https://rbidocs.rbi.org.in/rdocs/notification/PDFs/396MDD002E435ECA145509929FC3ACBCFD0E9.PDF)).

| Rule | Detail |
|---|---|
| Setup | AFA (additional factor of authentication) to register; every mandate has a validity period |
| Change or cancel | Any time, with AFA |
| Variable mandates | Customer sets a maximum per debit |
| First debit | Needs AFA |
| Later debits without AFA | Up to ₹15,000 each; up to ₹1,00,000 for insurance premiums, mutual fund subscriptions and credit card bills |
| Pre-debit notice | At least 24h before; shows merchant, amount, date and time, mandate reference, reason |
| Opt-out | Skip one debit or cancel the whole mandate (with AFA) from the notice |
| Exempt from notice | FASTag and NCMC auto top-ups |
| After debit | Notice with grievance details; issuer dispute system; RBI liability limits apply; no fee to customer |

The AFA-free ceiling rose from ₹5,000 to ₹15,000 on 16 Jun 2022 [REG] ([RBI circular](https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12341)).

## 5. RBI Authentication Directions (RBI/2025-26/79, 25 Sep 2025)

- Every digital payment needs at least two distinct factors unless exempt. Factors: something you have, know or are (PIN, OTP, software token, device or Aadhaar biometrics). Issuers may add risk-based checks. SMS OTP stays. Recurring e-mandate debits after the first are exempt (Annexure-1). Compliance by 1 Apr 2026 [REG] ([RBI Directions](https://rbi.org.in/SCRIPts/BS_ViewMasDirections.aspx?id=12898); [RBI press release](https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=61282)).

## 6. BBPS and bill agents

- Setu (Pine Labs) agentic bill payments on Claude and ChatGPT, built on UPI and **BBPS** (Bharat Bill Payment System), phased from 9 Dec 2025: bills in one chat view, an alert before paying an unusual bill (example: ₹1,500 usual, ₹4,000 now), user-set limits and approvals, payment from pre-blocked funds [PRAC] ([Setu blog](https://setu.co/blog/Agentic-Bill-Payments-on-Claude-and-ChatGPT)).
- Cashfree offers a wallet for AI agents, starting with bills [PRAC] ([Analytics Insight](https://www.analyticsinsight.net/news/cashfree-wallet-can-ai-agents-now-pay-your-bills), 2026).
- CRED card-bill autopay (rule-based, not an LLM agent): up to ₹2 lakh per bill, notices when the bill arrives, before and after payment, pause any time [PRAC] ([CRED newsroom](https://newsroom.cred.club/cred-adds-multibill-payment-and-autopay-to-simplify-credit-card-bill-payments/)).
- No LLM agent from CRED, PhonePe or Paytm that pays BBPS bills was found. BBPS's own rules for agents were **not researched**.

## 7. Unified Agent Protocol (UAP): on hold

- Reuters (1 Sep 2026) reported NPCI would unveil UAP at GFF, combining UPI Circle and Reserve Pay with limits, audit trails and identity checks; groceries and low-value orders first. NPCI did not comment [PRAC] ([Inc42](https://inc42.com/buzz/npci-to-launch-agentic-payments-on-upi-report/)).
- Business Standard (11 Sep 2026): launch put on hold pending safeguards and RBI clearance [PRAC] ([Rango summary](https://rango.design/articles/global-fintech-fest-2026-launches)). No public launch date as of 5 Nov 2026 [PRAC] ([Appbrew](https://www.appbrew.com/blogs/ai-agents-and-upi)).
- **Conflict:** some blogs say UAP was unveiled or live ([Revrag](https://www.revrag.ai/resources/blog/npci-unified-agent-protocol-banking-apps); [ShareWire](https://www.sharewire.net/blog/npci-unified-agent-protocol-upi-agentic-payments-gff-2026/)). The weight of evidence says **on hold**.
- GFF 2026 did launch AiNxt, AtOM (signed audit trails) and MyUPI (one view of UPI payments and AutoPay mandates across apps) [PRAC] ([Rango](https://rango.design/articles/global-fintech-fest-2026-launches)).

## 8. Pilots and shipped products

| Date | What | Rail | Human step | Status | Source |
|---|---|---|---|---|---|
| 9 Oct 2025 | Razorpay + NPCI + OpenAI, ChatGPT (Axis, Airtel Payments Bank, BigBasket) | UPI Circle + Reserve Pay | Single confirmation | Private beta | [Razorpay](https://razorpay.com/newsroom/razorpay-npci-and-openai-come-together-to-launch-agentic-payments-ushering-in-ai-driven-commerce-at-national-scale/) [PRAC] |
| 9 Dec 2025 | Setu bill agent, Claude and ChatGPT | UPI + BBPS | Limits, approvals | Phased | [Setu](https://setu.co/blog/Agentic-Bill-Payments-on-Claude-and-ChatGPT) [PRAC] |
| Feb 2026 | Razorpay + NPCI CUG with Zomato, Swiggy, Zepto *(single source)* | Reserve Pay | – | Pilot | [tomcn.uk](https://tomcn.uk/news/2026-09-02-npci-uap-upi-circle-agentic-payments) [PRAC] |
| 20 Feb 2026 | Razorpay + NPCI in Claude (Zomato lunch order) | UPI | Single confirmation | Shipped | [Razorpay](https://razorpay.com/newsroom/?p=4701) [PRAC] |
| Jun 2026 | Pine Labs P3P, billed as India's first agentic payment protocol on UPI | UPI mandate | One upfront authorisation | Reported live | [Forkast](https://forkast.news/?p=129798) [PRAC] |
| Jul 2026 | Ask Google Pay (Gemini in Google Pay India), opt-in, ten languages | — | Answers questions about your own UPI spending; does not pay | Live | [Shopifreaks](https://www.shopifreaks.com/google-launches-ask-google-pay-a-gemini-chatbot-that-breaks-down-upi-spending-in-10-indian-languages-alongside-an-sbi-card/) [PRAC] |
| Sep 2026 | Amazon Pay Smart wallet (flights); Pine Labs + L&T Finance PLANET (flights within a limit) *(secondary)* | UPI | Biometric / user limit | GFF demo | [Rango](https://rango.design/articles/global-fintech-fest-2026-launches) [PRAC] |

A news report says every transaction in the ChatGPT pilot needs user confirmation [PRAC] ([Patrika](https://www.patrika.com/en/national-news/npci-enables-upi-payments-via-chatgpt-pilot-project-in-process-20017430), Oct 2025).

## 9. RBI posture on AI

- RBI's FREE-AI committee (13 Aug 2025) puts autonomous payment execution in a high-risk tier and keeps regulated entities liable. A recommendation, not a circular [REG, secondary] ([tomcn.uk](https://tomcn.uk/news/2026-09-02-npci-uap-upi-circle-agentic-payments)).
- GFF 2026 speeches *(secondary)*: the Governor said same activity, same risk, same rules; a Deputy Governor said a firm can outsource the computing but not the consequence. NPCI's chair said AI may recommend, but authentication and settlement must follow fixed, auditable rules [PRAC] ([Rango](https://rango.design/articles/global-fintech-fest-2026-launches), Sep 2026).
- RBI has issued **no agent-specific circular** as of Dec 2026.

## Design rules for India

1. **Show the rail's limit as "set by NPCI" or "set by RBI"**, separate from the person's own limit; the lowest wins [REG] (OC-201B, e-mandate) [INF].
2. **Block P2P for agent profiles.** An agent asked to pay a person gets `stop` / `rail_not_permitted` [REG] ([Khaitan & Co](https://www.khaitanco.com/sites/default/files/2025-11/ERGO%20-%20Enabling%20Agentic%20Payments%20%20on%20UPI%20Rails%20-%2020%20November%202025.pdf), Nov 2025).
3. **Show the first-24h cap** after a new agent link (₹5,000) with a clock until it lifts [REG] (OC-201B) [INF].
4. **Over ₹5,000 on an agent profile: hand over to UPI PIN.** Never split to fit [REG] (OC-201B) + PAX rule 8 (never split) [INF].
5. **Link the agent with 2FA in the primary UPI app**, not in chat; that app is the trusted surface [REG] (OC-201B; RBI 2FA directions) [INF].
6. **Put limit edit and delink in the primary app, one tap from the agent's receipts** [REG] (OC-201B) [INF].
7. **For recurring bills, surface the RBI 24h pre-debit notice with "Skip this one" and "Cancel"** [REG] ([RBI](https://rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13374), Apr 2026).
8. **Over ₹15,000 recurring (₹1,00,000 for insurance, MF, card bills): hand over with AFA** [REG] (RBI e-mandate 2026).
9. **For Reserve Pay, show the block as money set aside**: amount left, merchant, expiry date, release on revoke. Don't rely on a pre-debit notice; send your own after each debit [PRAC] (Pine Labs) [INF].
10. **Warn before creating a second Reserve Pay block**: sources conflict on one block per merchant or one per user; some banks allow only one per user [PRAC] (Pine Labs FAQ; see §3).
11. **Show idle expiry** if the 6-month auto-revoke applies; mark it unconfirmed until the circular is read *(single source)* [INF].
12. **Do not promise UAP features.** Design for UPI Circle, Reserve Pay and e-mandates as they exist [INF].
13. **Name the agent in every notice and receipt**, with the UPI reference [INF]; see PAX rule 10 (receipts name the agent and the rule).

## India rails → PAX modes

| Rail | PAX mode | Level | Typical approval | Most common outcomes |
|---|---|---|---|---|
| UPI collect / intent with PIN, or UPI Circle partial delegation | Copilot | L1–L2 | UPI PIN each time | hand_over (`step_up_required`) |
| UPI Circle AI profile (OC-201B) | Copilot | L2 | 2FA at link; then the agent proposes and the person makes an explicit tap within the profile's caps ("explicit user action", single source) | proceed (`within_rules`) after the tap; hand_over to UPI PIN over ₹5,000 (`over_per_payment_limit`); stop for P2P (`rail_not_permitted`) or month cap (`budget_exhausted`) |
| UPI Reserve Pay | Delegated | L3 | Authorise block once; one block per merchant or one per user (sources conflict) | proceed (`within_rules_auto`); stop at `budget_exhausted` or `mandate_expired` (90 days) |
| e-mandate / UPI AutoPay | Delegated | L3 | AFA at setup and first debit; 24h pre-debit notice | proceed (`within_rules_auto`) after the notice; hand_over over ₹15,000; ask on `amount_unusual` |
| BBPS via bill agent (Setu style) | Delegated or copilot | L2–L3 | Limits, approvals | ask (`amount_unusual`); proceed |
| Cash on delivery (e.g. Swiggy MCP orders) | Copilot | L1 | Pay on delivery | proceed (no online payment) |

All mappings [INF]. Delegated L3 fits e-mandates (with the pre-debit notice) and Reserve Pay. An AI profile maps to copilot while the "explicit user action" clause is unverified; if it turns out not to apply, the profile could run delegated L3 within its caps. Partial delegation, or any amount over a cap, is a UPI PIN hand over. Swiggy MCP orders reported as COD [PRAC] ([Analytics Insight](https://www.analyticsinsight.net/news/swiggy-orders-now-possible-through-chatgpt-gemini-claude-40000-items-available), 2026).

## Gaps

- OC-201B and OC-228 text not verified (HTTP 403). "Explicit user action", 6-month auto-revoke, purpose code BH, purpose code 76/77 caps are single-source.
- Reserve Pay: per-merchant vs per-user block limit unresolved.
- UAP caps, liability and launch date unknown. No RBI agent-specific circular.
- No UPI-specific chargeback or dispute rights for delegated payments beyond ODR and TAT rules.
- BBPS rules for agent-initiated bill payment not researched.
- RBI digital lending rules for credit lines on UPI used by agents not researched.
- Myra 2.0 (MakeMyTrip) payment rail not disclosed.
- India B2B agent rails (UPI for business, NACH) not researched.

# EU, UK and US: rules and liability for agent payments

Status as of 4 Dec 2026. Tags: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (Source types: see pax-core SKILL.md). Card-scheme rules count as [REG].

**Headline.** No jurisdiction has agent-specific payment law in force. Existing rules on authentication, consent and unauthorised transactions apply, and their fit to AI agents is unsettled [REG, secondary] ([CSA framework](https://labs.cloudsecurityalliance.org/agentic/agentic-transaction-security-framework-v1/), 2026).

## At a glance

| Region | What applies now | What is coming | Open question |
|---|---|---|---|
| EU | PSD2 SCA | PSD3 / PSR: in the Official Journal Dec 2026 or Jan 2027; applies around 2028 | Does a long-lived agent token need fresh SCA per payment? |
| UK | Payment Services Regulations; Consumer Duty; FCA expectations (24 Nov 2026) | HMT reform after consultation (closed 6 Oct 2026); Know Your Agent standard proposed | Consent, authentication and liability for agent payments |
| US | Reg E (debit, bank transfers), Reg Z (credit) | Nothing agent-specific found | Is an agent a person "furnished" with an access device? |
| Card networks | Visa Core Rules (Oct 2026); standard dispute codes | Amex Agent Purchase Protection (announced) | Who pays when an agent buys the wrong thing within limits? |

## 1. European Union

**PSD2 and SCA (in force).**
- SCA still applies. The PSR keeps two of three elements (knowledge, possession, inherence) and keeps SCA mandatory for payer-initiated electronic payments and risky remote actions [REG] ([Norton Rose Fulbright](https://www.nortonrosefulbright.com/en/knowledge/publications/cedd39c6/psd3-and-psr-from-provisional-agreement-to-2026-readiness), 2026).
- Networks meet SCA in agent flows with passkeys. Visa says its passkey-confirmed agent payments in Europe support SCA [PRAC] ([agenticcommerceprotocol.info](https://agenticcommerceprotocol.info/analysis/visa-europe-agentic-commerce-tap-passkeys), Jul 2026).
- An EBA Q&A (2025_7678) asked whether long-lived tokens linked to a payer could start new payments without fresh SCA. The EBA rejected it on 19 May 2026 as already covered by Q&A 7261 [REG] ([EBA Q&A](https://www.eba.europa.eu/single-rule-book-qa/qna/view/publicId/2025_7678)). The answer to 7261 was not read.

**PSD3 and PSR (agreed, not yet in force).**
- Provisional agreement 27 Nov 2025 [REG] ([Norton Rose Fulbright](https://www.nortonrosefulbright.com/en/knowledge/publications/cedd39c6/psd3-and-psr-from-provisional-agreement-to-2026-readiness)).
- The EBA expects publication in December 2026 or January 2027, with about 18 EBA mandates to follow. PSPs stay accountable for AI outcomes. The speech does not mention agents or delegated SCA [REG] ([EBA speech](https://www.eba.europa.eu/sites/default/files/2026-10/76bb7c6b-29df-4211-b827-2e6b35225067/Payments%20Tomorrow%20Conference%20speech.pdf), 16 Oct 2026).
- The PSR's commercial-agent exclusion covers only agents acting for one side. This is about legal agents, not AI, but matters for platforms in the middle [REG] ([Freshfields](https://www.freshfields.com/en/our-thinking/blogs/risk-and-compliance/psd3-psr-what-the-eus-new-payments-rules-mean-for-your-business-102mrom), 2026).
- Neither PSD2 nor PSD3/PSR addresses agent payment execution directly [REG, secondary] ([CSA](https://labs.cloudsecurityalliance.org/agentic/agentic-transaction-security-framework-v1/)).

**Other EU signals.**
- At ESMA's EFIF meeting (Feb 2026), SCA, fraud and liability allocation were raised as agent-commerce issues [REG] ([ESMA minutes](https://www.esma.europa.eu/sites/default/files/2026-06/EFIF_SoCs_meeting_February_2026.pdf)).
- Caution: a June 2026 "EBA" report on agentic AI is from the **Euro Banking Association**, an industry body, not the European Banking Authority [PRAC] ([Euro Banking Association](https://www.abe-eba.eu//wp-content/uploads/2026-06/EBA_20260610_PR_OFWG_Agentic-AI_v1.0.pdf), 10 Jun 2026).
- Live: Mastercard and Santander completed Europe's first live end-to-end agent payment in a regulated banking framework in March 2026 *(secondary)* [PRAC] ([Apideck](https://dev.to/apideck/agentic-payments-are-rewriting-spend-management-from-scratch-30i5)). Visa agents bought from European merchants from 2 Jul 2026, all with passkeys *(secondary)* [PRAC] ([agenticcommerceprotocol.info](https://agenticcommerceprotocol.info/analysis/visa-europe-agentic-commerce-tap-passkeys)).

## 2. United Kingdom

- **HMT consultation** "Modernising Payment Services Regulation" (14 Jul to 6 Oct 2026) asks whether consent, authentication and unauthorised-transaction liability need updating for agent payments [REG] ([A&O Shearman](https://www.aoshearman.com/en/insights/ao-shearman-on-fintech-and-digital-assets/modernising-uk-payments-hm-treasurys-proposed-overhaul-of-the-payment-services-regime); [Skadden](https://www.skadden.com/insights/publications/2026/07/hm-treasury-proposes-major-overhaul), Jul 2026).
- **Know Your Agent.** HMT's Financial Services AI Adoption Plan (14 Jul 2026), Recommendation 10, proposes an agent payments trust framework and a Know Your Agent standard [REG] ([Bratby Law](https://bratby.law/agentic-payments-accountability-gap/)).
- **FCA expectations (24 Nov 2026)** [REG] ([PaymentExpert](https://paymentexpert.com/2026/11/25/agentic-payments-fca-regulation/), 25 Nov 2026):
  - Senior Managers are responsible for AI models in their area.
  - Tell customers when an AI agent is dealing with them.
  - Explain the consent and authorisation standards that apply and what the agent may do.
  - Help consumers understand the financial limits of agent payments.
  - Consumer Duty applies.
- The FCA's Payments Regulatory Priorities (25 Mar 2026) said rules may need to change for autonomous agents [REG] ([Bratby Law](https://bratby.law/agentic-ai-payments-consent-regulation/)).

## 3. United States

- **Reg E "furnished" access device.** A transfer by someone the consumer gave an access device to is not "unauthorized" (12 CFR 1005.2(m)) [REG]. Practitioners split on agents: one view presumes the transfer authorised even if the agent exceeds intent; another notes the CFPB treats credentials obtained by fraud as not furnished. No regulator or court has settled it for AI agents [REG] ([SOL Research](https://solresearch.institute/posts/agentic-payments-know-your-agent); [CSA research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-banks-block-personal-ai-agents-20261102-cs/), 2 Nov 2026).
- **Reg E caps.** $50 if reported within 2 business days; up to $500 if later but within 60 days of the statement [REG, secondary] ([TheTechHacker](https://thetechhacker.com/2026/11/19/ai-agents-bank-account-chase-citi-bank-of-america/), 19 Nov 2026).
- **Reg Z.** Cardholder liability caps at $50, but only for use by someone without actual, implied or apparent authority [REG] ([Forbes](https://www.forbes.com/sites/jeffgapusan/2026/11/25/your-ai-agent-makes-a-mistake-you-could-still-be-on-the-hook/), 25 Nov 2026). An agent the person set up likely has some authority [INF].
- **No CFPB guidance** on AI agents found as of Nov 2026 [REG, secondary] ([Security Boulevard](https://securityboulevard.com/2026/11/your-ai-agent-bought-the-wrong-thing-who-pays/); [Chargeflow](https://www.chargeflow.io/blog/agentic-commerce-regulation-what-merchants-need-to-know), Oct 2026).
- The OCC/Fed model-risk bulletin 2026-13 (17 Apr 2026) puts generative and agentic AI out of scope [REG, secondary] ([99akhil](https://99akhil.substack.com/p/every-regulator-is-asking-banks-the)).
- **B2B.** No Nacha or The Clearing House rules for agent-initiated ACH or RTP were found; existing originator authorisation rules presumably apply (not verified) [INF].

**Why revoke matters in the US** [INF]: telling the bank the agent is revoked is what can turn later transfers into unauthorised ones. Revoke must be easy, timestamped and reach the bank or issuer.

## 4. Card-network liability

| Item | Detail | Status | Source |
|---|---|---|---|
| Visa Core Rules 4.1.23.10 | Cardholder is responsible for the actions of their registered agent provider; no agent dispute procedure | In force Oct 2026 *(secondary)* | [Chargeflow](https://www.chargeflow.io/blog/ai-agent-chargeback-liability) [REG, secondary] |
| Dispute codes | Agent disputes use standard codes (Visa 10.4, 13.2, 13.3; Mastercard 4837, 4841, 4853) and count toward Visa VAMP and Mastercard ratios | In force | [Chargeflow](https://www.chargeflow.io/blog/agentic-commerce-chargebacks-liability) [REG, secondary] |
| Visa CE3.0 | From 24 Oct 2026 counts prior purchases at more than one merchant, which helps agent orders with no store history | In force | same [REG, secondary] |
| Visa monitoring threshold | Tightened from 2.2% to 1.5% on 1 Apr 2026 | In force *(secondary)* | [Coincub](https://coincub.com/blog/ai-agent-chargebacks-liability-risks-for-merchants/) [REG, secondary] |
| Amex Agent Purchase Protection | Only network pledge to cover erroneous agent purchases; future tense, with eligibility conditions | **Announced** 14 Apr 2026 | [Coincub](https://coincub.com/blog/ai-agent-chargebacks-liability-risks-for-merchants/) [PRAC] |
| Intent mismatch | Agent stays within limits but buys the wrong thing; existing codes handle it worst | – | same [RES] |
| Worldpay | Who bears the loss is still undecided; no liability shift exists yet | Nov 2026 | [Worldpay](https://worldpay.com/insights/articles/agentic-commerce-liability-is-still-being-written); [Security Boulevard](https://securityboulevard.com/2026/11/your-ai-agent-bought-the-wrong-thing-who-pays/) [PRAC] |

All Visa rule and code details come from Chargeflow and Coincub, not the Visa rulebook itself.

## 5. Mapping to PAX

| Rule or signal | PAX field or outcome |
|---|---|
| PSD2 / PSR SCA on a payment | `decision.outcome = hand_over`, reason `step_up_required`, `next_action.authenticate_with = passkey` or `3ds` |
| SCA when the mandate is set up or changed | `mandate.authorised_with = passkey`; edits create a new `mandate.version` |
| FCA: tell customers an agent is acting | `mandate.agent` and `receipt.paid_by_agent` named on every surface |
| FCA: explain financial limits | `mandate.limits[]` with `set_by`, shown beside the action; PAX rule 3 (limit next to the action) |
| FCA: what the agent may do | `mandate.scope` rendered in setup and in the rules dashboard |
| Reg E: revocation notice to the bank | `mandate.revocation` (`revoked_at`, `channel = bank` or `app`); later intents stop with `mandate_revoked` |
| Visa 4.1.23.10: cardholder answers for registered agent | Setup copy states this; `receipt.allowed_by` names the mandate |
| Agent dispute reasons | `receipt.actions.dispute_reasons` |
| Amex Agent Purchase Protection (when live) | `receipt.actions.dispute` routed to issuer protection |
| Euro, sterling, dollar conversions in cross-border agent buys | ask, `currency_conversion` |

All rows [INF].

## Design rules for EU, UK and US

1. **Strong authentication when a mandate is created or changed** (passkey, SCA, 3DS), then scoped spending inside it. Matches PSD2 SCA, HMT's questions and the AP2 / VI evidence model [REG] + [INF].
2. **EU: route each card payment's SCA to a passkey or bank UI**, shown as hand_over `step_up_required`. Do not assume an agent token avoids SCA; the EBA has not said so [REG] ([EBA Q&A](https://www.eba.europa.eu/single-rule-book-qa/qna/view/publicId/2025_7678), May 2026).
3. **UK: say "an AI agent is acting for you" on every agent surface**, list what it may do, and show its financial limits next to the action [REG] (FCA, 24 Nov 2026).
4. **UK: name the accountable firm** in the receipt and help screens [REG] (FCA Senior Managers point) + [INF].
5. **US: make revoke one tap, timestamped, and sent to the issuer or bank**; show the revoke time on later receipts [REG] (Reg E 1005.2(m)) + [INF].
6. **US: tell people the agent's scope is the evidence.** In setup, say plainly that payments inside the limits will be treated as theirs [REG] (Reg E, Reg Z, Visa 4.1.23.10) + [INF].
7. **Keep per-payment evidence**: mandate version, rule that allowed it, approval method, agent ID. Disputes ask whether the human authorised this purchase [PRAC] ([Worldpay](https://worldpay.com/insights/articles/agentic-commerce-liability-is-still-being-written)) + [INF].
8. **Offer agent-specific dispute reasons** ("my agent bought the wrong thing", "my agent wasn't allowed") and route them separately from fraud, even though networks map them to standard codes [INF].
9. **Don't promise protection the network hasn't shipped.** Mention Amex Agent Purchase Protection only once it is live and the card is eligible [PRAC] + [INF].
10. **Use the "asks you first" rules for intent mismatch risk**: substitutions, price changes and new merchants go to ask, since chargeback codes cover them badly [RES] + [INF].

## Gaps

- Final PSR article numbers on SCA exemptions (trusted beneficiaries, merchant-initiated transactions) not verified; texts not yet in the Official Journal.
- PSD2 RTS exemption articles (Art. 13 trusted beneficiaries; MITs outside SCA scope) not re-verified for this file.
- EBA Q&A 7261 answer not read.
- PSD3/PSR application date: this file says around 2028; other estimates exist. Recheck after OJ publication.
- No CFPB, European Banking Authority or RBI agent guidance; only the FCA statement and HMT consultation.
- Visa Core Rule 4.1.23.10, CE3.0 and the monitoring threshold come from secondary sources, not the Visa rulebook.
- Amex Agent Purchase Protection: eligibility terms and launch date unknown.
- No Nacha or RTP rules for agent-initiated transfers found.

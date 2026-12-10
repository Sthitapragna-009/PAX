# Trust and evidence

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see SKILL.md).

What we know, as of December 2026, about whether people let agents pay, and what that means for design.

## 1. Comfort falls as the agent gets closer to the money

| Task an agent does | Share of US consumers comfortable | Source |
|---|---|---|
| Compare prices | 58% | Visa B2AI report via [Chain Store Age](https://chainstoreage.com/visa-consumers-businesses-grow-acceptance-ai-agents) [RES] |
| Apply discounts | 55% | same |
| Complete a purchase | 38% | same |
| Spend without limits | 27% | same |

- Six in ten would not let an AI spend **any** amount without approval (same source) [RES].
- Forrester's 2026 survey of US, UK and Canadian adults: about three-quarters are uncomfortable letting an agent pay on its own, even with preset spending limits ([Forrester](https://www.forrester.com/blogs/consumers-arent-ready-to-delegate-payments-to-ai-agents/)) [RES].
- Trust is higher when a bank or card network stands behind the agent than for independent agents (Visa B2AI, via the same source) [RES].
- Comfort may be falling as people learn more: one industry survey reports a drop from about 70% to 45% between late 2025 and early 2026 (second-hand via [RSM](https://www.rsmus.com/insights/economics/ai-assisted-discovery-to-purchase-trust-gap)) [RES, secondary].

**Design consequence** [INF]: default to copilot (L2) with a tap at the moment money moves. Offer delegated (L3) only for narrow, repeated, low-variance payments (bills, subscriptions, a price watch), with hard limits and an undo window. Route payment through a wallet or bank people already trust.

## 2. Supervise execution, not just plans

- CHI 2025, 248 participants, tasks including credit-card debt repayment: letting people edit the agent's plan did not significantly improve calibrated trust; plausible-looking wrong plans were over-trusted; involvement during execution gave the steadier benefit ([He, Demartini & Gadiraju](https://repository.tudelft.nl/file/File_2ec586e0-3350-46b3-8a33-86d7f8c5041f)) [RES].

**Design consequence** [INF]: a plan preview is not enough. Show the live step list, stop before money moves, and put the evidence (usual amount, fares compared, cancellation terms) on the approval card itself.

## 3. What shipped products converged on

Consumer products shipping in 2026 kept either a human confirm at the moment of payment or a narrow pre-signed rule, and routed money through a familiar wallet. Human confirm: Google Pay in AI Mode, PayPal in Perplexity, Stripe Link one-time cards in Meta Muse, UPI PIN or one confirmation in Razorpay's pilots. Pre-signed rule: Amazon Auto Buy (buys at a target price, 24-hour cancellation) and UPI Reserve Pay (debits against a block the person approved) [PRAC; sources in pax-flows and pax-rails]. The one product that tried to own checkout inside the chat, ChatGPT Instant Checkout, was scaled back in March 2026 [PRAC].

Recurring trust devices [PRAC]:

- a named merchant of record
- the exact total with cancellation or return terms before payment
- a familiar wallet and a passkey or biometric confirm
- scoped, one-time credentials
- price ceilings ("buy only at or below")
- undo windows (Amazon Auto Buy: 24 hours)
- revocable account links

## 4. Patterns from design guidance

- Smashing Magazine (Feb 2026) collects six agentic patterns with sample copy: intent preview, autonomy dial, explainable rationale, confidence signal, action audit with undo, and an escalation pathway ([Smashing](https://smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/)) [STD]. PAX maps them to: proposal card (intent preview), mode and level (autonomy dial), one-line explanation (rationale), checks list (confidence), receipt with undo (audit), hand over and ask (escalation).
- Microsoft's [Guidelines for Human-AI Interaction](https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/) (HAX) cover making clear what the system can do, how well, supporting efficient correction and dismissal, and disambiguating before acting [STD]. In PAX: show limits, show who set them, make Stop and Not now easy, and use `ambiguous_instruction` to ask rather than guess.

## 5. Regulators are asking for the same things

- **UK FCA (24 Nov 2026)**: tell customers when an agent is acting, explain consent and limits, and keep senior managers accountable [REG; see pax-rails `eu-uk-us.md`].
- **US**: under Reg E, a person who gave an agent access may not be protected as for an unauthorised payment until they revoke it; one-tap revocation matters legally, not just for comfort [REG, interpretation; see pax-rails].
- **No jurisdiction** had assigned liability for agent mistakes as of December 2026. Strong authentication at mandate setup, easy revocation and evidence on every transaction are the safe defaults [INF].

## 6. What to measure

Use HEART-style signals for agent payments [INF]:

| Category | Signal |
|---|---|
| Task success | Payments completed without the person redoing them; proposals approved first time |
| Happiness | "I knew why the agent asked" (post-interrupt survey) |
| Adoption | Mandates created; share at each autonomy level |
| Retention | Mandates still active after 30 and 90 days; revocations per mandate |
| Harm | Disputes with agent reasons; payments reversed; stops for `payee_unverified` or `risk_blocked` |

Pick one primary outcome per release: for example, "people can say why the agent asked, in one sentence, 9 out of 10 times."

## Gaps

- No peer-reviewed study yet on real agent payments (as opposed to simulated tasks).
- No 2026 primary survey from Mastercard, PayPal or Bain was found; Visa B2AI's date and sample weren't confirmed.
- No research on Indian users' trust in agent payments specifically.

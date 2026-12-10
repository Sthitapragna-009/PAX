---
name: pax-rails
description: Payment rails, agent payment protocols and regulation for AI agents that pay, as of late 2026, with an India/UPI deep-dive. Covers Google AP2 v0.2 (open and closed mandates, trusted surface), OpenAI and Stripe's Agentic Commerce Protocol and Shared Payment Tokens, Google and Shopify's UCP checkout, Visa Intelligent Commerce and Trusted Agent Protocol, Mastercard Agent Pay and Verifiable Intent, PayPal, Stripe Issuing for agents, x402; UPI agent profiles (NPCI OC-201B), UPI Circle, Reserve Pay, RBI e-mandates and authentication rules, BBPS; PSD2/PSD3, UK Know Your Agent and FCA expectations, US Reg E and card-network liability. Use when choosing a rail or protocol, mapping its objects and states to screens, or checking limits, authentication and liability for a market.
---

# pax-rails

The rail decides what an agent may do, what the person must do, what can be reversed and who is liable. Design follows from it.

Load **pax-core** first. Use **pax-flows** for the flow itself.

## How to use this skill

1. **Name the market and the rail** (card, UPI, bank transfer, wallet, stablecoin) and the protocol the agent uses (AP2, ACP, UCP, network tokens, MCP/WebMCP).
2. **Read the limits and authentication** in the matching file, and record them as limits with `set_by: rail` or `regulator` in the mandate.
3. **Map the protocol's states** to PAX outcomes and surfaces (`protocols.md`).
4. **Check liability and dispute rules** for the market, and design receipts and revocation to match.
5. If a market isn't covered, say so and design to the strictest covered rule.

| Reference | Load it for |
|---|---|
| `references/choosing-a-rail.md` | Which rail or protocol fits a use case, market and mode; what limits and outcomes follow |
| `references/protocols.md` | AP2, ACP, UCP, Visa, Mastercard, PayPal, Stripe, x402: what each lets an agent do, what the human must do, objects, states, and mapping to PAX |
| `references/india-upi.md` | UPI agent profiles, UPI Circle, Reserve Pay, RBI e-mandates and authentication, BBPS, Unified Agent Protocol status, design rules for India |
| `references/eu-uk-us.md` | PSD2 SCA and PSD3/PSR status, UK Know Your Agent and FCA expectations, US Reg E, card-network liability |

## Rules that matter most

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]**.

1. **Two consent shapes cover every standard:** approve one exact cart and payment (human present), or sign a constrained mandate in advance (human not present). Design both screens; know which your rail uses. [STD]
2. **The approval screen is not run by the agent.** AP2 v0.2 calls it the trusted surface. [STD]
3. **Rail limits are hard and shown as "set by" the rail.** In India, UPI agent profiles allow ₹5,000 per payment and ₹15,000 a month, merchant payments only. [REG]
4. **Scoped credentials beat shared ones:** one-time or merchant- and amount-bound tokens and cards. [STD/PRAC]
5. **No jurisdiction had assigned liability for agent mistakes** as of December 2026. Strong authentication at setup, one-tap revocation and full evidence on receipts are the defensible defaults. [INF]
6. **Check dates.** Specs and rules here change monthly; every claim carries a date and a source.

This skill is design guidance, not legal or compliance advice. Confirm rules with your compliance team for each market.

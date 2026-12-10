<p align="center">
  <img src="assets/banner.png" alt="PAX: AI agents can pay, people stay in charge. An approval card prepared by a Bills agent shows ₹1,840 to City Power, verified, close to the usual ₹1,760, with checks passed and a Pay ₹1,840 button, beside the four decisions: Stop, Hand over, Ask, Proceed." width="100%">
</p>

<p align="center">
  <a href="https://github.com/Sthitapragna-009/PAX/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/Sthitapragna-009/PAX?label=release&color=3B2BD9"></a>
  <a href="LICENSE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-0A7448"></a>
  <a href="LICENSE-docs"><img alt="Docs: CC BY 4.0" src="https://img.shields.io/badge/docs-CC%20BY%204.0-0A7448"></a>
  <img alt="JSON Schema 2020-12" src="https://img.shields.io/badge/schemas-JSON%20Schema%202020--12-5B4BC4">
</p>

# PAX

**Payments Agent eXperience: Claude skills, data specs and copy for products where AI agents find, prepare or make payments.**

AI agents can now search, compare, hold seats and pay. People still want to decide when money moves. PAX is the design layer between the two: a framework, a flow library for every business model, the rails and rules behind them, JSON schemas a developer can build on, and a copy library a writer can ship.

**Made for** product designers, UX writers, PMs, design engineers and fintech teams building agent payments into shopping, bills, subscriptions, bookings, travel, procurement, accounts payable and platforms. Global, with an India/UPI deep-dive.

## What changes in practice

| You ask for… | Typical result | With PAX |
|---|---|---|
| "Reorder our groceries every week" | A saved card the agent can charge any amount | **A budget, not a blank cheque**: ₹6,000 set aside for one shop for four weeks; the agent pays inside it and notifies after; a receipt names the agent and the rule; anything outside it asks |
| "Book flight, hotel and cab for Goa" | Three checkouts, or one opaque total | **One approval, many merchants**: each part held with its own clock and refund terms, one held total, a stated plan if one part fails |
| "Let Amma order her groceries from my account" | Share a card or a password | **Paying for someone else**: a monthly amount the payer sets, receipts to both, "Limit set by Ravi", turn off in one tap |
| A fare over the agent's limit | Split into two payments, or a vague error | **Hand over**: "This one's yours to pay. ₹6,248 is over your ₹5,000 agent limit, set by UPI." Seat held, clock visible, PIN on the bank's own screen |
| A bill that's 2.5× usual | Paid silently | **Ask**: "Pay ₹4,380 to City Power? It's 2.5× your usual ₹1,760." |
| An agent booking a trip on websites | A spinner | A live step list, holds with clocks, a live view, **Stop** and **Take over** on every screen |
| An invoice that says "update our bank details" | The agent updates them | **Stop** (`document_instruction`): the invoice is flagged, nothing is changed or paid; bank changes go through a separate check and a cooling-off hold |

These are examples of the rules in the skills, not recorded outputs. Try them with the [prompt gallery](docs/prompts.md).

## What 2027 will look like

Agents will prepare most payments; people or pre-signed rules will release them. PAX is built around the six patterns most likely to ship in 2027 ([outlook with sources](skills/pax-core/references/outlook-2027.md)):

1. **Checkout in the chat, approval in the wallet** — copilot, one approval on a surface the agent can't touch.
2. **One approval, many merchants** — trips and plans with a held total and every clock visible.
3. **A budget, not a blank cheque** — routine buys from money set aside for one merchant and a time window.
4. **Watch, then buy, with an undo window** — price-drop and restock rules.
5. **Business agents prepare, people release** — invoices, purchase requests, agent cards.
6. **Paying for someone else** — family and helpers paying from your account, sometimes through an agent.

Not in 2027: agents spending without limits, agents paying people over UPI, or one protocol for everything.

## The PAX model in one picture

```
Principal ──sets──▶ Mandate ──read by──▶ Policy engine (outside the AI)
                                              │
Agent ──proposes──▶ Payment intent ──────────▶│
                                              ▼
                      STOP ▸ HAND OVER ▸ ASK ▸ PROCEED   (first match wins)
                                              │
            Trusted surface (wallet, bank, OS) ◀┘ ──▶ Rail ──▶ Receipt (names agent + rule)
```

- **Three modes**: copilot (approve each purchase), operator (works on websites, hands over at payment), delegated (pays within rules, notifies, undo).
- **Five surfaces**: set rules · proposal · agent at work · hand over / ask · receipt and rules dashboard.
- **Twelve rules**, each tied to a UX principle. Read them in [`skills/pax-core/references/model.md`](skills/pax-core/references/model.md).

## Get started

### Option 1: Claude.ai or the Claude desktop app (no code)

1. Download the skills. Always include **pax-core**; the others build on it.

   | Skill | Download |
   |---|---|
   | pax-core (start here) | [pax-core.zip](https://github.com/Sthitapragna-009/PAX/releases/latest/download/pax-core.zip) |
   | pax-flows | [pax-flows.zip](https://github.com/Sthitapragna-009/PAX/releases/latest/download/pax-flows.zip) |
   | pax-rails | [pax-rails.zip](https://github.com/Sthitapragna-009/PAX/releases/latest/download/pax-rails.zip) |
   | pax-copy | [pax-copy.zip](https://github.com/Sthitapragna-009/PAX/releases/latest/download/pax-copy.zip) |

2. In Claude, open **Settings → Capabilities → Skills** and upload each zip as it is.
3. Start a new chat and ask: *"Design an AI agent that pays electricity bills on UPI, with every state."*

### Option 2: Claude Code

```text
/plugin marketplace add Sthitapragna-009/PAX
/plugin install pax@pax
```

### Option 3: Just the data specs and copy

- [`schemas/`](schemas): JSON Schema (2020-12) for the mandate, payment intent, decision, agent run, B2B approval request, itinerary and receipt, plus [`reason-codes.json`](schemas/reason-codes.json).
- [`examples/`](examples): five worked scenarios (UPI bill, bill spike, flight hand-over, B2B invoice, D2C price-drop auto-buy) that validate against the schemas.
- [`copy/strings.en.json`](copy/strings.en.json): more than 500 strings: every reason code, every surface, and flow-specific strings for B2B, commerce, subscriptions, bookings and travel.

```bash
npm install
npm run check   # schemas compile, examples validate, reason codes and copy in sync
```

## What's inside

| Skill | Use it for |
|---|---|
| `pax-core` | Start here. Actors, the trusted surface, three modes, autonomy levels L0–L4, the decision ladder and all reason codes, mandate design, the five surfaces with wireframes, agent experience (AX), trust evidence, the 2027 outlook, and an audit checklist |
| `pax-flows` | A matrix of every business model × use case, then flows for B2C and D2C shopping, bills and subscriptions, after-purchase (returns, refunds, disputes), bookings, multi-part travel itineraries, paying for someone else (UPI Circle, family), B2B (procurement, AP, agent cards, payouts, admin consoles) and B2B2C platforms and marketplaces |
| `pax-rails` | AP2 v0.2, ACP, UCP, Visa, Mastercard, PayPal, Stripe, x402; UPI agent profiles, UPI Circle, Reserve Pay, RBI e-mandates; PSD2/PSD3, UK and US rules; choosing a rail |
| `pax-copy` | Voice and tone for agent payments, patterns and length limits per surface, how to use the copy library |

Plus `schemas/`, `examples/`, `copy/`, `docs/` and [`research/`](research) (the two research reports behind PAX, with sources).

## How rules are sourced

| Tag | Meaning |
|---|---|
| `[REG]` | Law, regulation or payment-scheme rule |
| `[STD]` | Protocol spec or industry guideline |
| `[RES]` | Published research or survey |
| `[PRAC]` | Documented company practice or shipped product |
| `[INF]` | PAX inference from the sources |

PAX comes from two deep-research passes (December 2026) covering agent payment protocols, card networks, NPCI and RBI rules, EU, UK and US regulation, and more than 40 shipped or announced products across shopping, travel and B2B finance. Each reference file ends with a list of gaps. Status words matter: **shipped**, **announced** and **pilot** are used deliberately.

## Help make it better

- **Spotted a wrong or outdated rule?** [Report it](https://github.com/Sthitapragna-009/PAX/issues/new?template=fix-a-rule.yml).
- **Know a rule, product or market we're missing?** [Suggest it](https://github.com/Sthitapragna-009/PAX/issues/new?template=suggest-a-rule.yml). The most wanted gaps are in [CONTRIBUTING.md](CONTRIBUTING.md).
- **Found it useful?** A ⭐ helps other designers find it.

Related:

- [criticalUX](https://github.com/Sthitapragna-009/Critical_UX): UX rules for interfaces where mistakes are expensive (payments, healthcare, civic). PAX goes deep on agents; criticalUX covers the human payment moments underneath.
- [automotive-hmi-ux](https://github.com/Sthitapragna-009/automotive-hmi-ux) and [liqUI9](https://github.com/Sthitapragna-009/liqUI9).

## Credits and licence

Created by **[KSP](https://kspportfolio-one.vercel.app)**, from the PAX case study on agent payments for UPI.

- Code and data specs (`schemas/`, `examples/`, `copy/*.json`, `scripts/`): [MIT](LICENSE)
- Written guidance (skills, references, docs, research): [CC BY 4.0](LICENSE-docs)

PAX is an independent community project and design guidance, not legal, financial or compliance advice. See [NOTICE.md](NOTICE.md) for trademarks and sources.

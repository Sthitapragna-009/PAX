# What agentic payments will look like in 2027

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md). Status as of 10 Dec 2026. Forecasts are labelled as forecasts; check the links before relying on a date.

Use this file to pick what to design first. It separates what is live, what is in pilot and what is only reported, and names the six patterns most likely to reach real people in 2027.

## The short version

- **Agents will prepare most payments. People or pre-signed rules will release them.** Full autopilot for money stays rare. The most common shape will be one approval, or a narrow rule such as a budget, a merchant, a time window or a target price [INF].
- **Trust is the bottleneck, not technology.** Three in four US, UK and Canadian adults are uncomfortable letting an agent pay on its own, even with limits (Forrester, survey fielded April 2026) [RES]. Mastercard projects one in 10 consumers routinely using agents to buy by 2030, not 2027 [PRAC] ([Mastercard](https://www.mastercard.com/europe/en/news-and-trends/press/2026/september/new-trust-and-intelligence-services.html), 30 Sep 2026).
- **Businesses move first.** Forrester expected B2B to adopt agentic payments before consumers, starting with invoice matching, reconciliation and dispute handling [RES] ([Forrester](https://www.forrester.com/blogs/predictions-2026-payments-innovation-takes-root-but-dont-expect-overnight-change)).
- **The agent and the money live in different apps.** The agent sits in an AI app (ChatGPT, Gemini, Claude) or a browser. Approval, limits and receipts sit in the wallet, bank or UPI app: the trusted surface (`model.md` §2) [PRAC].
- **Business surveys are more bullish than consumer data.** Three-quarters of 500 large e-commerce businesses expect agentic transactions to matter to them by the end of 2027 [RES] ([Nuvei](https://www.nuvei.com/apps/2027-payment-trends)). Treat that as intent, not adoption.

## Live, pilot or reported (Dec 2026)

| Thing | Status | Source |
|---|---|---|
| Mastercard Agent Pay | Live for US cardholders (Citi and U.S. Bank first, Oct 2025); global rollout from 2026; Agent Pay Trust Framework added Sep 2026 | [Digital Commerce 360](https://www.digitalcommerce360.com/2025/10/31/mastercard-agentic-commerce-is-here/); [Mastercard](https://www.mastercard.com/europe/en/news-and-trends/press/2026/september/new-trust-and-intelligence-services.html) [PRAC] |
| Visa Intelligent Commerce Connect | Pilot with select partners (Apr 2026); puts merchant catalogues inside AI platforms | [Visa](https://corporate.visa.com/en/sites/visa-perspectives/press-releases/visa-intelligent-commerce-connect-ai-shopping-for-businesses.html) [PRAC] |
| Google AP2 v0.2 | Open spec, contributed to the FIDO Alliance | pax-rails `protocols.md` [STD] |
| ChatGPT, Gemini and Claude paying on UPI | Pilots: OpenAI with Razorpay (Oct 2025), a Gemini demo with Google Pay and BigBasket (GFF 2025), Anthropic's Claude for groceries and food (Feb 2026) | [Business Today](https://www.businesstoday.in/technology/news/story/npci-anthropic-test-ai-driven-shopping-pilot-using-upi-payments-516761-2026-02-18); pax-rails `india-upi.md` §8 [PRAC] |
| UPI Reserve Pay, UPI Circle | Live | pax-rails `india-upi.md` [PRAC] |
| Pine Labs P3P on UPI | Reported live (Jun 2026): one upfront authorisation, then the agent pays | [Forkast](https://forkast.news/india-eyes-ai-driven-upi-payments-as-npci-weighs-agent-protocol/) [PRAC] |
| Ask Google Pay (India) | Live (Jul 2026), opt-in, answers questions about your own UPI spending. It does not pay | [Shopifreaks](https://www.shopifreaks.com/google-launches-ask-google-pay-a-gemini-chatbot-that-breaks-down-upi-spending-in-10-indian-languages-alongside-an-sbi-card/) [PRAC] |
| NPCI Unified Agent Protocol | Reported, not launched; GFF 2026 launched other AI platforms instead | pax-rails `india-upi.md` §7 [PRAC] |

## The six patterns to design for in 2027

Each pattern names its mode and level (`model.md`), the flow file and the rules that carry it.

### 1. Checkout in the chat, approval in the wallet

The agent finds the item and builds the cart in the AI app. The person approves once on the wallet, bank or UPI app, which shows the exact total, the seller and the payment method. **Copilot · L2.** Flow: `b2c-and-d2c-shopping.md`. Rules 1, 3, 5.
Why 2027: card networks are building exactly this on-ramp, with catalogues discoverable inside AI platforms [PRAC] (Visa Intelligent Commerce Connect).

### 2. One approval, many merchants

A trip, an event night or a house move: the agent holds a flight, a hotel and a cab, and the person approves one held total. Each part keeps its own refund terms and clock. **Copilot or operator · L2.** Flow: `travel-itineraries.md`. Rules 8, 9, 10.
Why 2027: Mastercard's trust signals are designed so that several purchases from one approval don't look like fraud to banks [PRAC] ([Mastercard](https://www.mastercard.com/europe/en/news-and-trends/press/2026/september/new-trust-and-intelligence-services.html)).
India: a total over the ₹5,000 agent cap hands over to the UPI PIN for that total; never split it to fit [REG, secondary] [INF].

### 3. A budget, not a blank cheque

Routine, low-value repeats (groceries, rides, refills) run from money set aside for one merchant and a time window: a Reserve Pay block, an agent token with a budget, a scoped card. The agent pays inside it and notifies after; anything outside it asks. **Delegated · L3.** Flows: `b2c-and-d2c-shopping.md` (grocery re-order), `bookings.md` (rides). Rules 3, 7, 11.
Why 2027: India's planned agent framework names low-value, high-frequency orders as its first use [PRAC, reported] ([Inc42](https://inc42.com/buzz/npci-to-launch-agentic-payments-on-upi-report/)); Reserve Pay and P3P already work this way [PRAC].

### 4. Watch, then buy, with an undo window

A target price or a restock rule. The agent buys when the condition is met, then gives a cancel window (Amazon Auto Buy: 24 hours) or confirms the total first (Google's price-drop "Buy for me"). **Delegated · L3.** Flow: `b2c-and-d2c-shopping.md`. Rules 9, 10, 11.

### 5. Business agents that prepare, and people who release

Invoice matching, purchase requests, agent cards for employees, vendor batches. The agent prepares and explains; approvers release; a document never gives instructions. **Copilot or delegated · L1–L3 by control model.** Flow: `b2b.md`. Rules 6, 7, 12.

### 6. Paying for someone else

A person lets a parent, a child or a helper pay from their account, sometimes through an agent. Forrester's 2027 prediction is that humans paying for other humans will be the surprise winner of the agentic payments hype, because it needs the same provenance and intent checks [RES] ([Forrester](https://forrester.com/blogs/predictions-2027-the-seedlings-of-disruptive-payments-innovation-take-root)). In India, UPI Circle already does this [PRAC]. **Delegated · L3 within the payer's caps, or copilot with the payer approving each request.** Flow: `paying-for-others.md`. Rules 7, 10, 11.

## What will not happen in 2027 [INF]

- **No L4 for money.** No mainstream product lets an agent spend without a limit, a merchant scope or a window.
- **No agent-to-person transfers in India.** UPI agent profiles are merchant-only (OC-201B) [REG, secondary].
- **No single global protocol.** Expect AP2 mandates, network tokens (Visa, Mastercard), ACP checkouts and UPI primitives side by side. Design to the PAX objects and map each rail (pax-rails `choosing-a-rail.md`).

## The screens nobody has shipped yet

These are the design opportunities. No product we found does them well in Dec 2026 [PRAC] [INF].

1. **A receipt that names the agent and the rule** that allowed the payment, with undo, dispute and revoke on it (rule 10; `surfaces.md` receipt).
2. **One place for every standing rule**, across agents and apps, with one-tap revoke (rule 11; `surfaces.md` rules dashboard).
3. **"Who set this limit"** on every limit: person, payer, business, platform, issuer, rail, regulator (rule 7).
4. **A held total for multi-merchant plans** with each part's clock and refund terms (rules 8 and 9).

## Gaps

- The final text of NPCI OC-201B and OC-228 was not read; agent caps come from secondary summaries (pax-rails `india-upi.md`).
- Forecasts above come from analysts and payment companies with an interest in adoption.

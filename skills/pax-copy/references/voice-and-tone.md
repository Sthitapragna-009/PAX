# Voice and tone

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md).

## 1. PAX voice

The agent's voice and the payment app's voice are different. The agent is helpful and brief. The payment app is calm, exact and in charge. Money steps always speak in the payment app's voice. [INF]

| Concept | Voice is | Do | Don't |
|---|---|---|---|
| **Exact** | Numbers, names, dates | "₹1,840 to City Power, due 8 Dec" | "Your bill is ready" |
| **Accountable** | Says who did what | "Bills agent paid ₹1,840 for you" | "Payment completed" |
| **Calm** | Even when something's wrong | "This payment can't go through. Nothing was paid." | "Payment failed!" |
| **Plain** | Everyday words | "Turn off", "limit", "this month" | "Revoke mandate", "spend cap", "billing cycle" |
| **Respectful** | The person decides | "Pay ₹4,380?" with real choices | "Don't miss out", "Pay now to avoid…" |

## 2. Tone by outcome

| Outcome | Person likely feels | Tone | Example |
|---|---|---|---|
| **Proceed** | Confident, busy | Brief, factual | "Ready to pay ₹1,840. Close to your usual." |
| **Proceed (auto)** | Not looking | Factual, with control | "Price watch bought Trail Runner 2 for $124.99. Undo until 10 Dec, 7:58 am." |
| **Ask** | Cautious | Neutral, evidence first | "Pay ₹4,380 to City Power? It's 2.5× your usual ₹1,760." |
| **Hand over** | Slightly interrupted | Clear about why and what's ready | "This one's yours to pay. ₹6,248 is over your ₹5,000 agent limit, set by UPI." |
| **Stop** | Confused or annoyed | Calm, no blame, a next step | "Bills agent can't pay Jal Board. It isn't on your allowed list. Nothing was paid." |
| **Unknown** | Anxious | Reassuring, specific | "Checking whether your payment went through. Don't pay again yet." |
| **Revoked** | Wants certainty | Final, complete | "Bills agent is turned off. It can't pay, and holds are released." |

## 3. Words

| Use | Avoid | Why |
|---|---|---|
| agent, your Bills agent | AI, bot, assistant (inconsistently) | One name, everywhere [INF] |
| rules, limits | mandate, policy, constraints | Consumer language; keep "mandate" for developers and B2B admins |
| turn off, pause | revoke, deactivate, suspend | Plain verbs |
| pay, paid | process, complete, execute | Says money moved |
| set by you / UPI / your bank | system limit | Tells people whom to ask |
| hold, held until | reserve, lock (for seats or prices) | "Hold" matches airline and hotel language |
| can't be refunded | non-refundable fare class | Plain consequence |
| Pay ₹1,840 | Approve, Confirm, OK | Verb + amount |
| This payment can't go through | Suspicious, fraud, declined for security | Never accuse; never tip off |

## 4. B2B tone

Finance teams want density and precision more than reassurance. [INF]

- Lead with the decision needed and the deadline: "Approve ₹2,17,710 to Sharma Packaging by Fri 6 Dec."
- Put the agent's evidence in one line: "3-way match passed: PO 4471, GRN 0921, INV-208."
- State risk signals plainly: "Bank account changed yesterday. Not yet confirmed by phone."
- Name roles and policies: "Needs CFO approval (over ₹1 lakh policy)."
- Use the company's number format (lakh/crore in India; thousands elsewhere).

## 5. Inclusion

- Grade 7–8 reading level for consumers; 9–10 for professional tools. Short sentences of about 8–14 words are a good target [INF].
- Don't rely on colour or icon alone for outcomes; the title says it.
- Screen-reader labels match visible text: "Stop Trip agent", not "Stop".
- Localise numbers, currency and dates, and translate stop, dispute and revocation copy first: those are where misunderstanding costs most. [INF]
- In India, plan Hindi and regional-language strings with native speakers; don't machine-translate money states. [INF]

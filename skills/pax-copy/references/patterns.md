# Copy patterns by surface

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see pax-core SKILL.md).

Keys refer to `copy/strings.en.json`. Placeholders in `{braces}`.

## Length limits

| Element | Limit | Example |
|---|---|---|
| Agent badge | 4 words | "Prepared by Bills agent" |
| Interrupt title | 45 characters | "This one's yours to pay" |
| Interrupt body | 1–2 sentences, 140 characters | "₹6,248 is over your ₹5,000 agent limit, set by UPI." |
| Button | 2–5 words, verb + amount | "Pay ₹6,248 with PIN" |
| Step label (agent at work) | 60 characters, past tense when done | "Picked the cheapest of 14 fares" |
| Step detail | 80 characters | "FlyRight 07:10 · ₹6,248" |
| Explanation line | 140 characters | "Close to your usual ₹1,760. Saved biller, under your ₹5,000 limit." |
| Push notification | Title 45 + body 90 characters | "Bills agent paid ₹1,840" / "City Power · within your rules · Undo isn't available for bills" |

## 1. Agent badge — `surface.agent.*`

- "Prepared by {agent}" on proposals; "{agent} is acting for you" on working screens; "Paid by {agent} for {principal}" on receipts.
- The badge is a distinct shape and colour from the app's own UI, so people can tell agent-made content apart. [INF]

## 2. Set rules — `surface.rules.*`

Pattern: **label → value → who set it**.

```
Up to   ₹5,000 a payment   set by UPI
        ₹10,000 a month    set by you
```

- The final button names the authentication: "Turn on with UPI PIN".
- Hint under locked limits: "You can set a lower limit, not a higher one."
- Pre-tick asks, never payments.

## 3. Proposal — `surface.proposal.*` + `reason.within_rules`

Pattern: **badge · payee · total · one-line why · checks · source · one button · one way out**.

- The explanation answers "why this, why now" with evidence: "Close to your usual ₹1,760."
- Checks are short noun phrases: "Saved payee", "Under your ₹5,000 limit", "₹8,160 left this month".

## 4. Agent at work — `surface.work.*`

- Title: "{agent} is working". Progress: "Step 3 of 4".
- Steps in past tense with a reason: "Searched 6 airlines · Non-stop only, as you asked".
- Money steps are marked and phrased as the person's: "Your turn: pay ₹6,248 by PIN".
- Stop says its effect: "Stopping releases the seat hold."
- Live view note when hidden: "Live view hidden while you type".

## 5. Interrupts — `reason.*` + `surface.handover.*`

Pattern: **what's needed (title) · why, with the number and who set the rule (body) · the action (button) · the way out · what happens if you do nothing**.

| Outcome | Title shape | Example |
|---|---|---|
| Hand over | "This one's yours to pay" / "Confirm it's you" | Body names the limit and who set it |
| Ask | A question with the amount: "Pay ₹4,380 to City Power?" | Body gives the evidence |
| Stop | "{agent} can't …" | Body ends with "Nothing was paid." |

## 6. Notifications

- Title starts with the agent and the money: "Bills agent paid ₹1,840", "Trip agent needs you", "Bills agent can't pay Jal Board".
- Body: who, under which rule, and the next step or undo.
- Every notification about a payment has a "Turn off {agent}" action. [INF]
- Pre-debit notices (India e-mandates) say amount, date and how to skip this one. [REG; see pax-rails]

## 7. Receipt — `surface.receipt.*`

```
Paid ₹1,840 to City Power
Paid by Bills agent for Asha · approved with your tap
Allowed by: saved biller, under your ₹5,000 limit
Reference UTR 634812345678
₹8,160 left of ₹10,000 this month
[Report a problem]  [Turn off Bills agent]
```

Dispute reasons people can pick: "My agent bought the wrong thing", "My agent wasn't allowed to buy this", "I didn't receive it", "I was charged twice".

## 8. Rules dashboard — `surface.dashboard.*`

- Row: agent · spend of limit this period · ends · Pause · Turn off.
- Empty state: "No agents can pay for you. Set one up when you're ready."
- After turning off: "Bills agent is turned off. It can't pay, and holds are released."

## 9. B2B — `b2b.*`

- Approval request title: "Approve {amount} to {vendor} by {due}".
- Evidence line from the agent, then risk signals, then policy: "Needs CFO approval (over ₹1 lakh)".
- Never "The AI approved". The agent "prepared" or "recommended"; people "approved".

## 10. Bookings and travel — `travel.*`, `booking.*`

- Show the earliest clock that matters: "Price held · 18:42 left".
- Separate "seat held" from "price guaranteed" when they differ: "Seat held until 9:40. Price not guaranteed."
- Before paying the first part of a multi-part trip, state the failure plan and its cost.
- Hold fees: "₹499 to hold this fare. Not refundable." Never "deposit" for a fee that isn't returned.

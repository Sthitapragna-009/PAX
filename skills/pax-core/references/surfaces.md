# The five surfaces

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see SKILL.md).

Every agentic payment product needs these five surfaces. Each lists its anatomy, states, a text wireframe and do/don't. Copy keys refer to `copy/strings.en.json`.

---

## 1. Set rules (mandate setup)

Covered in `mandates.md`. Anatomy: agent identity · scope · limits with "set by" · ask/hand-over conditions · payment method · end date · how to stop · authenticated primary button.

---

## 2. Proposal (approval card)

What the agent prepared, on the trusted surface, ready for one decision. Data: `payment-intent` + `decision`.

```
✦ Prepared by your Bills agent                         [agent badge]
City Power ✓ verified                        Electricity · due 8 Dec
₹1,840                                       [total: largest number]
Close to your usual ₹1,760.                  [one-line explanation]
▁▃▂▅  Sep Oct Nov Dec                         [evidence, optional]
✓ Saved biller   ✓ Under your ₹5,000 limit   ₹8,160 left this month
Pays from State Bank •••• 4417                              Change
[        Pay ₹1,840        ]                 [primary: verb + amount]
            Not now                          [one way out]
```

| Element | Rule | Source |
|---|---|---|
| Agent badge | Name the agent; distinct shape and colour from human UI | FCA expects firms to tell customers when an agent acts (Nov 2026) [REG, UK; see pax-rails] |
| Payee | Verification result shown with its own icon and words | [INF], as in the sibling [criticalUX](https://github.com/Sthitapragna-009/Critical_UX) payee rules |
| Total | Largest number; fees itemised; FX labelled | [INF], as in [criticalUX](https://github.com/Sthitapragna-009/Critical_UX) money-flows |
| Explanation | One sentence: what, why, which rule (max 140 characters) | [INF] |
| Checks | The rules that passed, each with its limit and who set it | [INF] |
| Refund terms | One sentence, before the button, when not fully refundable | Google's hotel flow shows the cancellation policy step before Google Pay [PRAC] |
| Primary action | Verb + amount: "Pay ₹1,840". Opens authentication if needed | [INF] |
| Way out | "Not now" keeps the bill; doesn't cancel the mandate | [INF] |

**States**: ready · changed since you agreed (`price_changed`) · expired · paying · paid · failed · unknown ("Checking whether it went through. Don't pay again yet.").

Don't: show two primary buttons; hide fees behind "details"; pre-select a credit option; use "Approve" without the amount.

---

## 3. Agent at work

For operator mode and any long task. Data: `agent-run`.

```
✕   ✦ Trip agent is working                       [mode always visible]
Booking DEL → BLR · Sun 14 Dec · non-stop
∿∿∿∿∿∿∿∿──────────  Step 3 of 4                  [progress]
✓ Searched 6 airlines           Non-stop only, as you asked
✓ Picked the cheapest of 14     FlyRight 07:10 · ₹6,248
◉ Holding seat 12A              Price locked · 18:42 left   [clock]
○ Your turn: pay ₹6,248 by PIN  Over ₹5,000, so it hands over
┌ ● Live  flyright.example · seat map ┐                   [live view]
└─────────────────────────────────────┘
[  ■ Stop  ]   [ ✋ Take over ]                   [always present]
```

| Element | Rule | Source |
|---|---|---|
| Mode marker | A persistent mark that an agent is acting: badged tab, tab group, glow, header chip | Gemini auto browse badges the controlled tab with a cursor and sparkle; Claude uses a separate tab group; Opera Neon a glow [PRAC] ([9to5Google](https://9to5google.com/2026/01/28/chrome-gemini-auto-browse/)) |
| Plan | Show the plan before starting when the task can spend money; "Approve plan" / "Make changes" | Claude in Chrome and Gemini auto browse use plan cards [PRAC] |
| Step list | Past tense when done, with a reason; mark steps that touch money | [INF] |
| Clocks | Hold expiry, price guarantee, payment deadline; show the earliest that matters | Duffel offers carry three separate clocks [STD; see pax-flows travel] |
| Live view | Where the agent is and what it's clicking; hide fields while the person types secrets | OpenAI's legacy agent paused screenshots during takeover [PRAC] |
| Needs-you | A banner or notification with one button that opens the interrupt | Gemini's "Check your task" [PRAC] ([Chrome Help](https://support.google.com/chrome/answer/16821166)) |
| Stop | One tap, no confirm; say what it does to holds and carts | [INF] |
| Take over | Hand control to the person; "Give back" resumes | Gemini "Take over task" → "Resume" [PRAC] |

**Why supervise execution, not only plans**: in a CHI 2025 study with 248 participants, editing plans did not improve calibrated trust; involvement during execution helped more consistently [RES] ([He, Demartini & Gadiraju](https://repository.tudelft.nl/file/File_2ec586e0-3350-46b3-8a33-86d7f8c5041f)).

**States**: planning · working · needs you · paused · taken over · stopped · completed · failed.

---

## 4. Hand over / ask (the interrupt)

The moment the agent stops and the person decides. Data: `decision` with `outcome` hand_over or ask.

```
Hand over                                   Ask
───────────────────────────────            ───────────────────────────────
This one's yours to pay                    Pay ₹4,380 to City Power?
₹6,248 is over your ₹5,000 agent           It's 2.5× your usual ₹1,760.
limit (set by UPI).                        ▁▂▁█  Sep Oct Nov Dec
Seat held · 18:42 left                     
[ Pay ₹6,248 with PIN ]                    [ Pay ₹4,380 ]  [ Check the bill ]
  Let the hold go                             Not now
If you do nothing, the hold ends           If you do nothing, nothing is paid.
at 9:40 and nothing is paid.
```

- **One reason in the headline**, others listed. [INF]
- **Say what happens if the person does nothing.** Holds lapse; nothing is paid. [INF]
- **Hand over opens the trusted surface** with the payment pre-filled; the person authenticates there. [STD, AP2 trusted surface]
- **Ask gives real choices**, including a safe one that isn't "Cancel". [INF]
- **Deliver it where the person is**: in-app banner if present; push notification if not; for B2B, the approver's inbox and the team's chat tool [INF].

---

## 5. Receipt and control

### Receipt

```
✓ Paid ₹1,840 to City Power
Paid by Bills agent for Asha · approved with your tap · 9:02
Allowed by: saved biller, under your ₹5,000 limit (rules v3)
UTR 634812345678 · State Bank •••• 4417
₹8,160 left of ₹10,000 this month
[ Report a problem ]   [ Turn off Bills agent ]
```

| Element | Rule |
|---|---|
| Who paid for whom | "Paid by <agent> for <person>" in the receipt, notification and statement [INF] |
| How approved | Tap, PIN, passkey, auto within rules, approvers |
| Which rule allowed it | The mandate rule in plain words + version. No shipped product does this yet [INF] |
| Reference | Rail reference the bank can trace (UTR, ARN, order ID) |
| Undo / cancel | Only if real, with the deadline: Amazon Auto Buy gives 24 hours free cancellation [PRAC] |
| Dispute | Agent-specific reasons: "My agent bought the wrong thing", "My agent wasn't allowed to buy this" [INF] |
| Revoke | One tap, from here |

### Rules dashboard

```
Agents that can pay                                   Settings → Agents
Bills agent      ₹1,840 of ₹10,000 this month   ends 1 Jun   [Pause] [Turn off]
Trip agent       Hands over every payment       ends 31 Dec  [Pause] [Turn off]
Price watch      Trail Runner 2 under $130      bought 9 Dec [Undo until 10 Dec]
```

- Every active mandate, across merchants and agents, with spend, limits, end date, pause and revoke. [INF]
- B2B adds per-agent budgets, an activity feed with filters, policy owners and a kill switch (pax-flows `b2b.md`).
- This is the most open opportunity in the market: no shipped consumer product has it (December 2026). [INF, from research]

## Gaps

- No official documentation describes a structured agent-purchase receipt from the major AI hosts; receipts today come from merchant emails and wallet history.
- Visual specs of "agent is working" indicators are rarely documented beyond help-centre text.

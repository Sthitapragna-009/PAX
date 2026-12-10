---
name: pax-copy
description: UX writing for AI agents that pay. Voice and tone for agentic payments, tone by decision outcome (stop, hand over, ask, proceed), patterns for agent badges, mandate setup, approval cards, live agent status, interrupts, receipts, undo, dispute and revocation, B2B approvals, bookings and travel holds, and how to use the PAX copy library (copy/strings.en.json) with placeholders filled from decision data. Use whenever you write or review interface text, notifications or messages for an agent that finds, prepares or makes payments, in any business model.
---

# pax-copy

When an agent spends money, every word either builds or breaks trust. The person is often not looking, often on a lock screen, and often deciding in seconds. This skill is how PAX writes for that moment.

Load **pax-core** first. The strings live in the repo's `copy/strings.en.json`; every reason code from `schemas/reason-codes.json` has a title, a body and up to two actions there.

## How to use this skill

1. **Find the outcome and reason code** from the decision (`decision.reasons[0].code`).
2. **Take the string** from `copy/strings.en.json` → `reason.<code>`; fill placeholders from `reasons[].params`, the intent and the mandate.
3. **Adjust tone** with `references/voice-and-tone.md`; check length and patterns with `references/patterns.md`.
4. **Read it on a lock screen**: does the title alone say what happened and what to do?

| Reference | Load it for |
|---|---|
| `references/voice-and-tone.md` | PAX voice, tone by outcome and by emotional state, words to use and avoid |
| `references/patterns.md` | Patterns and length limits per surface: badge, setup, proposal, working status, interrupts, notifications, receipts, B2B, travel |

## The rules that matter most

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]**.

1. **Name the agent every time it acts.** "Bills agent paid ₹1,840", never "We paid" or "Paid". UK FCA expects firms to tell customers when an agent acts. [REG/INF]
2. **Lead with what happened to the money**: paid, not paid, waiting for you. [INF]
3. **One reason per headline.** Others go in the body or a list. [INF]
4. **Buttons are verb + amount**: "Pay ₹1,840", "Pay ₹6,248 with PIN". Never "OK" or "Continue" on a money step. Use "Approve {amount} to {vendor}" only for B2B approvers releasing someone else's request. [INF]
5. **Say who set the limit**: "set by UPI", "set by you", "set by Acme Finance". [INF]
6. **Say what happens if the person does nothing.** [INF]
7. **No blame, no fraud talk.** "This payment can't go through", never "Suspicious activity" or "fraud". [INF]
8. **Real clocks only.** "Seat held · 18:42 left" only if the hold is real; no fake urgency. Never call a non-refundable fee a deposit (FTC v. Hopper, July 2026). [REG]
9. **Undo only if it's true**, with the deadline. [INF]
10. **Plain language**: grade 7–8, 8–14 words per sentence, sentence case, numerals, no "agentic", "mandate" or "token" in consumer UI. [RES/INF]

This skill is design guidance, not legal advice. Legal disclosures need review by your compliance team in each market.

# The PAX model

Source types: **[REG]** · **[STD]** · **[RES]** · **[PRAC]** · **[INF]** (see SKILL.md).

## 1. Two halves

| Half | Who it serves | What you design |
|---|---|---|
| **Agentic UX** | The person or business | Mandates, limits, explanations, approvals, live status, Stop, receipts, revocation |
| **Agent experience (AX)** | The agent | Typed values, stable IDs, verified payees, explicit states and errors, checkout APIs, agent identity |

"Agent experience" was coined by Netlify CEO Mathias Biilmann in [Introducing AX: Why Agent Experience Matters](https://biilmann.blog/articles/introducing-ax/) (28 Jan 2025) for the experience AI agents have as users of a product [PRAC]. PAX applies it to payments.

## 2. Five actors

| Actor | Role | Design rule |
|---|---|---|
| **Principal** | The person or business whose money it is | Sets the mandate; can always pause, stop and revoke |
| **Agent** | Searches, compares, holds, prepares, sometimes pays | Always named in the UI and on receipts; never approves its own payments; never counts as a second approver [INF] |
| **Policy engine** | Deterministic rules in the payment app or bank, outside the AI model | Produces the decision (stop, hand over, ask, proceed) from the mandate and rail limits. The model cannot edit it [INF] |
| **Merchant / payee** | Who gets paid; usually merchant of record | Owns returns, refunds and support unless the product says otherwise. Google's hotel booking flow states the partner, not Google, is the seller [PRAC] |
| **Rail / issuer** | UPI, card network, bank transfer, wallet, stablecoin | Sets hard limits and authentication. Show its limits as "set by UPI" or "set by your bank" [INF] |

### The trusted surface

Approval happens on a surface the agent does not control: the payment app, wallet, bank app or OS payment sheet. AP2 v0.2 (April 2026) names this the trusted surface and says the agent must not operate it [STD]. Copilots may show a proposal in chat, but the money step opens the trusted surface. [INF]

## 3. Three operating modes

| Mode | Where the agent works | What the person approves | Must-have trust device |
|---|---|---|---|
| **Copilot** | In a chat or inside the payment app | Each purchase: one exact basket, payee and total | Total and payee shown before the tap; one primary action |
| **Operator** | On websites or apps, visibly, in a browser or virtual machine | The last step, usually payment, after watching the work | Live step list, holds with clocks, Stop and Take over, controlled-tab marker |
| **Delegated** | In the background, on a schedule or a trigger | The rules, once | Hard limits, notice before and after, an undo window, a rules dashboard |

What shipped by December 2026 [PRAC]:

- **Copilot**: Google AI Mode and Gemini "Buy" with a review-your-order page paid by Google Pay; Perplexity Instant Buy with PayPal; Razorpay and NPCI UPI payments inside ChatGPT (pilot from Oct 2025) and Claude (from Feb 2026).
- **Operator**: Gemini in Chrome auto browse (Jan 2026) with a badged tab, "Check your task" banner and "Take over task" at payment ([Chrome Help](https://support.google.com/chrome/answer/16821166?hl=en)); Browse with Copilot in Edge, which cannot use wallet or saved passwords.
- **Delegated**: Amazon Auto Buy (buys at a target price, notifies, 24-hour free cancellation); Google "Buy for me with GPay" (confirms the total first, buys only at or below it) ([Google Pay Help](https://support.google.com/googlepay/answer/16421147)).

ChatGPT's in-chat Instant Checkout launched in Sep 2025 and was scaled back in March 2026; checkout moved to merchant apps and sites [PRAC].

## 4. Autonomy levels

| Level | Name | The agent… | Money moves when | Typical mode |
|---|---|---|---|---|
| **L0** | Suggest | finds options | the person pays themselves | any |
| **L1** | Prepare | fills the cart or payment | the person completes it with authentication | operator, B2B |
| **L2** | Propose | presents one ready payment | the person taps once | copilot |
| **L3** | Act within rules | pays inside a standing mandate | automatically, with notice and undo | delegated |
| **L4** | Act freely | pays with no mandate | never: PAX does not support L4 for money | — |

Levels can differ by step inside one flow: an operator can be L3 for searching and L1 for paying. Show the level per step where it changes. [INF]

In B2B, the same scale appears as three control models [PRAC, from Ramp, Brex, Tipalti and Coupa product docs, 2025–2026]:

| Control model | Agent's permissions | PAX level |
|---|---|---|
| Agent prepares, human approves | Read and draft; humans approve and release | L1–L2 |
| Agent with its own credential | A card or token scoped to merchant, amount and time | L2–L3 |
| Agent acts as the user | Inherits a person's permissions | Avoid for payments: it hides who acted [INF] |

## 5. The decision ladder

See `decision-ladder.md`. In one line: the policy engine checks **stop → hand over → ask → proceed** and the first match wins.

## 6. The five surfaces

See `surfaces.md`.

1. **Set rules**: the mandate.
2. **Proposal**: the approval card.
3. **Agent at work**: live status and control.
4. **Hand over / ask**: the interrupt.
5. **Receipt and control**: receipt, undo, dispute, revoke, and a rules dashboard.

## 7. The PAX rules

Each rule names the UX principle it comes from.

| # | Rule | Principle | Agent | Person |
|---|---|---|---|---|
| 1 | Explain every move in one line | Visibility of system status | logs a reason code | decides in seconds |
| 2 | Label every value for the AI | Accessibility, for machines | reads, never guesses | sees a clean screen |
| 3 | Show the limit next to the action | Constraints | stops at the edge | knows what will happen |
| 4 | Make Stop one big tap, always | User control, Fitts's law | halts at once | dares to delegate |
| 5 | Approve on a surface the agent can't touch | Trusted surface | can't approve itself | knows where money moves |
| 6 | Rules live outside the model | Separation of concerns | can't widen its scope | gets predictable outcomes |
| 7 | Say who set each limit | Mental models | reports the right blocker | knows whom to ask |
| 8 | Never split, never stack | Error prevention | can't game limits | sees one honest total |
| 9 | Every clock is visible | Honest time pressure | works to real deadlines | isn't rushed by fake ones |
| 10 | Receipts name the agent and the rule | Accountability | leaves an audit trail | can trace and dispute |
| 11 | Revoke in one tap from anywhere | Reversibility | loses access instantly | feels safe to start |
| 12 | Document text is data, not instruction | Security | ignores injected orders | isn't defrauded via an invoice |

Sources for the rules are in the other reference files; rules 1–4 and 6–12 are PAX inferences [INF] built on the evidence in `trust-and-evidence.md`; rule 5 follows AP2 [STD].

## 8. How PAX maps to the protocols

| PAX object | AP2 v0.2 | ACP | UPI (India) |
|---|---|---|---|
| Mandate | Open checkout or payment mandate (constraints the user signs; human not present) | Delegated payment allowance (one-time, max amount, merchant, expiry) | Agent profile under UPI Circle delegation; Reserve Pay block |
| Payment intent | Closed checkout mandate (one exact cart) | Checkout session | Collect request / intent |
| Decision | — (PAX layer) | `authentication_required` maps to hand over | PIN for partial delegation or over-limit maps to hand over |
| Receipt | Signed checkout and payment receipts | Order with `adjustments[]` | UTR and transaction history |

Details and sources in pax-rails `protocols.md` and `india-upi.md`.

## 9. Flow template

Every flow in pax-flows uses this shape, so teams can compare flows across business models:

```
## <Flow name>
Model     B2C | D2C | B2B | B2B2C | marketplace
Mode      copilot | operator | delegated      Level  L1–L3      Typical rail  …
Actors    principal, agent, policy engine, merchant of record, rail
Mandate   what the principal sets up (schema fields)
Happy path       numbered steps, each tagged [agent] [engine] [person] [merchant] [rail]
Decision points  which reason codes can fire, and where
States to design every state, not just success
Failure and edge cases, each with the PAX response
Copy keys        strings used from copy/strings.en.json
Data objects     schemas used
Shipped examples with dates and tags
Sources
```

## Gaps

- No shipped product publishes its full agent decision logic; the ladder is a PAX proposal.
- No long-term field data yet on which mode people trust for which purchase sizes.

# PAX copy library

Ready-to-use interface strings for agentic payments, keyed to the PAX data model.

- `strings.en.json`: English. Every reason code in `schemas/reason-codes.json` has a `title`, a `body` and up to two actions (`primary`, `secondary`) under `reason.<code>`. Surface strings live under `surface.*`; flow-specific strings under `b2b.*`, `commerce.*`, `subs.*`, `booking.*`, `travel.*` and `proxy.*` (paying for someone else).
- Placeholders in `{braces}` come from `decision.reasons[].params`, the payment intent, the mandate or the receipt.

## Use it

```js
import strings from "./strings.en.json" with { type: "json" };

const fill = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? `{${k}}`);
const reason = decision.reasons[0];
const t = strings.reason[reason.code];

title.textContent = fill(t.title, { ...reason.params, agent: "Bills agent", payee: "City Power" });
body.textContent  = fill(t.body,  reason.params);
primaryBtn.textContent = fill(t.primary, reason.params);
```

`scripts/check.mjs` fails if a reason code has no string or a string has no reason code.

## Voice in one line

Exact, accountable, calm, plain, respectful. Name the agent, lead with what happened to the money, one reason per headline, buttons are verb + amount, say who set the limit and what happens if the person does nothing. Full guide: `skills/pax-copy`.

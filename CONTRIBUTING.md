# Contributing to PAX

Thanks for helping people stay in charge of money that AI agents can spend.

## Ground rules

1. **Every rule needs a source and a tag.** Link the primary source where possible (the spec, scheme circular, regulation, study or company's own docs) and tag it: `[REG]` law, regulation or scheme rule, `[STD]` protocol or guideline, `[RES]` published research, `[PRAC]` documented company practice or shipped product, `[INF]` PAX inference. Secondary summaries are fine when the primary isn't reachable; say so.
2. **Say shipped, announced or pilot.** Agent payments move fast. Give the date and the status.
3. **Paraphrase, never paste.** Your own words; keep published numbers. Short quotations only where wording matters.
4. **Mark what you didn't verify.** "Not verified" beats a confident wrong rule.
5. **No brand assets.** No logos, card-network marks, proprietary fonts, brand palettes or screenshots.
6. **Keep the vocabulary.** Use the PAX terms: principal, agent, policy engine, mandate, copilot / operator / delegated, L0–L4, stop / hand over / ask / proceed, and reason codes from `schemas/reason-codes.json`.

## Where things go

| Change | Location |
|---|---|
| Framework: actors, modes, ladder, surfaces, AX, trust, audit | `skills/pax-core/references/` |
| A business model or use-case flow | `skills/pax-flows/references/` (follow the flow template in `pax-core/references/model.md` and existing files) |
| A protocol, rail or country's rules | `skills/pax-rails/references/` |
| Wording rules | `skills/pax-copy/references/` |
| Strings | `copy/strings.<locale>.json` |
| Data model | `schemas/` plus a worked example in `examples/` |

Keep each `SKILL.md` short: the most important rules and a routing table. Detail belongs in references.

## Adding a reason code

1. Add it to `schemas/reason-codes.json` under the right outcome, with a one-line meaning.
2. Add it to the `reason.code` enum in `schemas/common.schema.json`.
3. Add `title`, `body` and actions to `copy/strings.en.json` under `reason.<code>`.
4. Add a row to the table in `skills/pax-core/references/decision-ladder.md`.
5. Run `npm install && node scripts/check.mjs`.

## Adding a language

Copy `copy/strings.en.json` to `copy/strings.<locale>.json` and translate with a native speaker. Translate stop, dispute and revocation strings first. Keep placeholders unchanged.

## Most wanted

- Primary NPCI circular text for UPI agent profiles and Reserve Pay
- Agent flows for payroll, insurance and marketplace seller payouts
- Receipts and post-purchase screens from shipped agent products
- Studies of real (not simulated) agent payments, and trust research with Indian users
- Hindi and regional-language copy

## Pull requests

Describe what changed, link the sources, and say which claims you checked against a primary source.

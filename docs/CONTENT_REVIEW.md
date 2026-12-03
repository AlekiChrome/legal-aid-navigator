# Content review

Every message a resident can receive lives in `src/lib/i18n/messages.ts`. Nothing residents read is generated on the fly.

## Before any message goes live

1. **Plain English first.** One idea per message, about a 6th-grade reading level, no legal terms without a short explanation.
2. **Legal accuracy.** A partner attorney confirms it gives information, not advice, and that any rights or deadlines are stated correctly with a source.
3. **Resident review.** The Resident Advisory Board reads it aloud and tests it on a phone.
4. **Translation.** A fluent community reviewer translates or checks the translation. Machine translation can be a first draft only.
5. **Record it.** Update `REVIEW_STATUS` in `messages.ts` with who reviewed it and when.

## Current status

| Language | Reviewed by | Date |
| --- | --- | --- |
| English | Not yet reviewed | |
| Spanish | Not yet reviewed (draft) | |

Listing summaries in `data/listings.json` follow the same rule: the organization confirms its own description.

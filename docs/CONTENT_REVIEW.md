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
| Chinese (Simplified) | Not yet reviewed (draft) | |

Listing summaries in `data/listings.json` follow the same rule: the organization confirms its own description.

## Chinese (Simplified)

The Chinese text is a first draft and must not go live until a fluent reviewer from the community it serves has checked it. Sunset Park's Chinese community includes Mandarin and Fujianese speakers who mostly read Simplified characters, and longtime Cantonese speakers who often read Traditional. So:

- **Who should review:** at least one Mandarin-speaking reviewer from Brooklyn (ideally someone who also speaks Fujianese), recruited through a partner such as a Sunset Park community organization, and paid like other resident advisers.
- **What to check:** every message in `messages.ts`, every label in `ui.ts`, the checklists in `prepare.ts`, and the `zh` text of every listing in `data/listings.json`. Pay special attention to legal terms: 驱逐 (eviction), 公平听证 (Fair Hearing), 律师权利 (Right to Counsel), and the warning about "notarios".
- **Keywords:** confirm that 停止, 菜单, 更多, 准备, 电话 and 跳过 are what people would naturally text.
- **Next:** add Traditional Chinese (繁體中文) as its own language once Simplified is reviewed. Most of it can be converted, then checked by a Cantonese-speaking reviewer.

# Brooklyn Legal Aid Navigator

A text-first guide that connects Brooklyn residents with free legal aid in their language. Every referral cites its source and shows when it was last checked.

It works over **SMS, WhatsApp and the web**. It asks a few plain questions (language, a safety check, the problem, a ZIP code) and returns 1 to 3 organizations to call. It **never gives legal advice**: every reply comes from reviewed, prewritten text and a verified directory record.

> Status: v1 in development. The seed directory is imported from public sources and is **not yet phone-verified**. Don't point real residents at it until the verification round and content review are done.

## Why it's built this way

- **Trust over cleverness.** The core is a rules-based conversation over a small, hand-verified directory. No model writes what residents read.
- **Every answer is cited and dated.** No source, no recommendation. Listings not checked by phone in 90 days are hidden automatically.
- **Almost no personal data.** Phone numbers are stored only as salted hashes, sessions expire after 24 hours, and message text is never saved.
- **Always a path to a person.** Emergency and court-in-2-days paths come first, and every conversation ends with a number to call.
- **Partners can fix their own listings.** A "Report a problem" link on every listing, and reports of a wrong phone or address pause the listing until it's re-checked.

## What's here

| Area | Where |
| --- | --- |
| Conversation engine (pure, fully tested state machine) | `src/lib/conversation/engine.ts` |
| Keyword classifier, English and Spanish | `src/lib/conversation/classify.ts` |
| All resident-facing messages, per language | `src/lib/i18n/messages.ts` |
| Directory data, schema, freshness rules | `data/listings.json`, `src/lib/directory/` |
| SMS and WhatsApp webhook (Twilio, signature-checked) | `src/app/api/sms/route.ts` |
| Web chat | `src/app/page.tsx`, `src/components/Chat.tsx` |
| Public directory with sources and dates | `src/app/directory/page.tsx` |
| Corrections from partners and residents | `src/app/report/[id]`, `src/app/api/corrections` |
| Published limitations | `src/app/limitations/page.tsx` |
| Partner update links (private, per organization) | `src/app/partner/[id]`, `scripts/partner-links.ts` |
| "Was this helpful?" (anonymous counts) | `src/components/Feedback.tsx`, `src/lib/store/feedback.ts` |

## Run it locally

Requires Node 22.

```bash
npm install
cp .env.example .env.local   # SHOW_UNVERIFIED=true lets you see the seed listings
npm run dev                  # http://localhost:3000
npm test                     # engine, freshness, classifier, security, data
npm run check:freshness      # listings due for a phone check
```

Try the SMS flow without Twilio:

```bash
curl -X POST localhost:3000/api/sms -d "From=%2B17185550100" --data-urlencode "Body=HOLA"
```

## Connecting Twilio (SMS and WhatsApp)

1. Buy a number in Twilio and set its messaging webhook to `https://<your-domain>/api/sms` (POST).
2. For WhatsApp, point the WhatsApp sender's webhook at the same URL.
3. Set `TWILIO_AUTH_TOKEN`, `PUBLIC_WEBHOOK_URL` and `SESSION_HASH_SECRET` in your host's environment. Requests without a valid Twilio signature are rejected.

## Before production

- [ ] Phone-verify every listing (see `docs/VERIFICATION.md`)
- [ ] Attorney and resident review of every message (see `docs/CONTENT_REVIEW.md`)
- [ ] Replace the in-memory session store and file-based corrections store with Redis or Postgres
- [ ] Translate listing hours and other fields that are still English-only
- [ ] Opt-in follow-up text ("Did you reach someone?") to measure connections
- [ ] Live navigator and partner callback queue
- [ ] Get an opinion from partner counsel on New York's pending chatbot bill (S7263) and unauthorized-practice rules

## Plan

The product plan covers scope, verification cadence, privacy, governance with paid resident advisers, success metrics and the roadmap. Copy it into `docs/` or link it here.

## Author

Candice Agard-Vega

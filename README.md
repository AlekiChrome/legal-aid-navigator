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

## How it was designed

The app went from a written plan, to three visual directions, to lo-fi wireframes of the chosen one, to the build. Each step was reviewed before the next one started.

**1. Plan.** One borough, one need, one promise: a resident can find a free legal aid organization they can actually reach, with a source and a date for every listing. The plan covers scope, privacy, verification and governance (see [Plan](#plan)).

**2. Three directions.** A friendly messenger, guided steps and a search-first directory were mocked up in color and compared on a phone.

<table>
  <tr>
    <th>A. Friendly messenger</th>
    <th>B. Guided steps (chosen)</th>
    <th>C. Search-first directory</th>
  </tr>
  <tr>
    <td><img src="docs/design/direction-a.png" alt="Direction A, a chat-style thread with reply buttons" /></td>
    <td><img src="docs/design/direction-b-chosen.png" alt="Direction B, guided steps with large tiles" /></td>
    <td><img src="docs/design/direction-c.png" alt="Direction C, a search page with category filters" /></td>
  </tr>
</table>

Guided steps won. It asks one thing at a time, works one-handed, and matches the SMS flow step for step, so the same answers and safety checks apply on every channel.

**3. Lo-fi wireframes.** The chosen direction was stripped back to grayscale, with no brand, so the review could stay on the flow: a safety check before anything else, one question per screen, big tap targets, and results that show who checked each listing and when.

![Lo-fi wireframes of the phone flow: welcome, safety check, problem, ZIP code and results](docs/design/wireframe-phone-flow.png)

<table>
  <tr>
    <td><img src="docs/design/wireframe-desktop-welcome.png" alt="Lo-fi wireframe of the desktop welcome screen" /></td>
    <td><img src="docs/design/wireframe-desktop-results.png" alt="Lo-fi wireframe of the desktop results screen" /></td>
  </tr>
</table>

Decisions that came out of this round:

- The safety check comes first. Danger goes to 911, and a court date in 2 days or less goes to Right to Counsel before any other question.
- Tapping a tile moves you forward. There's no separate Continue button to miss.
- "Something else" opens a text box, and anything that doesn't match a topic goes to 311 and LawHelpNY instead of a dead end.
- Every result card shows "Checked [date]" and "Source" next to the phone number.

**4. Built and checked.** Every listing was re-verified against the organization's own page, categories were split so housing help stays with housing and employment help stays with employment, and each card explains what the organization does and doesn't take on.

<table>
  <tr>
    <td width="34%"><img src="docs/design/final-phone-results.png" alt="Finished phone results screen with open-now hours and a what-to-have-ready checklist" /></td>
    <td><img src="docs/design/final-desktop-welcome.png" alt="Finished desktop welcome screen with a search box" /></td>
  </tr>
</table>

## Accessibility

The people most likely to need free legal aid are also the most likely to be on an old phone, reading in a second language, or living with low vision. Accessibility is part of the core design, not an add-on.

**Read aloud.** Every result card and every "What to have ready" checklist has a Read aloud button.

- It uses the voice already built into the phone or computer, so nothing is recorded or sent anywhere, and it costs nothing.
- It picks the clearest, most natural voice the device has in English or Spanish (voices labeled Natural, Neural, Premium or Enhanced, Google voices on Android and Chrome, and Siri-quality voices on Apple devices) and skips novelty and robotic voices.
- It reads a little slower than normal, with a short pause between sentences, and says phone numbers digit by digit.
- It's a real toggle (`aria-pressed`), so screen readers announce whether it's on, and it hides itself on browsers that can't speak.
- Tip for testers: on a Mac or iPhone, go to Settings → Accessibility → Spoken Content → Voices and download a "Premium" or "Enhanced" voice. Read aloud will start using it on its own.

**Reading and seeing**

- Body text is set in Atkinson Hyperlegible, a typeface designed by the Braille Institute for readers with low vision.
- Plain language throughout, with one question per screen.
- High-contrast colors and a thick, visible focus outline for keyboard users.
- Animations turn off when the device asks for reduced motion.

**Using it**

- Buttons and tiles are large, with most tap targets at least 44px tall.
- Every step can be done with a keyboard. Focus moves to the new question's heading on each step, so screen readers read it out.
- English and Spanish everywhere, switchable on any screen.
- No smartphone needed: the whole flow works over SMS and WhatsApp, and every path ends with a phone number for a real person.

**Known gaps** (being fixed in the next round, along with an automated audit)

- The page's language tag stays English when switched to Spanish, so screen readers may use the wrong pronunciation.
- A few smaller chips and filters are 40px tall instead of 44px.
- Listing hours and some details are still English-only.

## What's here

| Area | Where |
| --- | --- |
| Conversation engine (pure, fully tested state machine) | `src/lib/conversation/engine.ts` |
| Keyword classifier, English and Spanish | `src/lib/conversation/classify.ts` |
| All resident-facing messages, per language | `src/lib/i18n/messages.ts` |
| Directory data, schema, freshness rules | `data/listings.json`, `src/lib/directory/` |
| SMS and WhatsApp webhook (Twilio, signature-checked) | `src/app/api/sms/route.ts` |
| Guided web steps | `src/app/page.tsx`, `src/components/Navigator.tsx` |
| Public directory with sources and dates | `src/app/directory/page.tsx` |
| Corrections from partners and residents | `src/app/report/[id]`, `src/app/api/corrections` |
| Published limitations | `src/app/limitations/page.tsx` |
| Partner update links (private, per organization) | `src/app/partner/[id]`, `scripts/partner-links.ts` |
| "Was this helpful?" (anonymous counts) | `src/components/Feedback.tsx`, `src/lib/store/feedback.ts` |
| Read aloud and voice choice | `src/components/ReadAloud.tsx`, `src/lib/i18n/voices.ts` |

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

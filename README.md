# Brooklyn Legal Aid Navigator

A text-first guide that connects Brooklyn residents with free legal aid in their language: English, Spanish and Chinese (Simplified). Every referral cites its source and shows when it was last checked.

It works over **SMS, WhatsApp and the web**, including an "Ask a question" chat button on every page. It asks a few plain questions (language, a safety check, the problem, a ZIP code) and returns 1 to 3 organizations to call. By text, people can also just describe their problem in their own words. It **never gives legal advice**: every reply comes from reviewed, prewritten text and a verified directory record.

> Status: v1 in development. The seed directory is imported from public sources and is **not yet phone-verified**. Don't point real residents at it until the verification round and content review are done.

## Why it's built this way

- **Trust over cleverness.** The core is a rules-based conversation over a small, hand-verified directory. AI helps understand what people write, but no model writes what residents read.
- **Every answer is cited and dated.** No source, no recommendation. Listings not checked by phone in 90 days are hidden automatically.
- **Almost no personal data.** Phone numbers are stored only as salted hashes, sessions expire after 24 hours, and message text is never saved. Text sent to the AI has phone numbers, emails, ID numbers and street numbers removed first.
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
- It picks the clearest, most natural voice the device has in English, Spanish or Chinese (voices labeled Natural, Neural, Premium or Enhanced, Google voices on Android and Chrome, and Siri-quality voices on Apple devices) and skips novelty and robotic voices.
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
- English, Spanish and Chinese (Simplified) everywhere, switchable on any screen. The page's language tag changes with it, so screen readers pronounce each language correctly and Chinese uses the device's own Chinese font.
- By text message, reply 1, 2 or 3 to pick a language, or just write in your language and the guide answers in it.
- No smartphone needed: the whole flow works over SMS and WhatsApp, and every path ends with a phone number for a real person.

**Known gaps** (being fixed in the next round, along with an automated audit)

- The Chinese and Spanish translations are drafts until community reviewers check them (see `docs/CONTENT_REVIEW.md`).
- The public Directory page is English-only for now.
- A few smaller chips and filters are 40px tall instead of 44px.
- Listing hours and some details are still English-only.

## AI understanding (text messenger)

People don't text in menu numbers. They write things like "my landlord changed the locks and I'm in Flatbush, 11226" or "me quieren desalojar." The messenger uses AI for one job: **understanding** what someone wrote. It never writes the reply.

```
incoming text
  │
  ├─ 1. Safety rules (plain code)   danger or court soon? send 911 / Right to Counsel first
  ├─ 2. AI labels                   language, problem area, ZIP, urgency, intent
  ├─ 3. Conversation rules          choose which reviewed message comes next
  │
  └─► reply: prewritten text + checked listings with source and date
```

- **Labels only.** The model must answer with five labels from fixed lists (language, problem area, ZIP code, urgency and what the person wants). Anything else is thrown away. That also limits prompt injection: the worst a crafted message can do is pick the wrong menu branch.
- **Safety runs in code first.** Words about danger or a court date today or tomorrow trigger the 911 or Right to Counsel message whether or not the AI is on. The AI can add a warning, never remove one.
- **Still asks the safety question.** If someone starts with their whole story, the app keeps what they said and asks the safety question once, then goes straight to results.
- **Follow-ups in plain words.** "Which ones are open now?", "What should I bring?" and "Can I talk to a person?" map to the same reviewed replies as the OPEN, READY and LIVE keywords.
- **Less data out.** Menu numbers, keywords and bare ZIP codes never reach the AI. Everything else is redacted first (phone numbers, emails, ID and case numbers, street numbers) and cut to 600 characters. STOP only works as a keyword, never as an AI guess.
- **Falls back to the menus.** With no API key, a slow response (4 seconds) or an answer that doesn't fit, the keyword rules and numbered menus take over, which is how it worked before.
- **Other languages.** If someone writes in a language the guide doesn't cover yet, it points them to 311's free interpreters.

The code is in `src/lib/ai/understand.ts` (labels and redaction), `src/lib/conversation/safety.ts` (safety rules) and `src/lib/conversation/engine.ts` (how labels choose replies).

## What's here

| Area | Where |
| --- | --- |
| Conversation engine (pure, fully tested state machine) | `src/lib/conversation/engine.ts` |
| Keyword classifier, English, Spanish and Chinese | `src/lib/conversation/classify.ts` |
| All resident-facing messages, per language | `src/lib/i18n/messages.ts` |
| Directory data, schema, freshness rules | `data/listings.json`, `src/lib/directory/` |
| SMS and WhatsApp webhook (Twilio, signature-checked) | `src/app/api/sms/route.ts` |
| Guided web steps | `src/app/page.tsx`, `src/components/Navigator.tsx` |
| Public directory with sources and dates | `src/app/directory/page.tsx` |
| Corrections from partners and residents | `src/app/report/[id]`, `src/app/api/corrections` |
| Published limitations | `src/app/limitations/page.tsx` |
| Partner update links (private, per organization) | `src/app/partner/[id]`, `scripts/partner-links.ts` |
| "Was this helpful?" (anonymous counts) | `src/components/Feedback.tsx`, `src/lib/store/feedback.ts` |
| AI understanding (labels only) and redaction | `src/lib/ai/understand.ts` |
| Safety rules that run before the AI | `src/lib/conversation/safety.ts` |
| Chat button on every page (same messenger as SMS) | `src/components/ChatWidget.tsx`, `src/app/api/chat/route.ts` |
| Hosted storage (Upstash Redis) and shared limits | `src/lib/store/redis.ts`, `src/lib/security/rateLimit.ts` |
| Pilot mode banner | `src/components/PilotBanner.tsx`, `src/lib/config.ts` |
| Message simulator (local only) | `src/app/dev/messages`, `src/components/MessageSimulator.tsx` |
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

Try the text messenger without Twilio: open **http://localhost:3000/dev/messages** and text it like a resident would. The side panel shows what the AI understood for each message. The page only exists in development. Add `ANTHROPIC_API_KEY` to `.env.local` to turn AI understanding on.

Or from a terminal:

```bash
curl -X POST localhost:3000/api/sms -d "From=%2B17185550100" --data-urlencode "Body=HOLA"
```

## Publishing it (Netlify)

The site runs on Netlify's free plan. Netlify builds it from this GitHub repository and publishes a new version every time `main` changes. `netlify.toml` sets the build command and Node version.

1. **Create the database.** Sign in at upstash.com (GitHub works), create a free **Redis** database in a US East region, and copy its **REST URL** and **REST token**. It keeps conversations (deleted after 24 hours on their own), feedback, problem reports, partner updates and the usage limits. Without it the site still works, but conversations can lose their place and feedback isn't kept.
2. **Import the repo.** Sign in at netlify.com with GitHub, choose **Add new project → Import an existing project → GitHub**, and pick `legal-aid-navigator`. Netlify detects Next.js; keep its default settings.
3. **Add settings** under **Site configuration → Environment variables** (or during import, under **Add environment variables**):

   | Name | Value |
   | --- | --- |
   | `UPSTASH_REDIS_REST_URL` | The REST URL from Upstash |
   | `UPSTASH_REDIS_REST_TOKEN` | The REST token from Upstash (mark it secret) |
   | `SESSION_HASH_SECRET` | A long random string (required, mark it secret) |
   | `PARTNER_LINK_SECRET` | Another long random string, for partner update links (secret) |
   | `PILOT_MODE` | `true` while listings haven't been phone-checked |
   | `ANTHROPIC_API_KEY` | Optional. Turns on AI understanding for the chat (secret) |
   | `AI_DAILY_LIMIT` | Optional. Most AI calls per day (default 1,000) |

   Make a random string with `openssl rand -hex 32`.
4. **Deploy**, then open the address Netlify gives you (something like `legal-aid-navigator.netlify.app`). You can rename it under **Site configuration → Change site name**.

**What changes in production:** the message simulator at `/dev/messages` is turned off; conversations, feedback, problem reports and partner updates are kept in Upstash instead of files; the per-visitor message limit and the daily AI cap are shared across servers; and `/api/sms` answers "not set up yet" until Twilio is connected. Vercel works the same way, with Upstash added from its Storage tab.

## Connecting Twilio (SMS and WhatsApp)

1. Buy a number in Twilio and set its messaging webhook to `https://<your-domain>/api/sms` (POST).
2. For WhatsApp, point the WhatsApp sender's webhook at the same URL.
3. Set `TWILIO_AUTH_TOKEN`, `PUBLIC_WEBHOOK_URL` and `SESSION_HASH_SECRET` in your host's environment. Requests without a valid Twilio signature are rejected.

## Before production

- [ ] Phone-verify every listing (see `docs/VERIFICATION.md`), then turn off `PILOT_MODE`
- [ ] Attorney and resident review of every message (see `docs/CONTENT_REVIEW.md`)
- [x] Move sessions, feedback, problem reports and partner updates to a hosted database (Upstash Redis)
- [ ] Community review of the Spanish and Chinese translations, then add Traditional Chinese
- [ ] Budget for Chinese text messages: SMS in Chinese characters fits 70 characters per segment instead of 160, so each reply costs more to send
- [ ] Opt-in follow-up text ("Did you reach someone?") to measure connections
- [ ] Live navigator and partner callback queue
- [ ] Use an AI provider account with zero data retention, and name the provider on the Limits page
- [ ] Build a test set of real (anonymized) resident messages with partners and check the AI labels against it before launch
- [ ] Get an opinion from partner counsel on New York's pending chatbot bill (S7263) and unauthorized-practice rules

## Plan

The product plan covers scope, verification cadence, privacy, governance with paid resident advisers, success metrics and the roadmap. Copy it into `docs/` or link it here.

## Author

Candice Agard-Vega

# Keeping listings trustworthy

A listing is only as good as its last check. These rules are enforced in `src/lib/directory/freshness.ts`.

| Status | Rule | What residents see |
| --- | --- | --- |
| Fresh | Phone call or partner form in the last 45 days | Shown normally, with "Phone-checked <date>" |
| Aging | Last human check 46 to 90 days ago | Shown with "May be out of date" |
| Unverified | Never human-checked, or over 90 days | Hidden (shown only in development with `SHOW_UNVERIFIED=true`) |
| Paused | Open report of a wrong phone, wrong address, or closure | Hidden until re-checked |

Imports from official pages and directories (`official_page`, `directory_import`) are recorded and cited, but they never count as verified on their own.

## Partner update links

Each organization gets a private link to confirm or fix its own listing. Run `BASE_URL=https://your-site npm run partner:links` (with the same `PARTNER_LINK_SECRET` the site uses) and email each link to that organization's intake staff, ideally monthly.

The page shows the listing exactly as residents see it, plus anonymous "Was this helpful?" counts from the last 90 days.

| Partner chooses | Effect |
| --- | --- |
| "Yes, everything is correct" | Recorded as a `partner_form` check; residents see "Confirmed by the organization <date>" |
| "Something needs to change" | Each change goes to the data steward as a correction; a changed phone or address pauses the listing until updated |
| Taking new clients: no / waitlist | Residents see a note on the card; "no" moves it to the bottom of results |

Links can't be guessed and only open their own listing. Rotating `PARTNER_LINK_SECRET` retires every link at once. The page asks for a role, never a name.

## "Was this helpful?"

Each result card asks residents one question. Only the listing, yes/no, an optional reason (wrong number, couldn't get through, couldn't help, other) and the day are stored. A "no" never hides a listing by itself, so nobody can remove a listing by tapping; repeated "wrong number" answers are a signal for the steward to call.

## Monthly phone check

Run `npm run check:freshness` to list every listing due in the next 7 days, with any open questions. For each one:

1. Call the number during posted hours.
2. Confirm: phone, hours, address, issue areas, languages spoken, who is eligible.
3. Add a `verifications` entry: `{ "date": "YYYY-MM-DD", "method": "phone_call", "by": "<initials>", "note": "..." }`.
4. Fix any field that changed and clear answered `openQuestions`.

## Seed data

The listings in `data/listings.json` were imported on 2026-12-03 from public sources (NY Courts, NYC HRA's provider list, LawHelpNY). **None have been phone-checked yet**, so in production all of them are hidden until the first round of calls. Some have known conflicts noted in `openQuestions`.

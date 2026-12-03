# Keeping listings trustworthy

A listing is only as good as its last check. These rules are enforced in `src/lib/directory/freshness.ts`.

| Status | Rule | What residents see |
| --- | --- | --- |
| Fresh | Phone call or partner form in the last 45 days | Shown normally, with "Phone-checked <date>" |
| Aging | Last human check 46 to 90 days ago | Shown with "May be out of date" |
| Unverified | Never human-checked, or over 90 days | Hidden (shown only in development with `SHOW_UNVERIFIED=true`) |
| Paused | Open report of a wrong phone, wrong address, or closure | Hidden until re-checked |

Imports from official pages and directories (`official_page`, `directory_import`) are recorded and cited, but they never count as verified on their own.

## Monthly phone check

Run `npm run check:freshness` to list every listing due in the next 7 days, with any open questions. For each one:

1. Call the number during posted hours.
2. Confirm: phone, hours, address, issue areas, languages spoken, who is eligible.
3. Add a `verifications` entry: `{ "date": "YYYY-MM-DD", "method": "phone_call", "by": "<initials>", "note": "..." }`.
4. Fix any field that changed and clear answered `openQuestions`.

## Seed data

The listings in `data/listings.json` were imported on 2026-12-03 from public sources (NY Courts, NYC HRA's provider list, LawHelpNY). **None have been phone-checked yet**, so in production all of them are hidden until the first round of calls. Some have known conflicts noted in `openQuestions`.

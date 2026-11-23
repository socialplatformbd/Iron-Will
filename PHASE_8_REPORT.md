# IRON WILL - Phase 8 (If-Then plans), v1.4.0

## What it does
- New **If-Then Plans** page (Home -> Plans): write what you will do when a hard moment comes, e.g. "If I feel stressed, then I will take ten slow breaths." Five starter ideas (English and Bengali), pause or delete any plan.
- **Emergency Mode** shows your active plans right under "Why you started".
- **Time-of-day card on Home:** when your own records (journal entries and Emergency uses, last 30 days, at least 3) show hard moments cluster in one part of the day, and that part of the day is running or starts within the hour, a card reminds you and shows up to two plans. It only describes your past pattern; it does not predict anything and sends no notifications.
- New `plans` table (Dexie schema v4), included in JSON backups with validation. Older backups still import. History now shares the same time-of-day definitions.

## Verified here
- 16 automated checks: riskiest-period rules (needs 3 records), "near" window incl. the hour before, sentence building in both languages, backup validation of plans.
- Syntax of every file; Bengali dictionary 681 entries, none missing, placeholders match.
- Not verified: real build, Dexie v3 -> v4 upgrade on a device with existing data, how the cards look on a phone.

## Please check on a phone
Add a plan, open Emergency Mode and confirm it appears; update over an existing install and confirm old data is still there; with enough past records near the current time of day, confirm the Home card appears (it stays hidden otherwise).

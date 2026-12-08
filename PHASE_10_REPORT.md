# IRON WILL - Phase 10 (attempt history), v1.6.0

Step A of the multi-habit plan. Deliberately **no database schema change**, so existing data cannot be affected.

## What changed
- **History -> Attempt history:** every attempt shown as `start date, time -> end date, time` with its length (e.g. 17 days, 4 hours), newest first, 8 at a time with "Show more". The running attempt is on top, marked "Running".
- Summary: number of resets, longest attempt (running one counts), average of finished attempts, total time.
- Bar chart of the last 20 attempts (oldest on the left, running one lighter) to see whether attempts are getting longer.
- **Reset dialog** has two new optional questions: what set it off, and what to do differently next time. They are saved with the attempt and shown in the history. The existing note field is unchanged.
- Backups: new fields are validated and length-capped; older backups import exactly as before.

## Safety notes
- New fields are optional and only added to new attempts; old attempts display normally without them.
- Attempts with unusable dates are skipped instead of breaking the screen; a missing or negative stored length falls back to end minus start.
- Attempts cannot be edited or deleted from this screen (kept simple and safe on purpose).

## Verified here
- 16 automated checks: ordering and numbering, running attempt, stats, bad data, duration text in English and Bengali, backup validation of the new fields, old backups.
- Syntax of every file; Bengali dictionary complete; placeholders match.
- Not verified: real build, how the list and chart look on a phone.

## Please check on a phone
Open History -> Attempt history with existing data; reset once with and once without filling the new questions and confirm both appear correctly; switch to Bengali and check the wording.

## Next steps (planned)
B: several habits at once with a safe data migration. C: per-habit journal, surfing, plans and optional discreet names. D: per-habit starting plan, with a clear medical caution for alcohol.

## v1.6.1 (display fix)
- Bengali mode: the whole interface scaled down to 93.75% and line spacing reduced (1.65 -> 1.55), because Bengali glyphs look larger than Latin ones at the same size. English mode is unchanged.
- Bengali wording of the milestone progress chip improved ("<name>: 0% সম্পন্ন").

## v1.6.2 - Text size setting
The 93.75% Bengali reduction in v1.6.1 was not enough on some phones, so the size is now yours to choose: **Settings -> Text size** (Small / Normal / Large = 90% / 100% / 110%). It scales all text and buttons, is stored with the other display preferences, applied before the first paint, and included in the preferences of a JSON backup. Default is Normal, so nothing changes until you choose. The Bengali reduction stays underneath it.

# IRON WILL - Phase 9 (Urge Surfing + evidence), v1.5.0

## Urge Surfing (Home -> Urge Surfing, or Emergency Mode)
- Ten-minute guided session built on the "urge surfing" idea: watch an urge rise, peak and fall instead of fighting it or acting on it.
- Rate the urge from 1 to 5 to begin, then every ~2 minutes (the app nudges with a highlight and a short vibration). A live chart plots the ratings over time.
- A final rating ends the session (automatically after 10 minutes, or "Finish now"). The summary shows start, peak and end and says honestly what happened: dropped, stayed the same, or still strong. It never claims the urge "will" pass.
- Clock is deadline-based, so it stays correct if the screen sleeps. Sessions are saved on the device (new `surfSessions` table, Dexie schema v5) and included in JSON backups with validation.
- Home-screen shortcut "Urge Surfing" added to the installed app icon.

## "Your urges are getting weaker" evidence
- **History** (top card): compares the average recorded urge strength of the last 30 days with the 30 days before, using journal intensity and the starting rating of surfing sessions. Needs at least 3 records in each period; otherwise it says there is not enough data yet. Four honest outcomes: weaker, steadier, stronger recently (with a supportive note), or not enough records.
- Also shows surfing totals: sessions, how many dropped, average drop.
- **Emergency Mode** shows "You have ridden out urges before: the urge dropped in X of Y sessions" with a link to start a session.
- Every card states that it describes the person's own records and is not medical advice or a prediction.

## Verified here
- 21 automated checks: session building (sorting, clamping, completed), surf statistics, trend rules (down / up / flat / too few records / ignores records older than 60 days), backup validation of sessions, old backups still import.
- Syntax of every file; Bengali dictionary complete (see count in `src/i18n/bn.ts`), placeholders match.
- Not verified: real build, the wave animation and chart on a phone, Dexie v4 -> v5 upgrade on a device with existing data.

## Please check on a phone
Run a short session and press "Finish now"; let one run past the 2-minute nudge; confirm the summary and the History card; update over an existing install and confirm earlier data is intact; in Bengali check that wording and line breaks look right.

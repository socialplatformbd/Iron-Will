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

## v1.6.3 - Fits every phone
- **Automatic sizing.** On screens up to 600 px wide the base text size now follows the screen width: 16 px on wide phones, shrinking to 14 px on very narrow ones, so layouts fit instead of overflowing. Wider screens keep 16 px. The Settings "Text size" choice and the Bengali adjustment (x0.9375) multiply on top; the result never goes below 13 px.
  Measured in Chromium: 320 px wide 14.0 px (Bengali 13.1), 360 px 14.0 (13.1), 390 px 14.5 (13.6), 411 px 15.3 (14.3), 430 px and wider 16.0 (15.0).
- **Progress ring** keeps its circular shape when the container is narrower than 250 px (previously only its width shrank).
- **Bottom navigation** labels can wrap and shrink on narrow phones (Bengali words are longer).
- **Overflow safety:** long words break instead of pushing the page sideways; images and SVGs never exceed their container.
- **Settings -> Display check:** shows the real screen size in CSS pixels, pixel ratio, orientation, effective text size, safe-area insets, installed or not, language and version, with a Copy button. Send it with a screenshot if any phone still looks wrong.
- Already in place and unchanged: dynamic viewport height (dvh), safe-area padding for notches and gesture bars, centred max-width page, 44 px touch targets.

## Verified here (real Chromium, headless)
- 72 of 72 font-size checks across 12 screen widths (320 to 1024), 2 languages and 3 text sizes match the formula.
- Ring stays square at container widths 180, 220, 248, 250, 300 px.
- Syntax of every file; Bengali dictionary complete.
- Not verified: the whole app rendered on real devices (the full build needs the internet). Use Display check and screenshots for any phone that still looks off.

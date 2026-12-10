# Masjid Next Prayer — iPhone Lock Screen Widget

**Victoria, BC, Canada · Prayer times from BCMA Masjid Al Iman via [MAWAQIT](https://mawaqit.net)**

A small, free lock screen widget that shows your masjid's next prayer time above the clock, like `العصر 2:57`. No countdown, no clutter.

<img src="screenshot.jpg" width="320" alt="Lock screen showing the next prayer, Isha 7:03, above the clock">

Prayer times come from your masjid's public page on [MAWAQIT](https://mawaqit.net). All credit for the times goes to MAWAQIT and the masjid. This is an unofficial personal script, shared with MAWAQIT's permission. For the full experience, use the official MAWAQIT app.

## How it works

- Reads the masjid's full-year calendar from its MAWAQIT page, so each day has its own times.
- Shows the next prayer, and keeps showing it for 3 minutes after it starts.
- Never guesses. If it can't get the times, or they fail a check against the sun, it shows a warning instead of a time.

Made in Victoria, BC, Canada, for BCMA Masjid Al Iman. It's set up for that masjid out of the box, and every December 2026 time was checked against the masjid's own printed timetable.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (free) on your iPhone.
2. In Scriptable, tap **+**, paste `Masjid.js`, and name it "Masjid".
3. Tap ▶ once. It should show the next prayer.
4. Long-press your lock screen, tap **Customize**, then tap the spot above the clock and add **Scriptable**.
5. Tap the Scriptable widget, set **Script** to "Masjid", and tap **Done**.

## Using it for another masjid

At the top of `Masjid.js`, change two lines:

- `URL`: your masjid's MAWAQIT page in its mobile form, e.g. `https://mawaqit.net/en/m/your-masjid` (keep the `/m/`)
- `LON`: your masjid's longitude (used for the safety check)

Then compare it once with your masjid's timetable before relying on it.

## License

Free for everyone, forever. Shared under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): use, share and change it freely, but don't sell it. Keep the credit to MAWAQIT.

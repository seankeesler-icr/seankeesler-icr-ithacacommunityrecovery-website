# Live calendar with a Pelican fallback

The browser fetches current meetings and attendee-facing fields directly from Hack4Impact’s public API. Pelican builds a saved snapshot and category-specific HTML. The Cloudflare Worker serves the site while the browser contacts the calendar service directly. Hack4Impact must continue allowing browser requests through CORS.

## API-only demonstration

Open `/calendar-api-demo/` (locally: `http://localhost:8000/calendar-api-demo/`). This page embeds no meeting cards or snapshot URL; its meeting container is empty until the browser receives live API data. It never requests the saved JSON, including after an API failure. A demonstration panel shows the API request URLs, received occurrence count, and check time. Day/Week/Month work in this mode. Category links return to the normal live calendar with saved-data fallback enabled; API-only mode is confined to the dedicated demonstration page. Reloading the page makes a fresh request.

For an independent check, open the browser Network panel before reloading and filter by `range`: responses should come from `ithaca-recovery.vercel.app`. Filtering by `meetings.json` should show zero requests. Blocking the API and reloading should show an error with an empty calendar, proving the saved schedule cannot fill the demo. Regular calendar pages retain their fallback.

## Live requests and fallback

- Each Day/Week/Month selection requests `/range?startDate=...&endDate=...`. The preceding day is included for overnight meetings; requests are split into at most 31 inclusive days.
- Each fetch omits credentials, bypasses the browser HTTP cache, and has a 12-second timeout, including reading the body. Concurrent requests for the same view share a request. Successful results are cached in memory for up to 60 seconds to support filters without repeated API calls.
- There is no periodic polling. The calendar checks on page load, date/view changes, and tab return. Tab-return updates pause while a meeting’s details are open. Regular pages omit the live-check timestamp; saved-data fallback notices remain visible. Day view hides and ignores optional filters, while Week and Month retain them. Reloading the page starts with a fresh in-memory cache; live failures are also logged to the browser console.
- Network, HTTP, JSON, or validation errors use `calendar/meetings.json` from the last successful deployed build. The page labels it as saved data with its original timestamp and offers **Try again**. Failed live requests are not cached, so the next check can recover.
- Only show the embedded list for its exact New York day. Other views can preview the saved JSON while loading if it covers the entire requested range. If the API fails without a matching schedule, show an unavailable message with a retry button. Navigation remains available to request other dates live.
- Without JavaScript, the build-date HTML list remains available, explicitly labeled by date.

## Build and preview

```sh
make serve PORT=8001
```

The build needs internet access. Open http://localhost:8001/icr-new-meetings-page/. `make html`, `make publish`, and Pelican itself all run the plugin. Every build also generates the sitemap, search index and redirects. Any static server can serve the finished output.

## Settings

- Keep `recovery_calendar` in the `PLUGINS` list and `plugins` in `PLUGIN_PATHS`.
- `CALENDAR_FEED_URL` is the app’s public `/api/retrieve/meeting` base URL.
- `CALENDAR_WEEKS = 5` sets a five-week forward horizon from the current week in America/New_York. Fetching begins at the Sunday on or before the first of the current month and extends through the Saturday on or after the last day of the horizon’s month, so past meetings and complete months are available.
- `CALENDAR_TIMEOUT = 20` is the timeout in seconds for each weekly request.

Each week uses `/week?startDate=YYYY-MM-DD` (Sunday through Saturday of the supplied date’s week). Live builds verified that the returned occurrences have dates in their respective weeks. There is no recurrence expansion on the website: the calendar app remains responsible for occurrences and exceptions. Hack4Impact confirmed the public day, week, range (up to 31 days), and meeting-detail endpoints on November 16, 2026. Browser requests are supported; build-time fetching remains the fallback source.

## What visitors see

Today is selected using Ithaca time, with Day, Week, and Month controls. Category links preserve the selected date and view. Category, format, meeting-name, and search filters apply to the loaded data. Month view is a calendar grid; Week view has Sunday–Saturday columns, hourly rows in Ithaca time, and cards positioned by start time and duration. Concurrent meetings share horizontal lanes; overnight meetings continue in the following day’s column. Clicking a card opens full details in a dialog. The grid scrolls horizontally on smaller screens. Labels and colors distinguish fellowships and formats.

## Scheduled rebuilds

[Build website and calendar](../../.github/workflows/calendar-build.yml) tests and uploads an artifact on pushes to `main` and manual runs.

The separate [daily workflow](../../docs/sop/publish-changes.md#daily-updates) requests a Cloudflare deployment at 12:15 a.m. Ithaca time. Scheduled runs may be delayed.

## Build fallback

The build requests live weeks and meeting details first. GET requests retry transient network errors and HTTP 408, 429, 500, 502, 503 and 504 up to three total attempts with delays of one and two seconds. Permanent errors or invalid data end that source’s attempt immediately.

If any live request or validation fails, the build discards partial results and requests `CALENDAR_SNAPSHOT_URL` from the public site, even for a preview build. The [calendar plugin](../../plugins/recovery_calendar/__init__.py) checks schema version 1, meeting records, joining links and date coverage. A valid empty schedule is allowed.

- `CALENDAR_SNAPSHOT_MAX_AGE_HOURS` defaults to 48 in [pelicanconf.py](../../pelicanconf.py). The exact limit is inclusive. Future timestamps are rejected.
- The schedule must cover today through the next six dates in Ithaca, including across month and daylight saving boundaries. Other dates outside the saved range still require live access.
- The **Calendar fallback** warning gives the original retrieval time and coverage. The homepage, meeting pages and signage use the same saved data. Each rebuild updates `today` for Ithaca and preserves `updatedAt`, so republishing never extends the age limit.

If neither source passes, Pelican stops before clearing the output directory. Deploy only successful builds. Check the previous deployment and retry after recovery.

See GitHub’s schedule documentation: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule.

## Verification

- Offline plugin tests cover rolling date ranges, timezone/DST handling, categories, duplicate/overnight meetings, safe links, field allowlisting, output/context generation, empty results, and fetch failure.
- JavaScript tests cover date/category helpers and the live loader: timeout, fallback, recovery, empty results, API range limits, caching, and overnight coverage. Run `node scripts/test-calendar.cjs` and `node scripts/test-calendar-live.cjs`.
- Live development/production builds validate the complete feed and generate static JSON and rendered HTML.
- Run `node scripts/test-calendar-display.cjs` and `node scripts/test-signage-live.cjs`. Check navigation, filters and dialogs by keyboard and at mobile widths.

## Public meeting details

The [rental agent](../../docs/sop/add-meeting.md) manages entries in the calendar service. It supplies occurrences and exceptions. The website displays the supplied meeting times, format, room, description and Zoom link when available.

With `CALENDAR_FETCH_DETAILS = True`, the build requests details once per unique meeting ID with up to four concurrent requests. It preserves occurrence times, rooms and categories. A failed detail request triggers [build fallback](#build-fallback).

The public snapshot can contain descriptions, Zoom links, IDs, passcodes and invitations even when the meeting card shows only a join link. Keep private information and host credentials out of the public feed. The weekly display excludes online-only meetings and joining details.

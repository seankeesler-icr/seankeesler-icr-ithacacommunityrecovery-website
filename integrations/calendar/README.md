# Live calendar with a Pelican fallback

The browser fetches current meetings and attendee-facing fields directly from Hack4Impact’s public API. Pelican still builds a validated static snapshot and category-specific HTML as the fallback. Hosting stays static, without a proxy or Worker. Hack4Impact must continue allowing browser requests through CORS.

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
.venv/bin/python scripts/build.py
.venv/bin/python scripts/serve.py --port 8001
```

The build needs internet access. Open http://localhost:8001/icr-new-meetings-page/. `make html`, `make publish`, and Pelican itself all run the plugin. Use `scripts/build.py --production` for the sitemap/search/redirect files as well. Any static server can serve the finished output.

## Settings

- `PLUGIN_PATHS = ['plugins']`, `PLUGINS = ['recovery_calendar']` register the local plugin.
- `CALENDAR_FEED_URL` is the app’s public `/api/retrieve/meeting` base URL.
- `CALENDAR_WEEKS = 5` sets a five-week forward horizon from the current week in America/New_York. Fetching begins at the Sunday on or before the first of the current month and extends through the Saturday on or after the last day of the horizon’s month, so past meetings and complete months are available.
- `CALENDAR_TIMEOUT = 20` is the timeout in seconds for each weekly request.

Each week uses `/week?startDate=YYYY-MM-DD` (Sunday through Saturday of the supplied date’s week). Live builds verified that the returned occurrences have dates in their respective weeks. There is no recurrence expansion on the website: the calendar app remains responsible for occurrences and exceptions. Hack4Impact confirmed the public day, week, range (up to 31 days), and meeting-detail endpoints on November 16, 2026. Browser requests are supported; build-time fetching remains the fallback source.

## What visitors see

Today is selected using Ithaca time, with Day, Week, and Month controls. Category links preserve the selected date and view. Category, format, meeting-name, and search filters apply to the loaded data. Month view is a calendar grid; Week view has Sunday–Saturday columns, hourly rows in Ithaca time, and cards positioned by start time and duration. Concurrent meetings share horizontal lanes; overnight meetings continue in the following day’s column. Clicking a card opens full details in a dialog. The grid scrolls horizontally on smaller screens. Labels and colors distinguish fellowships and formats. Live recurrence information is summarized as recurring/one-time; actual occurrences and exceptions remain the upstream app’s responsibility.

## Scheduled rebuilds

`.github/workflows/calendar-build.yml` runs tests and builds a new snapshot on pushes to `main`, hourly at minute 17 UTC, and via **Run workflow**. It uploads the complete static site as an artifact. Connect the production host’s deployment action after the successful build/upload step; it is intentionally not tied to an unknown hosting account. Set the branch to the repository’s actual default branch if different.

The workflow must be committed/pushed to the default branch and Actions enabled before scheduled runs occur. It has not been installed on a remote repository or run remotely. Scheduled builds alone do not update the published site: deployment must be connected. GitHub may delay scheduled runs; treat hourly as an intended cadence, not a delivery guarantee.

Weekly and detail GET requests retry transient network/read failures and HTTP 408/429/500/502/503/504 responses up to three total attempts, waiting 1 then 2 seconds. Each attempt retains the configured timeout. Invalid JSON/schema and permanent HTTP failures stop immediately. An API/network/schema failure remaining after retries stops the build; no stale snapshot is silently used. Deployment must run only after success, so an unsuccessful refresh leaves the previously published site untouched. The timestamp continues to show that older publication time. Monitor failed workflow notifications and use a manual rebuild for urgent changes.

See GitHub’s schedule documentation: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule.

## Verification

- Offline plugin tests cover rolling date ranges, timezone/DST handling, categories, duplicate/overnight meetings, safe links, field allowlisting, output/context generation, empty results, and fetch failure.
- JavaScript tests cover date/category helpers and the live loader: timeout, fallback, recovery, empty results, API range limits, caching, and overnight coverage. Run `node scripts/test-calendar.cjs` and `node scripts/test-calendar-live.cjs`.
- Live development/production builds validate the complete feed and generate static JSON and rendered HTML.
- Browser visual/keyboard/mobile checks remain unavailable because the browser access host was unavailable.

## Event behavior compared with Hack4Impact

The public interactive calendar (the root page, rather than signage) fetches `/api/retrieve/meeting/<mid>` when a meeting is selected. Public viewer components support room/mode, recurrence, description, and Zoom join information. Administrative contact/creator/host information and edit/suspend/delete controls are separate authenticated behavior and are not copied into this public static site.

`CALENDAR_FETCH_DETAILS = True` now requests each unique meeting ID once per build, with at most four concurrent requests. It collects only description, zoomLink, zid, zoomPasscode, and zoomInvitation from signed-out responses, keeping occurrence dates/times and rooms from the schedule feed. Credentials are never sent. A detail-request failure stops the build so a partially enriched snapshot cannot silently replace the published site.

Native events provide:

- Expandable event details available with and without JavaScript.
- Physical room, format, and separate Zoom room label.
- Recurrence summaries; actual occurrences/exceptions remain the upstream app’s responsibility.
- Search plus meeting-name and In Person/Hybrid/Remote filters with JavaScript.
- Join Zoom, meeting ID, passcode, and expandable invitation when returned by the public endpoint.
- A direct link to the event in the original calendar (`/?mid=...`).

November 16, 2026 verification after the Hack4Impact API update: the November 15–December 19 snapshot contains 263 occurrences and 32 unique meeting IDs. Zoom links, meeting IDs, and passcodes are populated on 233 occurrences; invitations are populated on 203. All descriptions are currently empty. The weekly endpoint returns the attendee fields directly and responds with `Access-Control-Allow-Origin: *`. The existing detail enrichment also succeeds against the updated API. No joining links are inferred from room labels.

November 17 verification: all 16 Python tests and both JavaScript suites pass. The public range API returned HTTP 200 with `Access-Control-Allow-Origin: *`. The production build succeeded and includes live loading plus the saved fallback. These checks do not verify a production deployment.

Day/Week use native meeting cards; Month uses a calendar grid. Browser visual and keyboard verification remain outstanding because the browser access host is unavailable.

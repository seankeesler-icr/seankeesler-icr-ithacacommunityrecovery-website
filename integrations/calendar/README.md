# Build-time Pelican calendar plugin

`plugins/recovery_calendar` fetches the calendar app’s public JSON during every Pelican build. It validates and deduplicates the results, publishes only meeting display fields, renders the build day’s meetings into category-specific HTML, and writes `output/calendar/meetings.json` for day/week browsing. The site is fully static; it needs no API proxy, Worker, browser CORS permission, or runtime calls to the calendar app.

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

Each week uses `/week?startDate=YYYY-MM-DD` (Sunday through Saturday of the supplied date’s week). Live builds verified that the returned occurrences have dates in their respective weeks. There is no recurrence expansion on the website: the calendar app remains responsible for occurrences and exceptions. Hack4Impact confirmed the public day, week, range (up to 31 days), and meeting-detail endpoints on November 16, 2026. Browser requests are supported; the site retains its build-time snapshot architecture.

## What visitors see

Today is selected using Ithaca time, with optional day/week controls. Category pages include meetings tagged with that category, including shared AA/Al-Anon meetings. All dates, filters, and view changes use the static snapshot after its initial load. No timers, background polling, or tab-return refreshes fetch calendar data. A timestamp identifies when the schedule was fetched at build time, rather than when the page was opened.

Browsers without JavaScript receive the build day’s list, clearly labeled by date. When the selected day/week falls outside the stored range, the site explains that limitation and links to the full calendar rather than claiming there are no meetings. The external schedule remains available for the latest changes.

## Scheduled rebuilds

`.github/workflows/calendar-build.yml` runs tests and builds a new snapshot on pushes to `main`, hourly at minute 17 UTC, and via **Run workflow**. It uploads the complete static site as an artifact. Connect the production host’s deployment action after the successful build/upload step; it is intentionally not tied to an unknown hosting account. Set the branch to the repository’s actual default branch if different.

The workflow must be committed/pushed to the default branch and Actions enabled before scheduled runs occur. It has not been installed on a remote repository or run remotely. Scheduled builds alone do not update the published site: deployment must be connected. GitHub may delay scheduled runs; treat hourly as an intended cadence, not a delivery guarantee.

Weekly and detail GET requests retry transient network/read failures and HTTP 408/429/500/502/503/504 responses up to three total attempts, waiting 1 then 2 seconds. Each attempt retains the configured timeout. Invalid JSON/schema and permanent HTTP failures stop immediately. An API/network/schema failure remaining after retries stops the build; no stale snapshot is silently used. Deployment must run only after success, so an unsuccessful refresh leaves the previously published site untouched. The timestamp continues to show that older publication time. Monitor failed workflow notifications and use a manual rebuild for urgent changes.

See GitHub’s schedule documentation: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule.

## Verification

- Offline plugin tests cover rolling date ranges, timezone/DST handling, categories, duplicate/overnight meetings, safe links, field allowlisting, output/context generation, empty results, and fetch failure.
- JavaScript tests cover the view’s date/category helpers.
- Live development/production builds validate the complete feed and generate static JSON and rendered HTML.
- Browser visual/keyboard/mobile checks remain unavailable because the browser access host was unavailable.

## Event behavior compared with Hack4Impact

The public interactive calendar (the root page, rather than signage) fetches `/api/retrieve/meeting/<mid>` when a meeting is selected. Public viewer components support room/mode, recurrence, description, and Zoom join information. Administrative contact/creator/host information and edit/suspend/delete controls are separate authenticated behavior and are not copied into this public static site.

`CALENDAR_FETCH_DETAILS = True` now requests each unique meeting ID once per build, with at most four concurrent requests. It collects only description, zoomLink, zid, zoomPasscode, and zoomInvitation from signed-out responses, keeping occurrence dates/times and rooms from the schedule feed. Credentials are never sent. A detail-request failure stops the build so a partially enriched snapshot cannot silently replace the published site.

Native events provide:

- Expandable event details available with and without JavaScript.
- Physical room, format, and separate Zoom room label.
- Recurrence summaries; actual occurrences/exceptions remain the upstream app’s responsibility.
- Search plus In Person/Hybrid/Remote and physical/Zoom room filters with JavaScript.
- Join Zoom, meeting ID, passcode, and expandable invitation when returned by the public endpoint.
- A direct link to the event in the original calendar (`/?mid=...`).

November 16, 2026 verification after the Hack4Impact API update: the November 15–December 19 snapshot contains 263 occurrences and 32 unique meeting IDs. Zoom links, meeting IDs, and passcodes are populated on 233 occurrences; invitations are populated on 203. All descriptions are currently empty. The weekly endpoint returns the attendee fields directly and responds with `Access-Control-Allow-Origin: *`. The existing detail enrichment also succeeds against the updated API. No joining links are inferred from room labels.

The local build succeeded, and generated category pages contain the Zoom join links. All 11 offline Python tests passed, including the documented weekly request shape and nullable attendee fields. JavaScript tests could not be rerun in this session because Node.js is unavailable; no browser JavaScript was changed. These checks do not verify a production deployment.

This remains a native list layout, rather than a duplicate of the app’s room/time grid or management interface. Browser visual and keyboard verification remain outstanding because the browser access host is unavailable.

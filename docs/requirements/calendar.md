# Meeting calendar

The website and the display at 518 get meeting listings from the [ICR calendar service](https://ithaca-recovery.vercel.app/). This service runs separately from the website. If its API stops responding, the website can still serve the schedule saved at the last successful build and deployment.

## CAL-BR-01 — Finding a meeting

People need to find a meeting that fits their schedule and attendance needs without identifying themselves.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-01 | Allow browsing without sign-in, identification or analytics consent. | Block analytics in a new browser profile. Find a meeting and open its details. | **None** |
| CAL-FR-02 | Filter by date, fellowship and format. List shared meetings once. | Find a joint AA and Al-Anon meeting under each fellowship and once in the combined list. Change dates and check that filters persist. | **Partial** — [Filters and deduplication](../../scripts/test-calendar.cjs). Check that filters persist across dates. |
| CAL-FR-03 | Show Ithaca times and identify in-person, remote and hybrid meetings. | Set the device to Pacific time. Compare winter and summer listings with the organizer’s schedule. Check the hybrid room and any approved joining instructions. | **Partial** — [Local dates and formats](../../scripts/test-calendar.cjs) and [meeting details](../../scripts/test_calendar_plugin.py). Check room and instructions across time zones. |

## CAL-BR-02 — Calendar service availability

Visitors need access to meeting information when the calendar service is unavailable.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-04 | If live updates fail, show the saved schedule. Distinguish empty days from missing data. | Block updates. Check a day with meetings, an empty day and a date outside the saved range. Only the empty day should report no meetings. | **Partial** — [Saved schedule fallback](../../scripts/test-calendar-live.cjs) and [empty and unavailable states](../../scripts/test-calendar-display.cjs). Check all three dates in a browser. |
| CAL-FR-05 | Preserve the last usable schedule if a refresh fails. | After a successful refresh, simulate failure. Verify the listings remain unchanged. | **Partial** — [Fallback and recovery](../../scripts/test-calendar-live.cjs) and [build failure](../../scripts/test_calendar_plugin.py). Verify the last published snapshot survives a failed deployment. |

## CAL-BR-03 — Publication continuity

ICR needs to publish website changes during calendar outages without losing the last usable schedule.

**Status** — Proposed

The [build plugin](../../plugins/recovery_calendar/__init__.py) tries live data first. Its [build fallback](../../integrations/calendar/README.md#build-fallback) accepts published data up to 48 hours old covering today and the following six Ithaca dates. CAL-FR-04 covers the separate browser fallback.

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-06 **[Approved](README.md#approval-on-2027-01-01)** | Request fresh data from the ICR calendar service first on every build. | Supply different live and saved schedules. Verify the build uses live data without requesting the published snapshot. | **Automated** — [Live source priority](../../scripts/test_calendar_fallback.py). |
| CAL-FR-07 | If the calendar refresh fails, fetch `/calendar/meetings.json` from the live website. Use a valid snapshot for the calendar and signage. | Block the calendar service during a test build. Verify an unrelated edit appears, the calendar and signage retain the published meetings and the build reports fallback use. | **Automated** — [Outage build with an unrelated edit](../../scripts/test_calendar_fallback.py). |
| CAL-FR-08 | Preserve the original retrieval timestamp in the snapshot metadata across fallback builds. | Run two fallback builds. Verify both snapshots retain the original `updatedAt` value. | **Automated** — [Consecutive fallback builds](../../scripts/test_calendar_fallback.py). |
| CAL-FR-11 | Reject missing, invalid or expired snapshots and those without the required date range. Stop publication and retain the last deployment if neither source is usable. | With the service down, test each rejection case. Verify the deployed site stays unchanged. Test a valid snapshot at the age limit and one just beyond it. | **Partial** — [Snapshot validation and local build failure](../../scripts/test_calendar_fallback.py). Confirm the prior deployment remains available after a failed Cloudflare build. |

## CAL-BR-04 — Calendar service monitoring

Maintainers need to know when the calendar service fails and recovers, even if the website keeps working.

**Status** — Proposed

The [daily workflow](../../.github/workflows/daily-build-deploy.yml) requests a deployment. The repository has no independent calendar monitor or outage and recovery alerts. Confirm whether ICR runs these elsewhere.

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-09 **Unverified** | Check the calendar service directly on a schedule independent of website builds. | Between builds, simulate a timeout and an invalid response while the saved schedule remains available. Verify the monitor detects both failures. | **None** |
| CAL-FR-10 **Unverified** | Notify maintainers when a refresh fails, including when fallback succeeds. Notify them when fresh data returns. | Simulate a failed refresh with a successful fallback, then restore the service. Verify test recipients receive an outage alert and a recovery notice. Repeat with no usable snapshot. | **None** |

## CAL-BR-05 — Joining an online meeting from the homepage

Visitors need to join an online meeting directly from the homepage when it is in progress or starts within the next 10 minutes.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-12 | List online and hybrid meetings from 10 minutes before their scheduled start until their scheduled end. | For a 7–8 p.m. Ithaca meeting, check that it is absent at 6:49, appears at 6:50, remains visible at 7:00 and 7:59, and disappears at 8:00. Exclude in-person-only meetings. | **Automated** — [Homepage timing](../../scripts/test-home-meetings.cjs) |
| CAL-FR-13 | Replace the homepage welcome text with meeting names, fellowships and formats on the left of the hero photo. Hide the photo on mobile while meetings are displayed. Restore the welcome text when no meeting qualifies. Keep the first eligible meeting and its join button, when available, visible without scrolling. | On mobile and desktop, open the homepage with a featured announcement. Without scrolling, verify the meeting details and any join button are visible. Compare the labels with the calendar and check that the welcome text returns after the last meeting ends. | **Partial** — [Welcome text and labels](../../scripts/test-home-meetings.cjs). Check layout in a browser. |
| CAL-FR-14 | Show a **Join via Zoom** button for each listed meeting with a public Zoom link. | With two overlapping meetings, verify each button opens the correct Zoom link directly. Remove one link and verify that meeting stays listed without a button. | **Partial** — [Link destinations](../../scripts/test-home-meetings.cjs). Check navigation in a browser. |
| CAL-FR-15 | Show qualifying meetings from the saved schedule on the first render. Keep the homepage layout stable while live calendar data loads. | On desktop and mobile, delay the live response and load the homepage with a qualifying saved meeting and a featured announcement. Verify the meeting appears immediately without a flash of welcome text and the announcement stays in place. Return unchanged data and verify nothing shifts. Then change the live meeting details and verify the homepage reflects the changes. | **Partial** — [Saved schedule rendering and unchanged meeting cards](../../scripts/test-home-meetings.cjs). Verify visual stability and changed live data in a browser. |

## Questions for ICR

- Should ICR retain the 48-hour age limit and seven-day minimum coverage for CAL-FR-11?
- How often should the service be checked? Who receives alerts and through which channel?

- Who resolves discrepancies between listings and organizer information?

See [calendar integration notes](../../integrations/calendar/README.md) and [signage requirements](signage.md).

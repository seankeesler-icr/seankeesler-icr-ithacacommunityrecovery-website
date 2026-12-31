# Meeting calendar

The website and the display at 518 get meeting listings from the [ICR calendar service](https://ithaca-recovery.vercel.app/). This service runs separately from the website. If its API stops responding, the website can still serve the schedule saved at the last successful build and deployment.

## CAL-BR-01 — Finding a meeting

People need to find a meeting that fits their schedule and attendance needs without identifying themselves.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-01 | Allow browsing without sign-in, identification or analytics consent. | Block analytics in a new browser profile. Find a meeting and open its details. | **None** |
| CAL-FR-02 | Filter by date, fellowship and format. List shared meetings once. | Find a joint AA and Al-Anon meeting under each fellowship and once in the combined list. Change dates and check that filters persist. | **Partial** — [Filters and deduplication](../../scripts/test-calendar.cjs). Check that filters persist across dates. |
| CAL-FR-03 | Show Ithaca times and identify in-person, remote and hybrid meetings. | Set the device to Pacific time. Compare winter and summer listings with the organizer’s schedule. Check the hybrid room and any approved joining instructions. | **Partial** — [Local dates and formats](../../scripts/test-calendar.cjs) and [meeting details](../../scripts/test_calendar_plugin.py). Check room and instructions across time zones. |

## CAL-BR-02 — Calendar service availability

Visitors need a usable schedule during outages and a way to judge how current it is.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-04 | If live updates fail, show the saved schedule and timestamp. Distinguish empty days from missing data. | Block updates. Check a day with meetings, an empty day and a date outside the saved range. Only the empty day should report no meetings. | **Partial** — [Saved timestamps](../../scripts/test-calendar-live.cjs) and [empty and unavailable states](../../scripts/test-calendar-display.cjs). Check the displayed timestamp. |
| CAL-FR-05 | Preserve the last usable schedule if a refresh fails. | After a successful refresh, simulate failure. Verify the listings and timestamp remain unchanged. | **Partial** — [Fallback and recovery](../../scripts/test-calendar-live.cjs) and [build failure](../../scripts/test_calendar_plugin.py). Verify the last published snapshot survives a failed deployment. |

## CAL-BR-03 — Publication continuity

ICR needs to publish website changes during calendar outages without losing the last usable schedule.

**Status** — Proposed

The [build plugin](../../plugins/recovery_calendar/__init__.py) requests fresh data and stops on failure. The fallback in CAL-FR-04 runs in the visitor’s browser. It cannot keep a build running.

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-06 | Request fresh data from the ICR calendar service first on every build. | Supply different live and saved schedules. Verify the build uses live data without requesting the published snapshot. | **Partial** — [Calendar tests](../../scripts/test_calendar_plugin.py) check feed requests. Verify source priority with both sources available. |
| CAL-FR-07 **Unmet** | If the calendar refresh fails, fetch `/calendar/meetings.json` from the live website. Use a valid snapshot for the calendar and signage. | Block the calendar service during a test build. Verify an unrelated edit appears, the calendar and signage retain the published meetings and the build reports fallback use. | **None** |
| CAL-FR-08 **Unmet** | Preserve the snapshot’s original update time across fallback builds. | Run two fallback builds. Compare both generated snapshots and displayed update times with the original. | **None** |
| CAL-FR-11 **Unmet** | Reject missing, invalid or expired snapshots and those without the required date range. Stop publication and retain the last deployment if neither source is usable. | With the service down, test each rejection case. Verify the deployed site stays unchanged. Test a valid snapshot at the age limit and one just beyond it. | **None** |

## CAL-BR-04 — Calendar service monitoring

Maintainers need to know when the calendar service fails and recovers, even if the website keeps working.

**Status** — Proposed

The [daily workflow](../../.github/workflows/daily-build-deploy.yml) requests a deployment. The repository has no independent calendar monitor or outage and recovery alerts. Confirm whether ICR runs these elsewhere.

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-09 **Unverified** | Check the calendar service directly on a schedule independent of website builds. | Between builds, simulate a timeout and an invalid response while the saved schedule remains available. Verify the monitor detects both failures. | **None** |
| CAL-FR-10 **Unverified** | Notify maintainers when a refresh fails, including when fallback succeeds. Notify them when fresh data returns. | Simulate a failed refresh with a successful fallback, then restore the service. Verify test recipients receive an outage alert and a recovery notice. Repeat with no usable snapshot. | **None** |

## Questions for ICR

- What maximum snapshot age and date range should CAL-FR-11 enforce?
- How often should the service be checked? Who receives alerts and through which channel?

- Who resolves discrepancies between listings and organizer information?
- When should a saved schedule prompt visitors to confirm with ICR?

See [calendar integration notes](../../integrations/calendar/README.md) and [signage requirements](signage.md).

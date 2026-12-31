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

## CAL-BR-02 — Schedule outages

Visitors need a usable schedule during outages and a way to judge how current it is.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CAL-FR-04 | If live updates fail, show the saved schedule and timestamp. Distinguish empty days from missing data. | Block updates. Check a day with meetings, an empty day and a date outside the saved range. Only the empty day should report no meetings. | **Partial** — [Saved timestamps](../../scripts/test-calendar-live.cjs) and [empty and unavailable states](../../scripts/test-calendar-display.cjs). Check the displayed timestamp. |
| CAL-FR-05 | Preserve the last usable schedule if a refresh fails. | After a successful refresh, simulate failure. Verify the listings and timestamp remain unchanged. | **Partial** — [Fallback and recovery](../../scripts/test-calendar-live.cjs) and [build failure](../../scripts/test_calendar_plugin.py). Verify the last published snapshot survives a failed deployment. |

## Questions for ICR

- Who resolves discrepancies between listings and organizer information?
- When should a saved schedule prompt visitors to confirm with ICR?

See [calendar integration notes](../../integrations/calendar/README.md) and [signage requirements](signage.md).

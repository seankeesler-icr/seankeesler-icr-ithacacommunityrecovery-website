# Meeting calendar

Visitors need meeting times and locations during outages.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| CAL-01 | Proposed | Allow browsing without sign-in, identification or analytics consent. | Block analytics in a new browser profile. Find a meeting and open its details. | **None** |
| CAL-02 | Proposed | Filter by date, fellowship and format. List shared meetings once. | Find a joint AA and Al-Anon meeting under each fellowship and once in the combined list. Change dates and check that filters persist. | **Partial** — [Filters and deduplication](../../scripts/test-calendar.cjs). Check that filters persist across dates. |
| CAL-03 | Proposed | Show Ithaca times and identify in-person, remote and hybrid meetings. | Set the device to Pacific time. Compare winter and summer listings with the organizer’s schedule. Check the hybrid room and any approved joining instructions. | **Partial** — [Local dates and formats](../../scripts/test-calendar.cjs) and [meeting details](../../scripts/test_calendar_plugin.py). Check room and instructions across time zones. |
| CAL-04 | Proposed | If live updates fail, show the saved schedule and timestamp. Distinguish empty days from missing data. | Block updates. Check a day with meetings, an empty day and a date outside the saved range. Only the empty day should report no meetings. | **Partial** — [Saved timestamps](../../scripts/test-calendar-live.cjs) and [empty and unavailable states](../../scripts/test-calendar-display.cjs). Check the displayed timestamp. |
| CAL-05 | Proposed | Preserve the last usable schedule if a refresh fails. | After a successful refresh, simulate failure. Verify the listings and timestamp remain unchanged. | **Partial** — [Fallback and recovery](../../scripts/test-calendar-live.cjs) and [build failure](../../scripts/test_calendar_plugin.py). Verify the last published snapshot survives a failed deployment. |

## Questions for ICR

- Who resolves discrepancies between listings and organizer information?
- When should a saved schedule prompt visitors to confirm with ICR?

See [calendar integration notes](../../integrations/calendar/README.md) and [signage requirements](signage.md).

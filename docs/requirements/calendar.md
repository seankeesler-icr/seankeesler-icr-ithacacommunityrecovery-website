# Meeting calendar

People may be looking for a meeting that starts soon. They need a usable time and location even when the live schedule is unavailable.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| CAL-01 | Proposed | Anyone can browse meetings without signing in, identifying themselves or agreeing to analytics. | Start with a new browser profile and analytics blocked. Find a meeting and open its details. | **None** |
| CAL-02 | Proposed | Visitors can narrow the schedule by date, fellowship and meeting format. A shared meeting appears once in the combined list. | Find a joint AA and Al-Anon meeting under each fellowship. Select both and verify a single listing. Switch dates and verify the selected filters still apply. | **Partial** — [Filters and deduplication](../../scripts/test-calendar.cjs) are tested. Check that filters persist across dates. |
| CAL-03 | Proposed | Show Ithaca local times and distinguish in-person, remote and hybrid attendance. | With the device set to Pacific time, check winter and summer meetings against the organizer’s Ithaca schedule. Verify a hybrid meeting shows the room and any approved joining instructions. | **Partial** — [Local dates and formats](../../scripts/test-calendar.cjs) and [meeting details](../../scripts/test_calendar_plugin.py) are tested. Check the displayed room and instructions from another time zone. |
| CAL-04 | Proposed | If live updates fail, show the saved schedule with its timestamp. Distinguish missing coverage from a day with no meetings. | Block live updates. Check a covered day, a covered empty day and a date beyond the saved range. Only the empty day should say there are no meetings. | **Partial** — [Saved timestamps](../../scripts/test-calendar-live.cjs) and [empty and unavailable states](../../scripts/test-calendar-display.cjs) are tested. Verify the visible timestamp on the fallback list. |
| CAL-05 | Proposed | A failed refresh must preserve the last usable schedule. | Simulate a failed refresh after a successful one. Verify the prior listings and their original update time remain available. | **Partial** — [Fallback and recovery](../../scripts/test-calendar-live.cjs) and [build failure](../../scripts/test_calendar_plugin.py) are tested. Verify the last published snapshot survives a failed deployment. |

## Questions for ICR

- Who corrects a listing when the published schedule differs from the meeting organizer’s information?
- How old may a saved schedule be before visitors should be advised to confirm with ICR?

See [calendar integration notes](../../integrations/calendar/README.md) and [signage requirements](signage.md).

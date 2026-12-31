# Meeting displays at 518

Visitors at 518 need to find their room at a glance.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| SIGN-01 | Proposed | Show meeting name, Ithaca start time, format and room when supplied. Keep listings legible. | From the usual viewing position, find a meeting and room on a busy day without scrolling or using a mouse. | **Partial** — [Display data tests](../../scripts/test-signage-live.cjs) check titles, times and room updates. Check format labels and readability on the installed screen. |
| SIGN-02 | Proposed | Assign meetings by Ithaca start time. Morning covers starts before 1 p.m. Evening covers starts from 1 p.m. onward. | Check a 12:30 p.m. meeting ending after 1 p.m. and a 1 p.m. start. Verify the first appears only on the morning slide and the second only on the evening slide. Both appear on the daily slide. | **Partial** — [Local start times](../../scripts/test_calendar_plugin.py) and [daily segments](../../scripts/test-signage-live.cjs) cover the 1 p.m. cutoff. Check a meeting spanning 1 p.m. |
| SIGN-03 | Proposed | Include in-person and hybrid meetings in the weekly display. Exclude remote-only meetings. | Compare a week containing all three formats with the public calendar. Verify only meetings with a physical location appear. | **Partial** — [Weekly filtering](../../scripts/test-signage-live.cjs) includes hybrid meetings and excludes remote ones. Check an in-person-only meeting too. |
| SIGN-04 | Proposed | Exclude joining links, passcodes, invitations and descriptions from screens and saved display data. | Add fictional credentials to a test meeting. Check the screen and saved records for those values. | **Partial** — [Generated rows](../../scripts/test_calendar_plugin.py) and [cached records](../../scripts/test-signage-live.cjs) exclude sample sensitive fields. Check invitations and the rendered screen. |
| SIGN-05 | Proposed | Recover from outages without staff intervention. Never show yesterday’s schedule as today’s. | Interrupt updates across local midnight. Restore service. Verify the date stays accurate and current listings return. | **Partial** — [Outage recovery and date changes](../../scripts/test-signage-live.cjs) are tested separately. Check an outage spanning midnight on an unattended screen. |
| SIGN-06 | Proposed | Show today and the next six days on the weekly display. Advance the window at midnight Ithaca time. | On Monday, verify the display covers Monday through Sunday. At midnight, verify it drops Monday and adds the following Monday. | **Partial** — [Weekly schedule tests](../../scripts/test-signage-live.cjs) check the seven-day range and rollover on refresh. Verify the screen advances without intervention. |

## Questions for ICR

Who checks the physical screens, and what should visitors see if no reliable schedule is available?

See [calendar requirements](calendar.md) and [display tests](../../scripts/test-signage-live.cjs).

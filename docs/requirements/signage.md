# Meeting displays at 518

Visitors arriving at the building need to find a room at a glance. A public screen should show only information useful for finding a meeting.

| ID | Status | Requirement | Acceptance check |
| --- | --- | --- | --- |
| SIGN-01 | Proposed | Show the meeting name, Ithaca start time, attendance format and room when supplied. Keep entries readable on the installed display. | From the usual viewing position, locate a meeting and room on a busy day without scrolling or using a mouse. |
| SIGN-02 | Proposed | Assign each meeting to one daily segment by local start time. Morning ends at 1 p.m. and evening begins at 1 p.m. | Check meetings starting at 12:30 p.m. and 1 p.m. The first appears only in morning even if it ends after 1 p.m. The second appears only in evening. Both appear in the daily view. |
| SIGN-03 | Proposed | The weekly building schedule includes in-person and hybrid meetings and omits remote-only meetings. | Compare a week containing all three formats with the public calendar. Verify the two meetings with a physical presence appear. |
| SIGN-04 | Proposed | Keep joining links, passcodes, invitations and free-form descriptions off shared screens and out of saved display data. | Supply a fictional meeting with distinctive test credentials. Check the screen and its saved display records for those values. |
| SIGN-05 | Proposed | Unattended displays must recover from a temporary outage without presenting yesterday’s schedule as today’s. | Interrupt updates across local midnight, then restore service. Verify the displayed date remains accurate and current meetings return without staff intervention. |

## Questions for ICR

Who checks the physical screens, and what should visitors see if no reliable schedule is available?

See [calendar requirements](calendar.md) and [display tests](../../scripts/test-signage-live.cjs).

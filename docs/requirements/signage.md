# Meeting displays at 518

## SIGN-BR-01 — Finding a meeting at 518

Visitors at 518 need to find upcoming meetings and their rooms at a glance.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| SIGN-FR-01 | Show meeting name, Ithaca start time, format and room when supplied. Keep listings legible. | From the usual viewing position, find a meeting and room on a busy day without scrolling or using a mouse. | **Partial** — [Display data tests](../../scripts/test-signage-live.cjs) check titles, times and room updates. Check format labels and readability on the installed screen. |
| SIGN-FR-03 | Include in-person and hybrid meetings in the weekly display. Exclude remote-only meetings. | Compare a week containing all three formats with the public calendar. Verify only meetings with a physical location appear. | **Partial** — [Live](../../scripts/test-signage-live.cjs) and [saved](../../scripts/test_calendar_plugin.py) schedules test all three formats. Compare the screen with the public calendar. |
| SIGN-FR-06 | Show today and the next six days on the weekly display. Advance the window at midnight Ithaca time. | On Monday, verify the display covers Monday through Sunday. At midnight, verify it drops Monday and adds the following Monday. | **Partial** — [Weekly schedule tests](../../scripts/test-signage-live.cjs) check the seven-day range and rollover on refresh. Verify the screen advances without intervention. |
| SIGN-FR-07 | Rotate pages when meetings exceed screen capacity. | Load more meetings than fit on one page. Verify every listing appears before the first page repeats. | **None** |

## SIGN-BR-02 — Meeting privacy

Meeting organizers need to keep online access details off public screens.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| SIGN-FR-04 | Exclude joining links, passcodes, invitations and descriptions from screens and saved display data. | Add fictional credentials to a test meeting. Check the screen and saved records for those values. | **Partial** — [Generated rows](../../scripts/test_calendar_plugin.py) and [cached records](../../scripts/test-signage-live.cjs) exclude sample sensitive fields. Check invitations and the rendered screen. |

## SIGN-BR-03 — Unattended operation

Visitors need the correct schedule after an outage, even when staff are unavailable.

The display gets live updates from the [ICR calendar service](https://ithaca-recovery.vercel.app/). If the service fails or the device loses internet access, an open display can use listings saved for the current seven-day window. If those are unavailable, it can use the schedule embedded in the page when it covers all seven days. Otherwise, it shows “Schedule unavailable.”

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| SIGN-FR-05 | Resume live updates without staff intervention after a calendar service or device connection outage. Never show yesterday’s schedule as today’s. | Block the calendar API across midnight in Ithaca. Verify the date range advances. Restore access and confirm new listings appear without reloading. Repeat with the device offline. | **Partial** — [Outage recovery and date changes](../../scripts/test-signage-live.cjs) are tested separately. Check both outages across midnight on an unattended screen. |

## Questions for ICR

Who checks the physical screens, and what should visitors see if no reliable schedule is available?

See [calendar requirements](calendar.md) and [display tests](../../scripts/test-signage-live.cjs).

## Retired requirements

- **SIGN-02** — Split morning and evening displays at 1 p.m. Ithaca time.

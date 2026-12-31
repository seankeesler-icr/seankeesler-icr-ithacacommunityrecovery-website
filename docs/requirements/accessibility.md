# Accessibility of ICR services

Visitors should be able to find meetings, plan visits and contact ICR with assistive technology. These checks do not certify compliance.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| ACC-01 | Proposed | Support keyboard navigation, filters, meeting details and forms. Keep focus visible. | Use only the keyboard. Open the mobile menu, filter meetings, open and close details, then reach a form. Check that focus returns to the trigger and never gets trapped. | **None** |
| ACC-02 | Proposed | Label controls and announce errors and submission results to screen readers. | Use a screen reader to find a form by heading, identify required fields, correct an invalid email and hear a simulated submission result. | **None** |
| ACC-03 | Proposed | Support narrow screens and zoom. Offer a list view for dense schedules. | At 320 CSS pixels wide, then at 200% zoom, check the meeting list, address and form for clipping or overlap. | **None** |
| ACC-04 | Proposed | Convey meaning without relying on color, images or motion alone. | Hide images, disable motion and use grayscale. Find an event time, distinguish errors from success and identify the selected filter. | **None** |
| ACC-05 | Proposed | Keep meeting and contact details available without scripts. | Disable scripts. Find a dated meeting list and ICR’s phone number. | **Partial** — [Static schedule data](../../scripts/test_calendar_plugin.py). Verify the dated list and phone number in a browser with scripting off. |
| ACC-06 | Proposed | Publish verified building access details and a contact for accommodation requests. | Check the Visit page against staff guidance on entrances and rooms. Find whom to contact with questions. | **None** |

## Questions for ICR

Which accessibility standard should ICR use? Who can verify building access details and coordinate testing with visitors who use assistive technology?

See [meeting calendar](calendar.md), [inquiries](inquiries.md) and [handoff notes](../HANDOFF.md).

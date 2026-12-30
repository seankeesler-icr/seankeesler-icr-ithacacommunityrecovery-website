# Accessibility of ICR services

People should be able to find a meeting, plan a visit and contact ICR with the devices and assistive technology they use. These checks are a starting point for review, not a certification of conformance.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| ACC-01 | Proposed | Make navigation, meeting filters, details and forms usable by keyboard with visible focus. | Without a mouse, open the mobile menu, find a meeting, open and close its details and continue from the originating control. Check for trapped or invisible focus. | **None** |
| ACC-02 | Proposed | Give controls meaningful names and announce validation errors and submission results to screen reader users. | With a screen reader, locate a form by heading, hear required fields, correct an invalid email and hear the result of a simulated submission. | **None** |
| ACC-03 | Proposed | Keep essential text and controls usable on narrow screens and when enlarged. Offer a readable list for dense schedules. | At a width of 320 CSS pixels and separately at 200% zoom, read a meeting listing, find the building address and use a form without clipped controls or overlapping text. | **None** |
| ACC-04 | Proposed | Communicate meaning without relying on color, images or motion alone. | Hide images and view the page in grayscale. Find an event time, distinguish an error from success and identify the selected meeting filter. | **None** |
| ACC-05 | Proposed | Keep essential meeting and contact information available when scripts fail. | Disable scripting. Find a dated meeting list and a phone number for contacting ICR. | **Partial** — [Static schedule data](../../scripts/test_calendar_plugin.py) is tested. Verify the dated list and phone number in a browser with scripting off. |
| ACC-06 | Proposed | Give visitors verified information about building access and a way to ask about accommodations. | Compare the Visit page with staff-confirmed entrance and room information. Verify a contact option is available for unanswered questions. | **None** |

## Questions for ICR

Which accessibility standard should guide formal reviews? Who can verify building access details and coordinate testing with visitors who use assistive technology?

See [meeting calendar](calendar.md), [inquiries](inquiries.md) and [handoff notes](../HANDOFF.md).

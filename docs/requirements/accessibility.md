# Accessibility of ICR services

Visitors should be able to find meetings, plan visits and contact ICR with assistive technology. These checks do not certify compliance.

## ACC-BR-01 — Keyboard and screen reader access

People who use a keyboard or screen reader need to find meetings and contact ICR without assistance.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| ACC-FR-01 | Support keyboard navigation, filters, meeting details and forms. Keep focus visible. | Use only the keyboard. Open the mobile menu, filter meetings, open and close details, then reach a form. Check that focus returns to the trigger and never gets trapped. | **None** |
| ACC-FR-02 | Label controls and announce errors and submission results to screen readers. | Use a screen reader to find a form by heading, identify required fields, correct an invalid email and hear a simulated submission result. | **None** |

## ACC-BR-02 — Readable information

Visitors need to read schedules and notices on small screens and with their preferred display settings.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| ACC-FR-03 **[Approved](README.md#approval-on-2027-01-01)** | Support narrow screens and zoom. Offer a list view for dense schedules. | At 320 CSS pixels wide, then at 200% zoom, check the meeting list, address and form for clipping or overlap. | **None** |
| ACC-FR-04 | Convey meaning without relying on color, images or motion alone. | Hide images, disable motion and use grayscale. Find an event time, distinguish errors from success and identify the selected filter. | **None** |
| ACC-FR-07 **[Approved](README.md#approval-on-2027-01-01)** | Keep text readable when site styles are removed. | Disable CSS or open Reader View. Check that category links, meeting names, times, formats and joining links remain distinct. | **Partial** — [Saved calendar](../../scripts/test_calendar_plugin.py) and [calendar display](../../scripts/test-calendar-display.cjs) tests check text spacing. Review the layout in a browser. |
| ACC-FR-08 **[Approved](README.md#approval-on-2027-01-01)** | Identify the current page or section in the primary navigation visually and for assistive technology. | On desktop and mobile, verify the current item is identifiable without color and announced by a screen reader. Check that Meetings remains the active section on AA, Al-Anon and Other Meetings pages. | **None** |
| ACC-FR-09 | Deliver images sized for the display while preserving readability and avoiding unnecessary downloads and layout shifts. Support a smaller mobile version of large hero photos and a single optimized file for ordinary images. | With the browser cache disabled and a slow connection simulated, check desktop, tablet and phone layouts. Verify images load without distortion, horizontal scrolling or moving surrounding text. Check network requests for a smaller mobile hero, no hidden images until needed, prompt loading of visible images and lazy loading of suitable offscreen images. Confirm a single-source photo displays correctly and a readable flyer opens at full size. | **Partial** — [Homepage tests](../../scripts/test-home-meetings.cjs) check when the hero image is added or removed. Browser checks confirmed the smaller mobile WebP and no hero download during an active mobile meeting. Verify [gallery lazy loading](../../theme/templates/chill-challenge.html), flyer readability and layout stability on a simulated slow connection. |

## ACC-BR-03 — Planning a visit

Visitors need to confirm meeting times and building access before traveling to 518, even when interactive features fail.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| ACC-FR-05 **[Approved](README.md#approval-on-2027-01-01)** | Keep meeting and contact details available without scripts. | Disable scripts. Find a dated meeting list and ICR’s phone number. | **Partial** — [Static schedule data](../../scripts/test_calendar_plugin.py). Verify the dated list and phone number in a browser with scripting off. |
| ACC-FR-06 | Publish verified building access details and a contact for accommodation requests. | Check the Visit page against staff guidance on entrances and rooms. Find whom to contact with questions. | **None** |

## Questions for ICR

Which accessibility standard should ICR use? Who can verify building access details and coordinate testing with visitors who use assistive technology?

See [meeting calendar](calendar.md), [inquiries](inquiries.md) and [handoff notes](../HANDOFF.md).

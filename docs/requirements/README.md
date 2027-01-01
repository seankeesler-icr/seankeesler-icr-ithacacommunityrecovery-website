# ICR website business requirements

The register describes visitor needs, approval decisions and ways to verify each requirement. Approval does not certify compliance.

| Area | What reviewers should consider |
| --- | --- |
| [Website content](content.md) | Can visitors find the information they need to visit, participate or support ICR? |
| [Editorial standards](editorial-standards.md) | How should contributors verify, approve and maintain public information? |
| [Meeting calendar](calendar.md) | Can visitors join online meetings from the homepage and find meetings during calendar outages? |
| [Privacy](privacy.md) | What information should ICR collect, share and retain? |
| [Inquiries](inquiries.md) | Can visitors reach the right team and tell whether ICR received their request? |
| [Announcements](announcements.md) | When should an announcement appear, and who can still see it afterward? |
| [Signage](signage.md) | Can people at 518 find their room without exposing online meeting details? |
| [Accessibility](accessibility.md) | Can visitors complete essential tasks across devices and with assistive technology? |

## Reading the requirements

Each business requirement (BR) states a need. Functional requirements (FRs) describe what the site or its contributors must do. Content requirements (CRs) specify what information to publish. Each row has acceptance criteria and test coverage. The section status applies to its rows unless a row states otherwise.

Existing requirements keep their area and number. For example, `SIGN-06` is now `SIGN-FR-06`. The heading determines the parent BR. Retired IDs such as `SIGN-02` stay retired.

## Approval on 2027-01-01

The project requester approved requirements implemented in the website repository as of January 1, 2027. This decision covers the following sections and individual rows. A partially implemented section remains proposed, with approvals marked on individual rows.

| Area | Approved sections | Additional approved rows |
| --- | --- | --- |
| [Accessibility](accessibility.md) | ACC-BR-01 | ACC-FR-03, 05, 07, 08 |
| [Announcements](announcements.md) | ANN-BR-01, 02 | — |
| [Calendar](calendar.md) | CAL-BR-01, 02, 05 | CAL-FR-06 |
| [Content](content.md) | CON-BR-01, 05 | CON-FR-06, 11 |
| [Inquiries](inquiries.md) | INQ-BR-01, 02, 03 | — |
| [Signage](signage.md) | SIGN-BR-01, 02, 03 | — |

Manual checks listed in the coverage column still apply. In addition to the implementation gaps below, these items remain proposed.

- ACC-FR-04 — Calendar category and view controls passed manual checks for selection, hover and keyboard focus in Chromium, including grayscale and forced colors. Event details and form feedback still need review with images and motion disabled.
- [ACC-FR-09](accessibility.md#acc-br-02--readable-information) — The Chill Challenge gallery uses lazy loading. Verify image requests and layout stability on a simulated slow connection, including announcement and event pages.
- ACC-FR-06 and CON-FR-03 need confirmed accessible entrance and route details.
- CON-FR-02 needs first-meeting attendance guidance. CON-FR-10 needs consistent event cost and registration details.
- [Editorial standards](editorial-standards.md) require confirmation of group names, content reviews, permissions and responsibilities.
- [Privacy](privacy.md) requires decisions on optional analytics and confirmation of access controls for inquiry records. The site has no optional analytics integration to demonstrate consent and withdrawal.

## Implementation gaps

Flags beside requirement IDs describe this branch. **Unmet** marks a confirmed gap. **Unverified** marks a dependency that needs confirmation outside the repository. An unmarked row carries no claim of compliance. Approval and automated coverage are separate.

| Area | Requirements | Finding |
| --- | --- | --- |
| [Monitoring](calendar.md#cal-br-04--calendar-service-monitoring) | CAL-FR-09, 10 | **Unverified** — No independent checks or outage and recovery alerts appear in the repository. Confirm external monitoring with ICR. |
| [Rental spaces](content.md#con-br-04--rentals-and-events) | CON-CR-12 | **Unmet** — Rentals shows only the Serenity Room photo and lacks details for each space. |
| [Rental procedures](content.md#con-br-04--rentals-and-events) | CON-CR-13 | **Unmet** — Rentals omits how ICR confirms a booking. |
| [Resources](content.md) | CON-FR-09 | **Unmet** — Resource listings lack individual descriptions and service areas. |
| [Privacy](privacy.md) | PRIV-FR-03, 04 | **Unmet** — This branch lacks a privacy notice covering service providers and shared devices, plus links from the footer and inquiry forms. |

Remove a flag and update this list once the acceptance criteria are verified.

## Automated coverage

The [CI workflow](../../.github/workflows/calendar-build.yml) runs on pushes to `main` and by request.

- **Automated** tests cover the full set of acceptance criteria.
- **Partial** rows link to tests and identify what remains to check.
- **None** means no matching test was found. Review the row manually.

Update coverage when tests change. Deployment alone does not verify the published site.

## Review process

1. Check each row against its acceptance criteria. Use fictional records and isolated test systems for inquiries and private data.
2. Cite the ID in feedback, issues and tests. Record open questions in the relevant document.
3. After ICR decides, update the status and link to a shareable decision record with the date and approving role. Keep personal details and private correspondence out of Git.

**Proposed** items await review. **Approved** items have ICR’s approval. **Retired** items no longer apply. Keep retired IDs and link to replacements. Passing tests do not imply approval.

See the [technical guides](../../README.md#technical-guides) for implementation details.

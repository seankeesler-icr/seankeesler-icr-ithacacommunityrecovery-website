# Website content

## CON-BR-01 — ICR and its leadership

Community members need to know what ICR does, who leads it and how to reach the right person.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CON-FR-01 | Explain ICR’s mission, whom it serves and its relationship to groups at 518. | Ask a new reader what ICR provides and which questions go to organizers. Compare the answer with ICR’s mission. | **None** |
| CON-FR-05 | Explain the board’s role. Distinguish current leaders from founders and former members. | Compare published names and roles with the roster approved for publication. Check that the founding board is labeled. | **None** |
| CON-FR-04 | Make current phone and online contacts easy to find. Explain what each handles. | Find the phone number and general inquiry form from both the homepage and a meeting page. Verify both against ICR’s contact list. | **None** |

## CON-BR-02 — Finding support

People seeking support need to know which meetings and services they can use and how to get started.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CON-FR-02 | Explain who may attend a first meeting, how to attend and where to ask about group practices. | Choose two groups with different attendance rules. Use each listing to find guidance or a contact. | **None** |
| CON-FR-09 **Unmet** | Give each recovery resource’s purpose, service area and working link or contact. | Compare entries with provider information. Check destinations and correct outdated listings. | **None** |

## CON-BR-03 — Visiting 518

Visitors need to plan their arrival and understand the rules that apply at 518.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CON-FR-03 | Give the address, directions, parking and entrance details. Explain how to confirm room access and accessibility. | Follow the Visit page from street to meeting room. Check parking and accessible entrance directions against signs and staff guidance. | **None** |
| CON-FR-11 **[Approved](README.md#approval-on-2027-01-01)** | Make building rules easy to find and distinguish them from group practices. | Find the code of conduct from Visit and Rentals. Compare it with rules posted at 518. Find whom to ask about rules. | **None** |

## CON-BR-04 — Rentals and events

Organizers need to compare rental spaces and know how to reserve one. Attendees need to know how to participate.

**Status** — Proposed

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CON-FR-06 **[Approved](README.md#approval-on-2027-01-01)** | Rank the Rentals page first for room rental searches. | Search for “rent”, “rental”, “rentals”, “renting”, “venue”, “room hire” and “room reservation”. Verify Rentals ranks first for each. | **Automated** — [Search tests](../../scripts/test-search.cjs). |
| CON-FR-10 | Publish event dates, start times, end times when known, locations, costs and participation instructions in text. Explain required registration. | Hide images. Compare arrival time, location, cost and registration instructions with the organizer’s information. | **None** |

| ID | Content requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CON-CR-12 **Unmet** | Provide a photo and description of each rental space. Include its location, capacity, accessibility and amenities. | Compare the Rentals page with ICR’s room inventory. Verify each photo shows the named room and confirm the details with the rental agent. | **None** |
| CON-CR-13 **Unmet** | Explain rental policies, how to check availability and how ICR confirms a booking. | For a one-time gathering, identify the rules, what to submit, whom to ask and how to tell the room is reserved. | **None** |

## CON-BR-05 — Supporting ICR

Donors and volunteers need to understand how their contributions help and how to participate.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| CON-FR-07 | Explain how gifts support ICR and how to donate. Name outside services before visitors leave the site. | Search for “donations”. Follow instructions to the payment step. Confirm the recipient and destination without paying. | **Partial** — [Search tests](../../scripts/test-search.cjs) check the destination page. Verify the giving information and payment link. |
| CON-FR-08 | Describe volunteer roles, commitments when known and how to apply. | Search for “volunteering”. Find how to apply for a role and confirm it with the coordinator. | **Partial** — [Search tests](../../scripts/test-search.cjs) check discoverability. Confirm roles and instructions. |

## Questions for ICR

- Which first-visit instructions apply throughout the building, and which should come from individual groups?
- Who can confirm changes to board listings, parking, accessible routes, room availability and building rules?

For publication and review, see [editorial standards](editorial-standards.md). Related requirements cover [meeting listings](calendar.md), [event visibility](announcements.md) and [accessibility](accessibility.md).

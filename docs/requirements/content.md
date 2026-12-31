# Website content

Visitors may be new to recovery, new to Ithaca or helping someone else. They should be able to decide where to go, what to expect and whom to ask without sharing their personal circumstances.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| CON-01 | Proposed | Explain ICR’s mission, whom it serves and its relationship to the groups that meet at 518. | Ask a first-time reader to describe what ICR provides and which questions belong with a meeting organizer. Compare the answer with ICR’s approved mission. | **None** |
| CON-02 | Proposed | Explain how to attend a first meeting, including how to tell who may attend and where to ask about group-specific practices. | Choose two groups with different attendance guidelines. From each listing, find the relevant guidance or a way to confirm it without assuming all groups follow the same rules. | **None** |
| CON-03 | Proposed | Give the street address, directions, parking guidance, entrance details and a way to confirm accessibility and room access. | Walk the route from the street to a meeting room using the Visit page. Compare parking and accessible entrance instructions with current signs and staff guidance. | **None** |
| CON-04 | Proposed | Make current phone and online contact options easy to find. Explain which inquiries each channel handles. | From the homepage and a meeting page, locate a phone number and a way to send a general question. Compare both with ICR’s current contact list. | **None** |
| CON-05 | Proposed | Explain the board’s role and distinguish current leadership from founding or former members. | Compare officer roles and names approved for publication with the current roster. Check that readers can distinguish the founding board from current directors. | **None** |
| CON-06 | Proposed | Make rental information searchable. Explain available spaces, expectations for use, how to check availability and when a booking is confirmed. | Search for “room reservation” and use the result to plan a one-time gathering. Identify what to submit and how to tell whether the room is reserved. | **Partial** — [Search tests](../../scripts/test-search.cjs) check rental queries. Review space details and booking instructions manually. |
| CON-07 | Proposed | Explain how contributions support ICR and where to donate. Identify any outside service before visitors leave the site. | Search for “donations” and follow the giving instructions up to the payment step. Confirm the recipient and destination without making a payment. | **Partial** — [Search tests](../../scripts/test-search.cjs) check the destination page. Verify the giving information and payment link manually. |
| CON-08 | Proposed | Describe current volunteer opportunities, expected commitments where known and how to express interest. | Search for “volunteering”, choose a listed activity and find the next step. Confirm with the volunteer coordinator that the opportunity is current. | **Partial** — [Search tests](../../scripts/test-search.cjs) check discoverability. Confirm roles and instructions manually. |
| CON-09 | Proposed | Describe the purpose and geographic scope of each recovery resource and provide a working link or contact method. | Check each entry against the provider’s current information. Verify the destination offers the described service and correct outdated listings. | **None** |
| CON-10 | Proposed | Give event dates, start and end times when known, location, cost and participation instructions in text. Explain registration when required. | With images disabled, use an event page to decide when to arrive, where to go, what to pay and whether to register. Compare the answers with the organizer’s information. | **None** |
| CON-11 | Proposed | Make building rules easy to find and distinguish them from individual groups’ practices. | Starting from the Visit and Rentals pages, locate the code of conduct. Compare it with the current rules posted at 518 and identify where to direct questions. | **None** |

## Questions for ICR

- Which first-visit instructions apply throughout the building, and which should come from individual groups?
- Who can confirm changes to board listings, parking, accessible routes, room availability and building rules?

For publication and review, see [editorial standards](editorial-standards.md). Related requirements cover [meeting listings](calendar.md), [event visibility](announcements.md) and [accessibility](accessibility.md).

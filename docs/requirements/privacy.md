# Visitor privacy

Visiting a recovery website can reveal sensitive interests. This draft guides ICR’s review and does not replace the public privacy notice.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| PRIV-01 | Proposed | Require ICR approval and visitor opt-in for optional analytics. Keep core tasks available without consent. | In a new profile, find a meeting, search and open each form. Verify no optional analytics requests or cookies appear. Repeat after declining if offered. | **None** |
| PRIV-02 | Proposed | Honor Global Privacy Control and withdrawal. Exclude meeting, search and inquiry pages from optional analytics. Preview consent never carries over. | Simulate preview and live opt-ins, withdrawal and a privacy signal. Verify only eligible homepage visits with live consent send analytics. | **None** |
| PRIV-03 | Proposed | Link to a plain-language privacy notice in the footer and before submission on each form. Explain who receives data, why and how to ask questions. | Follow each link. Compare the notice with actual recipients and follow-up practices. | **None** |
| PRIV-04 | Proposed | Explain what hosting, calendar, newsletter and donation services receive and what remains on shared devices. | Trace a meeting lookup, search and newsletter or donation handoff. Check that the notice covers service providers and search terms in browser history. | **None** |
| PRIV-05 | Proposed | Restrict inquiry records and notifications to authorized follow-up staff or volunteers. Never publish submissions or notes. | Submit a fictional inquiry in a test system. Check authorized and unrelated accounts. Search public pages and results for the test details. | **None** |

## Decisions before approval

- Are service availability checks, error reports and aggregate hosting statistics sufficient? What decision would analytics inform?
- Who can access inquiry records and notification emails, how long should each be retained, and who handles deletion requests?
- Which online meeting details have organizers authorized for public distribution?

See [inquiries](inquiries.md) and [meeting display safeguards](signage.md).

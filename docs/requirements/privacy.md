# Visitor privacy

A visit to a recovery website can reveal sensitive interests. People should understand who receives their information and be able to find help without optional tracking. This is a discussion draft for ICR. It is separate from the public privacy notice.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| PRIV-01 | Proposed | Keep optional visitor analytics off unless ICR approves their use and the visitor opts in. All core tasks remain available without consent. | In a fresh browser, find a meeting, search and open each inquiry form. Verify no optional analytics requests or cookies appear. Repeat after declining if a choice is offered. | **None** |
| PRIV-02 | Proposed | If analytics are introduced, honor Global Privacy Control, allow withdrawal and keep meeting, search and inquiry pages free of optional analytics. A preview choice never grants live consent. | In a test environment, try a preview opt-in, a live opt-in, withdrawal and a browser privacy signal. Verify only an eligible homepage visit with live consent can send analytics. | **None** |
| PRIV-03 | Proposed | Explain data use in plain language from the footer and before submission on each inquiry form. Identify the recipients, purpose and a way to ask questions. | Follow the privacy link from the footer and each form. Compare the notice to the actual recipients and follow-up process. | **None** |
| PRIV-04 | Proposed | Explain what hosting, calendar, newsletter and donation services receive and what may remain on a shared device. | Trace a meeting lookup, a search and a newsletter or donation handoff. Verify the notice covers external services and any search terms visible in browser history. | **None** |
| PRIV-05 | Proposed | Limit inquiry records and notifications to authorized people responsible for follow-up. Never publish submissions or internal notes. | Use a fictional inquiry in a test system. Verify access with an authorized and an unrelated account. Check public pages and search results for the fictional details. | **None** |

## Decisions before approval

- Are service availability checks, error reports and aggregate hosting statistics sufficient? What specific decision would optional analytics inform?
- Who can access inquiry records and notification emails, how long should each be retained, and who handles deletion requests?
- Which online meeting details have organizers authorized for public distribution?

See [inquiries](inquiries.md) and [meeting display safeguards](signage.md).

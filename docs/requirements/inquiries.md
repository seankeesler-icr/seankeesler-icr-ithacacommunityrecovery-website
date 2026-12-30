# Contact, rental and volunteer inquiries

Visitors need to reach the right people without disclosing unnecessary personal information. ICR needs to recover requests even when a notification fails.

| ID | Status | Requirement | Acceptance check |
| --- | --- | --- | --- |
| INQ-01 | Proposed | Route general questions, rental requests and volunteer offers to their respective teams. | Submit one fictional request of each kind in a test system. Verify each appears once in the correct queue and the intended team receives the notification. |
| INQ-02 | Proposed | Clearly mark required information. Phone is optional throughout. A message is required for general and volunteer inquiries and optional for rentals. Discourage sensitive personal details. | With a name and valid email, leave phone and message blank. Verify only the rental request can proceed and the other forms identify the missing message. |
| INQ-03 | Proposed | Confirm receipt only after the request is saved. A receipt makes no promise of email delivery, a reply or a room reservation. | Simulate a notification failure after saving a rental request. Verify the visitor sees a receipt and staff can identify the failed notification and follow up. |
| INQ-04 | Proposed | Preserve typed information after an error and prevent duplicate records when retrying an unchanged request. | Simulate a lost response after saving. Retry without editing. Verify one record remains and the visitor receives confirmation. |
| INQ-05 | Proposed | Provide a phone alternative when online submission is unavailable. | Disable scripting or disconnect the form service. Verify visitors can find ICR’s phone number without submitting. |

## Questions for ICR

Who checks unanswered requests and failed notifications? What response time, if any, can ICR promise visitors?

See [privacy requirements](privacy.md) and [inquiry setup and verification](../../integrations/apps-script/README.md). Production forms send real messages.

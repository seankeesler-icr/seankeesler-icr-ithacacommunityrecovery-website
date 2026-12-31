# Contact, rental and volunteer inquiries

Visitors need to reach ICR without sharing unnecessary details. Staff need to retrieve requests even if notifications fail.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| INQ-01 | Proposed | Route general, rental and volunteer inquiries to the teams responsible. | Submit one test request per form. Verify one record in each correct queue and notification to the intended team. | **Partial** — [Mock rental submission](../../scripts/test-inquiries.cjs) checks a saved row and notification count. Check all three destinations and recipients. |
| INQ-02 | Proposed | Mark required fields. Phone is optional. Require messages for general and volunteer inquiries only. Discourage sensitive details. | Enter a name and valid email. Leave phone and message blank. Only Rentals should proceed. Other forms should flag the missing message. | **Partial** — [Blank field tests](../../scripts/test-inquiries.cjs) cover rental acceptance and contact rejection. Check volunteer rules, labels and privacy guidance. |
| INQ-03 | Proposed | Confirm receipt only after saving. Never imply email delivery, a promised reply or a reservation. | Simulate a notification failure after saving a rental inquiry. Check the receipt and confirm staff can find the failure and follow up. | **Partial** — [Simulated mail failure](../../scripts/test-inquiries.cjs) checks the saved record and failure status. Check visitor-facing receipt wording. |
| INQ-04 | Proposed | Preserve entries after errors. Prevent duplicates on unchanged retries. | Drop the response after saving. Retry without edits. Verify one record and a receipt. | **Partial** — [Duplicate submission](../../scripts/test-inquiries.cjs) checks one record and one notification. Check retries and retained input. |
| INQ-05 | Proposed | Offer a phone alternative when online submission fails. | Disable scripts or disconnect the service. Find ICR’s number without submitting. | **None** |

## Questions for ICR

Who checks unanswered requests and failed notifications? Can ICR promise a response time?

See [privacy requirements](privacy.md) and [inquiry setup and verification](../../integrations/apps-script/README.md). Production forms send real messages.

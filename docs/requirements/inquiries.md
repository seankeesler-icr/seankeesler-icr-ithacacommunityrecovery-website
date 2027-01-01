# Contact, rental and volunteer inquiries

## INQ-BR-01 — Reaching ICR

Visitors need a way to contact the appropriate ICR team and receive a response.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| INQ-FR-01 | Route general, rental and volunteer inquiries to the teams responsible. | Submit one test request per form. Verify one record in each correct queue and notification to the intended team. | **Partial** — [Mock rental submission](../../scripts/test-inquiries.cjs) checks a saved row and notification count. Check all three destinations and recipients. |
| INQ-FR-02 | Mark required fields. Phone is optional. Require messages for general and volunteer inquiries only. Discourage sensitive details. | Enter a name and valid email. Leave phone and message blank. Only Rentals should proceed. Other forms should flag the missing message. | **Partial** — [Blank field tests](../../scripts/test-inquiries.cjs) cover rental acceptance and contact rejection. Check volunteer rules, labels and privacy guidance. |
| INQ-FR-05 | Offer a phone alternative when online submission fails. | Disable scripts or disconnect the service. Find ICR’s number without submitting. | **None** |

## INQ-BR-02 — Reliable submissions

Visitors need to know whether ICR received an inquiry and be able to retry without creating duplicates.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| INQ-FR-03 | Confirm receipt only after saving. Never imply email delivery, a promised reply or a reservation. | Simulate a notification failure after saving a rental inquiry. Check the receipt and confirm staff can find the failure and follow up. | **Partial** — [Simulated mail failure](../../scripts/test-inquiries.cjs) checks the saved record and failure status. Check visitor-facing receipt wording. |
| INQ-FR-04 | Preserve entries after errors. Prevent duplicates on unchanged retries. | Drop the response after saving. Retry without edits. Verify one record and a receipt. | **Partial** — [Duplicate submission](../../scripts/test-inquiries.cjs) checks one record and one notification. Check retries and retained input. |

## INQ-BR-03 — Staff follow-up

Staff need to know when an inquiry arrives and be able to retrieve it if email fails.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| INQ-FR-06 | Save each accepted inquiry with its submission time and reference number before notifying staff. | Submit a test inquiry. Verify the record contains the submitted details, time and reference number before the email attempt. | **Partial** — [Inquiry tests](../../scripts/test-inquiries.cjs) check saved records. Verify the timestamp and order of operations. |
| INQ-FR-07 | Email the responsible team and record whether the send attempt succeeded. Keep the inquiry if email fails. | Simulate a successful send and a failed send. Verify staff can retrieve both inquiries and distinguish their notification statuses. | **Partial** — [Inquiry tests](../../scripts/test-inquiries.cjs) check both outcomes for rentals. Verify contact and volunteer requests. |

## Current implementation

[Google Apps Script](../../integrations/apps-script/Code.gs) saves each inquiry in Google Sheets, then emails the team assigned to that form. The spreadsheet records the send attempt as pending, sent or failed. A sent status does not confirm delivery.

## Questions for ICR

Who checks unanswered requests and failed notifications? Can ICR promise a response time?

See [privacy requirements](privacy.md) and [inquiry setup and verification](../../integrations/apps-script/README.md). Production forms send real messages.

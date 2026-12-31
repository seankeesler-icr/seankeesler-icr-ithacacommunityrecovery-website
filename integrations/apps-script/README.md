# Native inquiry submission setup

[pelicanconf.py](../../pelicanconf.py) defines the Contact, Rentals and Volunteer forms in `INQUIRY_FORMS`. They submit to `INQUIRY_ENDPOINT`. If the endpoint is unset, the forms disable submission and show a phone number.

Newsletter signup uses `NEWSLETTER_URL` to open Zeffy with `utm_source=website` for referral tracking. It bypasses Apps Script.

## Verified source mapping

Headers read from the user-provided [518 ICR Outreach Communications Log](https://docs.google.com/spreadsheets/d/15hKu59Z4qEOUfkGGj9sy8bLvzyWti4THr_cdIQ7HIdo/edit) on November 12, 2026:

| Website form | Destination tab |
|---|---|
| Contact | Info Requests |
| Rentals | Rental Requests |
| Volunteer | Volunteer Request |

Columns A–H hold Date and Time, First Name, Last Name, Email, Phone, Message, Board Member Responded and Board Notes. The server sets the timestamp. Board response and notes stay blank on new inquiries.

## Set up or replace the integration under an ICR account

1. Create a standalone Google Apps Script project owned by ICR. Paste `Code.gs` into the editor.
2. In Project Settings → Script Properties, set:
   - `SPREADSHEET_ID`: `15hKu59Z4qEOUfkGGj9sy8bLvzyWti4THr_cdIQ7HIdo`
   - `CONTACT_RECIPIENT`: the approved contact inbox
   - `RENTALS_RECIPIENT`: the approved rental inbox
   - `VOLUNTEER_RECIPIENT`: the approved volunteer inbox
   - `ALLOWED_ORIGINS`: comma-separated exact origins without trailing slashes. Include `https://ithacacommunityrecovery.org` in production. Use local origins such as `http://localhost:8000` only for testing.
3. Run `setup()` and authorize access. It checks A:H against the verified headers and adds I:J tracking headers, **Website Submission ID** and **Website Notification Status**, on these three tabs only. It refuses conflicting headers/data. Review those two additional columns with ICR before running setup. Keep the log private; share only with authorized volunteers.
4. Deploy → New deployment → Web app. Execute as the ICR owner; permit **Anyone**, including signed-out visitors (subject to Workspace policy). Authorize the spreadsheet and email scopes. The endpoint is public; spreadsheet sharing stays private. Do not publish private Sheet data.
5. Copy the deployed `/exec` URL into `INQUIRY_ENDPOINT` in `pelicanconf.py`, then rebuild with `make html` or `make publish`.
6. On code changes, update the deployment to a new version. Keep recipient details and private configuration in Script Properties.

## Submission behavior

The browser performs a normal URL-encoded POST into a hidden response iframe; no personal data appears in the URL. Google HTML Service returns a receipt message to the exact allowed origin. The website checks the Google response origin and a random submission ID before showing inline confirmation. Do not use `fetch(mode: 'no-cors')`: an opaque response cannot confirm a saved row.

Server validation, field length limits, a honeypot, a short per-email throttle, and formula-safe Sheet values are included. The endpoint routes form types through a fixed server-side tab/recipient map. An origin field is an allowlist for response routing, not authentication; if abuse develops, add verified CAPTCHA or an edge endpoint with rate limits before relying on this for higher volume.

A script lock and submission ID prevent repeated POSTs of the same inquiry from creating multiple rows. An unedited retry after a timeout uses the same ID. Notifications use MailApp with the visitor’s address as Reply-To. Confirmation means the inquiry is saved; it does not claim email delivery. If email fails, the row remains and column J records failure. An ICR maintainer must monitor pending/failed notifications, review Apps Script executions/quota, and follow up from the Sheet. This script does not trigger the existing Google Form; do not add duplicate email triggers on this direct-write path.

## Required live tests

Coordinate with the receiving teams before sending labeled tests to the live endpoint. Use an isolated test system for failure simulations. Check signed-out desktop and phone sessions.

- Verify required name/email fields and message rules (Contact/Volunteer required, Rentals optional); phone optional everywhere.
- Send an explicitly labeled test for each form; verify inline confirmation, correct tab, exactly one A:F response, blank G:H, and inbox delivery/Reply-To.
- Retry the same submission ID; verify one row and one notification.
- Test invalid data, duplicate clicks, disconnected network, and delayed/failed response. No success message should appear without a matching positive server receipt; typed data must remain on failure.
- Check notification failure preserves the row and records status.
- Verify keyboard focus, labels, phone layout, signed-out Google access and the response iframe’s confirmation message.

Google reference: https://developers.google.com/apps-script/reference/html/html-output and https://developers.google.com/apps-script/guides/html/restrictions.

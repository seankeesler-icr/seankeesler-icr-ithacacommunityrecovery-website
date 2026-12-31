# ICR website business requirements

These drafts describe what people should be able to do on the Ithaca Community Recovery website and how ICR can check the results. They draw on existing site behavior and proposed changes. **All requirements are proposed.** The drafts do not establish policy or certify that the site meets every requirement.

| Area | What reviewers should consider |
| --- | --- |
| [Website content](content.md) | Can visitors find the information they need to visit, participate or support ICR? |
| [Editorial standards](editorial-standards.md) | How should contributors verify, approve and maintain public information? |
| [Meeting calendar](calendar.md) | Can someone find a meeting and tell whether the schedule is current? |
| [Privacy](privacy.md) | What information should ICR collect, share and retain? |
| [Inquiries](inquiries.md) | Can visitors reach the right team and tell whether ICR received their request? |
| [Announcements](announcements.md) | When should an announcement appear, and who can still see it afterward? |
| [Signage](signage.md) | Can people at 518 find their room without exposing online meeting details? |
| [Accessibility](accessibility.md) | Can visitors complete essential tasks across devices and with assistive technology? |

## Automated coverage

The [CI workflow](../../.github/workflows/calendar-build.yml) runs the linked tests on pushes to `main` and on manual runs. Coverage describes what the tests check, independently of approval status.

- **Automated** means tests cover the entire acceptance check.
- **Partial** links to tests for part of the check and identifies what remains to verify.
- **None** means no automated test was found for this check. Use the acceptance check for manual review.

When a test changes, update the corresponding rows. A scheduled deployment alone does not verify the published result.

## How to review a requirement

1. Read the outcome and try the acceptance check in the same row. Use fictional records and isolated test systems for inquiries and private data.
2. Reference the requirement ID in feedback, issues and tests. Record unresolved decisions in the relevant document.
3. When ICR makes a decision, update the row's status and link to a shareable decision record with the date and approving role. Keep private correspondence and personal details out of Git.

**Proposed** means awaiting a decision. **Approved** means ICR has accepted the requirement. **Retired** means it no longer applies. Preserve retired IDs and link to replacements. A code change or a passing test alone does not establish approval.

Implementation instructions belong in the [project README](../../README.md) and the linked technical guides. Keep these requirements focused on outcomes that should survive a change of hosting provider or software.

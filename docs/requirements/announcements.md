# News and event announcements

## ANN-BR-01 — Publication dates

Editors need promotions to start and end on the intended dates without a manual update.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| ANN-FR-01 | Use Ithaca dates. Include the opening day and exclude the closing day. Reject closing dates on or before opening. | Set December 20 as opening and January 1 as closing. After daily updates, verify the post appears on December 20 and 31 and stays hidden on December 19 and January 1. | **Partial** — [Window boundaries and invalid dates](../../scripts/test_scheduled_posts.py). Check publication across New Year in Ithaca time. |
| ANN-FR-05 | Update listings daily without requiring edits. | Let a test post expire without edits. After scheduled publication, verify it disappears from the public homepage and search. | **None** |

## ANN-BR-02 — Finding current news

Visitors need to distinguish current events from past or upcoming promotions, including when following a saved link.

**Status** — [Approved](README.md#approval-on-2027-01-01)

| ID | Functional requirement | Acceptance criteria | Automated coverage |
| --- | --- | --- | --- |
| ANN-FR-02 | Distinguish event and publication dates. Include event details in text. | Publish a December 31 event on December 20. Hide images and check the event date, time and location. | **None** |
| ANN-FR-03 | Feature news once on the homepage. List all active posts on News. | Publish one featured and four ordinary posts. Check for one feature and the three newest nonfeatured posts on the homepage. Find all five on News. | **Partial** — [Active listing membership](../../scripts/test_scheduled_posts.py). Check featured placement, ordering and item counts. |
| ANN-FR-04 | Omit inactive posts from listings, search and the sitemap. Keep direct links working with a status notice. | Before and after the publication window, check the notice at the saved link and confirm all three exclusions. | **Partial** — [Listing exclusions](../../scripts/test_scheduled_posts.py) and [search and sitemap exclusions](../../scripts/test_site_output.py). Check direct links and status notices. |

**Direct links work before publication.** Keep confidential drafts off the site.

## Questions for ICR

How soon after midnight must changes be visible? Who handles a missed publication or an urgent cancellation?

See the [editor’s guide to posts and visibility](../POSTS.md).

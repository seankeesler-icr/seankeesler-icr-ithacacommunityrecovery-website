# News and event announcements

Editors should be able to schedule promotions without editing the site at midnight.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| ANN-01 | Proposed | Use Ithaca dates. Include the opening day and exclude the closing day. Reject closing dates on or before opening. | Set December 20 as opening and January 1 as closing. After daily updates, verify the post appears on December 20 and 31 and stays hidden on December 19 and January 1. | **Partial** — [Window boundaries and invalid dates](../../scripts/test_scheduled_posts.py). Check publication across New Year in Ithaca time. |
| ANN-02 | Proposed | Distinguish event and publication dates. Include event details in text. | Publish a December 31 event on December 20. Hide images and check the event date, time and location. | **None** |
| ANN-03 | Proposed | Feature news once on the homepage. List all active posts on News. | Publish one featured and four ordinary posts. Check for one feature and the three newest nonfeatured posts on the homepage. Find all five on News. | **Partial** — [Active listing membership](../../scripts/test_scheduled_posts.py). Check featured placement, ordering and item counts. |
| ANN-04 | Proposed | Omit inactive posts from listings, search and the sitemap. Keep direct links working with a status notice. | Before and after the publication window, check the notice at the saved link and confirm all three exclusions. | **Partial** — [Listing exclusions](../../scripts/test_scheduled_posts.py) and [search and sitemap exclusions](../../scripts/test_site_output.py). Check direct links and status notices. |
| ANN-05 | Proposed | Update listings daily without requiring edits. | Let a test post expire without edits. After scheduled publication, verify it disappears from the public homepage and search. | **None** |

**Direct links work before publication.** Keep confidential drafts off the site.

## Questions for ICR

How soon after midnight must changes be visible? Who handles a missed publication or an urgent cancellation?

See the [editor’s guide to posts and visibility](../POSTS.md).

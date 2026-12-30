# News and event announcements

Editors need to schedule promotions in advance and stop promoting expired events without having to edit the site at midnight.

| ID | Status | Requirement | Acceptance check | Automated coverage |
| --- | --- | --- | --- | --- |
| ANN-01 | Proposed | Use Ithaca dates. Include the first publication day and exclude the first hidden day. Reject a closing date on or before the opening date. | Schedule a notice from December 20 until January 1. Check the published listings after each daily update on December 19, 20, 31 and January 1. Only December 20 and 31 should include it. | **Partial** — [Window boundaries and invalid dates](../../scripts/test_scheduled_posts.py) are tested. Check publication across New Year in Ithaca time. |
| ANN-02 | Proposed | Distinguish when an event happens from when its promotion begins. Show essential details in text. | Publish a December 31 event on December 20. With images off, verify the event date, time and location are clear. | **None** |
| ANN-03 | Proposed | Give featured news prominence without duplicating it in recent items. Keep all active announcements available from News. | Publish one featured and four ordinary items. Verify one featured placement, the three newest other items on the homepage and all five on News. | **Partial** — [Active listing membership](../../scripts/test_scheduled_posts.py) is tested. Check featured placement, ordering and item counts. |
| ANN-04 | Proposed | Exclude inactive announcements from listings, site search and the sitemap. Keep direct links usable with a notice explaining their status. | Open a saved link before and after the promotion window. Check the status notice and verify the item is absent from discovery pages and the sitemap. | **Partial** — [Listing exclusions](../../scripts/test_scheduled_posts.py) and [search and sitemap exclusions](../../scripts/test_site_output.py) are tested. Check direct links and status notices. |
| ANN-05 | Proposed | Apply date changes automatically each day even when nobody edits the site. | Let a test announcement expire without a content change. After the scheduled publication, check the public homepage and search results. | **None** |

**Editorial caution.** Anyone with a direct link may read an announcement before promotion begins. Keep confidential drafts out of public content.

## Questions for ICR

How soon after midnight must changes be visible? Who handles a missed publication or an urgent cancellation?

See the [editor’s guide to posts and visibility](../POSTS.md).

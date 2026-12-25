# Posts and visibility windows

Posts are Markdown pages under `content/pages/` with `Post: true` and `Template: post`. The `scheduled_posts` plugin filters listing visibility at build time in America/New_York. All post pages are generated so direct links continue working.

Example metadata:

```text
Title: The 518 Block Party
Slug: block-party-example
Template: post
Post: true
Publish_on: 2026-11-18
Hide_on: 2026-12-01
Post_example: true
Summary: A short plain-language introduction for the homepage card.
```

## Event announcements

Add `Event_date` to show the weekday and date below the title and on listing cards. The remaining event fields are optional.

```text
Event_date: 2026-12-31
Event_time: 8:00 PM – 12:30 AM
Event_location: 518 West Seneca Street, Ithaca
Event_location_url: visit/
Event_image: images/alcathon-2026.jpg
```

Use a site-relative path without a leading slash for the location link. Omit the link for plain text. Store the flyer under `content/images/`. It appears beside the text on desktop and below it on narrow screens. Include essential flyer information in the text for accessibility.

Omit `Event_date` for news items to show “Published” and the publication date. Event dates do not affect visibility or sorting.

## Visibility

Publish_on is inclusive, starting at midnight. Hide_on is exclusive: the post is hidden from that date onward. Both must be YYYY-MM-DD and Hide_on must be later. Set `Featured: true` to show an active post above the homepage hero. Optional `Banner_text` replaces the summary there, and `Banner_image` takes a decorative image path relative to content (e.g. `images/alcathon-fireworks.jpg`). The latest three other active posts appear below the hero; `/news/` shows all active posts, newest publish date first. When none are active, the homepage section disappears and the news page shows an empty state.

Upcoming and expired posts are omitted from the site's generated search index and sitemap. They remain accessible by direct URL and display a window-status notice. This is visibility management, not access control: unpublished information must not be stored in a public post.

The Block Party sample uses the user's screenshot as its source. Its content explicitly identifies it as a past-event example; the screenshot's conflicting date/time text is not used as a current event announcement. `Post_example: true` adds example labels to the listing and page. Remove this flag and the example-specific copy when authoring a real promotion.

Visibility changes only on a successful rebuild and deployment. A scheduled job must publish the output for dates to take effect on the hosted site. The existing hourly workflow produces an artifact; its hosting deployment still needs connecting. Refreshing the browser alone does not recompute the post's date window.

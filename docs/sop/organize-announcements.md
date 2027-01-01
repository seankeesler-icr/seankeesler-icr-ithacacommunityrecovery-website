# Organize announcements and events by year

## Folder structure

Keep permanent pages in `content/pages/`. Put each year’s announcements, event pages and supporting pages together in `content/announcements/YYYY/`. Give each year one shared `images/` folder.

```text
content/
├── pages/
│   ├── about.md
│   ├── news.md
│   └── visit.md
├── announcements/
│   ├── 2026/
│   │   ├── alcathon-2026.md
│   │   ├── block-party-example.md
│   │   └── images/
│   │       ├── alcathon-2026.webp
│   │       └── alcathon-fireworks.webp
│   └── 2027/
│       ├── chill-challenge.md
│       ├── chill-challenge-fundraising.md
│       └── images/
│           ├── chill-hero.webp
│           ├── chill-dip.webp
│           ├── chill-community.webp
│           ├── chill-celebrate.webp
│           └── chill-fundraising.webp
├── images/
└── wp-content/
```

## Choose a year

1. For an event, use the year it starts. The Alcathon starts December 31, 2026, so it belongs in `2026/` even though it ends after midnight. The January 2027 Chill Challenge belongs in `2027/` even if promotion begins in December 2026.
2. Keep supporting pages with the event. For example, put the Chill Challenge fundraising guide beside the event page.
3. For news without an event date, use the year in `Publish_on`. Create a four-digit year folder when you add its first item. The build discovers each year’s `images/` folder automatically.

## Add the page and images

- For scheduled news, follow [Add a news item or event](add-news-item.md) using the year folder. For a dedicated event page, keep its own template and visibility settings. Sharing a folder does not make the Chill Challenge page a scheduled post.
- [Prepare event images](add-images.md) and save them in that year’s `images/` folder. Include the event name in each filename so flyers and banners are easy to match. Keep permanent and shared images in `content/images/` and existing legacy assets in `content/wp-content/`.
- Write image metadata paths relative to `content/`. The [Alcathon post](../../content/announcements/2026/alcathon-2026.md) uses these fields.

```text
Slug: alcathon-2026
Banner_image: announcements/2026/images/alcathon-fireworks.webp
Event_image: announcements/2026/images/alcathon-2026.webp
Social_image: announcements/2026/images/alcathon-2026.webp
```

## Verify links and visibility

[Preview the site](preview-changes.md). Check the page at its slug, such as `/alcathon-2026/`. Keep existing slugs when moving pages. Check new slugs across all years and permanent pages because the year folder does not appear in the page URL. Verify the banner, full-size flyer, social preview image and links between related pages.

For scheduled posts, check the homepage and News during the promotion window. After `Hide_on` takes effect, leave the Markdown and images in place. Verify the listings no longer promote the post and its direct link still shows the expiration notice. For dedicated event pages, review navigation and registration links separately when the event ends.

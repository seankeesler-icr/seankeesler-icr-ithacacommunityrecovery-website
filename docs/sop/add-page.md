# Add a page and optional menu link

Use a page for information that remains available. For temporary promotions, [add a news item](add-news-item.md).

> [!NOTE]
> **Proposed change — Content organization**
>
> Dedicated event pages would move to `content/announcements/YYYY/`. Permanent pages would stay in `content/pages/`.
>
> [Review the proposed folder structure](organize-announcements.md). Until the change is implemented, follow the current procedure below.

## Before you start

[Start an editing branch](README.md#before-you-edit). Choose a short [slug](README.md#slug) using lowercase letters, numbers and hyphens. Check existing slugs in `content/pages/` and [URL inventory](../URLS.md) before choosing one.

If the page includes a photo or illustration, [prepare and add images](add-images.md) before committing the page.

## Procedure

1. Create a Markdown file in `content/pages/`. Use a short, descriptive filename with lowercase letters, numbers and hyphens, such as `visitor-guide.md`. Keep the blank line after the metadata.

For example:

```markdown
Title: Visitor guide
Slug: visitor-guide
Description: Plan a first visit to 518.
Keywords: arrival, parking, directions

## Before you leave

[Check directions and parking](../visit/).
```

2. Start section headings with `##`. The page template displays the title as the main heading.
3. [Link to the page](link-pages.md) from a related page and save your changes.

## Optional menu link

1. Choose the header or footer menu.
2. Open [pelicanconf.py](../../pelicanconf.py). Find `NAV` for the header or `FOOTER_NAV` for the footer.
3. Insert your menu label and page slug as a pair where you want the link to appear in the list. Separate entries with commas. Use a trailing slash and no leading slash.

For example:

```python
('Visitor guide', 'visitor-guide/'),
```

4. Save `pelicanconf.py`.

## Verify and troubleshoot

[Preview](preview-changes.md) the page at its slug, such as `/visitor-guide/`. Follow the inbound link. Check any menu entry on desktop and in the narrow-screen menu or footer. Search for the page title. Then [publish](publish-changes.md).

If the page returns 404, check the slug, build output and link spelling. If the header wraps, shorten the label or use a related page or footer link. If the build reports a syntax error, check the commas and quotes in the menu list.

See [content requirements](../requirements/content.md) and [accessibility requirements](../requirements/accessibility.md).

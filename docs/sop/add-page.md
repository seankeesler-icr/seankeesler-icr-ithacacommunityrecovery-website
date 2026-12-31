# Add a page and optional menu link

Use a page for information that remains available. For temporary promotions, [add a news item](add-news-item.md).

## Before you start

[Start an editing branch](README.md#before-you-edit). Choose a short lowercase slug with hyphens. The slug sets the public address. Check existing slugs in `content/pages/` and [URL inventory](../URLS.md) before choosing one.

## Procedure

1. Create a Markdown file in `content/pages/`. Use a short, descriptive filename with lowercase letters, numbers and hyphens, such as `visitor-guide.md`. Adapt the example below to your page. Keep the blank line after the metadata.

```markdown
Title: Visitor guide
Slug: visitor-guide
Description: Plan a first visit to 518.
Keywords: arrival, parking, directions

## Before you leave

[Check directions and parking](../visit/).
```

2. Start section headings with `##`. The page template displays the title as the main heading.
3. [Link to the page](link-pages.md) from a related page so visitors can find it. A menu entry is optional.
4. For a menu entry, open [pelicanconf.py](../../pelicanconf.py). Add a pair with your menu label and slug, as shown below. Put it inside the existing `NAV` list for the header or `FOOTER_NAV` for the footer. Separate entries with commas and keep the other entries.

```python
('Visitor guide', 'visitor-guide/'),
```

5. Save the files. Keep the trailing slash and omit the leading slash in the menu path.

## Verify and troubleshoot

[Preview](preview-changes.md) the page at its slug, such as `/visitor-guide/`. Follow the inbound link. Check any menu entry on desktop and in the narrow-screen menu or footer. Search for the page title. Then [publish](publish-changes.md).

If the page returns 404, check the slug, build output and link spelling. If the header wraps, shorten the label or use a related page or footer link. If the build reports a syntax error, check the commas and quotes in the menu list.

See [content requirements](../requirements/content.md) and [accessibility requirements](../requirements/accessibility.md).

# Link pages in Markdown

Use this procedure for links in the body of a page or announcement. See [Add a page](add-page.md) for navigation menus.

> [!NOTE]
> **Proposed change — Content organization**
>
> Event pages would move to `content/announcements/YYYY/`. Their public links would still use the same slugs.
>
> [Review the proposed folder structure](organize-announcements.md). Until the change is implemented, follow the current procedure below.

## Before you start

Open the destination file in `content/pages/` and find its [slug](README.md#slug). For example, [visit.md](../../content/pages/visit.md) has the slug `visit`.

## Procedure

1. Open the Markdown file for the page where you want the link to appear. Insert the link at the desired spot in the page’s text.
2. Put the link text in brackets and the destination in parentheses. Use words that describe the destination.

For example:

```markdown
[Directions and parking](../visit/)
[Find a meeting](../icr-new-meetings-page/)
[Contact ICR](../contact/)
[Return to the homepage](../)
```

3. For another website, use its full address, as in `[ICR calendar service](https://ithaca-recovery.vercel.app/)`.
4. Save the file. If adding a new page, include both files in the same change.

## Verify and troubleshoot

[Preview](preview-changes.md) the source page. Tab to each link, press Enter and confirm the destination heading. Check the back button.

These examples assume the site’s one-level page URLs. From `/visitor-guide/`, `../visit/` opens `/visit/`. Using `visit/` alone would open `/visitor-guide/visit/`. If a link fails, check the published slug, trailing slash and spelling. Keep `.md`, `content/pages/` and `localhost` out of public links.

See [editorial standards](../requirements/editorial-standards.md).

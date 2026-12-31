# Add images

Use this procedure for a photo, illustration or event flyer.

## Before you start

Confirm permission to publish and any required credit. Check faces, name tags, signs and file metadata for identifying information. Keep unapproved images out of Git.

## Procedure

1. Save a web-sized copy in `content/images/`. Use a descriptive filename such as `serenity-room.jpg`.
2. For an image in a Markdown page or post, insert the image below the [page metadata](README.md#metadata). Use your image’s filename and describe what the image conveys.

For example:

```markdown
![Tables and chairs arranged for a group meeting in the Serenity Room](../images/serenity-room.jpg)
```

3. For a flyer on an event post with `Event_date`, set `Event_image` to your flyer’s path relative to `content/`. For example, use `Event_image: images/alcathon-2026.jpg` for a file named `alcathon-2026.jpg` in `content/images/`. The template links to the full image. Include essential event details in the body.
4. Add any required credit and include both the image and the edited Markdown file in the change.

## Verify and troubleshoot

[Preview](preview-changes.md) at wide and narrow widths. Check the subject, image quality, credit and surrounding text. Open the full flyer. Hide images and confirm visitors can still find all essential information.

For a missing image, check letter case and the extension. Body links start with `../images/` on standard pages. Event metadata starts with `images/`. Confirm the image appears in `git status` before publishing.

See [editorial standards](../requirements/editorial-standards.md) and [accessibility requirements](../requirements/accessibility.md).

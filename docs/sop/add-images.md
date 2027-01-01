# Prepare and add images

Use [Squoosh](https://squoosh.app/) to create a **WebP** copy of a photo, illustration or event flyer. If you cannot use WebP, see [JPEG and PNG alternatives](#jpeg-and-png-alternatives).

> [!IMPORTANT]
> This website does not automatically resize images. Prepare a web copy **before adding it to the repository**. Keep the full-resolution original separately.

> [!NOTE]
> **Proposed change — Content organization**
>
> Event images would go in `content/announcements/YYYY/images/`. Shared images would stay in `content/images/`.
>
> [Review the proposed folder structure](organize-announcements.md). Until the change is implemented, follow the current procedure below.

## Before you start

1. Confirm permission to publish, consent from identifiable people and any required credit. Check faces, name tags, signs, reflections and attendance lists. If in doubt, pause and ask the organizer.
2. Keep the original photo or editable flyer in an approved storage location outside Git. Work on a duplicate outside the repository.
3. Decide where the image will appear. A homepage banner may need a different crop from a flyer or social preview.

## Choose the image size

Use these as starting targets. Width is measured in pixels (px). File size in kilobytes (KB) affects how much visitors download. Keep smaller originals at their natural size. Allow extra detail when necessary for legibility.

| Use | Suggested maximum width | Target file size |
| --- | ---: | ---: |
| Hero photograph | 1920 px | 350 KB |
| Mobile hero photograph | 800 px | 200 KB |
| Event banner | 1200 px | 200 KB |
| Page photograph | 1200 px | 200 KB |
| Event flyer | 1200 px | 400 KB |
| Thumbnail | 600 px | 75 KB |
| Social preview | 1200 × 630 px (width × height) | 200 KB |

## Create a WebP image in Squoosh

1. Crop the working copy in your photo editor. For a social preview, crop to the proportions of 1200 × 630 before resizing. Keep important details away from the edges.
2. Open [Squoosh](https://squoosh.app/) and drag in the approved copy. The [project’s privacy notes](https://github.com/GoogleChromeLabs/squoosh#privacy) explain local image processing and usage analytics.
3. Select **WebP** in the compression menu. If the image exceeds the [suggested dimensions](#choose-the-image-size), turn on **Resize**, keep the aspect ratio locked and enter the target width in pixels.
4. Choose a starting setting from the table. **Lossless** preserves exact image detail and replaces the quality setting.

   | Image type | WebP setting |
   | --- | --- |
   | Photograph | Quality 85 |
   | Photograph with fine detail | Quality 90 |
   | Flyer containing text | Quality 90–95 |
   | Logo or line drawing | Lossless |
   | QR code | Lossless |

5. Move the comparison slider across the image. Check faces, lettering, colors and fine details at full size. Compare the estimated file size with the target and adjust quality as needed. Keep small text legible.
6. Download the result outside the repository. Check that the filename ends in `.webp` and open the downloaded copy. For a QR code, scan it with a phone and confirm the destination.

## Check the exported copy before adding it to Git

- Check dimensions and file size in Finder (**Get Info**) or File Explorer (**Properties**). Open the export and inspect it at full size.
- Review embedded photo information (EXIF) for GPS coordinates, personal names and other identifying details. Resizing alone may leave these intact. On Mac, [check location information in Preview](https://support.apple.com/guide/preview/prvw19865/mac) and remove location data if present. On Windows, use **Properties → Details → Remove Properties and Personal Information**.
- Reopen the cleaned copy and verify the identifying details are gone. Preserve required credits in the page text. If you cannot confirm the copy is safe to publish, keep it outside Git and ask for help.

## Add the image to the website

1. Save only the prepared copy in `content/images/`. Use lowercase letters, numbers and hyphens in a descriptive filename, such as `serenity-room.webp`.
2. For a photo in a page or post, insert the following below the [page metadata](README.md#metadata). Replace the filename and write alternative text that conveys the image’s purpose. Leave the brackets empty for a purely decorative image.

```markdown
![Tables and chairs arranged for a group meeting in the Serenity Room](../images/serenity-room.webp)
```

3. For a flyer on an event post with `Event_date`, set `Event_image` to your flyer’s path relative to `content/`. For example, use `Event_image: images/alcathon-2026.webp` for a file named `alcathon-2026.webp` in `content/images/`. The template links to the full image. Include essential event details in the body.
4. Add any required credit and include both the image and the edited Markdown file in the change.

## Verify the result

[Preview](preview-changes.md) at wide and narrow widths. Check the subject, image quality, credit and surrounding text. Open the full flyer. Hide images and confirm visitors can still find all essential information.

## JPEG and PNG alternatives

If you cannot export WebP, choose JPEG for photographs or PNG for graphics with fine lettering or transparency. Use the same size targets and [check the exported copy](#check-the-exported-copy-before-adding-it-to-git). Use the actual file extension in your page or post. Renaming a file does not convert it.

### Mac — Preview

1. Open the duplicate in [Preview](https://support.apple.com/guide/preview/prvw2015/mac). Choose **Tools → Adjust Size**.
2. Select pixels, enable **Scale proportionally** and **Resample image**, then enter the target width. Confirm the change.
3. Choose **File → Export**. Select the format. For JPEG, adjust the quality slider and save the copy.

### Windows — Paint

1. Open the duplicate in [Paint](https://www.microsoft.com/en-us/windows/paint). Select **Resize** or press **Ctrl+W**.
2. Choose **Pixels**, keep the aspect ratio locked and enter the target width in the horizontal field. Confirm the change.
3. Choose **File → Save as** and select JPEG or PNG. If the file is still too large, try [Squoosh](#create-a-webp-image-in-squoosh).

## Troubleshooting

- **File too large:** Check the pixel dimensions first. If the width is already appropriate, reduce WebP or JPEG quality gradually or optimize the PNG.
- **Blurry photo:** Start again from the original. Avoid enlarging a small copy or repeatedly saving a JPEG.
- **Unreadable flyer:** Export from the editable original at a higher resolution. Check the smallest text on a phone and repeat the details in the post.
- **Missing image:** Check letter case and the extension. Body links start with `../images/` on standard pages. Event metadata starts with `images/`. Confirm the image appears in `git status` before publishing.

See [editorial standards](../requirements/editorial-standards.md) and [accessibility requirements](../requirements/accessibility.md).

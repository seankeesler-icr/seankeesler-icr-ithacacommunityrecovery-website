# Search and sharing metadata

Add a unique, single-line `Description:` to each Markdown page. Use `Keywords:` for internal search. For `Social_image:`, use a published image path without a leading slash, such as `theme/images/518-HOPE-Sign-CROPPED.webp`. Register a new image in `SEO['images']` in [pelicanconf.py](../pelicanconf.py) with its pixel dimensions, MIME type and alt text. New pages without an override use the default image.

Social previews use each page’s title and description. The [Worker](../worker/index.mjs) maps previously shared JPEG and PNG URLs to their WebP replacements. Update `imageAliases` when moving a replacement. These aliases apply on the Worker, not the local static server. The `article:modified_time` tag comes from the latest commit touching the page Markdown or, for the homepage, `theme/templates/index.html`. Uncommitted edits and calendar refreshes do not change it. Build with full Git history for complete dates. When history is unavailable or ends at a shallow boundary, the tag is omitted.

Edit `ORGANIZATION` and `SEO` in [pelicanconf.py](../pelicanconf.py) for shared information, homepage copy and verification codes. The base template includes `seo.html` and `structured-data.html` automatically. Use `Robots: noindex` to exclude a page from indexing and the sitemap. This leaves internal search unchanged.

See the [search and social sharing checks](HANDOFF.md#search-and-social-sharing-checks) for verification.

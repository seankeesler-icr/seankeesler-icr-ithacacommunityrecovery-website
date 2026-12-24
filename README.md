# Ithaca Community Recovery — Pelican

A responsive custom theme based on the supplied homepage reference. Page content is editable Markdown in `content/pages/`; shared templates and CSS live in `theme/`.

## Temporary Cloudflare preview

Keep the proxied WordPress DNS records. Deploy the full Worker with Wrangler using
`wrangler.jsonc` after building the site. Uploading just `output/` bypasses the
preview switch. Leave the apex route disconnected until the new deployment
is verified. The Worker and preview URLs are public. This cookie selects a
version for one browser and does not authenticate a reviewer.

1. Run `node scripts/test-preview.mjs` and `make publish`. Leave `SITE_BASE_URL`
   unset for Cloudflare. A workers.dev root URL also uses host-relative links.
2. Deploy the Worker, then check the deployed version includes `worker/index.mjs`
   and runs the Worker before static assets. Confirm the workers.dev site works,
   its Rentals link uses `/rentals/`, and its HTML response has the
   `X-Robots-Tag: noindex, nofollow` header.
3. In Cloudflare, add the **Route** `ithacacommunityrecovery.org/*` to
   `icr-website` over the existing proxied WordPress origin. Leave www alone.
   Keep the Worker on the default same-zone origin fetch behavior.
4. Verify WordPress in a fresh private window. In a separate browser window,
   visit `https://ithacacommunityrecovery.org/enable-preview/` to see Pelican
   for seven days. Confirm internal links stay on that host. Forms can send
   real inquiries. Use the banner or `https://ithacacommunityrecovery.org/disable-preview/`
   to clear the cookie. TV pages omit the banner.
5. If ordinary visitors see Pelican or errors, remove the apex route immediately.
   Before permanent launch replace this temporary routing logic, including the
   preview-only noindex headers and banner.

## Preview and build

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python scripts/build.py
.venv/bin/python scripts/serve.py
```

Open http://localhost:8000. For production use `.venv/bin/python scripts/build.py --production` and deploy the contents of `output/`. The build wrapper also creates keyword search, XML sitemap, robots.txt, and `_redirects`. Always use the wrapper rather than Pelican directly for deployment. `make html`, `make serve`, and `make publish` are equivalent shortcuts.

## Configuration

`pelicanconf.py` supplies shared settings and local development defaults. `make publish` uses `publishconf.py` to rebuild `output/` with host-relative navigation and absolute canonical URLs at `https://ithacacommunityrecovery.org`. Leave `SITE_BASE_URL` unset for production. Deploy the contents of `output/` at the domain root and include `https://ithacacommunityrecovery.org` in Apps Script’s `ALLOWED_ORIGINS`.

Contact, Rentals, and Volunteer use native styled forms configured by `INQUIRY_FORMS`. Set `INQUIRY_ENDPOINT` to an ICR-owned Apps Script web-app URL to activate submission. Until connected, the forms display a phone fallback and a disabled submit button. [Deployment instructions](integrations/apps-script/README.md) cover the existing outreach log, routing, and live verification.

`NEWSLETTER_URL` points to the Zeffy signup form with `utm_source=website` for referral tracking. Recipient emails and private Sheets configuration belong in Apps Script properties, never in static files.

See [handoff and launch gaps](docs/HANDOFF.md) and [URL inventory](docs/URLS.md).

## Search and sharing metadata

Add a unique, single-line `Description:` to each Markdown page. Use `Keywords:` for internal search. Optional `Social_image:` paths start with `theme/images/` and have no leading slash. Register a new image in `SEO['images']` in `pelicanconf.py` with its pixel dimensions, MIME type and alt text. New pages without an override use the default image.

Social previews use each page’s title and description. Keep the original assets under `content/wp-content/uploads/` so previously shared image URLs still work. The `article:modified_time` tag comes from the latest commit touching the page Markdown or, for the homepage, `theme/templates/index.html`. Uncommitted edits and calendar refreshes do not change it. Build with full Git history for complete dates. When history is unavailable or ends at a shallow boundary, the tag is omitted.

Edit `ORGANIZATION` and `SEO` in `pelicanconf.py` for shared information, homepage copy and verification codes. The base template includes `seo.html` and `structured-data.html` automatically. Use `Robots: noindex` to exclude a page from indexing and the sitemap. This leaves internal search unchanged.

## Calendar plugin

Calendar pages fetch current meetings directly from Hack4Impact’s public API, including attendee details. They check for updates on page load and when returning to the tab; refreshes pause while meeting details are expanded. Day/week/month, category navigation, and filters use the live data. A short in-memory cache avoids fetching again for every filter change.

Each Pelican build also creates `calendar/meetings.json` and rendered meeting lists. If the live API fails or times out, the browser uses that saved schedule and clearly labels its build timestamp. Without JavaScript, visitors see the rendered build-date list. Keep occasional rebuilds/deployments running so the fallback stays useful; live updates do not need a rebuild.

[Calendar settings and scheduled rebuilds](integrations/calendar/README.md) describe the hourly/manual GitHub Actions workflow. It currently produces a build artifact; production deployment must be connected to your host before scheduled builds update the saved fallback on the live website.

## Development server

Run `make devserver` to build, serve at http://localhost:8000, and automatically rebuild when content, theme, plugin, build scripts, or configuration changes. Refresh the browser after a rebuild. Use `make devserver PORT=8002` if the default port is occupied. Stop with Ctrl+C. Every rebuild uses the complete build wrapper, including a fresh calendar snapshot and updated search/sitemap files; internet access is required. `make serve` builds and serves without watching.

## Optional staging build under a subdirectory

For https://sean.keesler.org/icr/:

```sh
SITE_BASE_URL=https://sean.keesler.org/icr make publish
```

Upload the **contents** of `output/` into the existing website’s `icr/` directory. Do not replace the main website’s document root. This sets navigation, assets, canonical URLs, sitemap, calendar snapshot and search links to the subdirectory. For a different folder, change `SITE_BASE_URL` and the upload destination together. The server must serve directory `index.html` files. Redirect rules in `_redirects` need host-specific installation if the host does not support that format. A subdirectory's robots.txt does not control crawlers; optionally add this site's sitemap URL to the main domain's root robots.txt without replacing its existing rules.

In Apps Script, add `https://sean.keesler.org` to `ALLOWED_ORIGINS` (origin only, no `/icr` path). Form submissions can then confirm on this host. Rebuild/redeploy after calendar updates; configure the scheduled build with the same `SITE_BASE_URL` and a deployment step targeting only that directory.

## Latest posts

The homepage shows up to three announcements inside their publish/hide window; `/news/` lists all currently visible posts. See [post authoring and visibility dates](docs/POSTS.md). The Block Party sample is explicitly marked as a past-event example and is promoted November 18–30, 2026. Hidden posts retain direct links but leave listings, search, and sitemap on the next successful rebuild/deployment.

The build emits a fingerprinted stylesheet (`output/theme/style-<hash>.css`) referenced by the generated HTML. Upload the complete `output/` contents, including this file, together. Uploading only HTML or retaining an older `theme/style.css` can produce a mismatched layout.

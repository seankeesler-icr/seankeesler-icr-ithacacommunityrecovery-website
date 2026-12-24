# Ithaca Community Recovery website

Pelican builds the site from Markdown in `content/pages/` and the templates and styles in `theme/`. Cloudflare hosts the new site on the `icr-website` Worker. During the preview period, visitors to [ithacacommunityrecovery.org](https://ithacacommunityrecovery.org/) see WordPress unless they opt into the preview.

## Review the new site

- [Enable preview](https://ithacacommunityrecovery.org/enable-preview/) to see the new site on the public domain for seven days in this browser.
- [Disable preview](https://ithacacommunityrecovery.org/disable-preview/) or use the banner to return to WordPress. Full-screen signage omits the banner.
- [Open the Cloudflare preview](https://icr-website.matt-kaskela.workers.dev/) to see Pelican without setting a cookie on the public domain.

Anyone with the preview link can use it. The cookie selects a version of the site for one browser. **Forms send real inquiries**, including during preview.

## Run locally

From the repository root, create a Python environment and install the dependencies.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
make devserver
```

Open http://localhost:8000 and refresh after edits. Stop with Ctrl+C. Use `make devserver PORT=8002` if port 8000 is busy. Every build needs internet access to refresh the calendar.

| Command | Result |
| --- | --- |
| `make html` | Build the local site in `output/` |
| `make serve` | Build and serve once without watching for edits |
| `make devserver` | Build, serve and rebuild when source files change |
| `make publish` | Create a clean production build locally without deploying |

## Cloudflare configuration

**Leave `SITE_BASE_URL` unset for Cloudflare.** The default production URL in `pelicanconf.py` is `https://ithacacommunityrecovery.org`. The production settings in `publishconf.py` keep navigation and assets on the host the visitor opened. Canonical URLs and sitemap entries use the public domain.

`SITE_BASE_URL` is optional for deployments on another host or under a subdirectory. Use an absolute HTTP or HTTPS URL without a query or fragment. A root-level `workers.dev` override uses the same settings as the public domain for compatibility.

### Build and deploy

1. Run `node scripts/test-preview.mjs` to check the preview switch.
2. Run `make publish` or `.venv/bin/python scripts/build.py --production`. The build wrapper also generates the search index, sitemap, robots.txt, redirects and fingerprinted stylesheet.
3. Run `node scripts/test-search.cjs` against the generated site.
4. For a manual deployment from an authenticated Wrangler environment, run `wrangler deploy` from the repository root. Deploy the Worker and all of `output/` together. The [Wrangler configuration](wrangler.jsonc) binds those files as `ASSETS` and runs [the routing script](worker/index.mjs) first.

### Verify preview routing

During preview, keep the Cloudflare **Route** `ithacacommunityrecovery.org/*` attached to `icr-website` over the proxied WordPress origin. Keep the existing www redirect. Routine deployments use this same route.

- Check that a fresh private window opens WordPress.
- Enable preview in a separate window. Confirm the banner appears, Rentals stays on the public domain, and disabling preview restores WordPress.
- Check the Cloudflare preview separately. Its Rentals link should use `/rentals/` and its HTML responses should include `X-Robots-Tag: noindex, nofollow`.

If the Worker unexpectedly takes over public traffic or blocks WordPress, remove the apex **Route** while retaining the proxied WordPress DNS records. Before permanent launch, replace the cookie-based routing and remove the preview banner and blanket indexing restriction. Preserve page-specific indexing exclusions such as the signage pages.

## Forms and newsletter

Include `https://ithacacommunityrecovery.org` in Apps Script’s `ALLOWED_ORIGINS`.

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

The [hourly GitHub Actions workflow](integrations/calendar/README.md) tests the site and uploads a build artifact. It has no Cloudflare deploy step. The published fallback changes when a new build is deployed to the Worker.

## Latest posts

The homepage shows up to three announcements inside their publish/hide window; `/news/` lists all currently visible posts. See [post authoring and visibility dates](docs/POSTS.md). The Block Party sample is explicitly marked as a past-event example and is promoted November 18–30, 2026. Hidden posts retain direct links but leave listings, search, and sitemap on the next successful rebuild/deployment.

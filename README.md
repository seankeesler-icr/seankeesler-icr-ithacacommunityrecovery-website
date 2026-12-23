# Ithaca Community Recovery — Pelican

A responsive custom theme based on the supplied homepage reference. Page content is editable Markdown in `content/pages/`; shared templates and CSS live in `theme/`.

## Preview and build

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python scripts/build.py
.venv/bin/python scripts/serve.py
```

Open http://localhost:8000. For production use `.venv/bin/python scripts/build.py --production` and deploy the contents of `output/`. The build wrapper also creates keyword search, XML sitemap, robots.txt, and `_redirects`. Always use the wrapper rather than Pelican directly for deployment. `make html`, `make serve`, and `make publish` are equivalent shortcuts.

## Configuration

`pelicanconf.py` supplies shared settings and local development defaults. `make publish` uses `publishconf.py` to rebuild `output/` with absolute URLs at `https://ithacacommunityrecovery.org`. Leave `SITE_BASE_URL` unset for production. Deploy the contents of `output/` at the domain root and include `https://ithacacommunityrecovery.org` in Apps Script’s `ALLOWED_ORIGINS`.

Contact, Rentals, and Volunteer use native styled forms configured by `INQUIRY_FORMS`. Set `INQUIRY_ENDPOINT` to an ICR-owned Apps Script web-app URL to activate submission. Until connected, the forms display a phone fallback and a disabled submit button. [Deployment instructions](integrations/apps-script/README.md) cover the existing outreach log, routing, and live verification.

`FORMS` still supports the separate newsletter Google Forms embed. Its legacy signup link remains a preview fallback and must be replaced before retiring the old site. Recipient emails and private Sheets configuration belong in Apps Script properties, never in static files.

See [handoff and launch gaps](docs/HANDOFF.md) and [URL inventory](docs/URLS.md).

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
